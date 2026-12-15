import { useEffect, useState } from 'react'
import Page from '../../components/common/Page'
import { statisticsService } from '../../services/statisticsService'
import { getApiError } from '../../utils/apiError'

const TODAY = new Date().toISOString().slice(0, 10)
const YEAR_START = `${TODAY.slice(0, 4)}-01-01`

export default function ClientDashboardPage() {
  const [from, setFrom] = useState(YEAR_START)
  const [to, setTo] = useState(TODAY)
  const [statistics, setStatistics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadStatistics = async (startDate, endDate) => {
    setLoading(true)
    setError('')
    try {
      const response = await statisticsService.getSectorStatistics({
        from: startDate,
        to: endDate,
      })
      setStatistics(response.data.data)
    } catch (requestError) {
      setError(getApiError(requestError))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    statisticsService
      .getSectorStatistics({ from: YEAR_START, to: TODAY })
      .then((response) => {
        if (active) setStatistics(response.data.data)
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

  const handleSubmit = (event) => {
    event.preventDefault()
    loadStatistics(from, to)
  }

  const total = statistics.reduce((sum, item) => sum + item.total, 0)
  const completed = statistics.reduce((sum, item) => sum + item.completed, 0)
  const completedWithTime = statistics.filter(
    (item) => item.averageResolutionMinutes !== null && item.completed > 0,
  )
  const averageMinutes = completedWithTime.length
    ? completedWithTime.reduce(
        (sum, item) => sum + item.averageResolutionMinutes * item.completed,
        0,
      ) / completedWithTime.reduce((sum, item) => sum + item.completed, 0)
    : null

  return (
    <Page title="Tableau de bord client">
      <form className="card form" onSubmit={handleSubmit} style={{ marginBottom: 16 }}>
        <label>
          Du
          <input type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} required />
        </label>
        <label>
          Au
          <input type="date" value={to} min={from} max={TODAY} onChange={(event) => setTo(event.target.value)} required />
        </label>
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? 'Chargement...' : 'Actualiser'}
        </button>
      </form>
      {error && <p className="error-state" role="alert">{error}</p>}
      <section className="grid">
        <article className="card"><h2>Mes interventions</h2><p>{loading ? '—' : total}</p></article>
        <article className="card"><h2>Interventions terminées</h2><p>{loading ? '—' : completed}</p></article>
        <article className="card">
          <h2>Délai moyen</h2>
          <p>{loading || averageMinutes === null ? '—' : `${Math.round(averageMinutes)} min`}</p>
        </article>
      </section>
      <section className="card" style={{ marginTop: 16 }}>
        <h2>Statistiques par secteur</h2>
        {loading ? <p>Chargement...</p> : statistics.length === 0 ? <p>Aucune donnée sur cette période.</p> : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr><th>Secteur</th><th>Total</th><th>Terminées</th><th>Délai moyen (min)</th></tr>
              </thead>
              <tbody>
                {statistics.map((item) => (
                  <tr key={item.secteurId}>
                    <td>{item.name || item.code}</td>
                    <td>{item.total}</td>
                    <td>{item.completed}</td>
                    <td>{item.averageResolutionMinutes === null ? '—' : Math.round(item.averageResolutionMinutes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Page>
  )
}
