import { useState } from 'react'
import SearchBar from '../components/SearchBar'
import { getCurrent } from '../api/weatherstack'

export default function CurrentWeather() {
  const [query, setQuery] = useState('')
  const [units, setUnits] = useState('m')
  const [data, setData] = useState<Awaited<ReturnType<typeof getCurrent>> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const search = async (q?: string) => {
    const qq = (q ?? query).trim()
    if (!qq) return
    setError(null)
    setLoading(true)
    try {
      const res = await getCurrent(qq, units)
      setData(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed')
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  const unitLabel = units === 'm' ? '°C' : units === 'f' ? '°F' : 'K'
  const windUnit = units === 'f' ? 'mph' : 'km/h'

  return (
    <>
      <div className="header">
        <h1>Current Weather</h1>
      </div>
      <div className="search-row" style={{ marginBottom: '1.5rem' }}>
        <SearchBar value={query} onChange={setQuery} placeholder="City, ZIP, or coordinates..." />
        <select
          className="filter-select"
          value={units}
          onChange={(e) => {
            setUnits(e.target.value)
            if (data) search(query || undefined)
          }}
        >
          <option value="m">Metric (°C)</option>
          <option value="f">Fahrenheit (°F)</option>
          <option value="s">Scientific (K)</option>
        </select>
        <button className="btn btn-primary" onClick={() => search()} disabled={loading || !query.trim()}>
          {loading ? 'Loading…' : 'Search'}
        </button>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading && (
        <div className="empty-state">
          <div className="spinner" />
          <p>Fetching weather…</p>
        </div>
      )}
      {!loading && data && (
        <div className="glass" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.5rem' }}>{data.location?.name}, {data.location?.country}</h2>
              <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {data.location?.region} · {data.location?.localtime}
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {data.current?.weather_icons?.[0] && (
                <img src={data.current.weather_icons[0]} alt="" width={64} height={64} />
              )}
              <div>
                <span style={{ fontSize: '2.5rem', fontWeight: 700 }}>{data.current?.temperature}{unitLabel}</span>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  {data.current?.weather_descriptions?.[0]}
                </p>
                <p style={{ margin: '0.15rem 0 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Feels like {data.current?.feelslike}{unitLabel}
                </p>
              </div>
            </div>
          </div>
          <div className="card-grid">
            <div className="glass-subtle stat-card">
              <div className="stat-label">Wind</div>
              <div className="stat-value">{data.current?.wind_speed} {windUnit} {data.current?.wind_dir}</div>
            </div>
            <div className="glass-subtle stat-card">
              <div className="stat-label">Humidity</div>
              <div className="stat-value">{data.current?.humidity}%</div>
            </div>
            <div className="glass-subtle stat-card">
              <div className="stat-label">Pressure</div>
              <div className="stat-value">{data.current?.pressure} mb</div>
            </div>
            <div className="glass-subtle stat-card">
              <div className="stat-label">UV Index</div>
              <div className="stat-value">{data.current?.uv_index}</div>
            </div>
            <div className="glass-subtle stat-card">
              <div className="stat-label">Visibility</div>
              <div className="stat-value">{data.current?.visibility} km</div>
            </div>
            <div className="glass-subtle stat-card">
              <div className="stat-label">Cloud cover</div>
              <div className="stat-value">{data.current?.cloudcover}%</div>
            </div>
          </div>
          {data.current?.astro && (
            <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--glass-border)' }}>
              <div className="stat-label" style={{ marginBottom: '0.5rem' }}>Sun &amp; Moon</div>
              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                <span>Sunrise {data.current.astro.sunrise}</span>
                <span>Sunset {data.current.astro.sunset}</span>
                <span>Moon: {data.current.astro.moon_phase} ({data.current.astro.moon_illumination}%)</span>
              </div>
            </div>
          )}
        </div>
      )}
      {!loading && !data && !error && (
        <div className="empty-state">
          <p>Enter a location and click Search to see current weather.</p>
        </div>
      )}
    </>
  )
}
