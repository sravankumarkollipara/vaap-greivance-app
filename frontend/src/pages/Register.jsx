import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  IdCard,
  Building2,
  ArrowRight,
  MailCheck,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    employeeId: "",
    department: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pendingMessage, setPendingMessage] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await register(form);
      if (result?.pendingApproval) {
        setPendingMessage(result.message);
      } else {
        navigate("/submit", { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (pendingMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-navy px-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <MailCheck className="text-emerald-600" size={28} />
          </div>
          <h1 className="text-xl font-bold text-brand-navy mb-2">Account created</h1>
          <p className="text-gray-600 mb-6">{pendingMessage}</p>
          <Link to="/login" className="text-brand-orange font-medium hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left — brand / signature panel, mirrors Login for a consistent first impression */}
      <div className="hidden lg:flex lg:w-[44%] relative overflow-hidden bg-brand-navy">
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

        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 600 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <defs>
            <linearGradient id="gridFadeReg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF5A36" stopOpacity="0" />
              <stop offset="100%" stopColor="#FF5A36" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path
            d="M -50 200 L 180 200 L 180 420 L 380 420 L 380 660 L 620 660"
            stroke="url(#gridFadeReg)"
            strokeWidth="2"
            opacity="0.7"
          />
          <path
            d="M -50 760 L 230 760 L 230 520 L 440 520 L 440 280 L 650 280"
            stroke="#3B5BDB"
            strokeWidth="1.5"
            opacity="0.35"
          />
          <circle r="4" fill="#FF5A36">
            <animateMotion dur="7s" repeatCount="indefinite" path="M -50 200 L 180 200 L 180 420 L 380 420 L 380 660 L 620 660" />
          </circle>
          <circle r="3" fill="#7C9CFF">
            <animateMotion dur="9s" repeatCount="indefinite" path="M -50 760 L 230 760 L 230 520 L 440 520 L 440 280 L 650 280" />
          </circle>
          {[
            [180, 420],
            [380, 660],
            [230, 520],
            [440, 280],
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
              <Users size={13} /> Join your colleagues
            </span>
            <h2 className="text-3xl font-extrabold leading-tight mb-4">
              One account,
              <br />
              every concern heard.
            </h2>
            <p className="text-white/60 text-sm leading-relaxed">
              Any email works — company or personal. An admin reviews and approves every new
              account before access is granted, keeping the portal secure for everyone.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/40">
            <ShieldCheck size={15} className="text-white/50" />
            Encrypted access &middot; Admin-approved registration
          </div>
        </div>
      </div>

      {/* Right — form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-sm">
          <div className="flex lg:hidden flex-col items-center mb-8">
            <img src="/logo.png" alt="VAAP Energy" className="w-14 h-14 rounded-xl shadow-sm mb-3" />
            <h1 className="text-lg font-bold text-brand-navy">VAAP Energy</h1>
            <p className="text-sm text-gray-500">Grievance Management Portal</p>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-brand-navy mb-1.5">Create your account</h2>
            <p className="text-sm text-gray-500">
              HR / Manager / Admin accounts are created by your administrator.
            </p>
          </div>

          {error && (
            <div className="mb-5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full name</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  name="name"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Jane Doe"
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2.5 text-sm focus-ring focus:border-brand-orange transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@vaapenergy.com or a personal email"
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2.5 text-sm focus-ring focus:border-brand-orange transition-colors"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1.5">
                Company or personal email both work. Your account needs admin approval before
                you can log in.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Employee ID
                </label>
                <div className="relative">
                  <IdCard size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    name="employeeId"
                    value={form.employeeId}
                    onChange={handleChange}
                    placeholder="Optional"
                    className="w-full border border-gray-300 rounded-lg pl-10 pr-2 py-2.5 text-sm focus-ring focus:border-brand-orange transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Department
                </label>
                <div className="relative">
                  <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    placeholder="Optional"
                    className="w-full border border-gray-300 rounded-lg pl-10 pr-2 py-2.5 text-sm focus-ring focus:border-brand-orange transition-colors"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-10 py-2.5 text-sm focus-ring focus:border-brand-orange transition-colors"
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
              className="w-full group bg-brand-orange hover:bg-brand-orangeDark text-white font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60 flex items-center justify-center gap-2 mt-1"
            >
              {loading ? (
                "Creating account..."
              ) : (
                <>
                  Create account
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

          <p className="text-sm text-center text-gray-500 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-brand-orange font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
