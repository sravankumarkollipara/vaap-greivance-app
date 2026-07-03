import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      const dest =
        location.state?.from?.pathname ||
        (["hr", "manager", "admin"].includes(user.role) ? "/dashboard" : "/submit");
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left — brand / signature panel */}
      <div className="hidden lg:flex lg:w-[46%] relative overflow-hidden bg-brand-navy">
        {/* Circuit / grid signature */}
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.16]"
          viewBox="0 0 600 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          {Array.from({ length: 14 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 70} x2="600" y2={i * 70} stroke="#FFFFFF" strokeWidth="1" />
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 70} y1="0" x2={i * 70} y2="900" stroke="#FFFFFF" strokeWidth="1" />
          ))}
        </svg>

        {/* Animated transmission paths */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 600 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <defs>
            <linearGradient id="gridFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF5A36" stopOpacity="0" />
              <stop offset="100%" stopColor="#FF5A36" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path
            d="M -50 680 L 140 680 L 140 460 L 320 460 L 320 220 L 560 220"
            stroke="url(#gridFade)"
            strokeWidth="2"
            opacity="0.7"
          />
          <path
            d="M -50 320 L 210 320 L 210 600 L 420 600 L 420 800 L 650 800"
            stroke="#3B5BDB"
            strokeWidth="1.5"
            opacity="0.35"
          />
          <circle r="4" fill="#FF5A36">
            <animateMotion dur="6s" repeatCount="indefinite" path="M -50 680 L 140 680 L 140 460 L 320 460 L 320 220 L 560 220" />
          </circle>
          <circle r="3" fill="#7C9CFF">
            <animateMotion dur="8s" repeatCount="indefinite" path="M -50 320 L 210 320 L 210 600 L 420 600 L 420 800 L 650 800" />
          </circle>
          {[
            [140, 680],
            [320, 460],
            [210, 320],
            [420, 600],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="3.5" fill="#FFFFFF" opacity="0.5" />
          ))}
        </svg>

        <div className="relative z-10 flex flex-col justify-between h-full w-full px-12 py-12 text-white">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="VAAP Energy" className="w-10 h-10 rounded-lg shadow-lg" />
            <div className="leading-tight">
              <p className="font-bold tracking-wide text-sm">VAAP ENERGY</p>
              <p className="text-[11px] text-white/50">Grievance Management Portal</p>
            </div>
          </div>

          <div className="max-w-sm">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-brand-orange uppercase mb-4">
              <Zap size={13} className="fill-brand-orange" /> Powering fair resolution
            </span>
            <h2 className="text-3xl font-extrabold leading-tight mb-4">
              Every concern routed,
              <br />
              tracked, and resolved.
            </h2>
            <p className="text-white/60 text-sm leading-relaxed">
              A single, secure channel connecting employees with HR, management, and leadership —
              built so nothing raised ever goes unanswered.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/40">
            <ShieldCheck size={15} className="text-white/50" />
            Encrypted access &middot; Role-based confidentiality
          </div>
        </div>
      </div>

      {/* Right — form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="flex lg:hidden flex-col items-center mb-8">
            <img src="/logo.png" alt="VAAP Energy" className="w-14 h-14 rounded-xl shadow-sm mb-3" />
            <h1 className="text-lg font-bold text-brand-navy">VAAP Energy</h1>
            <p className="text-sm text-gray-500">Grievance Management Portal</p>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-brand-navy mb-1.5">Welcome back</h2>
            <p className="text-sm text-gray-500">Sign in to continue to your dashboard.</p>
          </div>

          {error && (
            <div className="mb-5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2.5 text-sm focus-ring focus:border-brand-orange transition-colors"
                  placeholder="you@vaapenergy.com"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-gray-700">Password</label>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-10 py-2.5 text-sm focus-ring focus:border-brand-orange transition-colors"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  tabIndex={-1}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full group bg-brand-navy hover:bg-brand-navyDark text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                "Signing in..."
              ) : (
                <>
                  Sign In
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

          <p className="text-sm text-center text-gray-500 mt-7">
            New employee?{" "}
            <Link to="/register" className="text-brand-orange font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
