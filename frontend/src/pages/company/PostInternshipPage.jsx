import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { PlusCircle, Briefcase, CheckCircle2, AlertCircle } from 'lucide-react';

export default function PostInternshipPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    domain: 'Artificial Intelligence',
    description: '',
    required_skills: '',
    min_cgpa: 7.5,
    eligible_branches: 'Information Science and Engineering, Computer Science',
    min_semester: 5,
    seats: 2,
    duration_weeks: 12,
    stipend_amount: 'Rs. 35,000 / month',
    work_mode: 'Hybrid',
    location: 'Bangalore, India'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/company/internships', formData);
      navigate('/company/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to post internship');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Post an Internship Opportunity</h1>
        <p className="text-xs text-slate-500 mt-1">
          Specify technical skill requirements and eligibility cutoffs for automatic 4-factor AI candidate scoring.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5 text-xs">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Internship Title</label>
          <input
            type="text"
            required
            placeholder="e.g. Distributed Systems & Cloud Infrastructure Intern"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Technical Domain</label>
            <select
              value={formData.domain}
              onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 bg-white"
            >
              <option value="Artificial Intelligence">Artificial Intelligence & ML</option>
              <option value="Cloud Infrastructure">Cloud Infrastructure & DevOps</option>
              <option value="Enterprise Web Systems">Enterprise Full Stack</option>
              <option value="Fintech Systems">Fintech & High-Throughput Systems</option>
              <option value="Data Analytics">Data Science & Analytics</option>
              <option value="Cybersecurity">Cybersecurity & Defense</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Work Mode</label>
            <select
              value={formData.work_mode}
              onChange={(e) => setFormData({ ...formData, work_mode: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 bg-white"
            >
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Required Skills (Comma separated)</label>
          <input
            type="text"
            required
            placeholder="Python, SQL, Machine Learning, Docker, Git"
            value={formData.required_skills}
            onChange={(e) => setFormData({ ...formData, required_skills: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500"
          />
          <span className="text-[10px] text-slate-400 mt-1 block">
            Used by NLP parser to compute the 50% Skill Matching factor.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Available Seats (Quota)</label>
            <input
              type="number"
              min="1"
              value={formData.seats}
              onChange={(e) => setFormData({ ...formData, seats: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Minimum CGPA Cutoff</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={formData.min_cgpa}
              onChange={(e) => setFormData({ ...formData, min_cgpa: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Duration (Weeks)</label>
            <input
              type="number"
              value={formData.duration_weeks}
              onChange={(e) => setFormData({ ...formData, duration_weeks: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Stipend Offering</label>
            <input
              type="text"
              value={formData.stipend_amount}
              onChange={(e) => setFormData({ ...formData, stipend_amount: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Office Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Job Description & Responsibilities</label>
          <textarea
            rows={4}
            required
            placeholder="Describe the engineering role, responsibilities, and practical work scope..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 leading-relaxed"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-md transition-all text-xs disabled:opacity-50"
        >
          {loading ? 'Publishing Listing...' : 'Publish Internship to Student Marketplace'}
        </button>
      </form>
    </div>
  );
}
