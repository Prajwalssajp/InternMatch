import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import CompatibilityGauge from '../../components/CompatibilityGauge';
import SkillBadge from '../../components/SkillBadge';
import { Search, Filter, Building, MapPin, Briefcase, Sparkles, CheckCircle2, XCircle, FileUp, ArrowRight } from 'lucide-react';

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState([]);
  const [resumeRequired, setResumeRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('ALL');
  const [workModeFilter, setWorkModeFilter] = useState('ALL');
  const [minMatch, setMinMatch] = useState(0);

  useEffect(() => {
    api.get('/student/recommendations').then(res => {
      setResumeRequired(Boolean(res.data.resumeRequired));
      setRecommendations(res.data.recommendations || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const filtered = recommendations.filter(({ internship, match }) => {
    const matchesSearch = internship.title.toLowerCase().includes(search.toLowerCase()) ||
                          (internship.CompanyProfile?.company_name || '').toLowerCase().includes(search.toLowerCase()) ||
                          (internship.required_skills || []).some(s => s.toLowerCase().includes(search.toLowerCase()));
    const matchesDomain = domainFilter === 'ALL' || internship.domain.toLowerCase().includes(domainFilter.toLowerCase());
    const matchesMode = workModeFilter === 'ALL' || internship.work_mode === workModeFilter;
    const matchesScore = match.compatibility_score >= minMatch;

    return matchesSearch && matchesDomain && matchesMode && matchesScore;
  });

  if (loading) return <div className="text-center py-20 text-xs text-slate-500">Calculating AI recommendations...</div>;

  if (resumeRequired) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-indigo-300 dark:border-indigo-800 p-10 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
            <FileUp className="w-8 h-8" />
          </div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Resume Upload Required</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Upload Your Resume to Unlock AI Recommendations
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
            InternMatch AI does not display generic internship recommendations until your PDF resume has been uploaded and analyzed. Upload your resume to extract your skills, academic eligibility, and project experience for accurate 4-factor matching.
          </p>
          <div className="pt-2">
            <Link
              to="/student/resume-analyzer"
              className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition-all"
            >
              <FileUp className="w-4 h-4" />
              <span>Go to Resume Analyzer</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold mb-2">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Real-Time 4-Factor Matching Active</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">Personalized Internship Recommendations</h1>
        <p className="text-xs text-slate-500 mt-1">
          Recommendations strictly check mandatory eligibility criteria (CGPA & Branch) and rank by AI compatibility.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, company, or skills (e.g. Python, Machine Learning)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="ALL">All Domains</option>
              <option value="AI">AI & Machine Learning</option>
              <option value="Cloud">Cloud Infrastructure</option>
              <option value="Enterprise">Enterprise Web Systems</option>
              <option value="Fintech">Fintech Systems</option>
              <option value="Payment">Payment & Banking</option>
            </select>

            <select
              value={workModeFilter}
              onChange={(e) => setWorkModeFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="ALL">All Work Modes</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
        </div>
      </div>

      {/* Internship Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map(({ internship, match }) => (
          <div
            key={internship.id}
            className={`bg-white rounded-3xl p-6 border transition-all flex flex-col justify-between ${
              match.is_eligible ? 'border-slate-200 hover:border-indigo-400 hover:shadow-lg' : 'border-rose-200 bg-rose-50/20 opacity-80'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                      {internship.domain}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                      {internship.work_mode}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-2">{internship.title}</h3>
                  <div className="text-xs text-slate-500 mt-1 flex items-center space-x-1">
                    <Building className="w-3.5 h-3.5" />
                    <span>{internship.CompanyProfile?.company_name}</span>
                    <span>•</span>
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{internship.location}</span>
                  </div>
                </div>

                <CompatibilityGauge
                  score={match.compatibility_score}
                  size="md"
                  showLabel={true}
                />
              </div>

              {/* Reason Snippet */}
              <p className="text-xs text-slate-600 mt-4 line-clamp-2 leading-relaxed">
                {match.recommendation_reason}
              </p>

              {/* Matched vs Missing Skills Badges */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Skill Breakdown ({match.matched_skills.length} matched / {match.missing_skills.length} missing)
                </div>
                <div className="flex flex-wrap gap-1">
                  {match.matched_skills.map(s => (
                    <SkillBadge key={s} skill={s} status="matched" size="sm" />
                  ))}
                  {match.missing_skills.map(s => (
                    <SkillBadge key={s} skill={s} status="missing" size="sm" />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase">Stipend & Seats</div>
                <div className="text-xs font-bold text-slate-800">
                  {internship.stipend_amount} • {internship.seats} Available Seats
                </div>
              </div>

              <Link
                to={`/student/internships/${internship.id}`}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
              >
                View Match Breakdown & Apply
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
