import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import CompatibilityGauge from '../../components/CompatibilityGauge';
import SkillBadge from '../../components/SkillBadge';
import {
  Building, MapPin, Calendar, Users, Award, ShieldAlert,
  CheckCircle2, ArrowLeft, Send
} from 'lucide-react';

export default function InternshipDetailsPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/student/internships/${id}`).then(res => {
      setData(res.data);
      setApplied(res.data.applied);
      setLoading(false);
    });
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    setError('');
    try {
      await api.post(`/student/internships/${id}/apply`);
      setApplied(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-xs text-slate-500">Loading internship match details...</div>;
  if (!data) return <div className="text-center py-20 text-xs text-slate-500">Internship not found.</div>;

  const { internship, matchResult } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/student/recommendations" className="inline-flex items-center space-x-1 text-xs font-bold text-indigo-600 hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Recommendations</span>
      </Link>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl">
          {error}
        </div>
      )}

      {/* Main Header Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start justify-between gap-6">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
            {internship.domain}
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">{internship.title}</h1>
          <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
            <span className="font-semibold text-slate-800 flex items-center space-x-1">
              <Building className="w-4 h-4 text-slate-400" />
              <span>{internship.CompanyProfile?.company_name}</span>
            </span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>{internship.location} ({internship.work_mode})</span>
            </span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>{internship.duration_weeks} Weeks</span>
            </span>
          </div>
        </div>

        {matchResult && (
          <div className="shrink-0 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center">
            <CompatibilityGauge score={matchResult.compatibility_score} size="lg" />
          </div>
        )}
      </div>

      {/* 4-Factor Matching Breakdown Panel */}
      {data.resumeRequired ? (
        <div className="bg-amber-50 dark:bg-amber-950/40 p-6 rounded-3xl border border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-amber-900 dark:text-amber-200">Resume Required for AI Compatibility Score</h2>
            <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
              Upload your PDF resume in the Resume Analyzer to unlock your 4-factor match breakdown for this role.
            </p>
          </div>
          <Link
            to="/student/resume-analyzer"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shrink-0"
          >
            Upload Resume →
          </Link>
        </div>
      ) : matchResult && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            AI 4-Factor Compatibility Breakdown
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="text-lg font-black text-indigo-600">{matchResult.skill_score}%</div>
              <div className="text-[11px] font-bold text-slate-700 mt-0.5">Skill Match (50%)</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{matchResult.matched_skills.length} matched</div>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="text-lg font-black text-teal-600">{matchResult.interest_score}%</div>
              <div className="text-[11px] font-bold text-slate-700 mt-0.5">Interest/Domain (20%)</div>
              <div className="text-[10px] text-slate-400 mt-0.5">TF-IDF Cosine</div>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="text-lg font-black text-indigo-600">{matchResult.project_score}%</div>
              <div className="text-[11px] font-bold text-slate-700 mt-0.5">Projects (20%)</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Semantic Overlap</div>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
              <div className={`text-lg font-black ${matchResult.is_eligible ? 'text-emerald-600' : 'text-rose-600'}`}>
                {matchResult.eligibility_score}%
              </div>
              <div className="text-[11px] font-bold text-slate-700 mt-0.5">Eligibility (10%)</div>
              <div className={`text-[10px] mt-0.5 ${matchResult.is_eligible ? 'text-slate-400' : 'text-rose-600 font-semibold'}`}>
                {matchResult.is_eligible
                  ? `CGPA ≥ ${internship.min_cgpa} • Sem ≥ ${internship.min_semester || 5}`
                  : (matchResult.eligibility_reason || `CGPA ≥ ${internship.min_cgpa}`)}
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
            <strong className="text-slate-800">Recommendation Explanation:</strong> {matchResult.recommendation_reason}
          </p>
        </div>
      )}

      {/* Role Description & Requirements */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">Role Overview</h2>
          <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">{internship.description}</p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">Required Technical Skills</h2>
          <div className="flex flex-wrap gap-1.5">
            {(internship.required_skills || []).map(skill => (
              <SkillBadge
                key={skill}
                skill={skill}
                status={matchResult?.matched_skills?.includes(skill) ? 'matched' : 'missing'}
              />
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">Stipend Offering</div>
            <div className="text-base font-extrabold text-slate-900">{internship.stipend_amount}</div>
          </div>

          {applied ? (
            <div className="px-5 py-2.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200 flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Application Submitted</span>
            </div>
          ) : (
            <button
              onClick={handleApply}
              disabled={applying || (matchResult && !matchResult.is_eligible)}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center space-x-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{applying ? 'Submitting Application...' : 'Apply for this Internship'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
