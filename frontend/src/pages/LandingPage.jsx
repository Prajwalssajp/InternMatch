import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles, ArrowRight, CheckCircle2, User, Building2,
  Brain, Target, Award, ShieldCheck, Zap, BookOpen, Layers, FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { switchDemoRole } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      
      {/* Top Banner for College Project */}
      <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white text-xs py-2 px-4 text-center font-medium">
        <span className="bg-indigo-500/30 text-indigo-200 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mr-2">ISE Project</span>
        5th-Semester Information Science and Engineering Mini-Project – Developed by Team of 4
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32 bg-white border-b border-slate-200">
        <div className="absolute inset-0 bg-[radial-gradient(#e0e7ff_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-60 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold mb-6 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Next-Generation Career Matching Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              AI-Based Internship <br />
              <span className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-teal-500 bg-clip-text text-transparent">
                Recommendation & Allocation
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed">
              InternMatch AI connects ambitious students with high-growth tech internships using intelligent NLP resume parsing, multi-factor compatibility scoring, and quota-constrained company allocation.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/roles"
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 flex items-center space-x-2 transition-all hover:scale-105"
              >
                <span>Launch Matching Engine</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm border border-slate-200 shadow-sm transition-all"
              >
                Sign In to Portal
              </Link>
            </div>

            {/* Quick Demo Launch Bar */}
            <div className="mt-12 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 max-w-xl mx-auto">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">⚡ Instant Demonstration Logins</div>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  onClick={async () => { await switchDemoRole('STUDENT'); navigate('/student/dashboard'); }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Student Portal (Prajwal)</span>
                </button>
                <button
                  onClick={async () => { await switchDemoRole('COMPANY'); navigate('/company/dashboard'); }}
                  className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Company Portal (Google)</span>
                </button>
                <button
                  onClick={async () => { await switchDemoRole('ADMIN'); navigate('/admin/dashboard'); }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center space-x-1.5 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Portal</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4-Factor Matching Formula Display */}
      <section className="py-16 bg-slate-100/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Core AI Algorithm</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">4-Factor Weighted Matching Formula</h2>
            <p className="text-sm text-slate-600 mt-2">Every recommendation and candidate rank is computed rigorously through our multi-attribute AI scoring equation:</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-50 rounded-bl-full -z-0"></div>
              <div className="relative z-10">
                <span className="text-2xl font-black text-indigo-600">50%</span>
                <h3 className="font-bold text-slate-800 mt-2 text-base">Skill Compatibility</h3>
                <p className="text-xs text-slate-500 mt-1">Exact and normalized NLP matching between student verified skills and required competencies.</p>
              </div>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-teal-50 rounded-bl-full -z-0"></div>
              <div className="relative z-10">
                <span className="text-2xl font-black text-teal-600">20%</span>
                <h3 className="font-bold text-slate-800 mt-2 text-base">Domain & Interest</h3>
                <p className="text-xs text-slate-500 mt-1">TF-IDF Vectorizer with Cosine Similarity comparing candidate domains with internship focus.</p>
              </div>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-50 rounded-bl-full -z-0"></div>
              <div className="relative z-10">
                <span className="text-2xl font-black text-indigo-600">20%</span>
                <h3 className="font-bold text-slate-800 mt-2 text-base">Project Experience</h3>
                <p className="text-xs text-slate-500 mt-1">Semantic overlap between academic projects, practical implementations, and job requirements.</p>
              </div>
            </div>

            <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-amber-50 rounded-bl-full -z-0"></div>
              <div className="relative z-10">
                <span className="text-2xl font-black text-amber-600">10%</span>
                <h3 className="font-bold text-slate-800 mt-2 text-base">Eligibility Cutoff</h3>
                <p className="text-xs text-slate-500 mt-1">Strict branch validation and CGPA margin above mandatory minimum criteria.</p>
              </div>
            </div>
          </div>

          <div className="mt-8 p-4 bg-indigo-900 text-indigo-100 rounded-2xl text-center font-mono text-xs max-w-2xl mx-auto shadow-md">
            Compatibility Score = (Skill × 0.50) + (Interest × 0.20) + (Project × 0.20) + (Eligibility × 0.10)
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600">Workflow</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-1">How InternMatch AI Works</h2>
            <p className="text-sm text-slate-600 mt-2">A seamless pipeline for both students seeking internships and recruiters allocating seats.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mx-auto mb-6 shadow-md shadow-indigo-500/20">
                <FileText className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">1. Resume Analysis</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Upload your PDF resume. PyMuPDF and NLP entity recognition extract verified skills, education, semester, and projects automatically.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white flex items-center justify-center mx-auto mb-6 shadow-md shadow-teal-500/20">
                <Brain className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">2. Intelligent Matching</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                The AI service computes compatibility scores, highlights matched vs missing skills, and constructs a personalized learning roadmap.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-800 text-white flex items-center justify-center mx-auto mb-6 shadow-md shadow-indigo-800/20">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">3. Quota Allocation</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Companies review ranked candidate pools and trigger the seat-constrained allocation engine to finalize hires with zero overbooking.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">IM</div>
            <span className="text-white font-bold text-sm">InternMatch AI</span>
            <span className="text-slate-500">| 5th-Semester ISE Mini-Project</span>
          </div>
          <div>
            Tech Stack: React • Tailwind CSS • Node.js • Express • MySQL • Python AI Service • PyMuPDF
          </div>
        </div>
      </footer>
    </div>
  );
}
