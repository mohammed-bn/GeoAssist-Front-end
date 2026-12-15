import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Page from '../../components/common/Page'
import { interventionService } from '../../services/interventionService'
import { sectorService } from '../../services/sectorService'
import { getApiError } from '../../utils/apiError'
import { formatDate, interventionStatusLabels } from '../../utils/display'

export default function ClientInterventionsPage() {
  const [interventions, setInterventions] = useState([])
  const [sectors, setSectors] = useState([])
  const [status, setStatus] = useState('')
  const [sector, setSector] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadInterventions = async (filters = {}) => {
    setLoading(true)
    setError('')
    try {
      const response = await interventionService.getAll(filters)
      setInterventions(response.data.data)
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    sectorService
      .getAll(true)
      .then((response) => {
        if (active) setSectors(response.data.data)
      })
      .catch((requestError) => {
        if (active) setError(getApiError(requestError))
      })

    interventionService
      .getAll()
      .then((response) => {
        if (active) setInterventions(response.data.data)
      })
      .catch((requestError) => {
        if (active) setError(getApiError(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const applyFilters = (event) => {
    event.preventDefault()
    loadInterventions({ ...(status && { status }), ...(sector && { secteur: sector }) })
  }

  return (
    <Page title="Mes interventions" actions={<Link className="primary-button" to="/client/interventions/create">Nouveau signalement</Link>}>
      <form className="card form" onSubmit={applyFilters} style={{ marginBottom: 16 }}>
        <label>
          Statut
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Tous les statuts</option>
            {Object.entries(interventionStatusLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          Secteur
          <select value={sector} onChange={(event) => setSector(event.target.value)}>
            <option value="">Tous les secteurs</option>
            {sectors.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
          </select>
        </label>
        <button className="primary-button" type="submit">Filtrer</button>
      </form>
      {error && <p className="error-state" role="alert">{error}</p>}
      {loading ? (
        <p className="loading-state" role="status">Chargement des interventions...</p>
      ) : interventions.length === 0 ? (
        <p className="empty-state">Aucune intervention ne correspond aux filtres.</p>
      ) : (
        <section className="grid">
          {interventions.map((intervention) => (
            <article className="card" key={intervention._id}>
              <h2>{intervention.title}</h2>
              <p>{intervention.site?.name} · {intervention.secteur?.name}</p>
              <p>Statut : {interventionStatusLabels[intervention.status] || intervention.status}</p>
              <p>Créée le {formatDate(intervention.createdAt)}</p>
              <Link to={`/client/interventions/${intervention._id}`}>Voir le détail</Link>
            </article>
          ))}
        </section>
      )}
    </Page>
  )
}
