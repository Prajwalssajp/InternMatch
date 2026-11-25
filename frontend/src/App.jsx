import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';

// Public & Auth Pages
import LandingPage from './pages/LandingPage';
import RoleSelectionPage from './pages/RoleSelectionPage';
import StudentRegisterPage from './pages/StudentRegisterPage';
import CompanyRegisterPage from './pages/CompanyRegisterPage';
import LoginPage from './pages/LoginPage';

// Student Portal Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfilePage from './pages/student/StudentProfilePage';
import ResumeAnalyzerPage from './pages/student/ResumeAnalyzerPage';
import RecommendationsPage from './pages/student/RecommendationsPage';
import InternshipDetailsPage from './pages/student/InternshipDetailsPage';
import SkillGapPage from './pages/student/SkillGapPage';
import RoadmapPage from './pages/student/RoadmapPage';
import ApplicationsPage from './pages/student/ApplicationsPage';

// Company Portal Pages
import CompanyDashboard from './pages/company/CompanyDashboard';
import PostInternshipPage from './pages/company/PostInternshipPage';
import CandidateRankingPage from './pages/company/CandidateRankingPage';
import AllocationPage from './pages/company/AllocationPage';

// Admin Portal Pages
import AdminDashboard from './pages/admin/AdminDashboard';

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes with Layout (no sidebar) */}
            <Route path="/" element={<Layout noSidebar><LandingPage /></Layout>} />
            <Route path="/roles" element={<Layout noSidebar><RoleSelectionPage /></Layout>} />
            <Route path="/register/student" element={<Layout noSidebar><StudentRegisterPage /></Layout>} />
            <Route path="/register/company" element={<Layout noSidebar><CompanyRegisterPage /></Layout>} />
            <Route path="/login" element={<Layout noSidebar><LoginPage /></Layout>} />

            {/* Student Portal Routes */}
            <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><Layout><StudentDashboard /></Layout></ProtectedRoute>} />
            <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><Layout><StudentProfilePage /></Layout></ProtectedRoute>} />
            <Route path="/student/resume-analyzer" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><Layout><ResumeAnalyzerPage /></Layout></ProtectedRoute>} />
            <Route path="/student/recommendations" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><Layout><RecommendationsPage /></Layout></ProtectedRoute>} />
            <Route path="/student/internships/:id" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><Layout><InternshipDetailsPage /></Layout></ProtectedRoute>} />
            <Route path="/student/skill-gap" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><Layout><SkillGapPage /></Layout></ProtectedRoute>} />
            <Route path="/student/roadmap" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><Layout><RoadmapPage /></Layout></ProtectedRoute>} />
            <Route path="/student/applications" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><Layout><ApplicationsPage /></Layout></ProtectedRoute>} />

            {/* Company Portal Routes */}
            <Route path="/company/dashboard" element={<ProtectedRoute allowedRoles={['COMPANY', 'ADMIN']}><Layout><CompanyDashboard /></Layout></ProtectedRoute>} />
            <Route path="/company/post-internship" element={<ProtectedRoute allowedRoles={['COMPANY', 'ADMIN']}><Layout><PostInternshipPage /></Layout></ProtectedRoute>} />
            <Route path="/company/candidate-ranking" element={<ProtectedRoute allowedRoles={['COMPANY', 'ADMIN']}><Layout><CandidateRankingPage /></Layout></ProtectedRoute>} />
            <Route path="/company/allocation" element={<ProtectedRoute allowedRoles={['COMPANY', 'ADMIN']}><Layout><AllocationPage /></Layout></ProtectedRoute>} />

            {/* Admin Portal Route */}
            <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><Layout><AdminDashboard /></Layout></ProtectedRoute>} />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
