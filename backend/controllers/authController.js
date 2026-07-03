const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const { sendEmail, adminNotificationList } = require("../utils/sendEmail");
const {
  registrationPendingTemplate,
  newRegistrationAlertTemplate,
  accountApprovedTemplate,
  passwordResetByAdminTemplate,
} = require("../utils/emailTemplates");

// Optional extra layer: comma-separated list of domains allowed to self-register,
// e.g. "vaapenergy.com". Leave ALLOWED_EMAIL_DOMAINS unset/empty to allow any
// email domain — recommended now that registrations are gated by Admin approval.
function isAllowedDomain(email) {
  const raw = process.env.ALLOWED_EMAIL_DOMAINS || "";
  const domains = raw
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);

  if (domains.length === 0) return true; // no restriction configured

  const emailDomain = email.split("@")[1]?.toLowerCase();
  return domains.includes(emailDomain);
}

// @desc    Register a new EMPLOYEE account (self-service, pending Admin approval)
// @route   POST /api/auth/register
// @access  Public
const registerEmployee = asyncHandler(async (req, res) => {
  const { name, email, password, employeeId, department } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email and password are required");
  }

  if (!isAllowedDomain(email)) {
    res.status(403);
    throw new Error(
      `Registration is restricted to company email addresses (${process.env.ALLOWED_EMAIL_DOMAINS})`
    );
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    res.status(400);
    throw new Error("An account with this email already exists");
  }

  const user = await User.create({
    name,
    email,
    password,
    employeeId,
    department,
    role: "employee",
    isApproved: false,
  });

  await sendEmail({
    to: user.email,
    subject: "VAAP Grievance Portal - account pending approval",
    html: registrationPendingTemplate(user.name),
  });

  const adminEmails = adminNotificationList();
  if (adminEmails.length) {
    await sendEmail({
      to: adminEmails.join(","),
      subject: "New employee registration pending approval",
      html: newRegistrationAlertTemplate(user.name, user.email, user.department),
    });
  }

  // No token issued yet - the account can't be used until an Admin approves it.
  res.status(201).json({
    pendingApproval: true,
    message:
      "Your account has been created and is pending admin approval. You'll get an email once it's approved.",
  });
});

// @desc    Login
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

  if (!user || !user.isActive || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (!user.isApproved) {
    res.status(403);
    throw new Error(
      "Your account is pending admin approval. You'll be able to log in once it's approved."
    );
  }

  res.json({
    user: user.toSafeObject(),
    token: generateToken(user._id),
  });
});

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.json(req.user.toSafeObject());
});

// @desc    Logged-in user changes their own password (requires current password)
// @route   POST /api/auth/change-password
// @access  Private (any role)
const changeMyPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    res.status(400);
    throw new Error("Current password and new password are required");
  }

  if (newPassword.length < 6) {
    res.status(400);
    throw new Error("New password must be at least 6 characters");
  }

  // req.user comes from the protect middleware without the password field selected,
  // so re-fetch with it included to verify the current password.
  const user = await User.findById(req.user._id).select("+password");

  const matches = await user.matchPassword(currentPassword);
  if (!matches) {
    res.status(401);
    throw new Error("Current password is incorrect");
  }

  user.password = newPassword; // hashed automatically by the pre-save hook
  await user.save();

  res.json({ success: true, message: "Password updated successfully" });
});

// @desc    Admin creates an HR / Manager / Admin staff account
// @route   POST /api/auth/staff
// @access  Private/Admin
const createStaffAccount = asyncHandler(async (req, res) => {
  const { name, email, password, department, role } = req.body;

  const allowedRoles = ["employee", "hr", "manager", "admin"];
  if (!allowedRoles.includes(role)) {
    res.status(400);
    throw new Error(`Role must be one of: ${allowedRoles.join(", ")}`);
  }

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email and password are required");
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    res.status(400);
    throw new Error("An account with this email already exists");
  }

  // Accounts created directly by an Admin are trusted immediately - no approval needed.
  const user = await User.create({ name, email, password, department, role, isApproved: true });
  res.status(201).json(user.toSafeObject());
});

