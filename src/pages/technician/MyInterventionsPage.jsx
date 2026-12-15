import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Page from '../../components/common/Page'
import { interventionService } from '../../services/interventionService'
import { getApiError } from '../../utils/apiError'
import { formatDate, interventionStatusLabels } from '../../utils/display'

export default function MyInterventionsPage() {
  const [interventions, setInterventions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    interventionService
      .getAll()
      .then((response) => setInterventions(response.data.data))
      .catch((requestError) => setError(getApiError(requestError)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <Page title="Mes missions">
      {error && <p className="error-state" role="alert">{error}</p>}
      {loading ? <p className="loading-state">Chargement des missions...</p> : interventions.length === 0 ? (
        <p className="empty-state">Aucune mission ne vous est affectée.</p>
      ) : (
        <section className="grid">
          {interventions.map((intervention) => (
            <article className="card" key={intervention._id}>
              <h2>{intervention.title}</h2>
              <p>{intervention.site?.name} · {intervention.secteur?.name}</p>
              <p>Statut : {interventionStatusLabels[intervention.status] || intervention.status}</p>
              <p>Créée le {formatDate(intervention.createdAt)}</p>
              <Link to={`/technician/interventions/${intervention._id}`}>Voir le détail</Link>
            </article>
          ))}
        </section>
      )}
    </Page>
  )
}
