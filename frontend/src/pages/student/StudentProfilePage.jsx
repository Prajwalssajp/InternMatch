import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { User, School, BookOpen, Layers, Check, Plus, Trash2, Save, Sparkles } from 'lucide-react';

export default function StudentProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [newProject, setNewProject] = useState('');

  useEffect(() => {
    api.get('/student/profile').then(res => {
      setProfile(res.data.profile);
      setLoading(false);
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const res = await api.put('/student/profile', profile);
      setProfile(res.data.profile);
      setMsg('Profile updated successfully! AI matching cache refreshed.');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (!newSkill.trim()) return;
    const updated = Array.from(new Set([...(profile.skills || []), newSkill.trim()]));
    setProfile({ ...profile, skills: updated });
    setNewSkill('');
  };

  const removeSkill = (s) => {
    setProfile({ ...profile, skills: (profile.skills || []).filter(item => item !== s) });
  };

  const addProject = () => {
    if (!newProject.trim()) return;
    setProfile({ ...profile, projects: [...(profile.projects || []), newProject.trim()] });
    setNewProject('');
  };

  const removeProject = (index) => {
    setProfile({ ...profile, projects: (profile.projects || []).filter((_, i) => i !== index) });
  };

  if (loading) return <div className="text-center py-20 text-xs text-slate-500">Loading student profile...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Student Profile & Credentials</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Academic credentials, skills inventory, and project portfolio
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-sm transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
        </button>
      </div>

      <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-2xl flex items-center justify-between text-xs text-indigo-900 dark:text-indigo-200">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span><strong>Resume Auto-Sync:</strong> All details, skills, and projects update automatically whenever you upload a resume in the Resume Analyzer.</span>
        </div>
      </div>

      {msg && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs rounded-xl flex items-center space-x-2">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{msg}</span>
        </div>
      )}

      {/* Academic Information */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
          <School className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>Academic Details</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Degree Program</label>
            <input
              type="text"
              value={profile.degree || ''}
              onChange={(e) => setProfile({ ...profile, degree: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Department Branch</label>
            <input
              type="text"
              value={profile.branch || ''}
              onChange={(e) => setProfile({ ...profile, branch: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Current Semester</label>
            <input
              type="number"
              min="1"
              max="8"
              value={profile.semester || 5}
              onChange={(e) => setProfile({ ...profile, semester: parseInt(e.target.value) || 1 })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Current CGPA</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="10"
              value={profile.cgpa || ''}
              onChange={(e) => setProfile({ ...profile, cgpa: parseFloat(e.target.value) || null })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Technical Skills Inventory */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
            <Layers className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Technical Skills Inventory (50% AI Matching Factor)</span>
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">{(profile.skills || []).length} Verified Skills</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {(profile.skills || []).map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                className="ml-1.5 text-indigo-400 hover:text-rose-600 dark:hover:text-rose-400"
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <div className="flex gap-2 pt-2">
          <input
            type="text"
            placeholder="Add new skill (e.g. Docker, TypeScript, PyTorch)..."
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
            className="flex-1 px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="button"
            onClick={addSkill}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Academic & Personal Projects */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
          <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>Key Engineering Projects (20% AI Matching Factor)</span>
        </h2>

        <div className="space-y-2">
          {(profile.projects || []).map((p, index) => (
            <div key={index} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-3 text-xs">
              <span className="text-slate-800 dark:text-slate-200 font-medium">{p}</span>
              <button
                type="button"
                onClick={() => removeProject(index)}
                className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2 pt-2">
          <input
            type="text"
            placeholder="Describe project with key technologies..."
            value={newProject}
            onChange={(e) => setNewProject(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addProject(); } }}
            className="flex-1 px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="button"
            onClick={addProject}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </button>
        </div>
      </div>

    </div>
  );
}
