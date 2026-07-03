const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6, select: false },
    employeeId: { type: String, trim: true },
    department: { type: String, trim: true, default: "General" },
    role: {
      type: String,
      enum: ["employee", "hr", "manager", "admin"],
      default: "employee",
    },
    isActive: { type: Boolean, default: true },
    // Self-registered employees start unapproved until an Admin reviews them.
    // Staff accounts (created directly by an Admin) are approved automatically.
    isApproved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toSafeObject = function () {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    employeeId: this.employeeId,
    department: this.department,
    role: this.role,
    isActive: this.isActive,
    isApproved: this.isApproved,
    createdAt: this.createdAt,
  };
};

// "Staff" = anyone who can manage cases (HR, Manager, Admin)
userSchema.statics.STAFF_ROLES = ["hr", "manager", "admin"];

module.exports = mongoose.model("User", userSchema);
