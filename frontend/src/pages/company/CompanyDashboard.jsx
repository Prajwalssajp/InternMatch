import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import {
  Building2, Users, Briefcase, CheckCircle2,
  PlusCircle, ArrowRight, Eye, Sparkles, TrendingUp
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function CompanyDashboard() {
  const [profile, setProfile] = useState(null);
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profRes, internRes] = await Promise.all([
          api.get('/company/profile'),
          api.get('/company/internships')
        ]);
        setProfile(profRes.data.profile);
        setInternships(internRes.data.internships || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="text-center py-20 text-xs text-slate-500">Loading recruiter dashboard...</div>;

  const totalSeats = internships.reduce((sum, i) => sum + (i.seats || 0), 0);
  const totalApps = internships.reduce((sum, i) => sum + ((i.Applications || []).length), 0);
  const confirmedAllocations = internships.reduce((sum, i) => sum + ((i.Allocations || []).filter(a => a.status === 'CONFIRMED').length), 0);

  const chartData = internships.slice(0, 5).map(i => ({
    name: i.title.substring(0, 18) + '...',
    applicants: (i.Applications || []).length,
    seats: i.seats
  }));

  return (
    <div className="space-y-8">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-950 via-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-[11px] font-bold text-teal-300 mb-3 border border-teal-500/30">
            <Building2 className="w-3.5 h-3.5" />
            <span>Corporate Recruiter Hub</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {profile?.company_name || 'Enterprise Recruiter'} Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
            {profile?.industry} • {profile?.location} • AI Matching & Quota Candidate Allocation Engine
          </p>
        </div>

        <Link
          to="/company/post-internship"
          className="px-5 py-3 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center space-x-2 shadow-lg shadow-teal-500/20 transition-all shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Post New Internship</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{internships.length}</div>
            <div className="text-xs font-semibold text-slate-500">Active Listings</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{totalApps}</div>
            <div className="text-xs font-semibold text-slate-500">Total Applicants</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{totalSeats}</div>
            <div className="text-xs font-semibold text-slate-500">Available Quota Seats</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">{confirmedAllocations}</div>
            <div className="text-xs font-semibold text-slate-500">Confirmed Hires</div>
          </div>
        </div>
      </div>

      {/* Recruitment Pipeline Chart */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 mb-1">Applicant Volume vs Quota Seats</h2>
        <p className="text-xs text-slate-500 mb-4">Tracking candidate demand per posted position</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: -20, bottom: 5 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="applicants" fill="#4f46e5" radius={[6, 6, 0, 0]} name="Applicants" />
              <Bar dataKey="seats" fill="#0d9488" radius={[6, 6, 0, 0]} name="Available Seats" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Posted Internships Table */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900">Your Internship Openings</h2>
          <span className="text-xs text-slate-500">{internships.length} Active Positions</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-y border-slate-100">
              <tr>
                <th className="py-3 px-4">Internship Title</th>
                <th className="py-3 px-4">Domain</th>
                <th className="py-3 px-4">Seats</th>
                <th className="py-3 px-4">Applicants</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
              {internships.map((intern) => (
                <tr key={intern.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-bold text-slate-900">{intern.title}</td>
                  <td className="py-3 px-4">{intern.domain}</td>
                  <td className="py-3 px-4">{intern.seats} Seats</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold">
                      {(intern.Applications || []).length} Candidates
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                      {intern.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <Link
                      to={`/company/candidate-ranking?internship=${intern.id}`}
                      className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg transition-colors inline-block"
                    >
                      Rank Applicants
                    </Link>
                    <Link
                      to={`/company/allocation?internship=${intern.id}`}
                      className="px-3 py-1 bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold rounded-lg transition-colors inline-block"
                    >
                      Run Allocation
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
