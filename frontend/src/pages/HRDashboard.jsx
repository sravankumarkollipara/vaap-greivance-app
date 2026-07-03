import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, FolderClock, AlertTriangle, ShieldOff, CheckCircle2, Trash2 } from "lucide-react";
import AppLayout from "../components/AppLayout";
import StatCard from "../components/StatCard";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";
import { CATEGORIES, PRIORITIES, STATUSES } from "../utils/constants";

export default function HRDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [filters, setFilters] = useState({ status: "", category: "", priority: "", search: "" });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    setLoading(true);
    const params = { ...filters, page, limit: 10 };
    Object.keys(params).forEach((k) => !params[k] && delete params[k]);
    const { data } = await api.get("/grievances", { params });
    setData(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, page]);

  const handleDelete = async (g) => {
    if (
      !window.confirm(
        `Permanently delete ticket ${g.ticketId} ("${g.title}")? This cannot be undone.`
      )
    )
      return;
    setDeletingId(g._id);
    try {
      await api.delete(`/grievances/${g._id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete this ticket");
    } finally {
      setDeletingId(null);
    }
  };

  const openCount = data.items.filter((g) => !["Resolved", "Closed", "Rejected"].includes(g.status)).length;
  const criticalCount = data.items.filter((g) => g.priority === "Critical").length;
  const anonymousCount = data.items.filter((g) => g.isAnonymous).length;
  const resolvedCount = data.items.filter((g) => g.status === "Resolved").length;

  return (
    <AppLayout>
      <h2 className="text-2xl font-bold text-brand-navy mb-1">HR dashboard</h2>
      <p className="text-gray-500 mb-6">Review, assign and resolve employee grievances.</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Open on this page" value={openCount} icon={FolderClock} accent="navy" />
        <StatCard label="Critical priority" value={criticalCount} icon={AlertTriangle} accent="red" />
        <StatCard label="Anonymous cases" value={anonymousCount} icon={ShieldOff} accent="orange" />
        <StatCard label="Resolved" value={resolvedCount} icon={CheckCircle2} accent="green" />
      </div>

      <div className="bg-white rounded-xl shadow-card p-4 mb-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            placeholder="Search ticket, title, description..."
            value={filters.search}
            onChange={(e) => {
              setPage(1);
              setFilters({ ...filters, search: e.target.value });
            }}
            className="w-full pl-9 border border-gray-300 rounded-lg px-3 py-2 text-sm focus-ring"
          />
        </div>
        <select
          value={filters.status}
          onChange={(e) => {
            setPage(1);
            setFilters({ ...filters, status: e.target.value });
          }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus-ring"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={filters.category}
          onChange={(e) => {
            setPage(1);
            setFilters({ ...filters, category: e.target.value });
          }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus-ring"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          value={filters.priority}
          onChange={(e) => {
            setPage(1);
            setFilters({ ...filters, priority: e.target.value });
          }}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus-ring"
        >
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Ticket</th>
              <th className="px-4 py-3 font-medium">Subject</th>
              <th className="px-4 py-3 font-medium">Submitted by</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Priority</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Assigned</th>
              {user?.role === "admin" && (
                <th className="px-4 py-3 font-medium text-right">Action</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-gray-400">
                  Loading...
                </td>
              </tr>
            ) : data.items.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-gray-400">
                  No grievances match these filters.
                </td>
              </tr>
            ) : (
              data.items.map((g) => (
                <tr key={g._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link
                      to={`/grievance/${g._id}`}
                      className="font-medium text-brand-orange hover:underline"
                    >
                      {g.ticketId}
                    </Link>
                  </td>
                  <td className="px-4 py-3 max-w-xs truncate">{g.title}</td>
                  <td className="px-4 py-3 text-gray-600">{g.submitterDisplay}</td>
                  <td className="px-4 py-3 text-gray-600">{g.category}</td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={g.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={g.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {g.assignedTo?.name || <span className="text-gray-300">Unassigned</span>}
                  </td>
                  {user?.role === "admin" && (
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(g)}
                        disabled={deletingId === g._id}
                        title="Delete ticket"
                        className="inline-flex items-center gap-1.5 text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 px-2.5 py-1.5 rounded-lg disabled:opacity-50"
                      >
                        <Trash2 size={13} /> {deletingId === g._id ? "..." : "Delete"}
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data.pages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
          <span>
            Page {data.page} of {data.pages} &middot; {data.total} total
          </span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={page >= data.pages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
