import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Compass, CheckSquare, Square, ExternalLink, Sparkles } from 'lucide-react';

export default function RoadmapPage() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/roadmap').then(res => {
      setRoadmap(res.data.roadmap);
      setLoading(false);
    });
  }, []);

  const toggleWeek = async (weekNum) => {
    try {
      const res = await api.post('/student/roadmap/toggle-week', { weekNumber: weekNum });
      setRoadmap(res.data.roadmap);
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <div className="text-center py-20 text-xs text-slate-500">Generating personalized roadmap...</div>;

  const data = roadmap?.roadmap_data || {};
  const weeks = data.weeks || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-bold mb-2">
          <Compass className="w-3.5 h-3.5" />
          <span>4-Week Structured ISE Learning Path</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">Personalized Learning Roadmap</h1>
        <p className="text-xs text-slate-500 mt-1">
          Targeted curriculum crafted to bridge your specific skill gaps and optimize candidate compatibility for upcoming interviews.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-800">
          <span>Overall Roadmap Completion</span>
          <span className="text-indigo-600">{roadmap?.progress_percentage || 0}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-600 to-teal-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${roadmap?.progress_percentage || 0}%` }}
          ></div>
        </div>
      </div>

      {/* 4 Weeks Timeline */}
      <div className="space-y-4">
        {weeks.map((week) => (
          <div
            key={week.week}
            className={`bg-white rounded-3xl p-6 border transition-all ${
              week.completed ? 'border-emerald-300 bg-emerald-50/10' : 'border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start space-x-4">
                <button
                  onClick={() => toggleWeek(week.week)}
                  className="mt-0.5 text-indigo-600 hover:scale-110 transition-transform"
                >
                  {week.completed ? (
                    <CheckSquare className="w-6 h-6 text-emerald-600" />
                  ) : (
                    <Square className="w-6 h-6 text-slate-400" />
                  )}
                </button>
                <div>
                  <h3 className={`text-base font-bold ${week.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {week.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">{week.description}</p>

                  <div className="mt-3 space-y-1">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Key Milestones:</div>
                    <div className="text-xs font-semibold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                      🎯 {week.milestone}
                    </div>
                  </div>
                </div>
              </div>

              <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider shrink-0 ${
                week.completed ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
              }`}>
                {week.completed ? 'Completed' : 'In Progress'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
