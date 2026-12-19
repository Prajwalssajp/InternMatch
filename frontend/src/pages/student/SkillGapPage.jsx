import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import SkillBadge from '../../components/SkillBadge';
import {
  BarChart2, BookOpen, ExternalLink, Sparkles, Check, AlertCircle,
  UploadCloud, RefreshCw, Compass, ArrowRight, Target, Briefcase,
  Layers, CheckCircle2, Award
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function SkillGapPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState('');
  const [selectedTarget, setSelectedTarget] = useState('recommended'); // 'recommended', 'all', or internship_id
  const [selectedDomain, setSelectedDomain] = useState('all');
  const fileInputRef = useRef(null);

  const fetchSkillGap = async (targetId = selectedTarget, domain = selectedDomain) => {
    setLoading(true);
    try {
      let query = '';
      if (targetId === 'recommended') {
        query = '?mode=recommended';
      } else if (targetId === 'all') {
        query = domain !== 'all' ? `?domain=${encodeURIComponent(domain)}` : '?mode=all';
      } else {
        query = `?internship_id=${targetId}`;
      }

      const res = await api.get(`/student/skill-gap${query}`);
      setData(res.data);
    } catch (err) {
      console.error('Failed to load skill gap:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkillGap(selectedTarget, selectedDomain);
  }, [selectedTarget, selectedDomain]);

  // Handle Quick Resume Upload from this page
  const handleQuickResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('resume', file);
    setUploadingResume(true);
    setUploadSuccessMsg('');

    try {
      const res = await api.post('/student/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadSuccessMsg(`Resume successfully uploaded! Detected ${res.data.extractedData?.skills?.length || 0} skills.`);
      // Refresh skill gap data with newly parsed resume skills
      await fetchSkillGap(selectedTarget, selectedDomain);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to upload and parse resume');
    } finally {
      setUploadingResume(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 dark:text-slate-400">Analyzing your resume skills against industry requirements...</p>
      </div>
    );
  }

  if (data?.resumeRequired) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <input
          type="file"
          ref={fileInputRef}
          accept="application/pdf"
          onChange={handleQuickResumeUpload}
          className="hidden"
        />
        <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-indigo-300 dark:border-indigo-800 p-10 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
            <UploadCloud className="w-8 h-8" />
          </div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Skill Gap Analysis Locked</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Upload Your Resume to Unlock Skill Gap Analysis
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
            Skill Gap Analysis compares the actual skills extracted from your PDF resume against live corporate requirements. Upload your resume first to view matched skills, missing competencies, and curated learning resources.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingResume}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition-all"
            >
              <UploadCloud className="w-4 h-4" />
              <span>{uploadingResume ? 'Analyzing Resume...' : 'Upload PDF Resume Now'}</span>
            </button>
            <Link
              to="/student/resume-analyzer"
              className="inline-flex items-center space-x-2 px-5 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition-all"
            >
              <span>Go to Resume Analyzer</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const gap = data?.gap;
  const resumeInfo = data?.resume_info;
  const targetInfo = data?.target_info;
  const internships = data?.available_internships || [];
  const domains = data?.available_domains || [];

  const matchedCount = gap?.matched_skills?.length || 0;
  const missingCount = gap?.missing_skills?.length || 0;
  const matchPct = gap?.match_percentage || 0;

  const chartData = [
    { name: 'Matched Competencies', count: matchedCount, fill: '#10b981' },
    { name: 'Missing Required Skills', count: missingCount, fill: '#f43f5e' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Resume Competency & Market Deficiency Evaluator</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Skill Gap Analysis & Learning Recommendations</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Evaluates your uploaded resume skills against live corporate tech requirements and generates personalized learning plans.
          </p>
        </div>

        {/* Quick Upload or Sync CTA */}
        <div className="flex items-center space-x-2 shrink-0">
          <input
            type="file"
            ref={fileInputRef}
            accept="application/pdf"
            onChange={handleQuickResumeUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingResume}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-colors"
          >
            <UploadCloud className="w-4 h-4" />
            <span>{uploadingResume ? 'Analyzing Resume...' : 'Upload New Resume'}</span>
          </button>
          <button
            onClick={() => fetchSkillGap(selectedTarget, selectedDomain)}
            className="p-2 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl transition-colors"
            title="Refresh Analysis"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Resume Sync Notification */}
      {uploadSuccessMsg && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-center space-x-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{uploadSuccessMsg}</span>
        </div>
      )}

      {/* Active Resume Status Card */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-teal-300 font-bold shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-teal-300 flex items-center space-x-1">
              <span>ACTIVE RESUME PROFILE</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            </div>
            <div className="text-sm font-extrabold mt-0.5">
              {resumeInfo?.candidate_name || 'Student Candidate'} • {data?.student_skills?.length || 0} Verified Skills Extracted
            </div>
          </div>
        </div>
        <Link
          to="/student/resume-analyzer"
          className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors flex items-center space-x-1 shrink-0"
        >
          <span>View Resume Analyzer</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Interactive Role & Domain Target Selector */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center space-x-1.5">
              <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Target Role & Benchmark Selection</span>
            </h2>
            <p className="text-xs text-slate-800 dark:text-slate-200 font-semibold mt-1">
              Comparing against: <span className="text-indigo-600 dark:text-indigo-400 font-bold">{targetInfo?.title}</span> ({targetInfo?.company})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => { setSelectedTarget('recommended'); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedTarget === 'recommended'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              🌟 Top AI Recommendation
            </button>
            <button
              onClick={() => { setSelectedTarget('all'); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedTarget === 'all'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              📊 Market Benchmark
            </button>
          </div>
        </div>

        {/* Dropdown Selectors for Specific Internship or Domain */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              Compare with Specific Corporate Internship:
            </label>
            <select
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white"
            >
              <option value="recommended">Top AI Recommended Match</option>
              <option value="all">Market Benchmark (All Live Openings)</option>
              <optgroup label="Live Corporate Internships">
                {internships.map(intern => (
                  <option key={intern.id} value={intern.id}>
                    {intern.title} – {intern.company_name} ({intern.required_skills?.length || 0} skills)
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              Filter by Engineering Domain Track:
            </label>
            <select
              value={selectedDomain}
              onChange={(e) => {
                setSelectedDomain(e.target.value);
                if (selectedTarget !== 'all') setSelectedTarget('all');
              }}
              className="w-full px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white"
            >
              <option value="all">All Tech Domains Aggregate</option>
              {domains.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Visual Gap Overview Metrics & Chart */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Horizontal Bar Chart */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <BarChart2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Competency Readiness Overview</span>
            </h2>
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">
              {matchedCount} of {targetInfo?.total_required || (matchedCount + missingCount)} Skills Satisfied
            </span>
          </div>

          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 5 }}>
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fontWeight: 600 }} width={140} />
                <Tooltip />
                <Bar dataKey="count" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Readiness Gauge / Status Card */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center text-center">
          <div className="text-4xl font-black text-indigo-600 dark:text-indigo-400">{matchPct}%</div>
          <div className="text-xs font-bold text-slate-800 dark:text-white mt-1">Overall Skill Readiness</div>
          <span className={`mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
            matchPct >= 80 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400' :
            matchPct >= 60 ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300' :
            'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400'
          }`}>
            {gap?.readiness_label || 'Evaluated'}
          </span>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
            Resume covers {matchedCount} of {targetInfo?.total_required || (matchedCount + missingCount)} target skills
          </p>
        </div>
      </div>

      {/* Matched vs Missing Skills Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Matched Skills */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center space-x-1.5">
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Resume Skills Matching Target Role ({matchedCount})</span>
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
              Verified
            </span>
          </div>

          {matchedCount === 0 ? (
            <p className="text-xs text-slate-400 italic">No direct overlap with this role's specific requirements.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {(gap?.matched_skills || []).map(s => (
                <SkillBadge key={s} skill={s} status="matched" />
              ))}
            </div>
          )}
        </div>

        {/* Missing Skills */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center space-x-1.5">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>Missing Skills to Acquire ({missingCount})</span>
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400">
              Action Required
            </span>
          </div>

          {missingCount === 0 ? (
            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center space-x-2">
              <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Congratulations! Your resume covers 100% of the required competencies for this position.</span>
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {(gap?.missing_skills || []).map(s => (
                <SkillBadge key={s} skill={s} status="missing" />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Your Other Resume Strengths (All Extra Skills Detected in Resume) */}
      {gap?.other_skills && gap.other_skills.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center space-x-1.5">
              <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Your Additional Resume Strengths ({gap.other_skills.length})</span>
            </h2>
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">Bonus Candidate Advantage</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            These verified competencies from your resume add strong transferable value beyond the base requirements:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {gap.other_skills.map(s => (
              <span
                key={s}
                className="px-2.5 py-1 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Curated Real Learning Resources & Practical Action Plan */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Curated Learning Recommendations & Hands-On Projects</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tailored tutorials, hands-on portfolio project ideas, and resources to bridge your missing skills:
              </p>
            </div>
          </div>

          <Link
            to="/student/roadmap"
            className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-sm transition-colors shrink-0"
          >
            <Compass className="w-4 h-4" />
            <span>Open 4-Week Roadmap</span>
          </Link>
        </div>

        {missingCount === 0 ? (
          <div className="p-6 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 text-center space-y-2">
            <Sparkles className="w-8 h-8 text-indigo-600 dark:text-indigo-400 mx-auto" />
            <h3 className="text-sm font-bold text-indigo-900 dark:text-indigo-200">Zero Skill Deficiencies Found!</h3>
            <p className="text-xs text-indigo-950/80 dark:text-indigo-300/80 max-w-lg mx-auto">
              Your resume fully matches all technical competencies required for this role. You are in prime position to apply immediately.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(gap?.resources || []).map((res, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">
                      {res.skill}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">
                      Est. {res.estimated_time || '1–2 Weeks'}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 dark:text-white mt-2.5">{res.title}</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Platform: {res.platform}</p>

                  {/* Practice Project Idea */}
                  {res.project_idea && (
                    <div className="mt-2.5 p-2 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 text-[11px] text-slate-700 dark:text-slate-300">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">💡 Mini Project Idea: </span>
                      <span>{res.project_idea}</span>
                    </div>
                  )}
                </div>

                <a
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center space-x-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <span>Access Tutorial & Reference Guide</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
