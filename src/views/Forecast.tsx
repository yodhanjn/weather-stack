import { useState } from 'react'
import SearchBar from '../components/SearchBar'
import { getForecast } from '../api/weatherstack'

export default function Forecast() {
  const [query, setQuery] = useState('')
  const [units, setUnits] = useState('m')
  const [days, setDays] = useState(7)
  const [data, setData] = useState<Awaited<ReturnType<typeof getForecast>> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const search = async () => {
    const q = query.trim()
    if (!q) return
    setError(null)
    setLoading(true)
    try {
      const res = await getForecast(q, days, units)
      setData(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Forecast requires Professional plan or higher.')
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  const unitLabel = units === 'm' ? '°C' : units === 'f' ? '°F' : 'K'
  type ForecastDay = { date?: string; mintemp?: number; maxtemp?: number; avgtemp?: number; uv_index?: number; astro?: { sunrise: string; sunset: string } }
  const forecastObj = data?.forecast ? (Object.entries(data.forecast) as [string, ForecastDay][]) : []

  return (
    <>
      <div className="header">
        <h1>Weather Forecast</h1>
      </div>
      <div className="search-row" style={{ marginBottom: '1.5rem' }}>
        <SearchBar value={query} onChange={setQuery} placeholder="City or location..." />
        <select className="filter-select" value={days} onChange={(e) => setDays(Number(e.target.value))}>
          <option value={3}>3 days</option>
          <option value={7}>7 days</option>
          <option value={14}>14 days</option>
        </select>
        <select className="filter-select" value={units} onChange={(e) => setUnits(e.target.value)}>
          <option value="m">Metric</option>
          <option value="f">Fahrenheit</option>
          <option value="s">Scientific</option>
        </select>
        <button className="btn btn-primary" onClick={search} disabled={loading || !query.trim()}>
          {loading ? 'Loading…' : 'Get forecast'}
        </button>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading && (
        <div className="empty-state">
          <div className="spinner" />
          <p>Loading forecast…</p>
        </div>
      )}
      {!loading && data && (
        <>
          <div className="glass" style={{ padding: '1rem 1.25rem', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{data.location?.name}, {data.location?.country}</h2>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Up to {days}-day forecast</p>
          </div>
          <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
            {forecastObj.map(([dateStr, day]) => (
              <div key={dateStr} className="glass stat-card" style={{ padding: '1.25rem' }}>
                <div className="stat-label">{dateStr}</div>
                <div className="stat-value" style={{ fontSize: '1.25rem' }}>
                  {day.mintemp}{unitLabel} – {day.maxtemp}{unitLabel}
                </div>
                <p style={{ margin: '0.5rem 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  Avg {day.avgtemp}{unitLabel} · UV {day.uv_index}
                </p>
                {day.astro && (
                  <p style={{ margin: '0.35rem 0 0', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    ☀️ {day.astro.sunrise} – {day.astro.sunset}
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      {!loading && !data && !error && (
        <div className="empty-state">
          <p>Enter a location and request a forecast. (Requires Professional plan for forecast data.)</p>
        </div>
      )}
    </>
  )
}
