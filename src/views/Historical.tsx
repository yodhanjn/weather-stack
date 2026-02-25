import { useState } from 'react'
import SearchBar from '../components/SearchBar'
import { getHistorical } from '../api/weatherstack'

export default function Historical() {
  const [query, setQuery] = useState('')
  const [singleDate, setSingleDate] = useState('')
  const [dateStart, setDateStart] = useState('')
  const [dateEnd, setDateEnd] = useState('')
  const [useRange, setUseRange] = useState(false)
  const [units, setUnits] = useState('m')
  const [data, setData] = useState<Awaited<ReturnType<typeof getHistorical>> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const search = async () => {
    const q = query.trim()
    if (!q) return
    if (useRange) {
      if (!dateStart.trim() || !dateEnd.trim()) return
    } else {
      if (!singleDate.trim()) return
    }
    setError(null)
    setLoading(true)
    try {
      const res = await getHistorical(
        q,
        useRange ? dateStart : singleDate,
        useRange ? { historical_date_end: dateEnd, units } : { units }
      )
      setData(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Historical data requires Standard plan or higher.')
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  const unitLabel = units === 'm' ? '°C' : units === 'f' ? '°F' : 'K'
  type HistoricalDay = { mintemp?: number; maxtemp?: number; avgtemp?: number; sunhour?: number; uv_index?: number; astro?: { sunrise: string; sunset: string } }
  const historicalObj = data?.historical ? (Object.entries(data.historical) as [string, HistoricalDay][]) : []

  return (
    <>
      <div className="header">
        <h1>Historical Weather</h1>
      </div>
      <div className="search-row" style={{ marginBottom: '1rem', flexWrap: 'wrap' }}>
        <SearchBar value={query} onChange={setQuery} placeholder="City or location..." />
        <select className="filter-select" value={units} onChange={(e) => setUnits(e.target.value)}>
          <option value="m">Metric</option>
          <option value="f">Fahrenheit</option>
          <option value="s">Scientific</option>
        </select>
      </div>
      <div className="glass-subtle" style={{ padding: '1rem', marginBottom: '1rem' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', cursor: 'pointer' }}>
          <input type="radio" checked={!useRange} onChange={() => setUseRange(false)} />
          Single date
        </label>
        {!useRange && (
          <input
            type="date"
            value={singleDate}
            onChange={(e) => setSingleDate(e.target.value)}
            style={{
              padding: '0.5rem',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              marginRight: '0.5rem',
            }}
          />
        )}
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem', cursor: 'pointer' }}>
          <input type="radio" checked={useRange} onChange={() => setUseRange(true)} />
          Date range (max 60 days)
        </label>
        {useRange && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <input
              type="date"
              value={dateStart}
              onChange={(e) => setDateStart(e.target.value)}
              style={{
                padding: '0.5rem',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
              }}
            />
            <span>to</span>
            <input
              type="date"
              value={dateEnd}
              onChange={(e) => setDateEnd(e.target.value)}
              style={{
                padding: '0.5rem',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        )}
        <button
          className="btn btn-primary"
          style={{ marginTop: '1rem' }}
          onClick={search}
          disabled={loading || !query.trim() || (!useRange && !singleDate) || (useRange && (!dateStart || !dateEnd))}
        >
          {loading ? 'Loading…' : 'Get historical'}
        </button>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading && (
        <div className="empty-state">
          <div className="spinner" />
          <p>Loading historical data…</p>
        </div>
      )}
      {!loading && data && (
        <>
          <div className="glass" style={{ padding: '1rem 1.25rem', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{data.location?.name}, {data.location?.country}</h2>
          </div>
          <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
            {historicalObj.map(([dateStr, day]) => (
              <div key={dateStr} className="glass stat-card" style={{ padding: '1.25rem' }}>
                <div className="stat-label">{dateStr}</div>
                <div className="stat-value" style={{ fontSize: '1.25rem' }}>
                  {day.mintemp}{unitLabel} – {day.maxtemp}{unitLabel}
                </div>
                <p style={{ margin: '0.5rem 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  Avg {day.avgtemp}{unitLabel} · Sun {day.sunhour}h · UV {day.uv_index}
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
          <p>Enter a location, pick a date or range, and search. (Requires Standard plan.)</p>
        </div>
      )}
    </>
  )
}
