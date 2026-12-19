import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import CompatibilityGauge from '../../components/CompatibilityGauge';
import SkillBadge from '../../components/SkillBadge';
import {
  Sparkles, Briefcase, FileCheck, CheckCircle2,
  TrendingUp, Award, Compass, ArrowRight, Clock, Building
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [resumeRequired, setResumeRequired] = useState(false);
  const [applications, setApplications] = useState([]);
  const [roadmap, setRoadmap] = useState(null);
  const [roadmapRequired, setRoadmapRequired] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [profRes, recRes, appRes, roadRes] = await Promise.all([
          api.get('/student/profile'),
          api.get('/student/recommendations'),
          api.get('/student/applications'),
          api.get('/student/roadmap')
        ]);
        setProfile(profRes.data.profile);
        setResumeRequired(Boolean(recRes.data.resumeRequired));
        setRecommendations(recRes.data.recommendations?.slice(0, 4) || []);
        setApplications(appRes.data.applications || []);
        setRoadmapRequired(Boolean(roadRes.data.resumeRequired));
        setRoadmap(roadRes.data.roadmap);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Dynamic 4-Factor Readiness Data calculated from actual profile fields
  const skillCount = (profile?.skills || []).length;
  const interestCount = ((profile?.interests || []).length || (profile?.preferred_domains || []).length);
  const projectCount = (profile?.projects || []).length;
  const cgpaVal = parseFloat(profile?.cgpa || 0);
  const eligibilityPct = (cgpaVal >= 8.0 ? 100 : cgpaVal >= 7.0 ? 85 : cgpaVal > 0 ? 60 : 20);

  const readinessData = [
    { subject: 'Skills (50%)', score: Math.min(skillCount * 15, 100), fullMark: 100 },
    { subject: 'Interests (20%)', score: Math.min(interestCount * 30, 100), fullMark: 100 },
    { subject: 'Projects (20%)', score: Math.min(projectCount * 40, 100), fullMark: 100 },
    { subject: 'Eligibility (10%)', score: eligibilityPct, fullMark: 100 },
  ];

  const appStatusCounts = {
    Applied: applications.filter(a => a.status === 'Applied').length,
    'Under Review': applications.filter(a => a.status === 'Under Review').length,
    Shortlisted: applications.filter(a => a.status === 'Shortlisted').length,
    Selected: applications.filter(a => a.status === 'Selected').length,
  };

  const statusBarData = Object.keys(appStatusCounts).map(k => ({ name: k, count: appStatusCounts[k] }));

  return (
    <div className="space-y-8">
      
      {/* Top Banner & Profile Completion */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[11px] font-bold text-teal-300 mb-3 border border-white/10">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{profile?.semester ? `${profile.semester}th Semester` : 'Undergraduate'} {profile?.branch || 'ISE'} Candidate</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.name || 'Student'}!
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              {resumeRequired
                ? 'Upload your PDF resume in the Resume Analyzer to unlock personalized AI internship recommendations.'
                : 'Your AI compatibility engine is actively evaluating live corporate internships against your resume skills and projects.'}
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 flex items-center space-x-4 shrink-0">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-300 font-bold">Profile Strength</div>
              <div className="text-2xl font-black text-white mt-0.5">{profile?.profile_completion_percentage ?? 25}%</div>
              <div className="text-[10px] text-teal-300 font-medium mt-0.5">
                {profile?.resume_url ? 'Verified Academic & Resume Record' : 'Upload Resume to Reach 100%'}
              </div>
            </div>
            <div className="w-12 h-12 rounded-full border-4 border-teal-400 border-t-transparent flex items-center justify-center font-bold text-xs">
              ✓
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{recommendations.length}</div>
            <div className="text-xs font-semibold text-slate-500">Top Matches</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{applications.length}</div>
            <div className="text-xs font-semibold text-slate-500">Applications Submitted</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{profile?.cgpa || 8.85}</div>
            <div className="text-xs font-semibold text-slate-500">Current CGPA</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {roadmapRequired || !profile?.resume_url ? 0 : (roadmap?.progress_percentage ?? 0)}%
            </div>
            <div className="text-xs font-semibold text-slate-500">
              {roadmapRequired || !profile?.resume_url ? 'Roadmap Locked (Upload Resume)' : 'Roadmap Progress'}
            </div>
          </div>
        </div>
      </div>

      {/* Visual Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Radar Chart: 4-Factor AI Readiness */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">4-Factor Profile Readiness</h2>
              <p className="text-xs text-slate-500">Breakdown according to AI matching engine weights</p>
            </div>
            <span className="text-[10px] uppercase font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-200">
              Scikit-Learn TF-IDF
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={readinessData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#cbd5e1" />
                <Radar name="Readiness" dataKey="score" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.4} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Application Pipeline */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Application Pipeline Status</h2>
              <p className="text-xs text-slate-500">Live progression across corporate review stages</p>
            </div>
            <Link to="/student/applications" className="text-xs font-bold text-indigo-600 hover:underline">
              View All →
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusBarData} margin={{ top: 20, right: 20, left: -20, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} allowDecimals={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="count" fill="#0d9488" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Top Recommended Internships Spotlight */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Top Recommended Internships</h2>
            <p className="text-xs text-slate-500">Ranked by real-time multi-factor compatibility</p>
          </div>
          <Link
            to={resumeRequired ? '/student/resume-analyzer' : '/student/recommendations'}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center space-x-1"
          >
            <span>{resumeRequired ? 'Upload Resume First' : 'Explore All Listings'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {resumeRequired ? (
          <div className="p-8 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 text-center space-y-3">
            <FileCheck className="w-10 h-10 text-indigo-600 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">Resume Upload Required for AI Recommendations</h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              To prevent generic matches, InternMatch AI generates internship recommendations only after extracting verified skills, projects, and academic details from your uploaded PDF resume.
            </p>
            <Link
              to="/student/resume-analyzer"
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
            >
              <span>Upload PDF Resume Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations.map(({ internship, match }) => (
            <div
              key={internship.id}
              className="p-5 rounded-2xl border border-slate-200/80 hover:border-indigo-400 hover:shadow-md transition-all flex flex-col justify-between bg-slate-50/50"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                      {internship.domain}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm mt-1.5">{internship.title}</h3>
                    <div className="text-xs text-slate-500 mt-0.5 flex items-center space-x-1">
                      <Building className="w-3.5 h-3.5" />
                      <span>{internship.CompanyProfile?.company_name || 'Partner Company'}</span>
                    </div>
                  </div>
                  <CompatibilityGauge score={match.compatibility_score} size="sm" showLabel={false} />
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(internship.required_skills || []).slice(0, 4).map((skill) => (
                    <SkillBadge
                      key={skill}
                      skill={skill}
                      status={match.matched_skills.includes(skill) ? 'matched' : 'neutral'}
                      size="sm"
                    />
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700">{internship.stipend_amount}</span>
                <Link
                  to={`/student/internships/${internship.id}`}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-colors text-xs"
                >
                  View Details & Apply
                </Link>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

    </div>
  );
}
