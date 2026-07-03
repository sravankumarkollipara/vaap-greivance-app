const mongoose = require("mongoose");

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // e.g. "grievance-2026"
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model("Counter", counterSchema);

/**
 * Atomically generates the next ticket id in the form GR-<year>-0001
 */
async function getNextTicketId() {
  const year = new Date().getFullYear();
  const key = `grievance-${year}`;
  const counter = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const padded = String(counter.seq).padStart(4, "0");
  return `GR-${year}-${padded}`;
}

module.exports = { Counter, getNextTicketId };
