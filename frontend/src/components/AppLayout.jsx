import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, Link } from "react-router-dom";
import {
  FilePlus2,
  ListChecks,
  LayoutDashboard,
  BarChart3,
  LogOut,
  Menu,
  X,
  UserCog,
  Settings,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const employeeLinks = [
  { to: "/submit", label: "Submit Grievance", icon: FilePlus2 },
  { to: "/track", label: "Track My Grievances", icon: ListChecks },
];

const staffLinks = [
  { to: "/dashboard", label: "HR Dashboard", icon: LayoutDashboard },
  { to: "/analytics", label: "Reporting & Analytics", icon: BarChart3 },
];

export default function AppLayout({ children }) {
  const { user, logout, isStaff } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const links = [...(isStaff ? staffLinks : []), ...employeeLinks];

  useEffect(() => {
    if (user?.role === "admin") {
      api
        .get("/auth/pending")
        .then(({ data }) => setPendingCount(data.length))
        .catch(() => {});
    }
  }, [user?.role]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex bg-[#F5F6FA]">
      {/* Sidebar */}
      <aside
        className={`fixed lg:static z-40 inset-y-0 left-0 w-64 bg-brand-navy text-white transform transition-transform duration-200
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 flex flex-col`}
      >
        <div className="flex items-center gap-2 px-5 h-16 border-b border-white/10">
          <img src="/logo.png" alt="VAAP Energy" className="w-8 h-8 rounded-md" />
          <div className="leading-tight">
            <p className="font-bold text-sm tracking-wide">VAAP ENERGY</p>
            <p className="text-[11px] text-white/60">Grievance Portal</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={() => setMobileOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`
              }
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

          {user?.role === "admin" && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`
              }
              onClick={() => setMobileOpen(false)}
            >
              <UserCog size={18} />
              <span className="flex-1">Admin Dashboard</span>
              {pendingCount > 0 && (
                <span className="bg-brand-orange text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                  {pendingCount}
                </span>
              )}
            </NavLink>
          )}
        </nav>

        <div className="px-4 py-4 border-t border-white/10">
          <Link
            to="/profile"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between gap-2 mb-3 group rounded-lg -mx-1 px-1 py-1 hover:bg-white/5 transition-colors"
          >
            <div className="min-w-0">
              <div className="text-sm font-medium truncate">{user?.name}</div>
              <div className="text-xs text-white/50 capitalize">{user?.role}</div>
            </div>
            <Settings size={15} className="text-white/40 group-hover:text-white/80 shrink-0" />
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-white/70 hover:text-white focus-ring"
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-4 lg:px-8 sticky top-0 z-20">
          <button className="lg:hidden mr-3" onClick={() => setMobileOpen(true)}>
            <Menu size={22} className="text-brand-navy" />
          </button>
          <h1 className="font-semibold text-brand-navy">Employee Grievance Management System</h1>
        </header>
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
