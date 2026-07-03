import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Paperclip, ShieldCheck, Send, X } from "lucide-react";
import AppLayout from "../components/AppLayout";
import api from "../api/axios";
import { CATEGORIES, PRIORITIES } from "../utils/constants";

export default function SubmitGrievance() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: CATEGORIES[0],
    priority: "Medium",
    isAnonymous: false,
  });
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    setFiles((prev) => [...prev, ...selected].slice(0, 5));
  };

  const removeFile = (idx) => setFiles((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach((f) => fd.append("attachments", f));

      const { data } = await api.post("/grievances", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess(data.ticketId);
      setForm({ title: "", description: "", category: CATEGORIES[0], priority: "Medium", isAnonymous: false });
      setFiles([]);
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit grievance. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-brand-navy mb-1">Submit a grievance</h2>
        <p className="text-gray-500 mb-6">
          Your concern will be routed to HR for review. You'll receive a ticket ID to track progress.
        </p>

        {success && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-start gap-3">
            <ShieldCheck className="text-emerald-600 mt-0.5" size={22} />
            <div>
              <p className="font-semibold text-emerald-800">Grievance submitted successfully</p>
              <p className="text-sm text-emerald-700">
                Your ticket ID is <span className="font-bold">{success}</span>. You can track its
                status from the "Track My Grievances" tab.
              </p>
              <button
                onClick={() => navigate("/track")}
                className="text-sm font-medium text-emerald-800 underline mt-1"
              >
                Go to tracking page
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-card p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus-ring focus:border-brand-orange"
              placeholder="Brief summary of the issue"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus-ring focus:border-brand-orange"
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus-ring focus:border-brand-orange"
              >
                {PRIORITIES.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              required
              rows={6}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus-ring focus:border-brand-orange"
              placeholder="Describe what happened, when, and who was involved..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Attachments (optional, max 5 files)
            </label>
            <label className="flex items-center gap-2 border border-dashed border-gray-300 rounded-lg px-4 py-3 cursor-pointer hover:border-brand-orange text-sm text-gray-600 w-fit">
              <Paperclip size={16} />
              Add files
              <input type="file" multiple onChange={handleFileChange} className="hidden" />
            </label>
            {files.length > 0 && (
              <ul className="mt-2 space-y-1">
                {files.map((f, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between text-sm bg-gray-50 rounded-md px-3 py-1.5"
                  >
                    <span className="truncate">{f.name}</span>
                    <button type="button" onClick={() => removeFile(i)}>
                      <X size={14} className="text-gray-400 hover:text-red-500" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <label className="flex items-start gap-3 bg-slate-50 rounded-lg p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isAnonymous}
              onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })}
              className="mt-1"
            />
            <span className="text-sm text-gray-700">
              <span className="font-medium">Submit anonymously.</span> HR and managers will not see
              your name or department on this case. You'll still be able to track its status.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-brand-orange hover:bg-brand-orangeDark text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60"
          >
            <Send size={16} />
            {submitting ? "Submitting..." : "Submit grievance"}
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
