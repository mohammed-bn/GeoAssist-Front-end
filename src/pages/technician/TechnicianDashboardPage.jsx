import { useEffect, useState } from 'react'
import Page from '../../components/common/Page'
import { useAuth } from '../../context/AuthContext'
import { interventionService } from '../../services/interventionService'
import { technicianService } from '../../services/technicianService'
import { getApiError } from '../../utils/apiError'
import { interventionStatusLabels } from '../../utils/display'

export default function TechnicianDashboardPage() {
  const { user } = useAuth()
  const [interventions, setInterventions] = useState([])
  const [available, setAvailable] = useState(Boolean(user?.disponibilite))
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    interventionService
      .getAll()
      .then((response) => setInterventions(response.data.data))
      .catch((requestError) => setError(getApiError(requestError)))
      .finally(() => setLoading(false))
  }, [])

  const toggleAvailability = async () => {
    setUpdating(true)
    setError('')
    setMessage('')
    try {
      const response = await technicianService.updateAvailability(!available)
      setAvailable(response.data.data.disponibilite)
      setMessage('Votre disponibilité a été mise à jour.')
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setUpdating(false)
    }
  }

  const activeIntervention = interventions.find((item) =>
    ['affectee', 'en_cours'].includes(item.status),
  )

  return (
    <Page title="Tableau de bord technicien">
      <section className="grid">
        <article className="card">
          <h2>Disponibilité</h2>
          <p>{available ? 'Disponible' : 'Indisponible'}</p>
          <button className="primary-button" type="button" onClick={toggleAvailability} disabled={updating}>
            {updating ? 'Mise à jour...' : available ? 'Me rendre indisponible' : 'Me rendre disponible'}
          </button>
        </article>
        <article className="card">
          <h2>Mission active</h2>
          {loading ? <p>Chargement...</p> : activeIntervention ? (
            <p>{activeIntervention.title} — {interventionStatusLabels[activeIntervention.status]}</p>
          ) : <p>Aucune mission active.</p>}
        </article>
        <article className="card">
          <h2>Mes missions</h2>
          <p>{interventions.length} intervention(s)</p>
        </article>
      </section>
      {error && <p className="error-state" role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
    </Page>
  )
}
