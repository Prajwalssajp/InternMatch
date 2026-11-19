import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { ShieldCheck, Users, Briefcase, FileCheck, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [internships, setInternships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');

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

  if (loading) return <div className="text-center py-20 text-xs text-slate-500">Loading admin oversight...</div>;

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Platform Administrator Governance</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">InternMatch AI Governance & Moderation</h1>
        <p className="text-xs text-slate-500 mt-1">Audit student and recruiter accounts, moderate internship postings, and track applications.</p>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
          <div className="text-2xl font-black text-slate-900">{stats?.totalUsers || 0}</div>
          <div className="text-[11px] font-bold text-slate-500">Total Users</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
          <div className="text-2xl font-black text-indigo-600">{stats?.totalStudents || 0}</div>
          <div className="text-[11px] font-bold text-slate-500">Registered Students</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
          <div className="text-2xl font-black text-teal-600">{stats?.totalCompanies || 0}</div>
          <div className="text-[11px] font-bold text-slate-500">Partner Companies</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
          <div className="text-2xl font-black text-purple-600">{stats?.totalInternships || 0}</div>
          <div className="text-[11px] font-bold text-slate-500">Live Internships</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center">
          <div className="text-2xl font-black text-emerald-600">{stats?.totalApplications || 0}</div>
          <div className="text-[11px] font-bold text-slate-500">Applications Handled</div>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex border-b border-slate-100 gap-4 text-xs font-bold">
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-3 ${activeTab === 'users' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500'}`}
          >
            User Management ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('internships')}
            className={`pb-3 ${activeTab === 'internships' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500'}`}
          >
            Listing Moderation ({internships.length})
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`pb-3 ${activeTab === 'applications' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500'}`}
          >
            Application Audit ({applications.length})
          </button>
        </div>

        {activeTab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase">
                <tr>
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Affiliation / College</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{u.name}</td>
                    <td className="py-2.5 px-3 text-slate-500">{u.email}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        u.role === 'ADMIN' ? 'bg-slate-900 text-white' :
                        u.role === 'COMPANY' ? 'bg-teal-50 text-teal-800' :
                        'bg-indigo-50 text-indigo-800'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {u.StudentProfile?.college || u.CompanyProfile?.company_name || 'System Admin'}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      {u.role !== 'ADMIN' && (
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="text-slate-400 hover:text-rose-600 p-1"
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

        {activeTab === 'internships' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase">
                <tr>
                  <th className="py-2.5 px-3">Title</th>
                  <th className="py-2.5 px-3">Company</th>
                  <th className="py-2.5 px-3">Domain</th>
                  <th className="py-2.5 px-3">Seats</th>
                  <th className="py-2.5 px-3 text-right">Moderate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {internships.map(i => (
                  <tr key={i.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{i.title}</td>
                    <td className="py-2.5 px-3">{i.CompanyProfile?.company_name}</td>
                    <td className="py-2.5 px-3">{i.domain}</td>
                    <td className="py-2.5 px-3">{i.seats} Seats</td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => handleDeleteInternship(i.id)}
                        className="px-2 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg text-[10px] font-bold"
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

        {activeTab === 'applications' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase">
                <tr>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Target Internship</th>
                  <th className="py-2.5 px-3">Company</th>
                  <th className="py-2.5 px-3">Compatibility</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {applications.map(a => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{a.StudentProfile?.User?.name}</td>
                    <td className="py-2.5 px-3">{a.Internship?.title}</td>
                    <td className="py-2.5 px-3">{a.Internship?.CompanyProfile?.company_name}</td>
                    <td className="py-2.5 px-3 font-bold text-indigo-700">{a.compatibility_score}%</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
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
