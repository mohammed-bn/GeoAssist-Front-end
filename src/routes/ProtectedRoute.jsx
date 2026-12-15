import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ role }) {
  const { isAuthenticated, isLoading, user } = useAuth()

  if (isLoading) {
    return <div className="loading-state" role="status">Vérification de la session...</div>
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (role && user?.role !== role) {
    const destination =
      user?.role === 'technician' ? '/technician/dashboard' : '/client/dashboard'
    return <Navigate to={destination} replace />
  }

  return <Outlet />
}
