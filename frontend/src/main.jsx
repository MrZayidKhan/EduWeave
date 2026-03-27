import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './hooks/useAuth'
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import FacultyAnalyticsPage from './pages/faculty/FacultyAnalyticsPage'
import FacultyAttendancePage from './pages/faculty/FacultyAttendancePage'
import FacultyMarksPage from './pages/faculty/FacultyMarksPage'
import HodAnalyticsPage from './pages/hod/HodAnalyticsPage'
import HodAssignmentsPage from './pages/hod/HodAssignmentsPage'
import LoginPage from './pages/LoginPage'
import StudentDashboard from './pages/student/StudentDashboard'
import './styles/index.css'

function HomeRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  if (user.role === 'hod') return <Navigate to="/hod" replace />
  if (user.role === 'faculty') return <Navigate to="/faculty/attendance" replace />
  return <Navigate to="/student" replace />
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/student" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
          <Route path="/faculty/attendance" element={<ProtectedRoute roles={['faculty']}><FacultyAttendancePage /></ProtectedRoute>} />
          <Route path="/faculty/marks" element={<ProtectedRoute roles={['faculty']}><FacultyMarksPage /></ProtectedRoute>} />
          <Route path="/faculty/analytics" element={<ProtectedRoute roles={['faculty']}><FacultyAnalyticsPage /></ProtectedRoute>} />
          <Route path="/hod" element={<ProtectedRoute roles={['hod']}><HodAssignmentsPage /></ProtectedRoute>} />
          <Route path="/hod/analytics" element={<ProtectedRoute roles={['hod']}><HodAnalyticsPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminUsersPage /></ProtectedRoute>} />
          <Route path="/admin/analytics" element={<ProtectedRoute roles={['admin']}><AdminAnalyticsPage /></ProtectedRoute>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
