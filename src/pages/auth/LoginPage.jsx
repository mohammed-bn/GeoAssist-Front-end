import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authService } from '../../services/authService'

function AuthIntro() {
  return (
    <aside className="auth-intro">
      <div className="brand auth-brand">
        <span className="brand-mark">G</span>
        <span>GeoAssist</span>
      </div>
      <div>
        <p className="eyebrow">GÉOASSIST · INTERVENTIONS</p>
        <h1>Le terrain avance mieux quand tout est connecté.</h1>
        <p className="auth-description">
          Retrouvez vos sites, vos demandes et vos équipes dans un espace clair et simple à suivre.
        </p>
      </div>
      <div className="auth-points" aria-label="Avantages">
        <span><i aria-hidden="true">01</i> Suivi des interventions</span>
        <span><i aria-hidden="true">02</i> Coordination en temps réel</span>
        <span><i aria-hidden="true">03</i> Une vue adaptée à votre rôle</span>
      </div>
    </aside>
  )
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, user, isLoading, sessionError, clearSessionError } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    clearSessionError()

    try {
      const session = await authService.login({ email, password })
      login(session)
      navigate(session.user.role === 'client' ? '/client/dashboard' : '/technician/dashboard')
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          (requestError.request
            ? 'Impossible de contacter le serveur. Vérifiez que le backend est démarré.'
            : requestError.message || 'Connexion impossible.'),
      )
    } finally {
      setLoading(false)
    }
  }

  if (isLoading) {
    return (
      <main className="auth-page">
        <div className="auth-layout">
          <AuthIntro />
          <section className="auth-card auth-verification" role="status">
            <span className="loading-indicator" aria-hidden="true" />
            <h2>Vérification de la session</h2>
            <p>Un instant, nous préparons votre espace.</p>
          </section>
        </div>
      </main>
    )
  }

  if (user) {
    return (
      <Navigate
        to={user.role === 'client' ? '/client/dashboard' : '/technician/dashboard'}
        replace
      />
    )
  }

  return (
    <main className="auth-page">
      <div className="auth-layout">
        <AuthIntro />
        <section className="auth-card">
          <header className="auth-form-header">
            <p className="eyebrow">ESPACE SÉCURISÉ</p>
            <h2>Content de vous revoir</h2>
            <p>Connectez-vous pour accéder à votre espace GeoAssist.</p>
          </header>
        <form className="form" onSubmit={handleSubmit} aria-busy={loading}>
          <label>
            E-mail
            <input
              type="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={loading}
            />
          </label>
          <label>
            Mot de passe
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={loading}
            />
          </label>
          {(error || sessionError) && (
            <div className="error-state" role="alert">
              {error || sessionError}
            </div>
          )}
          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? <><span className="button-spinner" aria-hidden="true" /> Connexion...</> : <>Se connecter <span aria-hidden="true">→</span></>}
          </button>
        </form>
          <p className="auth-footnote">Accès réservé aux comptes GeoAssist autorisés.</p>
        </section>
      </div>
    </main>
  )
}
