import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import GeoAssistMap from '../../components/map/GeoAssistMap'
import Page from '../../components/common/Page'
import { sectorService } from '../../services/sectorService'
import { siteService } from '../../services/siteService'
import { getApiError } from '../../utils/apiError'

export default function EditSitePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [site, setSite] = useState(null)
  const [sectors, setSectors] = useState([])
  const [position, setPosition] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([siteService.getAll(), sectorService.getAll(true)])
      .then(([siteResponse, sectorResponse]) => {
        const foundSite = siteResponse.data.data.find((item) => item._id === id)
        if (!foundSite) {
          setError('Site introuvable.')
          return
        }
        setSite(foundSite)
        setPosition(foundSite.geoPoint)
        setSectors(sectorResponse.data.data)
      })
      .catch((requestError) => setError(getApiError(requestError)))
      .finally(() => setLoading(false))
  }, [id])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSaving(true)
    const formData = new FormData(event.currentTarget)

    try {
      await siteService.update(id, {
        name: formData.get('name').trim(),
        address: formData.get('address').trim(),
        secteur: formData.get('secteur'),
        location: position,
      })
      navigate('/client/sites')
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Page title="Modifier un site">
      {loading ? <p className="loading-state">Chargement du site...</p> : site && (
        <form className="card form" onSubmit={handleSubmit}>
          <label>Nom<input name="name" defaultValue={site.name} required /></label>
          <label>Adresse<input name="address" defaultValue={site.address} required /></label>
          <label>
            Secteur
            <select name="secteur" defaultValue={site.secteur?._id} required>
              {!sectors.some((sector) => sector._id === site.secteur?._id) && (
                <option value={site.secteur?._id}>{site.secteur?.name} (actuel)</option>
              )}
              {sectors.map((sector) => <option key={sector._id} value={sector._id}>{sector.name}</option>)}
            </select>
          </label>
          <p>Choisissez la position sur la carte. Elle et le secteur ne peuvent plus changer après un premier signalement.</p>
          <GeoAssistMap position={position} selectable onPositionSelect={setPosition} />
          {error && <p className="error-state" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={saving || !position}>
            {saving ? 'Enregistrement...' : 'Mettre à jour'}
          </button>
        </form>
      )}
      {!loading && error && !site && <p className="error-state" role="alert">{error}</p>}
    </Page>
  )
}
