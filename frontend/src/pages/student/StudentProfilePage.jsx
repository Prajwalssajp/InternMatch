import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  School, BookOpen, Layers, Check, Plus, Trash2, Save,
  Sparkles, Heart, ShieldCheck, MapPin, CheckCircle2, AlertCircle
} from 'lucide-react';

const SUGGESTED_INTERESTS = [
  'Artificial Intelligence',
  'Machine Learning',
  'Cloud Systems',
  'Full Stack Development',
  'Data Science & Analytics',
  'Cybersecurity',
  'DevOps & Site Reliability',
  'Enterprise Software',
  'Fintech Systems',
  'Mobile App Development'
];

export default function StudentProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [newProject, setNewProject] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [newLocation, setNewLocation] = useState('');

  useEffect(() => {
    api.get('/student/profile').then(res => {
      setProfile(res.data.profile);
      setLoading(false);
    });
  }, []);

  const persistProfile = async (updatedProfile, customMsg = 'Profile saved & AI recommendations updated!') => {
    setSaving(true);
    setMsg('');
    try {
      const payload = {
        ...updatedProfile,
        preferred_domains: updatedProfile.interests || []
      };
      const res = await api.put('/student/profile', payload);
      setProfile(res.data.profile);
      setMsg(customMsg);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await persistProfile(profile, 'Profile updated successfully! AI matching factors refreshed.');
  };

  const addSkill = async () => {
    if (!newSkill.trim()) return;
    const updated = Array.from(new Set([...(profile.skills || []), newSkill.trim()]));
    const nextProfile = { ...profile, skills: updated };
    setProfile(nextProfile);
    setNewSkill('');
    await persistProfile(nextProfile, `Added skill "${newSkill.trim()}" and refreshed AI matching!`);
  };

  const removeSkill = async (s) => {
    const nextProfile = { ...profile, skills: (profile.skills || []).filter(item => item !== s) };
    setProfile(nextProfile);
    await persistProfile(nextProfile, 'Skill removed & AI matching refreshed.');
  };

  const addInterest = async (value = newInterest) => {
    const clean = value.trim();
    if (!clean) return;
    const updated = Array.from(new Set([...(profile.interests || []), clean]));
    const nextProfile = { ...profile, interests: updated, preferred_domains: updated };
    setProfile(nextProfile);
    if (value === newInterest) setNewInterest('');
    await persistProfile(nextProfile, `Added interest "${clean}" and refreshed AI matching!`);
  };

  const removeInterest = async (interest) => {
    const updated = (profile.interests || []).filter(item => item !== interest);
    const nextProfile = { ...profile, interests: updated, preferred_domains: updated };
    setProfile(nextProfile);
    await persistProfile(nextProfile, 'Interest removed & AI matching refreshed.');
  };

  const addLocation = async () => {
    const clean = newLocation.trim();
    if (!clean) return;
    const updated = Array.from(new Set([...(profile.preferred_locations || []), clean]));
    const nextProfile = { ...profile, preferred_locations: updated };
    setProfile(nextProfile);
    setNewLocation('');
    await persistProfile(nextProfile, `Added preferred location "${clean}" and refreshed AI matching!`);
  };

  const removeLocation = async (loc) => {
    const nextProfile = {
      ...profile,
      preferred_locations: (profile.preferred_locations || []).filter(item => item !== loc)
    };
    setProfile(nextProfile);
    await persistProfile(nextProfile, 'Location preference updated.');
  };

  const addProject = async () => {
    if (!newProject.trim()) return;
    const clean = newProject.trim();
    const nextProfile = { ...profile, projects: [...(profile.projects || []), clean] };
    setProfile(nextProfile);
    setNewProject('');
    await persistProfile(nextProfile, 'Added project and refreshed AI matching!');
  };

  const removeProject = async (index) => {
    const nextProfile = { ...profile, projects: (profile.projects || []).filter((_, i) => i !== index) };
    setProfile(nextProfile);
    await persistProfile(nextProfile, 'Project removed & AI matching refreshed.');
  };

  if (loading) return <div className="text-center py-20 text-xs text-slate-500">Loading student profile...</div>;

  const cgpaVal = parseFloat(profile?.cgpa || 0);
  const eligibilityChecks = [
    {
      label: 'Standard CGPA Cutoff (>= 7.0)',
      passed: cgpaVal >= 7.0,
      detail: `Current CGPA: ${cgpaVal || 'Not set'}`
    },
    {
      label: 'Mid-Tier Corporate Cutoff (>= 7.5 CGPA)',
      passed: cgpaVal >= 7.5,
      detail: cgpaVal >= 7.5 ? 'Meets Infosys, Razorpay & Zerodha cutoffs' : 'Requires CGPA >= 7.5 for mid-tier roles'
    },
    {
      label: 'Premium Product Tier (>= 8.0 CGPA)',
      passed: cgpaVal >= 8.0,
      detail: cgpaVal >= 8.0 ? 'Qualifies for Google Cloud & Microsoft roles' : 'Requires CGPA >= 8.0 for top product roles'
    },
    {
      label: 'Honor Roll Tier (>= 8.5 CGPA)',
      passed: cgpaVal >= 8.5,
      detail: cgpaVal >= 8.5 ? 'Meets all internship CGPA thresholds' : 'Update CGPA as semester results release'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Student Profile & Credentials</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Academic credentials, eligibility standing, domain interests, skills inventory, and project portfolio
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
          <span><strong>Resume Auto-Sync:</strong> Academic details, skills, interests, and projects update automatically whenever you upload a resume in the Resume Analyzer.</span>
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

      {/* Eligibility Standing & Preferences (10% AI Matching Factor) */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Eligibility Criteria & Location Preferences (10% AI Matching Factor)</span>
          </h2>
          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
            cgpaVal >= 7.0
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
          }`}>
            {cgpaVal >= 7.0 ? 'CGPA Eligible for Campus Internships' : 'Update CGPA in Academic Details'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {eligibilityChecks.map((chk) => (
            <div
              key={chk.label}
              className={`p-3 rounded-2xl border flex items-start space-x-2.5 text-xs ${
                chk.passed
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-900'
                  : 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200/80 dark:border-rose-900'
              }`}
            >
              {chk.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-bold text-slate-800 dark:text-slate-200">{chk.label}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{chk.detail}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 space-y-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5">
            <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Preferred Internship Locations</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {(profile.preferred_locations || []).length === 0 ? (
              <span className="text-xs text-slate-400 dark:text-slate-500 italic">No preferred locations added yet.</span>
            ) : (profile.preferred_locations || []).map((loc) => (
              <span
                key={loc}
                className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
              >
                <span>{loc}</span>
                <button
                  type="button"
                  onClick={() => removeLocation(loc)}
                  className="ml-1.5 text-emerald-500 hover:text-rose-600"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add preferred city or mode (e.g. Bangalore, Remote, Hyderabad)..."
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addLocation(); } }}
              className="flex-1 px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="button"
              onClick={addLocation}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interests & Career Domains (20% AI Matching Factor) */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-2">
            <Heart className="w-4 h-4 text-rose-500" />
            <span>Interests & Preferred Domains (20% AI Matching Factor)</span>
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">{(profile.interests || []).length} Selected</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {(profile.interests || []).length === 0 ? (
            <span className="text-xs text-slate-400 dark:text-slate-500 italic">No interests selected yet — upload your resume in Resume Analyzer or add interests below.</span>
          ) : (profile.interests || []).map((interest) => (
            <span
              key={interest}
              className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800"
            >
              <span>{interest}</span>
              <button
                type="button"
                onClick={() => removeInterest(interest)}
                className="ml-1.5 text-teal-500 hover:text-rose-600 dark:hover:text-rose-400"
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Add career interest or domain (e.g. Cloud Native, Generative AI)..."
            value={newInterest}
            onChange={(e) => setNewInterest(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addInterest(); } }}
            className="flex-1 px-3 py-2 text-xs border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="button"
            onClick={() => addInterest()}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl flex items-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>

        <div>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            Quick Add Popular Domains
          </span>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_INTERESTS.filter(item => !(profile.interests || []).includes(item)).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => addInterest(item)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/50 text-slate-600 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 border border-slate-200 dark:border-slate-700 transition-colors"
              >
                + {item}
              </button>
            ))}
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
          {(profile.skills || []).length === 0 ? (
            <span className="text-xs text-slate-400 dark:text-slate-500 italic">No skills added yet — upload your PDF resume in Resume Analyzer to extract your skills automatically.</span>
          ) : (profile.skills || []).map((skill) => (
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
          {(profile.projects || []).length === 0 ? (
            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500 italic">
              No projects listed yet — upload your resume in Resume Analyzer or add projects below.
            </div>
          ) : (profile.projects || []).map((p, index) => (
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
