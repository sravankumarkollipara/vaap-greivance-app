const asyncHandler = require("express-async-handler");
const fs = require("fs");
const path = require("path");
const Grievance = require("../models/Grievance");
const User = require("../models/User");
const { getNextTicketId } = require("../models/Counter");
const { sendEmail, ticketNotificationList } = require("../utils/sendEmail");
const {
  grievanceSubmittedTemplate,
  newGrievanceAlertTemplate,
  statusUpdateTemplate,
} = require("../utils/emailTemplates");

const isStaff = (role) => User.STAFF_ROLES.includes(role);

// Redacts identity fields for anonymous grievances when viewed by non-admin staff.
function applyRedaction(grievanceDoc, viewer) {
  const obj = grievanceDoc.toObject({ virtuals: false });
  const viewerIsOwner = String(obj.submittedBy?._id || obj.submittedBy) === String(viewer._id);
  const viewerCanSeeIdentity = viewer.role === "admin" || viewerIsOwner;

  obj.submitterDisplay = obj.isAnonymous
    ? "Anonymous Employee"
    : obj.submittedBy?.name || "Unknown";

  // Lets the frontend show a discreet, click-to-reveal "admin-only identity" panel
  // instead of printing the real name in the main display - the ticket still reads
  // as anonymous at a glance, even to the admin, until they deliberately open it.
  obj.identityRevealedForAdmin = Boolean(
    obj.isAnonymous && viewer.role === "admin" && !viewerIsOwner
  );

  if (obj.isAnonymous && !viewerCanSeeIdentity) {
    obj.submittedBy = null;
    obj.comments = obj.comments.map((c) => {
      const isOwnerComment = String(c.author) === String(grievanceDoc.submittedBy);
      if (isOwnerComment) {
        return { ...c, author: null, authorNameSnapshot: "Anonymous Employee" };
      }
      return c;
    });
  }

  return obj;
}

// @desc    Submit a new grievance (employee)
// @route   POST /api/grievances
// @access  Private
const createGrievance = asyncHandler(async (req, res) => {
  const { title, description, category, priority, isAnonymous } = req.body;

  if (!title || !description) {
    res.status(400);
    throw new Error("Title and description are required");
  }

  const ticketId = await getNextTicketId();

  const attachments = (req.files || []).map((f) => ({
    originalName: f.originalname,
    fileName: f.filename,
    filePath: `/uploads/${f.filename}`,
    mimeType: f.mimetype,
    size: f.size,
  }));

  const grievance = await Grievance.create({
    ticketId,
    title,
    description,
    category,
    priority,
    isAnonymous: isAnonymous === "true" || isAnonymous === true,
    submittedBy: req.user._id,
    departmentSnapshot: req.user.department,
    attachments,
    timeline: [
      { status: "Submitted", changedBy: req.user._id, note: "Grievance submitted" },
    ],
  });

  // Confirmation email to the submitter (always allowed - they know who they are)
  await sendEmail({
    to: req.user.email,
    subject: `Grievance received - ${ticketId}`,
    html: grievanceSubmittedTemplate(ticketId, title),
  });

  // Alert HR + Admin + Manager distribution list
  const notifyEmails = ticketNotificationList();
  if (notifyEmails.length) {
    await sendEmail({
      to: notifyEmails.join(","),
      subject: `New grievance submitted - ${ticketId}`,
      html: newGrievanceAlertTemplate(
        ticketId,
        title,
        grievance.category,
        grievance.priority,
        grievance.isAnonymous
      ),
    });
  }

  res.status(201).json(grievance);
});

// @desc    Get grievances submitted by the logged-in employee
// @route   GET /api/grievances/my
// @access  Private
const getMyGrievances = asyncHandler(async (req, res) => {
  const grievances = await Grievance.find({ submittedBy: req.user._id })
    .sort({ createdAt: -1 })
    .populate("assignedTo", "name role");
  res.json(grievances);
});

// @desc    Get all grievances (staff dashboard) with filters + pagination
// @route   GET /api/grievances
// @access  Private/Staff
const getAllGrievances = asyncHandler(async (req, res) => {
  const { status, category, priority, search, assignedTo, page = 1, limit = 10 } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (priority) filter.priority = priority;
  if (assignedTo) filter.assignedTo = assignedTo;
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { ticketId: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Number(limit));

  const [items, total] = await Promise.all([
    Grievance.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate("submittedBy", "name email department")
      .populate("assignedTo", "name role"),
    Grievance.countDocuments(filter),
  ]);

  const redacted = items.map((g) => applyRedaction(g, req.user));

  res.json({
    items: redacted,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
  });
});

// @desc    Get a single grievance by id (owner employee OR staff)
// @route   GET /api/grievances/:id
// @access  Private
const getGrievanceById = asyncHandler(async (req, res) => {
  const grievance = await Grievance.findById(req.params.id)
    .populate("submittedBy", "name email department")
    .populate("assignedTo", "name role")
    .populate("comments.author", "name role");

  if (!grievance) {
    res.status(404);
    throw new Error("Grievance not found");
  }

  const isOwner = String(grievance.submittedBy._id) === String(req.user._id);
  const staff = isStaff(req.user.role);

  if (!isOwner && !staff) {
    res.status(403);
    throw new Error("You do not have access to this grievance");
  }

  res.json(applyRedaction(grievance, req.user));
});

