import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function AppLayout({ role }) {
  const { user, logout } = useAuth()
  const initials = user?.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'U'

  const links = role === 'client'
      ? [
          ['/client/dashboard', 'Tableau de bord'],
          ['/client/secteurs', 'Secteurs'],
          ['/client/sites', 'Mes sites'],
          ['/client/interventions', 'Interventions'],
        ]
      : [
          ['/technician/dashboard', 'Tableau de bord'],
          ['/technician/position', 'Ma position'],
          ['/technician/interventions/nearby', 'À proximité'],
          ['/technician/interventions', 'Mes missions'],
        ]

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to={role === 'client' ? '/client/dashboard' : '/technician/dashboard'}>
          <span className="brand-mark">G</span>
          <span>GeoAssist</span>
        </NavLink>
        <nav aria-label="Navigation principale">
          {links.map(([path, label]) => (
            <NavLink
              className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
              key={path}
              to={path}
            >
              {label}
            </NavLink>
          ))}
          <div className="account-menu">
            <span className="user-avatar" aria-hidden="true">{initials}</span>
            <span className="user-name">{user?.name}</span>
            <button className="logout-button" type="button" onClick={logout}>Déconnexion</button>
          </div>
        </nav>
      </header>
      <Outlet />
    </div>
  )
}
