import { Navigate } from 'react-router-dom'

import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-lg font-semibold text-dusk">Loading EduWeave...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />
  }

  return children
}

function roleHome(role) {
  if (role === 'admin') return '/admin'
  if (role === 'hod') return '/hod'
  if (role === 'faculty') return '/faculty/attendance'
  return '/student'
}
