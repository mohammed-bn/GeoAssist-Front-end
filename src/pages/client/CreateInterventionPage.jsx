import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Page from '../../components/common/Page'
import { interventionService } from '../../services/interventionService'
import { siteService } from '../../services/siteService'
import { getApiError } from '../../utils/apiError'

export default function CreateInterventionPage() {
  const [sites, setSites] = useState([])
  const [siteId, setSiteId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    siteService
      .getAll()
      .then((response) => {
        setSites(response.data.data)
        if (response.data.data.length) setSiteId(response.data.data[0]._id)
      })
      .catch((requestError) => setError(getApiError(requestError)))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const response = await interventionService.create({
        title: title.trim(),
        description: description.trim(),
        siteId,
      })
      navigate(`/client/interventions/${response.data.data._id}`)
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Page title="Signaler une panne">
      {loading ? <p className="loading-state">Chargement des sites...</p> : (
        <form className="card form" onSubmit={handleSubmit}>
          <label>
            Site
            <select value={siteId} onChange={(event) => setSiteId(event.target.value)} required>
              {sites.map((site) => <option key={site._id} value={site._id}>{site.name} — {site.address}</option>)}
            </select>
          </label>
          {sites.length === 0 && <p>Créez d’abord un site avant de signaler une panne.</p>}
          <label>Titre<input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
          <label>Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} required rows="5" /></label>
          {error && <p className="error-state" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={saving || sites.length === 0}>
            {saving ? 'Envoi...' : 'Créer le signalement'}
          </button>
        </form>
      )}
      {!loading && error && sites.length === 0 && <p className="error-state" role="alert">{error}</p>}
    </Page>
  )
}