// @desc    Update grievance status (staff)
// @route   PATCH /api/grievances/:id/status
// @access  Private/Staff
const updateStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;

  if (!Grievance.STATUSES.includes(status)) {
    res.status(400);
    throw new Error("Invalid status value");
  }

  const grievance = await Grievance.findById(req.params.id).populate("submittedBy", "name email");
  if (!grievance) {
    res.status(404);
    throw new Error("Grievance not found");
  }

  grievance.status = status;
  grievance.timeline.push({ status, changedBy: req.user._id, note });
  if (status === "Resolved" || status === "Closed") {
    grievance.resolvedAt = new Date();
    if (note) grievance.resolutionNotes = note;
  }

  await grievance.save();

  await sendEmail({
    to: grievance.submittedBy.email,
    subject: `Grievance ${grievance.ticketId} status updated: ${status}`,
    html: statusUpdateTemplate(grievance.ticketId, grievance.title, status, note),
  });

  res.json(applyRedaction(grievance, req.user));
});

// @desc    Assign grievance to a staff member
// @route   PATCH /api/grievances/:id/assign
// @access  Private/Staff
const assignGrievance = asyncHandler(async (req, res) => {
  const { assignedTo } = req.body;

  const assignee = await User.findById(assignedTo);
  if (!assignee || !isStaff(assignee.role)) {
    res.status(400);
    throw new Error("Assignee must be an existing HR/Manager/Admin user");
  }

  const grievance = await Grievance.findById(req.params.id);
  if (!grievance) {
    res.status(404);
    throw new Error("Grievance not found");
  }

  grievance.assignedTo = assignee._id;
  grievance.timeline.push({
    status: grievance.status,
    changedBy: req.user._id,
    note: `Assigned to ${assignee.name}`,
  });
  await grievance.save();

  res.json(grievance);
});

// @desc    Add a comment / reply to a grievance
// @route   POST /api/grievances/:id/comments
// @access  Private (owner employee or staff)
const addComment = asyncHandler(async (req, res) => {
  const { message, isInternal } = req.body;

  if (!message || !message.trim()) {
    res.status(400);
    throw new Error("Comment message cannot be empty");
  }

  const grievance = await Grievance.findById(req.params.id);
  if (!grievance) {
    res.status(404);
    throw new Error("Grievance not found");
  }

  const isOwner = String(grievance.submittedBy) === String(req.user._id);
  const staff = isStaff(req.user.role);

  if (!isOwner && !staff) {
    res.status(403);
    throw new Error("You do not have access to this grievance");
  }

  // Employees can never post "internal" notes - only staff can.
  const internalFlag = staff ? Boolean(isInternal) : false;

  grievance.comments.push({
    author: req.user._id,
    authorNameSnapshot:
      isOwner && grievance.isAnonymous ? "Anonymous Employee" : req.user.name,
    authorRole: req.user.role,
    message,
    isInternal: internalFlag,
  });

  await grievance.save();
  res.status(201).json(grievance.comments[grievance.comments.length - 1]);
});

// @desc    Export all grievances as CSV (admin)
// @route   GET /api/grievances/export
// @access  Private/Admin
const exportGrievances = asyncHandler(async (req, res) => {
  const grievances = await Grievance.find({})
    .sort({ createdAt: -1 })
    .populate("submittedBy", "name email department")
    .populate("assignedTo", "name role");

  const headers = [
    "Ticket ID",
    "Title",
    "Category",
    "Priority",
    "Status",
    "Anonymous",
    "Submitted By",
    "Submitted Email",
    "Department",
    "Assigned To",
    "Created At",
    "Resolved At",
  ];

  const escapeCsv = (val) => {
    const str = val === null || val === undefined ? "" : String(val);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = grievances.map((g) => {
    // Export is Admin-only, so the real identity is always included here even for
    // anonymous tickets - the "Anonymous" column still flags which ones were
    // submitted anonymously, so this stays auditable without exposing it to HR/managers.
    const submitterName = g.submittedBy?.name || "";
    const submitterEmail = g.submittedBy?.email || "";
    return [
      g.ticketId,
      g.title,
      g.category,
      g.priority,
      g.status,
      g.isAnonymous ? "Yes" : "No",
      submitterName,
      submitterEmail,
      g.departmentSnapshot || "",
      g.assignedTo?.name || "",
      g.createdAt ? g.createdAt.toISOString() : "",
      g.resolvedAt ? g.resolvedAt.toISOString() : "",
    ]
      .map(escapeCsv)
      .join(",");
  });

  const csv = [headers.join(","), ...rows].join("\n");

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="grievance-tickets-${new Date().toISOString().slice(0, 10)}.csv"`
  );
  res.status(200).send(csv);
});

// @desc    Delete a grievance/ticket permanently (admin) - for old, duplicate,
//          or malformed/test tickets that need to be removed from the system
// @route   DELETE /api/grievances/:id
// @access  Private/Admin
const deleteGrievance = asyncHandler(async (req, res) => {
  const grievance = await Grievance.findById(req.params.id);
  if (!grievance) {
    res.status(404);
    throw new Error("Grievance not found");
  }

  // Best-effort cleanup of any uploaded attachment files on disk.
  (grievance.attachments || []).forEach((att) => {
    if (!att.fileName) return;
    const filePath = path.join(__dirname, "..", "uploads", att.fileName);
    fs.unlink(filePath, () => {}); // ignore errors (e.g. already missing)
  });

  await grievance.deleteOne();
  res.json({ success: true, deletedId: req.params.id, ticketId: grievance.ticketId });
});

module.exports = {
  createGrievance,
  getMyGrievances,
  getAllGrievances,
  getGrievanceById,
  updateStatus,
  assignGrievance,
  addComment,
  exportGrievances,
  deleteGrievance,
};
