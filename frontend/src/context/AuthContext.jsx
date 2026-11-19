import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('internmatch_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.user);
        } catch (err) {
          console.error('Failed to load user profile:', err);
          logout();
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, [token]);

  const login = async (email, password, role) => {
    const res = await api.post('/auth/login', { email, password, role });
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('internmatch_token', newToken);
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const registerStudent = async (data) => {
    const res = await api.post('/auth/register/student', data);
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('internmatch_token', newToken);
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const registerCompany = async (data) => {
    const res = await api.post('/auth/register/company', data);
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('internmatch_token', newToken);
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('internmatch_token');
    setToken(null);
    setUser(null);
  };

  // 1-Click Demo Quick Switcher for College Evaluation & Presentations
  const switchDemoRole = async (roleType) => {
    try {
      if (roleType === 'STUDENT') {
        await login('prajwal.ise@rvce.edu.in', 'Password@123', 'STUDENT');
      } else if (roleType === 'COMPANY') {
        await login('recruiter@google.com', 'Password@123', 'COMPANY');
      } else if (roleType === 'ADMIN') {
        await login('admin@internmatch.ai', 'Admin@123', 'ADMIN');
      }
    } catch (e) {
      console.error('Demo switch error:', e);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      logout,
      registerStudent,
      registerCompany,
      switchDemoRole,
      isAuthenticated: !!user,
      role: user?.role || null
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
