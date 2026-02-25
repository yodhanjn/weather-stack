import { useState } from 'react'
import { getMarine } from '../api/weatherstack'

export default function Marine() {
  const [lat, setLat] = useState('')
  const [lon, setLon] = useState('')
  const [units, setUnits] = useState('m')
  const [tide, setTide] = useState<'yes' | 'no'>('yes')
  const [data, setData] = useState<Awaited<ReturnType<typeof getMarine>> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const search = async () => {
    const la = parseFloat(lat)
    const lo = parseFloat(lon)
    if (Number.isNaN(la) || Number.isNaN(lo)) return
    setError(null)
    setLoading(true)
    try {
      const res = await getMarine(la, lo, { tide, units })
      setData(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Marine data requires Standard plan or higher.')
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  const unitLabel = units === 'm' ? '°C' : units === 'f' ? '°F' : 'K'
  const forecastList = Array.isArray(data?.forecast) ? data.forecast : []

  return (
    <>
      <div className="header">
        <h1>Marine Weather</h1>
      </div>
      <div className="search-row" style={{ marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          className="search-input"
          value={lat}
          onChange={(e) => setLat(e.target.value)}
          placeholder="Latitude (e.g. 45.00)"
          style={{ maxWidth: '160px' }}
        />
        <input
          type="text"
          className="search-input"
          value={lon}
          onChange={(e) => setLon(e.target.value)}
          placeholder="Longitude (e.g. -2.00)"
          style={{ maxWidth: '160px' }}
        />
        <select className="filter-select" value={units} onChange={(e) => setUnits(e.target.value)}>
          <option value="m">Metric</option>
          <option value="f">Fahrenheit</option>
          <option value="s">Scientific</option>
        </select>
        <select className="filter-select" value={tide} onChange={(e) => setTide(e.target.value as 'yes' | 'no')}>
          <option value="yes">With tide</option>
          <option value="no">No tide</option>
        </select>
        <button
          className="btn btn-primary"
          onClick={search}
          disabled={loading || !lat.trim() || !lon.trim()}
        >
          {loading ? 'Loading…' : 'Get marine'}
        </button>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading && (
        <div className="empty-state">
          <div className="spinner" />
          <p>Loading marine weather…</p>
        </div>
      )}
      {!loading && data && (
        <>
          <div className="glass" style={{ padding: '1rem 1.25rem', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{data.request?.query ?? `Lat ${lat}, Lon ${lon}`}</h2>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Marine forecast</p>
          </div>
          <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
            {forecastList.slice(0, 7).map((day: { date?: string; mintemp?: number; maxtemp?: number; avgtemp?: number; uv_index?: number; tides?: { tideTime: string; tideHeight_mt: string; tide_type: string }[] }) => (
              <div key={day.date} className="glass stat-card" style={{ padding: '1.25rem' }}>
                <div className="stat-label">{day.date}</div>
                <div className="stat-value" style={{ fontSize: '1.25rem' }}>
                  {day.mintemp}{unitLabel} – {day.maxtemp}{unitLabel}
                </div>
                <p style={{ margin: '0.5rem 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  Avg {day.avgtemp}{unitLabel} · UV {day.uv_index}
                </p>
                {day.tides && day.tides.length > 0 && (
                  <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--glass-border)' }}>
                    <div className="stat-label" style={{ marginBottom: '0.35rem' }}>Tides</div>
                    {day.tides.map((t, i) => (
                      <div key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {t.tide_type}: {t.tideTime} ({t.tideHeight_mt}m)
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      {!loading && !data && !error && (
        <div className="empty-state">
          <p>Enter latitude and longitude (e.g. 45.00, -2.00) for marine weather and tides. (Requires Standard plan.)</p>
        </div>
      )}
    </>
  )
}
