import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { Skeleton } from './Skeleton'

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth()

  if (loading) {
    return (
      <div className="auth-page">
        <div className="card auth-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Skeleton width="55%" height={24} />
          <Skeleton width="100%" height={14} />
          <Skeleton width="85%" height={14} />
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
