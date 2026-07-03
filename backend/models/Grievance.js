const mongoose = require("mongoose");

const CATEGORIES = [
  "Harassment",
  "Discrimination",
  "Workplace Safety",
  "Compensation & Benefits",
  "Management Issue",
  "Policy Violation",
  "Facilities",
  "Other",
];

const PRIORITIES = ["Low", "Medium", "High", "Critical"];

const STATUSES = [
  "Submitted",
  "Under Review",
  "In Progress",
  "Resolved",
  "Closed",
  "Rejected",
];

const attachmentSchema = new mongoose.Schema(
  {
    originalName: String,
    fileName: String,
    filePath: String,
    mimeType: String,
    size: Number,
  },
  { timestamps: true, _id: true }
);

const commentSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    authorNameSnapshot: String, // kept so anonymous-author display logic is simple
    authorRole: String,
    message: { type: String, required: true },
    isInternal: { type: Boolean, default: false }, // internal HR-only note vs visible to employee
  },
  { timestamps: true }
);

const timelineEntrySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    note: String,
  },
  { timestamps: true }
);

const grievanceSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, enum: CATEGORIES, default: "Other" },
    priority: { type: String, enum: PRIORITIES, default: "Medium" },
    status: { type: String, enum: STATUSES, default: "Submitted" },

    isAnonymous: { type: Boolean, default: false },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    departmentSnapshot: String,

    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

    attachments: [attachmentSchema],
    comments: [commentSchema],
    timeline: [timelineEntrySchema],

    resolutionNotes: String,
    resolvedAt: Date,
  },
  { timestamps: true }
);

grievanceSchema.index({ status: 1 });
grievanceSchema.index({ category: 1 });
grievanceSchema.index({ submittedBy: 1 });

grievanceSchema.statics.CATEGORIES = CATEGORIES;
grievanceSchema.statics.PRIORITIES = PRIORITIES;
grievanceSchema.statics.STATUSES = STATUSES;

// Renders the grievance for someone who should NOT see the true identity
// (HR/Manager viewing an anonymous case). Admins can still see identity by
// using the un-redacted version - this is enforced in the controller layer.
grievanceSchema.methods.toRedactedJSON = function () {
  const obj = this.toObject();
  if (obj.isAnonymous) {
    obj.submittedBy = null;
    obj.submitterDisplay = "Anonymous Employee";
    obj.comments = obj.comments.map((c) => {
      if (String(c.author) === String(this.submittedBy)) {
        return { ...c, author: null, authorNameSnapshot: "Anonymous Employee" };
      }
      return c;
    });
  } else {
    obj.submitterDisplay = obj.submittedBy?.name || "Unknown";
  }
  return obj;
};

module.exports = mongoose.model("Grievance", grievanceSchema);
