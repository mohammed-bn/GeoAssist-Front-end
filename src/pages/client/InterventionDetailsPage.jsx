import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Page from '../../components/common/Page'
import { interventionService } from '../../services/interventionService'
import { getApiError } from '../../utils/apiError'
import { formatDate, interventionStatusLabels } from '../../utils/display'

export default function InterventionDetailsPage() {
  const { id } = useParams()
  const [intervention, setIntervention] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    interventionService
      .getById(id)
      .then((response) => {
        if (active) setIntervention(response.data.data)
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
  }, [id])

  return (
    <Page title="Détail de l’intervention">
      {loading ? <p className="loading-state">Chargement...</p> : intervention && (
        <section className="card">
          <h2>{intervention.title}</h2>
          <p>{intervention.description}</p>
          <p>Site : {intervention.site?.name} · {intervention.site?.address}</p>
          <p>Secteur : {intervention.secteur?.name}</p>
          <p>Statut : {interventionStatusLabels[intervention.status] || intervention.status}</p>
          <p>Créée le {formatDate(intervention.createdAt)}</p>
          <h3>Historique</h3>
          {intervention.history?.length ? (
            <ul>
              {intervention.history.map((entry, index) => (
                <li key={`${entry.status}-${entry.date}-${index}`}>
                  {interventionStatusLabels[entry.status] || entry.status} — {entry.actor?.name || 'Utilisateur'} — {formatDate(entry.date)}
                </li>
              ))}
            </ul>
          ) : <p>Aucun historique disponible.</p>}
          <h3>Notes</h3>
          {intervention.notes?.length ? (
            <ul>
              {intervention.notes.map((note) => (
                <li key={note._id}>
                  <strong>{note.user?.name || 'Utilisateur'}</strong> — {formatDate(note.createdAt)}
                  <p>{note.content}</p>
                </li>
              ))}
            </ul>
          ) : <p>Aucune note.</p>}
          <p className="page-description">
            Les notes sont consultables ici. Seul le technicien affecté peut en ajouter.
          </p>
        </section>
      )}
      {error && <p className="error-state" role="alert">{error}</p>}
    </Page>
  )
}
