import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Page from '../../components/common/Page'
import { interventionService } from '../../services/interventionService'
import { getApiError } from '../../utils/apiError'

export default function NearbyInterventionsPage() {
  const [radius, setRadius] = useState(5)
  const [interventions, setInterventions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [takingId, setTakingId] = useState('')
  const navigate = useNavigate()

  const search = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await interventionService.getNearby(Number(radius))
      setInterventions(response.data.data)
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setLoading(false)
    }
  }

  const takeIntervention = async (id) => {
    setTakingId(id)
    setError('')
    try {
      await interventionService.takeInCharge(id, Number(radius))
      navigate(`/technician/interventions/${id}`)
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setTakingId('')
    }
  }

  return (
    <Page title="Interventions à proximité">
      <form className="card form" onSubmit={search} style={{ marginBottom: 16 }}>
        <label>
          Rayon en kilomètres
          <input type="number" min="0.1" max="50" step="0.1" value={radius} onChange={(event) => setRadius(event.target.value)} required />
        </label>
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? 'Recherche...' : 'Rechercher'}
        </button>
      </form>
      {error && <p className="error-state" role="alert">{error}</p>}
      {!loading && interventions.length === 0 && <p className="empty-state">Aucune demande trouvée. Lancez une recherche ou augmentez le rayon.</p>}
      <section className="grid">
        {interventions.map((intervention) => (
          <article className="card" key={intervention._id}>
            <h2>{intervention.title}</h2>
            <p>Site : {intervention.site?.name || '—'}</p>
            <p>Secteur : {intervention.secteur?.name || '—'}</p>
            <p>Distance : {Number(intervention.distanceKm).toFixed(1)} km</p>
            <button className="primary-button" type="button" onClick={() => takeIntervention(intervention._id)} disabled={Boolean(takingId)}>
              {takingId === intervention._id ? 'Prise en charge...' : 'Prendre en charge'}
            </button>
          </article>
        ))}
      </section>
    </Page>
  )
}
