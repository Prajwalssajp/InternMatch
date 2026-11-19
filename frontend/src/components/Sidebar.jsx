import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, User, FileText, Sparkles, BarChart2,
  Compass, Briefcase, PlusCircle, Users, CheckSquare,
  Shield, Database, Settings
} from 'lucide-react';

export default function Sidebar() {
  const { role } = useAuth();

  const studentLinks = [
    { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { name: 'My Profile', path: '/student/profile', icon: User },
    { name: 'Resume Analyzer', path: '/student/resume-analyzer', icon: FileText, badge: 'AI' },
    { name: 'AI Recommendations', path: '/student/recommendations', icon: Sparkles, badge: 'Hot' },
    { name: 'Skill Gap Analysis', path: '/student/skill-gap', icon: BarChart2 },
    { name: 'Personalized Roadmap', path: '/student/roadmap', icon: Compass },
    { name: 'Application Tracker', path: '/student/applications', icon: Briefcase }
  ];

  const companyLinks = [
    { name: 'Recruiter Dashboard', path: '/company/dashboard', icon: LayoutDashboard },
    { name: 'Post Internship', path: '/company/post-internship', icon: PlusCircle },
    { name: 'Candidate Ranking', path: '/company/candidate-ranking', icon: Users, badge: 'AI' },
    { name: 'Allocation Engine', path: '/company/allocation', icon: CheckSquare, badge: 'Quota' }
  ];

  const adminLinks = [
    { name: 'Platform Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'User Management', path: '/admin/dashboard#users', icon: Users },
    { name: 'Moderate Listings', path: '/admin/dashboard#internships', icon: Database },
    { name: 'Application Audit', path: '/admin/dashboard#applications', icon: Shield }
  ];

  let links = [];
  if (role === 'STUDENT') links = studentLinks;
  else if (role === 'COMPANY') links = companyLinks;
  else if (role === 'ADMIN') links = adminLinks;

  if (links.length === 0) return null;

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 min-h-[calc(100vh-4rem)] flex flex-col justify-between p-4 shrink-0">
      <div className="space-y-6">
        <div>
          <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            {role === 'STUDENT' ? 'Student Workspace' : (role === 'COMPANY' ? 'Recruiter Portal' : 'Admin Controls')}
          </div>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/25'
                        : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'
                    }`
                  }
                >
                  <div className="flex items-center space-x-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{link.name}</span>
                  </div>
                  {link.badge && (
                    <span className="px-1.5 py-0.5 text-[9px] font-extrabold uppercase rounded bg-teal-500 text-white tracking-wide">
                      {link.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* College Project Stamp */}
      <div className="p-3 bg-gradient-to-br from-slate-50 to-indigo-50/50 rounded-2xl border border-slate-200/60 text-center">
        <div className="text-[11px] font-bold text-slate-800">ISE Mini-Project</div>
        <div className="text-[10px] text-slate-500 mt-0.5">5th Semester ISE Team</div>
        <div className="mt-2 text-[9px] font-mono bg-white text-indigo-700 py-1 px-2 rounded-lg border border-indigo-100 font-semibold">
          AI Engine Active v1.0
        </div>
      </div>
    </aside>
  );
}
