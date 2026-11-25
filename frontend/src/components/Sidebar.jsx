import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, User, FileText, Sparkles, BarChart2,
  Compass, Briefcase, PlusCircle, Users, CheckSquare,
  Shield, Database, Settings
} from 'lucide-react';

export default function Sidebar() {
  const { role } = useAuth();
  const location = useLocation();
  const currentFull = location.pathname + (location.hash || '');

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
    { name: 'Platform Overview', path: '/admin/dashboard#overview', icon: LayoutDashboard },
    { name: 'User Management', path: '/admin/dashboard#users', icon: Users },
    { name: 'Moderate Listings', path: '/admin/dashboard#internships', icon: Database },
    { name: 'Application Audit', path: '/admin/dashboard#applications', icon: Shield }
  ];

  let links = [];
  if (role === 'STUDENT') links = studentLinks;
  else if (role === 'COMPANY') links = companyLinks;
  else if (role === 'ADMIN') links = adminLinks;

  if (links.length === 0) return null;

  const isLinkActive = (targetPath) => {
    if (targetPath.includes('#')) {
      if (targetPath === '/admin/dashboard#overview' && (currentFull === '/admin/dashboard' || currentFull === '/admin/dashboard#overview')) {
        return true;
      }
      return currentFull === targetPath;
    }
    return location.pathname === targetPath;
  };

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 min-h-[calc(100vh-4rem)] flex flex-col justify-between p-4 shrink-0 transition-colors">
      <div className="space-y-6">
        <div>
          <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            {role === 'STUDENT' ? 'Student Workspace' : (role === 'COMPANY' ? 'Recruiter Portal' : 'Admin Controls')}
          </div>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              const active = isLinkActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/25'
                      : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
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
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Project Stamp */}
      <div className="p-3 bg-gradient-to-br from-slate-50 to-indigo-50/50 dark:from-slate-800/50 dark:to-indigo-950/30 rounded-2xl border border-slate-200/60 dark:border-slate-800 text-center">
        <div className="text-[11px] font-bold text-slate-800 dark:text-slate-200">InternMatch Engine</div>
        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">AI-Powered Matching v1.0</div>
        <div className="mt-2 text-[9px] font-mono bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 py-1 px-2 rounded-lg border border-indigo-100 dark:border-indigo-900 font-semibold">
          Status: Operational [OK]
        </div>
      </div>
    </aside>
  );
}
