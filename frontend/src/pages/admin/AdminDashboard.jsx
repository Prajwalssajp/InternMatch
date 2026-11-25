import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  ShieldCheck, Users, Briefcase, FileCheck, Trash2,
  CheckCircle2, AlertCircle, LayoutDashboard, Database, Server,
  Sparkles, ArrowRight, Check
} from 'lucide-react';

export default function AdminDashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [internships, setInternships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Derive active tab from location.hash, default to 'overview'
  const getTabFromHash = (hash) => {
    const clean = (hash || '').replace('#', '');
    if (['overview', 'users', 'internships', 'applications'].includes(clean)) {
      return clean;
    }
    return 'overview';
  };

  const [activeTab, setActiveTab] = useState(getTabFromHash(location.hash));

  useEffect(() => {
    setActiveTab(getTabFromHash(location.hash));
  }, [location.hash]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    navigate(`/admin/dashboard#${tab}`);
  };

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [statsRes, usersRes, internRes, appRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/users'),
          api.get('/admin/internships'),
          api.get('/admin/applications')
        ]);
        setStats(statsRes.data.stats);
        setUsers(usersRes.data.users || []);
        setInternships(internRes.data.internships || []);
        setApplications(appRes.data.applications || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(users.filter(u => u.id !== id));
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to delete user');
    }
  };

  const handleDeleteInternship = async (id) => {
    if (!window.confirm('Are you sure you want to delete this internship listing?')) return;
    try {
      await api.delete(`/admin/internships/${id}`);
      setInternships(internships.filter(i => i.id !== id));
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to delete internship');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold mb-2">
          <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
          <span>Platform Administrator Governance</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">InternMatch AI Governance & Moderation</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Audit student and recruiter accounts, moderate internship postings, and track applications.</p>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div onClick={() => handleTabChange('users')} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center cursor-pointer hover:border-indigo-400 transition-colors">
          <div className="text-2xl font-black text-slate-900 dark:text-white">{stats?.totalUsers || 0}</div>
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Users</div>
        </div>
        <div onClick={() => handleTabChange('users')} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center cursor-pointer hover:border-indigo-400 transition-colors">
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{stats?.totalStudents || 0}</div>
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Registered Students</div>
        </div>
        <div onClick={() => handleTabChange('users')} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center cursor-pointer hover:border-indigo-400 transition-colors">
          <div className="text-2xl font-black text-teal-600 dark:text-teal-400">{stats?.totalCompanies || 0}</div>
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Partner Companies</div>
        </div>
        <div onClick={() => handleTabChange('internships')} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center cursor-pointer hover:border-indigo-400 transition-colors">
          <div className="text-2xl font-black text-purple-600 dark:text-purple-400">{stats?.totalInternships || 0}</div>
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Live Internships</div>
        </div>
        <div onClick={() => handleTabChange('applications')} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-center cursor-pointer hover:border-indigo-400 transition-colors">
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{stats?.totalApplications || 0}</div>
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Applications Handled</div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex border-b border-slate-100 dark:border-slate-800 gap-4 text-xs font-bold overflow-x-auto">
          <button
            onClick={() => handleTabChange('overview')}
            className={`pb-3 flex items-center space-x-1.5 ${activeTab === 'overview' ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Platform Overview</span>
          </button>
          <button
            onClick={() => handleTabChange('users')}
            className={`pb-3 flex items-center space-x-1.5 ${activeTab === 'users' ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <Users className="w-4 h-4" />
            <span>User Management ({users.length})</span>
          </button>
          <button
            onClick={() => handleTabChange('internships')}
            className={`pb-3 flex items-center space-x-1.5 ${activeTab === 'internships' ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <Database className="w-4 h-4" />
            <span>Listing Moderation ({internships.length})</span>
          </button>
          <button
            onClick={() => handleTabChange('applications')}
            className={`pb-3 flex items-center space-x-1.5 ${activeTab === 'applications' ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            <FileCheck className="w-4 h-4" />
            <span>Application Audit ({applications.length})</span>
          </button>
        </div>

        {/* Tab 1: Platform Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Microservices Health */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Microservices Health</span>
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                    <span className="flex items-center space-x-1.5">
                      <Server className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Node.js API Gateway</span>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-bold text-[10px]">Online :5000</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                    <span className="flex items-center space-x-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>Python PyMuPDF & ML AI</span>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-bold text-[10px]">Active :5001</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                    <span className="flex items-center space-x-1.5">
                      <Database className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                      <span>Relational Store</span>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 font-bold text-[10px]">Active</span>
                  </div>
                </div>
              </div>

              {/* Quick Admin Actions */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Quick Moderation Controls</span>
                <div className="space-y-2">
                  <button
                    onClick={() => handleTabChange('users')}
                    className="w-full py-2 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-xs font-semibold text-slate-800 dark:text-slate-200 rounded-xl flex items-center justify-between transition-colors shadow-sm"
                  >
                    <span>Manage Registered Users ({users.length})</span>
                    <ArrowRight className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  </button>
                  <button
                    onClick={() => handleTabChange('internships')}
                    className="w-full py-2 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-xs font-semibold text-slate-800 dark:text-slate-200 rounded-xl flex items-center justify-between transition-colors shadow-sm"
                  >
                    <span>Moderate Internship Listings ({internships.length})</span>
                    <ArrowRight className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  </button>
                  <button
                    onClick={() => handleTabChange('applications')}
                    className="w-full py-2 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-xs font-semibold text-slate-800 dark:text-slate-200 rounded-xl flex items-center justify-between transition-colors shadow-sm"
                  >
                    <span>Inspect Candidate Applications ({applications.length})</span>
                    <ArrowRight className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  </button>
                </div>
              </div>

              {/* Architecture Info */}
              <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">Matching Engine Architecture</span>
                <p className="text-xs text-indigo-950/80 dark:text-indigo-200/80 leading-relaxed">
                  The weighted multi-factor recommendation pipeline (50% Skills, 20% Interests, 20% Projects, 10% Eligibility) ensures objective, quota-compliant allocation.
                </p>
                <div className="pt-2 text-[11px] font-bold text-teal-700 dark:text-teal-400 flex items-center space-x-1">
                  <Check className="w-3.5 h-3.5" />
                  <span>PyMuPDF parsing active</span>
                </div>
              </div>

            </div>

            {/* Recent Applications Feed */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Recent Platform Applications ({applications.slice(0, 5).length} of {applications.length})
                </h3>
                <button
                  onClick={() => handleTabChange('applications')}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-bold uppercase">
                    <tr>
                      <th className="py-2.5 px-3">Student Name</th>
                      <th className="py-2.5 px-3">Target Internship</th>
                      <th className="py-2.5 px-3">Company</th>
                      <th className="py-2.5 px-3">Compatibility</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                    {applications.slice(0, 5).map(a => (
                      <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{a.StudentProfile?.User?.name || 'Student Candidate'}</td>
                        <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{a.Internship?.title}</td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{a.Internship?.CompanyProfile?.company_name}</td>
                        <td className="py-2.5 px-3 font-bold text-indigo-600 dark:text-indigo-400">{a.compatibility_score}%</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            a.status === 'Selected' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400' :
                            a.status === 'Shortlisted' ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-400' :
                            'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}>
                            {a.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: User Management */}
        {activeTab === 'users' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-bold uppercase">
                <tr>
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Affiliation / Branch</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{u.name}</td>
                    <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">{u.email}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        u.role === 'ADMIN' ? 'bg-slate-900 text-white dark:bg-slate-700' :
                        u.role === 'COMPANY' ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-400' :
                        'bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-400'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                      {u.StudentProfile?.branch || u.StudentProfile?.college || u.CompanyProfile?.company_name || 'System Admin'}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {u.role !== 'ADMIN' && (
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 transition-colors"
                          title="Delete User"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Listing Moderation */}
        {activeTab === 'internships' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-bold uppercase">
                <tr>
                  <th className="py-2.5 px-3">Title</th>
                  <th className="py-2.5 px-3">Company</th>
                  <th className="py-2.5 px-3">Domain</th>
                  <th className="py-2.5 px-3">Seats</th>
                  <th className="py-2.5 px-3 text-right">Moderate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {internships.map(i => (
                  <tr key={i.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{i.title}</td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{i.CompanyProfile?.company_name}</td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{i.domain}</td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{i.seats} Seats</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => handleDeleteInternship(i.id)}
                        className="px-2 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-400 dark:hover:bg-rose-900/60 rounded-lg text-[10px] font-bold transition-colors"
                      >
                        Remove Listing
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Application Audit */}
        {activeTab === 'applications' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 font-bold uppercase">
                <tr>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Target Internship</th>
                  <th className="py-2.5 px-3">Company</th>
                  <th className="py-2.5 px-3">Compatibility</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {applications.map(a => (
                  <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">{a.StudentProfile?.User?.name || 'Student Candidate'}</td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">{a.Internship?.title}</td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{a.Internship?.CompanyProfile?.company_name}</td>
                    <td className="py-2.5 px-3 font-bold text-indigo-600 dark:text-indigo-400">{a.compatibility_score}%</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        a.status === 'Selected' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400' :
                        a.status === 'Shortlisted' ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-400' :
                        'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}>
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
