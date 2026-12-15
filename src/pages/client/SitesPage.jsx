import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Page from '../../components/common/Page'
import { siteService } from '../../services/siteService'
import { getApiError } from '../../utils/apiError'

export default function SitesPage() {
  const [sites, setSites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    siteService
      .getAll()
      .then((response) => setSites(response.data.data))
      .catch((requestError) => setError(getApiError(requestError)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <Page title="Mes sites" actions={<Link className="primary-button" to="/client/sites/create">Nouveau site</Link>}>
      {error && <p className="error-state" role="alert">{error}</p>}
      {loading ? (
        <p className="loading-state" role="status">Chargement des sites...</p>
      ) : sites.length === 0 ? (
        <p className="empty-state">Vous n’avez pas encore de site.</p>
      ) : (
        <section className="grid">
          {sites.map((site) => (
            <article className="card" key={site._id}>
              <h2>{site.name}</h2>
              <p>{site.address}</p>
              <p>Secteur : {site.secteur?.name || '—'}</p>
              <p>
                Position : {site.geoPoint?.coordinates?.[1]}, {site.geoPoint?.coordinates?.[0]}
              </p>
              <Link to={`/client/sites/${site._id}/edit`}>Modifier le site</Link>
            </article>
          ))}
        </section>
      )}
    </Page>
  )
}
