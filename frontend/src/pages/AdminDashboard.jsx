import React, { useEffect, useState } from "react";
import {
  UserPlus,
  Trash2,
  Download,
  UserCheck,
  UserX,
  Users,
  ClipboardList,
  FolderClock,
  ShieldOff,
  Timer,
  KeyRound,
  X,
  Copy,
  Check,
} from "lucide-react";
import AppLayout from "../components/AppLayout";
import StatCard from "../components/StatCard";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const ROLE_STYLES = {
  employee: "bg-slate-100 text-slate-700",
  hr: "bg-blue-50 text-blue-700",
  manager: "bg-amber-50 text-amber-700",
  admin: "bg-brand-navy/10 text-brand-navy",
};

export default function AdminDashboard() {
  const { user: currentUser } = useAuth();
  const [tab, setTab] = useState("users"); // users | pending | analytics
  const [users, setUsers] = useState([]);
  const [pending, setPending] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actingOn, setActingOn] = useState(null);
  const [exporting, setExporting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
    role: "employee",
  });
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [creating, setCreating] = useState(false);

  const [resetTarget, setResetTarget] = useState(null); // user object being reset
  const [resetCustomPassword, setResetCustomPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetResult, setResetResult] = useState(null); // { message, temporaryPassword }
  const [resetError, setResetError] = useState("");
  const [copied, setCopied] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    const [usersRes, pendingRes, statsRes] = await Promise.all([
      api.get("/auth/users"),
      api.get("/auth/pending"),
      api.get("/dashboard/stats"),
    ]);
    setUsers(usersRes.data);
    setPending(pendingRes.data);
    setStats(statsRes.data);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setCreating(true);
    try {
      await api.post("/auth/staff", form);
      setFormSuccess(`Account created for ${form.name}`);
      setForm({ name: "", email: "", password: "", department: "", role: "employee" });
      loadAll();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not create account");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Delete account for "${name}"? This cannot be undone.`)) return;
    setActingOn(id);
    try {
      await api.delete(`/auth/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Could not delete account");
    } finally {
      setActingOn(null);
    }
  };

  const openResetModal = (u) => {
    setResetTarget(u);
    setResetCustomPassword("");
    setResetResult(null);
    setResetError("");
  };

  const closeResetModal = () => {
    if (resetLoading) return;
    setResetTarget(null);
    setResetCustomPassword("");
    setResetResult(null);
    setResetError("");
    setCopied(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetLoading(true);
    setResetError("");
    try {
      const payload = resetCustomPassword ? { newPassword: resetCustomPassword } : {};
      const { data } = await api.post(`/auth/users/${resetTarget._id}/reset-password`, payload);
      setResetResult(data);
    } catch (err) {
      setResetError(err.response?.data?.message || "Could not reset password");
    } finally {
      setResetLoading(false);
    }
  };

  const handleCopyPassword = () => {
    if (!resetResult?.temporaryPassword) return;
    navigator.clipboard?.writeText(resetResult.temporaryPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleApprove = async (id) => {
    setActingOn(id);
    try {
      await api.patch(`/auth/approve/${id}`);
      setPending((prev) => prev.filter((p) => p._id !== id));
      loadAll();
    } finally {
      setActingOn(null);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm("Reject and delete this registration? This cannot be undone.")) return;
    setActingOn(id);
    try {
      await api.delete(`/auth/pending/${id}`);
      setPending((prev) => prev.filter((p) => p._id !== id));
    } finally {
      setActingOn(null);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const { data } = await api.get("/grievances/export", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([data], { type: "text/csv" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `grievance-tickets-${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Could not export tickets");
    } finally {
      setExporting(false);
    }
  };

  const tabs = [
    { id: "users", label: "User Management", icon: Users },
    { id: "pending", label: `Pending Approvals${pending.length ? ` (${pending.length})` : ""}`, icon: UserCheck },
    { id: "analytics", label: "User Analytics", icon: ClipboardList },
  ];

  return (
    <AppLayout>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-brand-navy mb-1">Admin Dashboard</h2>
          <p className="text-gray-500">
            Manage user accounts, review approvals, view analytics, and export grievance tickets.
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={exporting}
          className="flex items-center gap-2 bg-brand-orange text-white font-semibold px-4 py-2.5 rounded-lg hover:opacity-90 disabled:opacity-60 text-sm"
        >
          <Download size={16} />
          {exporting ? "Exporting..." : "Export Tickets (CSV)"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === id
                ? "border-brand-navy text-brand-navy"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <>
          {tab === "users" && (
            <div className="grid lg:grid-cols-4 gap-6">
              <form
                onSubmit={handleCreateUser}
                className="bg-white rounded-xl shadow-card p-6 space-y-3 lg:col-span-1 h-fit"
              >
                <h3 className="font-semibold text-brand-navy flex items-center gap-2 mb-2">
                  <UserPlus size={18} /> Create user account
                </h3>
                {formError && <p className="text-sm text-red-600">{formError}</p>}
                {formSuccess && <p className="text-sm text-emerald-600">{formSuccess}</p>}
                <input
                  placeholder="Full name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus-ring"
                />
                <input
                  type="email"
                  placeholder="Work email (e.g. name@vaapenergy.com)"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus-ring"
                />
                <input
                  type="password"
                  placeholder="Temporary password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus-ring"
                />
                <input
                  placeholder="Department"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus-ring"
                />
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus-ring"
                >
                  <option value="employee">Employee</option>
                  <option value="hr">HR</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
                <button
                  type="submit"
                  disabled={creating}
                  className="w-full bg-brand-navy text-white font-semibold py-2.5 rounded-lg hover:bg-brand-navyDark disabled:opacity-60"
                >
                  {creating ? "Creating..." : "Create account"}
                </button>
              </form>

              <div className="bg-white rounded-xl shadow-card overflow-hidden lg:col-span-3 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Role</th>
                      <th className="px-4 py-3 font-medium">Department</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium text-right whitespace-nowrap min-w-[180px]">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium">{u.name}</td>
                        <td className="px-4 py-3 text-gray-600">{u.email}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${
                              ROLE_STYLES[u.role] || ROLE_STYLES.employee
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600">{u.department || "—"}</td>
                        <td className="px-4 py-3">
                          {u.isApproved ? (
                            <span className="text-xs text-emerald-700">Active</span>
                          ) : (
                            <span className="text-xs text-amber-600">Pending</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openResetModal(u)}
                              title="Reset password"
                              aria-label="Reset password"
                              className="flex items-center justify-center w-8 h-8 text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg shrink-0"
                            >
                              <KeyRound size={15} />
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u._id, u.name)}
                              disabled={actingOn === u._id || u._id === currentUser?._id}
                              title={
                                u._id === currentUser?._id
                                  ? "You cannot delete your own account"
                                  : "Delete account"
                              }
                              aria-label="Delete account"
                              className="flex items-center justify-center w-8 h-8 text-red-700 bg-red-50 hover:bg-red-100 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "pending" && (
            <div className="bg-white rounded-xl shadow-card overflow-hidden">
              {pending.length === 0 ? (
                <div className="p-10 text-center text-gray-500">
                  <UserCheck className="mx-auto mb-3 text-gray-400" size={32} />
                  No accounts waiting for approval right now.
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Employee ID</th>
                      <th className="px-4 py-3 font-medium">Department</th>
                      <th className="px-4 py-3 font-medium">Requested</th>
                      <th className="px-4 py-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pending.map((p) => (
                      <tr key={p._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium">{p.name}</td>
                        <td className="px-4 py-3 text-gray-600">{p.email}</td>
                        <td className="px-4 py-3 text-gray-600">{p.employeeId || "—"}</td>
                        <td className="px-4 py-3 text-gray-600">{p.department || "—"}</td>
                        <td className="px-4 py-3 text-gray-500">
                          {new Date(p.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleApprove(p._id)}
                              disabled={actingOn === p._id}
                              className="flex items-center gap-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3 py-1.5 rounded-lg disabled:opacity-50"
                            >
                              <UserCheck size={14} /> Approve
                            </button>
                            <button
                              onClick={() => handleReject(p._id)}
                              disabled={actingOn === p._id}
                              className="flex items-center gap-1.5 text-xs font-medium bg-red-50 text-red-700 hover:bg-red-100 px-3 py-1.5 rounded-lg disabled:opacity-50"
                            >
                              <UserX size={14} /> Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === "analytics" && stats && (
            <div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard label="Total grievances" value={stats.totals.total} icon={ClipboardList} accent="navy" />
                <StatCard label="Currently open" value={stats.totals.open} icon={FolderClock} accent="orange" />
                <StatCard label="Submitted anonymously" value={stats.totals.anonymous} icon={ShieldOff} accent="red" />
                <StatCard
                  label="Avg. resolution time"
                  value={stats.avgResolutionDays ? `${stats.avgResolutionDays}d` : "—"}
                  icon={Timer}
                  accent="green"
                />
              </div>
              <div className="grid sm:grid-cols-3 gap-4 mb-6">
                <StatCard label="Total user accounts" value={users.length} icon={Users} accent="navy" />
                <StatCard
                  label="Staff (HR/Manager/Admin)"
                  value={users.filter((u) => u.role !== "employee").length}
                  icon={Users}
                  accent="orange"
                />
                <StatCard
                  label="Pending approvals"
                  value={pending.length}
                  icon={UserCheck}
                  accent="red"
                />
              </div>
              <p className="text-sm text-gray-500">
                For full charts and reporting trends, visit the{" "}
                <a href="/analytics" className="text-brand-navy font-medium underline">
                  Reporting &amp; Analytics
                </a>{" "}
                page.
              </p>
            </div>
          )}
        </>
      )}

      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-sm bg-white rounded-xl shadow-xl p-6 relative">
            <button
              onClick={closeResetModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <h3 className="font-semibold text-brand-navy flex items-center gap-2 mb-1">
              <KeyRound size={18} /> Reset password
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              {resetTarget.name} &middot; <span className="text-gray-400">{resetTarget.email}</span>
            </p>

            {!resetResult ? (
              <form onSubmit={handleResetPassword} className="space-y-3">
                {resetError && <p className="text-sm text-red-600">{resetError}</p>}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    New password (optional)
                  </label>
                  <input
                    type="text"
                    minLength={6}
                    placeholder="Leave blank to auto-generate"
                    value={resetCustomPassword}
                    onChange={(e) => setResetCustomPassword(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus-ring"
                  />
                  <p className="text-[11px] text-gray-400 mt-1">
                    If left blank, a random temporary password is generated. Either way, the
                    user is emailed their new password automatically.
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full bg-brand-navy text-white font-semibold py-2.5 rounded-lg hover:bg-brand-navyDark disabled:opacity-60"
                >
                  {resetLoading ? "Resetting..." : "Reset password"}
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-lg px-3 py-2.5">
                  {resetResult.message}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">
                    Temporary password
                  </label>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono">
                      {resetResult.temporaryPassword}
                    </code>
                    <button
                      onClick={handleCopyPassword}
                      title="Copy to clipboard"
                      className="flex items-center gap-1 text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-2 rounded-lg"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Shown here in case email delivery isn't configured yet — share it securely.
                  </p>
                </div>
                <button
                  onClick={closeResetModal}
                  className="w-full bg-brand-navy text-white font-semibold py-2.5 rounded-lg hover:bg-brand-navyDark"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
