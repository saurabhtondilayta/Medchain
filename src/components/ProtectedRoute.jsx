import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Guards a route by authentication and (optionally) role.
export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  // Supabase resolves the session asynchronously on first load — wait for it
  // before deciding to redirect, otherwise a hard refresh bounces to /login.
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center text-ink-400">
        <div className="flex items-center gap-3 text-sm font-medium">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-ink-200 border-t-brand-600" />
          Loading your session…
        </div>
      </div>
    )
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'hospital' ? '/portal' : '/app'} replace />
  }
  return children
}
