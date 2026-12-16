import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Bell, Sparkles, LogOut, User, Building, ShieldCheck, ChevronDown, Check, Sun, Moon } from 'lucide-react';
import api from '../services/api';

export default function Navbar() {
  const { user, role, logout, switchDemoRole } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showDemoMenu, setShowDemoMenu] = useState(false);

  useEffect(() => {
    if (user) {
      api.get('/notifications').then(res => setNotifications(res.data.notifications || [])).catch(() => {});
    }
  }, [user]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markAllAsRead = async () => {
    for (const n of notifications.filter(n => !n.is_read)) {
      await api.put(`/notifications/${n.id}/read`).catch(() => {});
    }
    setNotifications(notifications.map(n => ({ ...n, is_read: true })));
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-teal-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-teal-200" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-700 dark:from-white dark:via-slate-100 dark:to-indigo-300 bg-clip-text text-transparent">InternMatch</span>
              <span className="px-1.5 py-0.2 text-[10px] font-bold uppercase rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 tracking-wider">AI</span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium -mt-1 hidden sm:block">Internship Recommendation & Allocation Engine</p>
          </div>
        </Link>

        {/* Right Nav */}
        <div className="flex items-center space-x-2.5">
          
          {/* Dark / Light Mode Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400 hover:rotate-45 transition-transform" />
            ) : (
              <Moon className="w-5 h-5 text-slate-600 hover:-rotate-12 transition-transform" />
            )}
          </button>

          {/* Quick Demo Switcher Pill (Crucial for live presentation) */}
          <div className="relative">
            <button
              onClick={() => setShowDemoMenu(!showDemoMenu)}
              className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Quick Demo:</span>
              <span className="text-indigo-600 dark:text-indigo-400 font-bold">{role || 'Select'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            </button>

            {showDemoMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">1-Click College Demo Login</div>
                <button
                  onClick={() => { switchDemoRole('STUDENT'); setShowDemoMenu(false); navigate('/student/dashboard'); }}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-indigo-50 dark:hover:bg-slate-800 flex items-center justify-between text-slate-800 dark:text-slate-200"
                >
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <div>
                      <div className="font-semibold">Prajwal S. S.</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Student (5th Sem ISE)</div>
                    </div>
                  </div>
                  {role === 'STUDENT' && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                </button>
                <button
                  onClick={() => { switchDemoRole('COMPANY'); setShowDemoMenu(false); navigate('/company/dashboard'); }}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-indigo-50 dark:hover:bg-slate-800 flex items-center justify-between text-slate-800 dark:text-slate-200"
                >
                  <div className="flex items-center space-x-2">
                    <Building className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    <div>
                      <div className="font-semibold">Google Cloud India</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Company / Recruiter</div>
                    </div>
                  </div>
                  {role === 'COMPANY' && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                </button>
                <button
                  onClick={() => { switchDemoRole('ADMIN'); setShowDemoMenu(false); navigate('/admin/dashboard'); }}
                  className="w-full text-left px-3 py-2 text-xs hover:bg-indigo-50 dark:hover:bg-slate-800 flex items-center justify-between text-slate-800 dark:text-slate-200"
                >
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    <div>
                      <div className="font-semibold">System Administrator</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">Platform Moderation</div>
                    </div>
                  </div>
                  {role === 'ADMIN' && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                </button>
              </div>
            )}
          </div>

          {user ? (
            <>
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifs(!showNotifs)}
                  className="p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg relative transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifs && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 py-3 z-50">
                    <div className="px-4 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">Notifications</span>
                      {unreadCount > 0 && (
                        <button onClick={markAllAsRead} className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-400 dark:text-slate-500">No new notifications</div>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className={`p-3 text-xs ${n.is_read ? 'bg-white dark:bg-slate-900' : 'bg-indigo-50/50 dark:bg-indigo-950/40'}`}>
                            <div className="font-semibold text-slate-800 dark:text-slate-200">{n.title}</div>
                            <div className="text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</div>
                            <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Avatar & Logout */}
              <div className="flex items-center space-x-2 pl-2 border-l border-slate-200 dark:border-slate-800">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-teal-400 flex items-center justify-center text-white text-xs font-bold">
                  {user.name.charAt(0)}
                </div>
                <div className="hidden lg:block text-left">
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight truncate max-w-[120px]">{user.name}</div>
                  <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold">{user.role}</div>
                </div>
                <button
                  onClick={() => { logout(); navigate('/login'); }}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors ml-1"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-indigo-600 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/roles"
                className="px-3.5 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm shadow-indigo-500/20 transition-all"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
