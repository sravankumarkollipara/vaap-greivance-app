import React, { useState } from "react";
import { User, Mail, Briefcase, Shield, Lock, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import AppLayout from "../components/AppLayout";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const ROLE_STYLES = {
  employee: "bg-slate-100 text-slate-700",
  hr: "bg-blue-50 text-blue-700",
  manager: "bg-amber-50 text-amber-700",
  admin: "bg-brand-navy/10 text-brand-navy",
};

export default function Profile() {
  const { user } = useAuth();

  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.newPassword.length < 6) {
      setError("New password must be at least 6 characters");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError("New password and confirmation do not match");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/change-password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setSuccess("Your password has been updated successfully.");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Could not update password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <h2 className="text-2xl font-bold text-brand-navy mb-1">My profile</h2>
      <p className="text-gray-500 mb-6">Your account details and security settings.</p>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Account details */}
        <div className="bg-white rounded-xl shadow-card p-6 lg:col-span-1 h-fit">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-full bg-brand-navy/10 flex items-center justify-center text-brand-navy font-bold text-lg">
              {user?.name?.charAt(0)?.toUpperCase() || "?"}
            </div>
            <div>
              <p className="font-semibold text-brand-navy">{user?.name}</p>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                  ROLE_STYLES[user?.role] || ROLE_STYLES.employee
                }`}
              >
                {user?.role}
              </span>
            </div>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex items-start gap-2.5">
              <Mail size={16} className="text-gray-400 mt-0.5" />
              <div>
                <dt className="text-xs text-gray-400">Email</dt>
                <dd className="text-gray-700">{user?.email}</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Briefcase size={16} className="text-gray-400 mt-0.5" />
              <div>
                <dt className="text-xs text-gray-400">Department</dt>
                <dd className="text-gray-700">{user?.department || "—"}</dd>
              </div>
            </div>
            {user?.employeeId && (
              <div className="flex items-start gap-2.5">
                <User size={16} className="text-gray-400 mt-0.5" />
                <div>
                  <dt className="text-xs text-gray-400">Employee ID</dt>
                  <dd className="text-gray-700">{user.employeeId}</dd>
                </div>
              </div>
            )}
            <div className="flex items-start gap-2.5">
              <Shield size={16} className="text-gray-400 mt-0.5" />
              <div>
                <dt className="text-xs text-gray-400">Account status</dt>
                <dd className="text-gray-700">{user?.isApproved ? "Active" : "Pending approval"}</dd>
              </div>
            </div>
          </dl>
        </div>

        {/* Security / change password */}
        <div className="bg-white rounded-xl shadow-card p-6 lg:col-span-2">
          <h3 className="font-semibold text-brand-navy flex items-center gap-2 mb-1">
            <Lock size={18} /> Security
          </h3>
          <p className="text-sm text-gray-500 mb-5">Change your password to keep your account secure.</p>

          {error && (
            <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
              <CheckCircle2 size={16} /> {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Current password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showCurrent ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={form.currentPassword}
                  onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-10 py-2.5 text-sm focus-ring focus:border-brand-orange"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((s) => !s)}
                  tabIndex={-1}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">New password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showNew ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={form.newPassword}
                  onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-10 py-2.5 text-sm focus-ring focus:border-brand-orange"
                  placeholder="At least 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((s) => !s)}
                  tabIndex={-1}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Confirm new password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showNew ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-10 py-2.5 text-sm focus-ring focus:border-brand-orange"
                  placeholder="Re-enter new password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-brand-navy text-white font-semibold px-5 py-2.5 rounded-lg hover:bg-brand-navyDark disabled:opacity-60 text-sm"
            >
              {loading ? "Updating..." : "Update password"}
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
