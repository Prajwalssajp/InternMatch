import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff } from "lucide-react";
import {
  Sparkles,
  AlertCircle,
  User,
  Building2,
  ShieldCheck,
} from "lucide-react";

export default function LoginPage() {
  const { login, switchDemoRole } = useAuth();
  const navigate = useNavigate();
  const [roleTab, setRoleTab] = useState("STUDENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password, roleTab);
      if (user.role === "STUDENT") navigate("/student/dashboard");
      else if (user.role === "COMPANY") navigate("/company/dashboard");
      else if (user.role === "ADMIN") navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = async (type) => {
    await switchDemoRole(type);
    if (type === "STUDENT") navigate("/student/dashboard");
    else if (type === "COMPANY") navigate("/company/dashboard");
    else if (type === "ADMIN") navigate("/admin/dashboard");
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 overflow-hidden bg-slate-950">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{ backgroundImage: "url('/images/auth-bg.jpg')" }}
      ></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,23,42,0.55)_0%,rgba(15,23,42,0.18)_100%)] pointer-events-none"></div>

      <div className="max-w-md w-full mx-auto relative z-10">
        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 text-2xl font-extrabold text-white tracking-tight"
          >
            <span>InternMatch</span>
            <span className="text-teal-300">AI</span>
          </Link>
          <h2 className="text-2xl font-extrabold text-white mt-2">
            Sign in to your account
          </h2>
        </div>

        {/* 1-Click Demo Evaluation Box */}
        <div className="mb-6 p-4 rounded-2xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-md border border-indigo-200/80 shadow-lg">
          <div className="text-xs font-bold text-indigo-900 uppercase tracking-wide flex items-center space-x-1 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>1-Click Project Demonstration Login</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleDemoFill("STUDENT")}
              className="py-1.5 px-2 bg-white hover:bg-indigo-600 hover:text-white rounded-xl border border-indigo-200 text-[11px] font-bold text-indigo-700 transition-all text-center"
            >
              Student
            </button>
            <button
              onClick={() => handleDemoFill("COMPANY")}
              className="py-1.5 px-2 bg-white hover:bg-teal-600 hover:text-white rounded-xl border border-teal-200 text-[11px] font-bold text-teal-700 transition-all text-center"
            >
              Recruiter
            </button>
            <button
              onClick={() => handleDemoFill("ADMIN")}
              className="py-1.5 px-2 bg-white hover:bg-slate-900 hover:text-white rounded-xl border border-slate-300 text-[11px] font-bold text-slate-800 transition-all text-center"
            >
              Admin
            </button>
          </div>
        </div>

        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-8 rounded-3xl border border-white/30 dark:border-slate-800 shadow-2xl">
          {/* Role selector tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl mb-6 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setRoleTab("STUDENT");
                setEmail("prajwal.ise@rvce.edu.in");
                setPassword("Password@123");
              }}
              className={`py-1.5 rounded-lg transition-all ${roleTab === "STUDENT" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500"}`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => {
                setRoleTab("COMPANY");
                setEmail("recruiter@google.com");
                setPassword("Password@123");
              }}
              className={`py-1.5 rounded-lg transition-all ${roleTab === "COMPANY" ? "bg-white text-teal-600 shadow-sm" : "text-slate-500"}`}
            >
              Company
            </button>
            <button
              type="button"
              onClick={() => {
                setRoleTab("ADMIN");
                setEmail("admin@internmatch.ai");
                setPassword("Admin@123");
              }}
              className={`py-1.5 rounded-lg transition-all ${roleTab === "ADMIN" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
            >
              Admin
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 pr-10 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-indigo-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-2.5 px-4 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors shadow-sm disabled:opacity-50"
            >
              {loading ? "Authenticating..." : `Sign In as ${roleTab}`}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500">
            Don't have an account?{" "}
            <Link
              to="/roles"
              className="text-indigo-600 font-bold hover:underline"
            >
              Register here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
