import { useState } from 'react'
import Page from '../../components/common/Page'
import GeoAssistMap from '../../components/map/GeoAssistMap'
import { useGeolocation } from '../../hooks/useGeolocation'
import { technicianService } from '../../services/technicianService'
import { getApiError } from '../../utils/apiError'

export default function PositionPage() {
  const { position, setPosition, error, loading, getCurrentPosition } = useGeolocation()
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [success, setSuccess] = useState('')

  const savePosition = async () => {
    if (!position) return
    setSaving(true)
    setSaveError('')
    setSuccess('')
    try {
      await technicianService.updatePosition(position)
      setSuccess('Votre position a été enregistrée.')
    } catch (requestError) {
      setSaveError(getApiError(requestError))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Page title="Ma position">
      <div className="card" style={{ marginBottom: 16 }}>
        <button className="primary-button" type="button" onClick={getCurrentPosition} disabled={loading}>
          {loading ? 'Localisation...' : 'Utiliser ma position'}
        </button>
        {error && <p className="error-state" role="alert">{error}</p>}
        {position && <p>Position : {position.coordinates[1]}, {position.coordinates[0]}</p>}
        {saveError && <p className="error-state" role="alert">{saveError}</p>}
        {success && <p role="status">{success}</p>}
        {position && (
          <button className="primary-button" type="button" onClick={savePosition} disabled={saving}>
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        )}
      </div>
      <GeoAssistMap position={position} selectable onPositionSelect={setPosition} />
    </Page>
  )
}
