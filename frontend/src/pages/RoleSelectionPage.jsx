import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Building2, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RoleSelectionPage() {
  const { switchDemoRole } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
        style={{ backgroundImage: "url('/images/auth-bg.jpg')" }}
      ></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,23,42,0.55)_0%,rgba(15,23,42,0.18)_100%)] pointer-events-none"></div>

      <div className="max-w-4xl mx-auto w-full relative z-10">
        <div className="text-center mb-10">
          <Link to="/" className="inline-block text-2xl font-extrabold text-white tracking-tight">
            InternMatch <span className="text-teal-300">AI</span>
          </Link>
          <h2 className="text-3xl font-extrabold text-white mt-3">Select Your Workspace</h2>
          <p className="text-sm text-slate-300 mt-1">Choose the appropriate portal to continue to your dashboard</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Student */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-xl hover:border-indigo-500 transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <User className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Student Portal</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Upload your resume, discover AI-tailored tech internships, identify skill gaps, and track applications.
              </p>
            </div>
            <div className="mt-6 space-y-2">
              <Link
                to="/register/student"
                className="w-full block py-2.5 px-4 text-center text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors shadow-sm"
              >
                Register as Student
              </Link>
              <button
                onClick={() => { switchDemoRole('STUDENT'); navigate('/student/dashboard'); }}
                className="w-full py-2 px-4 text-center text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
              >
                ⚡ 1-Click Demo Login
              </button>
            </div>
          </div>

          {/* Company */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-xl hover:border-teal-500 transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Building2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Company Portal</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Post internships, view AI-ranked applicant pools, review resumes, and run the seat-constrained allocation engine.
              </p>
            </div>
            <div className="mt-6 space-y-2">
              <Link
                to="/register/company"
                className="w-full block py-2.5 px-4 text-center text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl transition-colors shadow-sm"
              >
                Register as Recruiter
              </Link>
              <button
                onClick={() => { switchDemoRole('COMPANY'); navigate('/company/dashboard'); }}
                className="w-full py-2 px-4 text-center text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-xl transition-colors"
              >
                ⚡ 1-Click Demo Login
              </button>
            </div>
          </div>

          {/* Admin */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-xl hover:border-slate-800 transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Admin Portal</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Monitor platform health, manage students and companies, moderate listings, and audit internship allocations.
              </p>
            </div>
            <div className="mt-6 space-y-2">
              <Link
                to="/login"
                className="w-full block py-2.5 px-4 text-center text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 rounded-xl transition-colors shadow-sm"
              >
                Admin Sign In
              </Link>
              <button
                onClick={() => { switchDemoRole('ADMIN'); navigate('/admin/dashboard'); }}
                className="w-full py-2 px-4 text-center text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                ⚡ 1-Click Demo Login
              </button>
            </div>
          </div>

        </div>

        <div className="mt-8 text-center">
          <Link to="/login" className="text-xs text-slate-200 hover:text-teal-300 font-semibold">
            Already have an account? Sign In here →
          </Link>
        </div>
      </div>
    </div>
  );
}
