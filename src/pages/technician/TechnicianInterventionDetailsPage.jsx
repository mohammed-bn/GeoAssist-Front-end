import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Page from '../../components/common/Page'
import { interventionService } from '../../services/interventionService'
import { getApiError } from '../../utils/apiError'
import { formatDate, interventionStatusLabels } from '../../utils/display'

export default function TechnicianInterventionDetailsPage() {
  const { id } = useParams()
  const [intervention, setIntervention] = useState(null)
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const loadIntervention = useCallback(async () => {
    try {
      const response = await interventionService.getById(id)
      setIntervention(response.data.data)
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setLoading(false)
    }
  }, [id])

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

  const updateStatus = async (status) => {
    setSaving(true)
    setError('')
    try {
      await interventionService.updateStatus(id, status)
      await loadIntervention()
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setSaving(false)
    }
  }

  const addNote = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await interventionService.addNote(id, content.trim())
      setContent('')
      await loadIntervention()
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Page title="Détail de la mission">
      {loading ? <p className="loading-state">Chargement...</p> : intervention && (
        <section className="card">
          <h2>{intervention.title}</h2>
          <p>{intervention.description}</p>
          <p>Site : {intervention.site?.name} · {intervention.site?.address}</p>
          <p>Secteur : {intervention.secteur?.name}</p>
          <p>Statut : {interventionStatusLabels[intervention.status] || intervention.status}</p>
          {intervention.status === 'affectee' && (
            <button className="primary-button" type="button" onClick={() => updateStatus('en_cours')} disabled={saving}>
              Démarrer la mission
            </button>
          )}
          {intervention.status === 'en_cours' && (
            <button className="primary-button" type="button" onClick={() => updateStatus('terminee')} disabled={saving}>
              Terminer la mission
            </button>
          )}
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
          {intervention.status !== 'terminee' && (
            <form className="form" onSubmit={addNote}>
              <label>
                Ajouter une note
                <textarea value={content} onChange={(event) => setContent(event.target.value)} maxLength="1000" required rows="3" />
              </label>
              <button className="primary-button" type="submit" disabled={saving}>
                {saving ? 'Envoi...' : 'Ajouter la note'}
              </button>
            </form>
          )}
        </section>
      )}
      {error && <p className="error-state" role="alert">{error}</p>}
    </Page>
  )
}
