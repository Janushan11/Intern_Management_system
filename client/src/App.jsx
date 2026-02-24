import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

// Auth
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

// Admin
import AdminDashboard from './pages/admin/Dashboard'
import AdminUsers from './pages/admin/Users'
import AdminReports from './pages/admin/Reports'

// Company
import CompanyJobs from './pages/company/Jobs'
import NewJob from './pages/company/NewJob'
import Applicants from './pages/company/Applicants'

// Student
import StudentJobs from './pages/student/Jobs'
import Quiz from './pages/student/Quiz'
import Diary from './pages/student/Diary'
import Feedback from './pages/student/Feedback'
import Blog from './pages/student/Blog'
import CVBuilder from './pages/student/CVBuilder'

// Supervisor
import DiaryApproval from './pages/supervisor/DiaryApproval'
import WeeklyProgress from './pages/supervisor/WeeklyProgress'

function RoleRedirect() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  const map = {
    admin: '/admin/dashboard',
    company: '/company/jobs',
    student: '/student/jobs',
    supervisor: '/supervisor/diary',
  }
  return <Navigate to={map[user.role] || '/login'} replace />
}

function WithLayout({ children }) {
  return <Layout>{children}</Layout>
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<RoleRedirect />} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute roles={['admin']}>
              <WithLayout><AdminDashboard /></WithLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute roles={['admin']}>
              <WithLayout><AdminUsers /></WithLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/reports" element={
            <ProtectedRoute roles={['admin']}>
              <WithLayout><AdminReports /></WithLayout>
            </ProtectedRoute>
          } />

          {/* Company */}
          <Route path="/company/jobs" element={
            <ProtectedRoute roles={['company']}>
              <WithLayout><CompanyJobs /></WithLayout>
            </ProtectedRoute>
          } />
          <Route path="/company/jobs/new" element={
            <ProtectedRoute roles={['company']}>
              <WithLayout><NewJob /></WithLayout>
            </ProtectedRoute>
          } />
          <Route path="/company/jobs/:id/applicants" element={
            <ProtectedRoute roles={['company']}>
              <WithLayout><Applicants /></WithLayout>
            </ProtectedRoute>
          } />

          {/* Student */}
          <Route path="/student/jobs" element={
            <ProtectedRoute roles={['student']}>
              <WithLayout><StudentJobs /></WithLayout>
            </ProtectedRoute>
          } />
          <Route path="/student/quiz" element={
            <ProtectedRoute roles={['student']}>
              <WithLayout><Quiz /></WithLayout>
            </ProtectedRoute>
          } />
          <Route path="/student/diary" element={
            <ProtectedRoute roles={['student']}>
              <WithLayout><Diary /></WithLayout>
            </ProtectedRoute>
          } />
          <Route path="/student/feedback" element={
            <ProtectedRoute roles={['student']}>
              <WithLayout><Feedback /></WithLayout>
            </ProtectedRoute>
          } />
          <Route path="/student/blog" element={
            <ProtectedRoute roles={['student']}>
              <WithLayout><Blog /></WithLayout>
            </ProtectedRoute>
          } />
          <Route path="/student/cv" element={
            <ProtectedRoute roles={['student']}>
              <CVBuilder />
            </ProtectedRoute>
          } />

          {/* Supervisor */}
          <Route path="/supervisor/diary" element={
            <ProtectedRoute roles={['supervisor']}>
              <WithLayout><DiaryApproval /></WithLayout>
            </ProtectedRoute>
          } />
          <Route path="/supervisor/progress" element={
            <ProtectedRoute roles={['supervisor']}>
              <WithLayout><WeeklyProgress /></WithLayout>
            </ProtectedRoute>
          } />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
