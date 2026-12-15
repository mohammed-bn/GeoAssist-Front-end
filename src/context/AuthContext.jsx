import { createContext, useContext, useEffect, useState } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(() =>
    Boolean(localStorage.getItem('geoassist_token')),
  )
  const [sessionError, setSessionError] = useState('')

  useEffect(() => {
    let active = true
    const token = localStorage.getItem('geoassist_token')

    if (!token) {
      return () => {
        active = false
      }
    }

    authService
      .getCurrentUser()
      .then((currentUser) => {
        if (!active) return
        localStorage.setItem('geoassist_user', JSON.stringify(currentUser))
        setUser(currentUser)
      })
      .catch((error) => {
        if (!active) return
        localStorage.removeItem('geoassist_token')
        localStorage.removeItem('geoassist_user')
        setSessionError(
          error.response?.data?.message ||
            'Votre session a expiré. Veuillez vous reconnecter.',
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = (session) => {
    localStorage.setItem('geoassist_token', session.token)
    localStorage.setItem('geoassist_user', JSON.stringify(session.user))
    setUser(session.user)
    setSessionError('')
  }

  const logout = () => {
    localStorage.removeItem('geoassist_token')
    localStorage.removeItem('geoassist_user')
    setUser(null)
    setSessionError('')
  }

  const value = {
    user,
    login,
    logout,
    isLoading,
    sessionError,
    clearSessionError: () => setSessionError(''),
    isAuthenticated: Boolean(user),
    isClient: user?.role === 'client',
    isTechnician: user?.role === 'technician',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
