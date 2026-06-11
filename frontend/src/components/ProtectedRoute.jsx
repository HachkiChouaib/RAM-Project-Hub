import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FullPageSpinner } from './Spinner'

/**
 * Guards a set of routes. Optionally restricts to specific roles.
 * Usage: <Route element={<ProtectedRoute roles={['ADMIN']} />}> ... </Route>
 */
export default function ProtectedRoute({ roles }) {
  const { isAuthenticated, loading, role } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageSpinner />

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (roles && !roles.includes(role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