// @desc    List all staff (hr/manager/admin) - used to populate "assign to" dropdown
// @route   GET /api/auth/staff
// @access  Private/Staff
const listStaff = asyncHandler(async (req, res) => {
  const staff = await User.find({ role: { $in: User.STAFF_ROLES } }).select(
    "name email role department"
  );
  res.json(staff);
});

// @desc    List ALL user accounts (employee/hr/manager/admin) for the Admin Dashboard
// @route   GET /api/auth/users
// @access  Private/Admin
const listAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).sort({ createdAt: -1 });
  res.json(users.map((u) => u.toSafeObject()));
});

// @desc    Admin deletes a user account
// @route   DELETE /api/auth/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const targetId = req.params.id;

  if (String(req.user._id) === String(targetId)) {
    res.status(400);
    throw new Error("You cannot delete your own account while logged in");
  }

  const user = await User.findById(targetId);
  if (!user) {
    res.status(404);
    throw new Error("Account not found");
  }

  await user.deleteOne();
  res.json({ success: true, deletedId: targetId });
});

// Generates a readable random temp password, e.g. "Vaap-7f3a2b91"
function generateTempPassword() {
  return `Vaap-${crypto.randomBytes(5).toString("hex")}`;
}

// @desc    Admin resets a user's password (employee, HR, manager, or another admin).
//          If no newPassword is supplied, a random temporary password is generated.
//          The user is emailed their new password either way.
// @route   POST /api/auth/users/:id/reset-password
// @access  Private/Admin
const resetUserPassword = asyncHandler(async (req, res) => {
  const { newPassword } = req.body;

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("Account not found");
  }

  if (newPassword && newPassword.length < 6) {
    res.status(400);
    throw new Error("Password must be at least 6 characters");
  }

  const passwordToSet = newPassword || generateTempPassword();
  user.password = passwordToSet; // hashed automatically by the pre-save hook
  await user.save();

  await sendEmail({
    to: user.email,
    subject: "VAAP Grievance Portal - your password was reset",
    html: passwordResetByAdminTemplate(user.name, passwordToSet),
  });

  res.json({
    success: true,
    message: `Password reset for ${user.email}. They've been emailed the new password.`,
    // Only returned so the admin can see/share it immediately if email isn't configured -
    // never logged or stored anywhere else.
    temporaryPassword: passwordToSet,
  });
});

// @desc    List employee accounts awaiting approval
// @route   GET /api/auth/pending
// @access  Private/Admin
const listPending = asyncHandler(async (req, res) => {
  const pending = await User.find({ isApproved: false }).sort({ createdAt: -1 });
  res.json(pending.map((u) => u.toSafeObject()));
});

// @desc    Approve a pending employee account
// @route   PATCH /api/auth/approve/:id
// @access  Private/Admin
const approveUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("Account not found");
  }

  user.isApproved = true;
  await user.save();

  await sendEmail({
    to: user.email,
    subject: "VAAP Grievance Portal - account approved",
    html: accountApprovedTemplate(user.name),
  });

  res.json(user.toSafeObject());
});

// @desc    Reject (delete) a pending employee account
// @route   DELETE /api/auth/pending/:id
// @access  Private/Admin
const rejectUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("Account not found");
  }
  if (user.isApproved) {
    res.status(400);
    throw new Error("Only pending (unapproved) accounts can be rejected here");
  }

  await user.deleteOne();
  res.json({ success: true });
});

module.exports = {
  registerEmployee,
  login,
  getMe,
  changeMyPassword,
  createStaffAccount,
  listStaff,
  listAllUsers,
  deleteUser,
  resetUserPassword,
  listPending,
  approveUser,
  rejectUser,
};
