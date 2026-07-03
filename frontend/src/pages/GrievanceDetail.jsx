import React, { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Paperclip, Send, UserCheck, History, Lock, ArrowLeft, Trash2, Eye, EyeOff, ShieldAlert } from "lucide-react";
import AppLayout from "../components/AppLayout";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";
import { STATUSES } from "../utils/constants";

export default function GrievanceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isStaff } = useAuth();
  const [grievance, setGrievance] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [comment, setComment] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [statusNote, setStatusNote] = useState("");
  const [posting, setPosting] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/grievances/${id}`);
      setGrievance(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load grievance");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (isStaff) {
      api.get("/auth/staff").then(({ data }) => setStaffList(data));
    }
  }, [isStaff]);

  const handleStatusChange = async (status) => {
    await api.patch(`/grievances/${id}/status`, { status, note: statusNote });
    setStatusNote("");
    load();
  };

  const handleAssign = async (e) => {
    await api.patch(`/grievances/${id}/assign`, { assignedTo: e.target.value });
    load();
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setPosting(true);
    try {
      await api.post(`/grievances/${id}/comments`, { message: comment, isInternal });
      setComment("");
      setIsInternal(false);
      load();
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        `Permanently delete ticket ${grievance.ticketId}? This removes the case, its comments, and attachments. This cannot be undone.`
      )
    )
      return;
    setDeleting(true);
    setDeleteError("");
    try {
      await api.delete(`/grievances/${id}`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setDeleteError(err.response?.data?.message || "Could not delete this ticket");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <p className="text-gray-500">Loading...</p>
      </AppLayout>
    );
  }

  if (error || !grievance) {
    return (
      <AppLayout>
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
          {error || "Grievance not found"}
        </div>
      </AppLayout>
    );
  }

  const visibleComments = grievance.comments.filter((c) => isStaff || !c.isInternal);

  return (
    <AppLayout>
      <Link
        to={isStaff ? "/dashboard" : "/track"}
        className="inline-flex items-center gap-1 text-sm text-brand-navy/70 hover:text-brand-navy mb-4"
      >
        <ArrowLeft size={15} /> Back
      </Link>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-card p-6">
            <div className="flex items-start justify-between gap-4 mb-2">
              <div>
                <p className="text-xs font-semibold text-brand-orange">{grievance.ticketId}</p>
                <h2 className="text-xl font-bold text-brand-navy">{grievance.title}</h2>
              </div>
              <div className="flex gap-2">
                <PriorityBadge priority={grievance.priority} />
                <StatusBadge status={grievance.status} />
              </div>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              {grievance.category} &middot; Submitted by{" "}
              <span className="font-medium">{grievance.submitterDisplay}</span>
              {grievance.isAnonymous && (
                <span className="ml-1 inline-flex items-center gap-1 text-amber-600">
                  <Lock size={12} /> anonymous
                </span>
              )}
            </p>

            {grievance.identityRevealedForAdmin && (
              <AdminIdentityReveal grievance={grievance} />
            )}

            <p className="text-gray-700 whitespace-pre-wrap">{grievance.description}</p>

            {grievance.attachments?.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-600 mb-2">Attachments</p>
                <div className="flex flex-wrap gap-2">
                  {grievance.attachments.map((a) => (
                    <a
                      key={a._id}
                      href={a.filePath}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 text-sm bg-slate-50 hover:bg-slate-100 rounded-lg px-3 py-1.5 text-brand-navy"
                    >
                      <Paperclip size={14} /> {a.originalName}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Comments */}
          <div className="bg-white rounded-xl shadow-card p-6">
            <h3 className="font-semibold text-brand-navy mb-4">Comments & updates</h3>
            <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
              {visibleComments.length === 0 && (
                <p className="text-sm text-gray-400">No comments yet.</p>
              )}
              {visibleComments.map((c, i) => (
                <div
                  key={i}
                  className={`rounded-lg p-3 text-sm ${
                    c.isInternal ? "bg-amber-50 border border-amber-200" : "bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-700">
                      {c.authorNameSnapshot}{" "}
                      <span className="text-xs text-gray-400 capitalize">({c.authorRole})</span>
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(c.createdAt).toLocaleString()}
                    </span>
                  </div>
                  {c.isInternal && (
                    <p className="text-[11px] text-amber-700 font-medium mb-1">Internal HR note</p>
                  )}
                  <p className="text-gray-700">{c.message}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleComment} className="space-y-2">
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus-ring focus:border-brand-orange"
              />
              <div className="flex items-center justify-between">
                {isStaff ? (
                  <label className="flex items-center gap-2 text-xs text-gray-500">
                    <input
                      type="checkbox"
                      checked={isInternal}
                      onChange={(e) => setIsInternal(e.target.checked)}
                    />
                    Internal note (hidden from employee)
                  </label>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  disabled={posting}
                  className="flex items-center gap-1.5 bg-brand-navy text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-brand-navyDark disabled:opacity-60"
                >
                  <Send size={14} /> Post
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar column */}
        <div className="space-y-6">
          {isStaff && (
            <div className="bg-white rounded-xl shadow-card p-5 space-y-4">
              <h3 className="font-semibold text-brand-navy flex items-center gap-2">
                <UserCheck size={17} /> Case management
              </h3>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Assign to</label>
                <select
                  defaultValue={grievance.assignedTo?._id || ""}
                  onChange={handleAssign}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus-ring"
                >
                  <option value="" disabled>
                    Select staff member
                  </option>
                  {staffList.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Update status</label>
                <input
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional note for this update"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-2 focus-ring"
                />
                <div className="grid grid-cols-2 gap-2">
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(s)}
                      disabled={s === grievance.status}
                      className={`text-xs font-medium px-2 py-1.5 rounded-lg border transition-colors ${
                        s === grievance.status
                          ? "bg-brand-navy text-white border-brand-navy"
                          : "border-gray-200 text-gray-600 hover:border-brand-orange hover:text-brand-orange"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-card p-5">
            <h3 className="font-semibold text-brand-navy flex items-center gap-2 mb-3">
              <History size={17} /> Timeline
            </h3>
            <ol className="space-y-3 border-l border-gray-200 pl-4">
              {grievance.timeline.map((t, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-brand-orange" />
                  <p className="text-sm font-medium text-gray-700">{t.status}</p>
                  {t.note && <p className="text-xs text-gray-500">{t.note}</p>}
                  <p className="text-[11px] text-gray-400">
                    {new Date(t.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {user?.role === "admin" && (
            <div className="bg-white rounded-xl shadow-card p-5 border border-red-100">
              <h3 className="font-semibold text-red-700 flex items-center gap-2 mb-2">
                <Trash2 size={17} /> Danger zone
              </h3>
              <p className="text-xs text-gray-500 mb-3">
                Permanently remove this ticket — useful for old, duplicate, or malformed/test
                cases that need to be cleaned out of the system. This cannot be undone.
              </p>
              {deleteError && <p className="text-xs text-red-600 mb-2">{deleteError}</p>}
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="w-full flex items-center justify-center gap-2 text-sm font-medium bg-red-50 text-red-700 hover:bg-red-100 px-4 py-2.5 rounded-lg disabled:opacity-60"
              >
                <Trash2 size={15} /> {deleting ? "Deleting..." : "Delete this ticket"}
              </button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

// Discreet, click-to-reveal identity panel — only ever rendered when the backend has
// confirmed (via identityRevealedForAdmin) that the current viewer is an Admin looking
// at an anonymous ticket. Collapsed by default so the "Anonymous" framing above still
// holds at a glance; the real name/email only appears once an admin deliberately opens it.
function AdminIdentityReveal({ grievance }) {
  const [open, setOpen] = useState(false);
  const submitter = grievance.submittedBy;

  return (
    <div className="mb-4 border border-amber-200 bg-amber-50/60 rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left"
      >
        <span className="flex items-center gap-2 text-xs font-semibold text-amber-800">
          <ShieldAlert size={14} /> Admin only — identity tracking
        </span>
        {open ? <EyeOff size={14} className="text-amber-700" /> : <Eye size={14} className="text-amber-700" />}
      </button>
      {open && (
        <div className="px-3.5 pb-3 text-sm text-amber-900">
          <p>
            <span className="font-medium">{submitter?.name || "Unknown"}</span>
            {submitter?.email && <span className="text-amber-700"> &middot; {submitter.email}</span>}
          </p>
          <p className="text-xs text-amber-700 mt-1">
            Visible to admins only, kept so submissions can be verified if they're found to be
            false or abusive. HR and managers still see this ticket as fully anonymous.
          </p>
        </div>
      )}
    </div>
  );
}
