const BASE_URL = 'https://api.weatherstack.com'
const API_KEY = import.meta.env.VITE_WEATHERSTACK_API_KEY

function buildParams(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams()
  search.set('access_key', API_KEY)
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') search.set(k, String(v))
  })
  return search.toString()
}

export async function getCurrent(query: string, units: string = 'm') {
  const qs = buildParams({ query, units })
  const res = await fetch(`${BASE_URL}/current?${qs}`)
  const data = await res.json()
  if (data.error) throw new Error(data.error.info || data.error.type)
  return data
}

export async function getForecast(query: string, forecast_days: number = 7, units: string = 'm') {
  const qs = buildParams({ query, forecast_days, units })
  const res = await fetch(`${BASE_URL}/forecast?${qs}`)
  const data = await res.json()
  if (data.error) throw new Error(data.error.info || data.error.type)
  return data
}

export async function getHistorical(
  query: string,
  historical_date: string,
  options?: { historical_date_end?: string; hourly?: 0 | 1; units?: string }
) {
  const params: Record<string, string | number | undefined> = {
    query,
    historical_date: options?.historical_date_end ? undefined : historical_date,
    historical_date_start: options?.historical_date_end ? historical_date : undefined,
    historical_date_end: options?.historical_date_end,
    hourly: options?.hourly ?? 0,
    units: options?.units ?? 'm',
  }
  const qs = buildParams(params)
  const res = await fetch(`${BASE_URL}/historical?${qs}`)
  const data = await res.json()
  if (data.error) throw new Error(data.error.info || data.error.type)
  return data
}

export async function getMarine(
  latitude: number,
  longitude: number,
  options?: { tide?: 'yes' | 'no'; hourly?: 0 | 1; units?: string }
) {
  const qs = buildParams({
    latitude,
    longitude,
    tide: options?.tide ?? 'yes',
    hourly: options?.hourly ?? 0,
    units: options?.units ?? 'm',
  })
  const res = await fetch(`${BASE_URL}/marine?${qs}`)
  const data = await res.json()
  if (data.error) throw new Error(data.error.info || data.error.type)
  return data
}

export async function getAutocomplete(query: string) {
  const qs = buildParams({ query })
  const res = await fetch(`${BASE_URL}/autocomplete?${qs}`)
  const data = await res.json()
  if (data.error) throw new Error(data.error.info || data.error.type)
  return data
}
