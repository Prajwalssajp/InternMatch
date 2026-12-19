import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Compass, CheckSquare, Square, RefreshCw,
  ArrowLeft, CheckCircle2, Shuffle, Award, FileUp, ArrowRight, Sparkles
} from 'lucide-react';

export default function RoadmapPage() {
  const [roadmap, setRoadmap] = useState(null);
  const [resumeRequired, setResumeRequired] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionMode, setActionMode] = useState(null); // 'resync' | 'another' | null
  const [notice, setNotice] = useState('');

  const loadRoadmap = async () => {
    try {
      const res = await api.get('/student/roadmap');
      setResumeRequired(Boolean(res.data.resumeRequired));
      setRoadmap(res.data.roadmap);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoadmap();
  }, []);

  const toggleWeek = async (weekNum) => {
    try {
      const res = await api.post('/student/roadmap/toggle-week', { weekNumber: weekNum });
      setRoadmap(res.data.roadmap);
    } catch (e) {
      console.error(e);
    }
  };

  const handleRegenerate = async (mode = 'resync') => {
    setActionMode(mode);
    setNotice('');
    try {
      const res = await api.post('/student/roadmap/regenerate', { mode });
      setRoadmap(res.data.roadmap);
      setNotice(
        res.data.message ||
          (mode === 'another'
            ? 'Generated another personalized 4-week learning roadmap!'
            : 'Roadmap synced and updated with your latest profile & resume skills!')
      );
    } catch (e) {
      console.error(e);
      alert('Failed to update roadmap');
    } finally {
      setActionMode(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-500 dark:text-slate-400">Crafting personalized 4-week learning roadmap from your resume...</p>
      </div>
    );
  }

  if (resumeRequired || !roadmap) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-teal-300 dark:border-teal-800 p-10 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-teal-50 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto">
            <Compass className="w-8 h-8" />
          </div>
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Resume Upload Required</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Upload Your Resume to Generate a Learning Roadmap
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
            Your 4-week Personalized Learning Roadmap is generated directly from the missing skills found in your uploaded PDF resume. Please upload your resume first to unlock your tailored learning path.
          </p>
          <div className="pt-2">
            <Link
              to="/student/resume-analyzer"
              className="inline-flex items-center space-x-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-md transition-all"
            >
              <FileUp className="w-4 h-4" />
              <span>Upload PDF Resume</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const data = roadmap?.roadmap_data || {};
  const weeks = data.weeks || [];
  const missingSkills = roadmap?.missing_skills || [];
  const progress = roadmap?.progress_percentage || 0;
  const isAllCompleted = weeks.length > 0 && progress === 100;
  const hasAnyCompleted = weeks.some(w => w.completed);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300 text-xs font-bold mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>4-Week Structured Learning Path</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Personalized Learning Roadmap</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Targeted curriculum crafted to bridge your specific resume skill gaps and optimize candidate compatibility for upcoming interviews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to="/student/skill-gap"
            className="px-3 py-2 text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors flex items-center space-x-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Skill Gap Analysis</span>
          </Link>

          <button
            onClick={() => handleRegenerate('another')}
            disabled={actionMode !== null}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-colors disabled:opacity-60"
          >
            <Shuffle className={`w-3.5 h-3.5 ${actionMode === 'another' ? 'animate-spin' : ''}`} />
            <span>{actionMode === 'another' ? 'Generating...' : 'Get Another Roadmap'}</span>
          </button>

          <button
            onClick={() => handleRegenerate('resync')}
            disabled={actionMode !== null}
            className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${actionMode === 'resync' ? 'animate-spin' : ''}`} />
            <span>
              {actionMode === 'resync'
                ? 'Updating...'
                : 'Re-Sync with Latest Resume'}
            </span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-center space-x-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Celebratory Sync Banner when Roadmap Completed */}
      {isAllCompleted && (
        <div className="p-5 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-3">
            <Award className="w-7 h-7 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-extrabold">All 4 Weeks Completed! Ready to Update Your Profile</h3>
              <p className="text-xs text-emerald-50 mt-0.5">
                Click <strong>Re-Sync with Latest Resume</strong> to add {missingSkills.join(', ')} to your verified profile skills & advance to your next skill gaps, or get another roadmap track.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={() => handleRegenerate('resync')}
              disabled={actionMode !== null}
              className="px-3.5 py-2 bg-white text-emerald-800 hover:bg-emerald-50 rounded-xl text-xs font-extrabold transition-colors shadow-sm"
            >
              Sync Mastered Skills →
            </button>
            <button
              onClick={() => handleRegenerate('another')}
              disabled={actionMode !== null}
              className="px-3.5 py-2 bg-emerald-800/60 hover:bg-emerald-800 text-white border border-white/25 rounded-xl text-xs font-bold transition-colors"
            >
              Get Another Roadmap
            </button>
          </div>
        </div>
      )}

      {/* Target Competencies Pill Container */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Targeted Skill Gaps from Resume
          </span>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {missingSkills.length === 0 ? (
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
                ✓ No critical skill gaps! Focus on advanced optimization and mock interviews.
              </span>
            ) : (
              missingSkills.map(s => (
                <span
                  key={s}
                  className="px-2.5 py-1 text-xs font-bold rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900"
                >
                  Bridge: {s}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="text-right shrink-0">
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">Curriculum Domain</span>
          <div className="text-xs font-bold text-slate-800 dark:text-white mt-0.5">
            {data.domain || 'Information Science & Cloud Systems'}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-white">
          <span>Overall Roadmap Completion</span>
          <span className="text-indigo-600 dark:text-indigo-400">{progress}%</span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-600 to-teal-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* 4 Weeks Timeline */}
      <div className="space-y-4">
        {weeks.map((week) => (
          <div
            key={week.week}
            className={`bg-white dark:bg-slate-900 rounded-3xl p-6 border transition-all ${
              week.completed
                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/20 dark:bg-emerald-950/20'
                : 'border-slate-200 dark:border-slate-800 shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start space-x-4">
                <button
                  onClick={() => toggleWeek(week.week)}
                  className="mt-0.5 text-indigo-600 dark:text-indigo-400 hover:scale-110 transition-transform"
                  title="Toggle completion"
                >
                  {week.completed ? (
                    <CheckSquare className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Square className="w-6 h-6 text-slate-400 dark:text-slate-600" />
                  )}
                </button>
                <div>
                  <h3 className={`text-base font-bold ${
                    week.completed
                      ? 'line-through text-slate-400 dark:text-slate-500'
                      : 'text-slate-900 dark:text-white'
                  }`}>
                    {week.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{week.description}</p>

                  <div className="mt-3 space-y-1">
                    <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Key Milestones:</div>
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                      🎯 {week.milestone}
                    </div>
                  </div>
                </div>
              </div>

              <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider shrink-0 ${
                week.completed
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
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
