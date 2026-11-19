import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import SkillBadge from '../../components/SkillBadge';
import { BarChart2, BookOpen, ExternalLink, Sparkles, Check, AlertCircle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function SkillGapPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/skill-gap').then(res => {
      setData(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="text-center py-20 text-xs text-slate-500">Analyzing skill gaps against market demand...</div>;

  const gap = data?.gap;
  const chartData = [
    { name: 'Matched Competencies', count: gap?.matched_skills?.length || 0, fill: '#10b981' },
    { name: 'Missing Required Skills', count: gap?.missing_skills?.length || 0, fill: '#f43f5e' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Skill Gap Analysis & Learning Recommendations</h1>
        <p className="text-xs text-slate-500 mt-1">
          Identifies deficiencies between your verified competencies and enterprise tech internship requirements.
        </p>
      </div>

      {/* Visual Gap Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm col-span-2">
          <h2 className="text-sm font-bold text-slate-900 mb-2">Competency Readiness</h2>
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

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
          <div className="text-4xl font-black text-indigo-600">{gap?.match_percentage || 70}%</div>
          <div className="text-xs font-bold text-slate-800 mt-1">Overall Skill Readiness</div>
          <p className="text-[11px] text-slate-500 mt-1">Covering {gap?.matched_skills?.length} of target industry competencies</p>
        </div>
      </div>

      {/* Matched vs Missing Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center space-x-1.5 mb-3">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Verified Skills You Possess ({gap?.matched_skills?.length})</span>
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(gap?.matched_skills || []).map(s => (
              <SkillBadge key={s} skill={s} status="matched" />
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center space-x-1.5 mb-3">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>Missing Skills to Acquire ({gap?.missing_skills?.length})</span>
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(gap?.missing_skills || []).map(s => (
              <SkillBadge key={s} skill={s} status="missing" />
            ))}
          </div>
        </div>
      </div>

      {/* Curated Real Learning Resources */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">Curated Learning Resources</h2>
        </div>
        <p className="text-xs text-slate-500">Official, trusted tutorials and documentation to master your missing skills:</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(gap?.resources || []).map((res, i) => (
            <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full">
                  {res.skill}
                </span>
                <h3 className="text-xs font-bold text-slate-900 mt-2">{res.title}</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Platform: {res.platform}</p>
              </div>

              <a
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center space-x-1 text-xs font-bold text-indigo-600 hover:text-indigo-800"
              >
                <span>Access Course / Guide</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
