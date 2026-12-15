import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import GeoAssistMap from '../../components/map/GeoAssistMap'
import Page from '../../components/common/Page'
import { useGeolocation } from '../../hooks/useGeolocation'
import { sectorService } from '../../services/sectorService'
import { siteService } from '../../services/siteService'
import { getApiError } from '../../utils/apiError'

export default function CreateSitePage() {
  const [sectors, setSectors] = useState([])
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [sectorId, setSectorId] = useState('')
  const [sectorLoading, setSectorLoading] = useState(true)
  const [sectorError, setSectorError] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const { position, setPosition, error: locationError, loading, getCurrentPosition } = useGeolocation()
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    sectorService
      .getAll(true)
      .then((response) => {
        if (active) setSectors(response.data.data)
      })
      .catch((requestError) => {
        if (active) setSectorError(getApiError(requestError))
      })
      .finally(() => {
        if (active) setSectorLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const retryLoadingSectors = async () => {
    setSectorError('')
    setSectorLoading(true)
    try {
      const response = await sectorService.getAll(true)
      setSectors(response.data.data)
    } catch (requestError) {
      setSectorError(getApiError(requestError))
    } finally {
      setSectorLoading(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSaving(true)

    try {
      await siteService.create({
        name: name.trim(),
        address: address.trim(),
        secteur: sectorId,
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
    <Page title="Créer un site">
      <form className="card form" onSubmit={handleSubmit}>
        <label>Nom<input name="name" value={name} onChange={(event) => setName(event.target.value)} required /></label>
        <label>Adresse<input name="address" value={address} onChange={(event) => setAddress(event.target.value)} required /></label>
        <label>
          Secteur
          <select
            value={sectorId}
            onChange={(event) => setSectorId(event.target.value)}
            disabled={sectorLoading || sectors.length === 0}
            required
          >
            <option value="">
              {sectorLoading
                ? 'Chargement des secteurs...'
                : sectors.length
                  ? 'Choisir un secteur'
                  : 'Aucun secteur actif disponible'}
            </option>
            {sectors.map((sector) => <option key={sector._id} value={sector._id}>{sector.name}</option>)}
          </select>
        </label>
        {sectorLoading && <p className="loading-state" role="status">Récupération des secteurs depuis le serveur...</p>}
        {sectorError && (
          <div className="error-state" role="alert">
            <p>{sectorError}</p>
            <button className="primary-button" type="button" onClick={retryLoadingSectors}>
              Réessayer
            </button>
          </div>
        )}
        {!sectorLoading && !error && sectors.length === 0 && (
          <p className="empty-state">
            Aucun secteur actif n’est disponible pour créer un site.{' '}
            <Link to="/client/secteurs">Consulter tous les secteurs</Link>
          </p>
        )}
        <div>
          <button className="primary-button" type="button" onClick={getCurrentPosition} disabled={loading}>
            {loading ? 'Localisation...' : 'Utiliser ma position'}
          </button>
          {position && <p>Position : {position.coordinates[1]}, {position.coordinates[0]}</p>}
          {locationError && <p className="error-state" role="alert">{locationError}</p>}
        </div>
        <p>Cliquez sur la carte pour choisir la position du site.</p>
        <GeoAssistMap position={position} selectable onPositionSelect={setPosition} />
        {error && <p className="error-state" role="alert">{error}</p>}
        <button className="primary-button" type="submit" disabled={saving || !position || !sectorId}>
          {saving ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </form>
    </Page>
  )
}
