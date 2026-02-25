import { useState } from 'react'
import SearchBar from '../components/SearchBar'
import { getAutocomplete } from '../api/weatherstack'

type LocationResult = { name: string; country: string; region: string; lat: string; lon: string; timezone_id?: string; utc_offset?: string }

export default function LocationSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<LocationResult[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('')

  const search = async () => {
    const q = query.trim()
    if (!q) return
    setError(null)
    setLoading(true)
    try {
      const data = await getAutocomplete(q)
      setResults((data.results || []) as LocationResult[])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Location search requires Standard plan or higher.')
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const filtered = filter.trim()
    ? results.filter(
        (r) =>
          r.name.toLowerCase().includes(filter.toLowerCase()) ||
          r.country.toLowerCase().includes(filter.toLowerCase()) ||
          r.region.toLowerCase().includes(filter.toLowerCase())
      )
    : results

  return (
    <>
      <div className="header">
        <h1>Location Search</h1>
      </div>
      <div className="search-row" style={{ marginBottom: '1rem' }}>
        <SearchBar value={query} onChange={setQuery} placeholder="Search cities, regions, countries..." />
        <button className="btn btn-primary" onClick={search} disabled={loading || !query.trim()}>
          {loading ? 'Searching…' : 'Search'}
        </button>
      </div>
      {results.length > 0 && (
        <div className="search-row" style={{ marginBottom: '1rem' }}>
          <input
            type="text"
            className="search-input"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter results..."
            style={{ maxWidth: '280px' }}
          />
        </div>
      )}
      {error && <div className="alert alert-error">{error}</div>}
      {loading && (
        <div className="empty-state">
          <div className="spinner" />
          <p>Searching locations…</p>
        </div>
      )}
      {!loading && results.length > 0 && (
        <div className="glass" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Region</th>
                <th>Country</th>
                <th>Latitude</th>
                <th>Longitude</th>
                <th>Timezone</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={`${r.lat}-${r.lon}-${r.name}`}>
                  <td>{r.name}</td>
                  <td>{r.region}</td>
                  <td>{r.country}</td>
                  <td>{r.lat}</td>
                  <td>{r.lon}</td>
                  <td>{r.timezone_id ?? '—'} ({r.utc_offset ?? '—'})</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p style={{ padding: '1rem', color: 'var(--text-secondary)', margin: 0 }}>No results match the filter.</p>
          )}
        </div>
      )}
      {!loading && results.length === 0 && !error && (
        <div className="empty-state">
          <p>Use the search to find locations by name. Use these in Current, Forecast, or Historical weather. (Requires Standard plan.)</p>
        </div>
      )}
    </>
  )
}
