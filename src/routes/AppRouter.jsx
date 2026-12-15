import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import { useAuth } from '../context/AuthContext'
import LoginPage from '../pages/auth/LoginPage'
import NotFoundPage from '../pages/NotFoundPage'
import ProtectedRoute from './ProtectedRoute'
import ClientDashboardPage from '../pages/client/ClientDashboardPage'
import SectorsPage from '../pages/client/SectorsPage'
import SitesPage from '../pages/client/SitesPage'
import CreateSitePage from '../pages/client/CreateSitePage'
import EditSitePage from '../pages/client/EditSitePage'
import ClientInterventionsPage from '../pages/client/ClientInterventionsPage'
import CreateInterventionPage from '../pages/client/CreateInterventionPage'
import InterventionDetailsPage from '../pages/client/InterventionDetailsPage'
import TechnicianDashboardPage from '../pages/technician/TechnicianDashboardPage'
import PositionPage from '../pages/technician/PositionPage'
import NearbyInterventionsPage from '../pages/technician/NearbyInterventionsPage'
import MyInterventionsPage from '../pages/technician/MyInterventionsPage'
import TechnicianInterventionDetailsPage from '../pages/technician/TechnicianInterventionDetailsPage'

function RoleRedirect() {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Navigate to={user.role === 'client' ? '/client/dashboard' : '/technician/dashboard'} replace />
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<RoleRedirect />} />
      </Route>

      <Route element={<ProtectedRoute role="client" />}>
        <Route element={<AppLayout role="client" />}>
          <Route path="/client/dashboard" element={<ClientDashboardPage />} />
          <Route path="/client/secteurs" element={<SectorsPage />} />
          <Route path="/client/sites" element={<SitesPage />} />
          <Route path="/client/sites/create" element={<CreateSitePage />} />
          <Route path="/client/sites/:id/edit" element={<EditSitePage />} />
          <Route path="/client/interventions" element={<ClientInterventionsPage />} />
          <Route path="/client/interventions/create" element={<CreateInterventionPage />} />
          <Route path="/client/interventions/:id" element={<InterventionDetailsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="technician" />}>
        <Route element={<AppLayout role="technician" />}>
          <Route path="/technician/dashboard" element={<TechnicianDashboardPage />} />
          <Route path="/technician/position" element={<PositionPage />} />
          <Route path="/technician/interventions/nearby" element={<NearbyInterventionsPage />} />
          <Route path="/technician/interventions" element={<MyInterventionsPage />} />
          <Route path="/technician/interventions/:id" element={<TechnicianInterventionDetailsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
