import { useEffect, useMemo, useState } from 'react'
import GeoAssistMap from '../../components/map/GeoAssistMap'
import Page from '../../components/common/Page'
import { sectorService } from '../../services/sectorService'
import { getApiError } from '../../utils/apiError'

export default function SectorsPage() {
  const [sectors, setSectors] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([sectorService.getAll(true), sectorService.getAll(false)])
      .then(([activeResponse, inactiveResponse]) => {
        if (!active) return
        const allSectors = [
          ...activeResponse.data.data,
          ...inactiveResponse.data.data,
        ].sort((left, right) => left.name.localeCompare(right.name, 'fr'))
        setSectors(allSectors)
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

  const visibleSectors = useMemo(
    () => sectors.filter((sector) => (
      filter === 'all' || sector.active === (filter === 'active')
    )),
    [filter, sectors],
  )

  const markers = useMemo(
    () => visibleSectors
      .filter((sector) => sector.geoPoint?.coordinates?.length === 2)
      .map((sector) => ({
        id: sector._id,
        label: `${sector.name} (${sector.code})`,
        coordinates: sector.geoPoint.coordinates,
      })),
    [visibleSectors],
  )

  return (
    <Page title="Secteurs">
      <p className="page-description">
        Consultez les secteurs desservis et leur emplacement géographique.
      </p>
      <div className="sector-filters" aria-label="Filtrer les secteurs">
        {[
          ['all', `Tous (${sectors.length})`],
          ['active', `Actifs (${sectors.filter((sector) => sector.active).length})`],
          ['inactive', `Inactifs (${sectors.filter((sector) => !sector.active).length})`],
        ].map(([value, label]) => (
          <button
            aria-pressed={filter === value}
            className={`filter-chip${filter === value ? ' is-selected' : ''}`}
            key={value}
            onClick={() => setFilter(value)}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="error-state" role="alert">{error}</p>}
      {loading ? (
        <p className="loading-state" role="status">Chargement des secteurs...</p>
      ) : visibleSectors.length === 0 ? (
        <p className="empty-state">Aucun secteur à afficher.</p>
      ) : (
        <>
          {markers.length > 0 && (
            <section className="sector-map-card">
              <GeoAssistMap markers={markers} />
            </section>
          )}
          <section className="grid sector-grid">
            {visibleSectors.map((sector) => (
              <article className="card sector-card" key={sector._id}>
                <div className="sector-card-heading">
                  <div>
                    <p className="sector-code">{sector.code}</p>
                    <h2>{sector.name}</h2>
                  </div>
                  <span className={`status-badge ${sector.active ? 'is-active' : 'is-inactive'}`}>
                    {sector.active ? 'Actif' : 'Inactif'}
                  </span>
                </div>
                {sector.geoPoint?.coordinates?.length === 2 && (
                  <p className="sector-coordinates">
                    {sector.geoPoint.coordinates[1].toFixed(4)}° N,{' '}
                    {Math.abs(sector.geoPoint.coordinates[0]).toFixed(4)}° {sector.geoPoint.coordinates[0] < 0 ? 'O' : 'E'}
                  </p>
                )}
              </article>
            ))}
          </section>
        </>
      )}
    </Page>
  )
}
