import { useState, useRef, useEffect } from 'react'
import { getAutocomplete } from '../api/weatherstack'

type LocationResult = { name: string; country: string; region: string; lat: string; lon: string }

type Props = {
  value: string
  onChange: (value: string) => void
  onSelect?: (result: LocationResult) => void
  placeholder?: string
  disabled?: boolean
}

export default function SearchBar({ value, onChange, onSelect, placeholder = 'Search location...', disabled }: Props) {
  const [suggestions, setSuggestions] = useState<LocationResult[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const wrapRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!value.trim()) {
      setSuggestions([])
      setOpen(false)
      return
    }
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const data = await getAutocomplete(value.trim())
        const list = (data.results || []) as LocationResult[]
        setSuggestions(list)
        setOpen(list.length > 0)
        setSelectedIndex(0)
      } catch {
        setSuggestions([])
        setOpen(false)
      } finally {
        setLoading(false)
      }
    }, 320)
    return () => clearTimeout(debounceRef.current)
  }, [value])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (item: LocationResult) => {
    onChange(`${item.name}, ${item.country}`)
    onSelect?.(item)
    setOpen(false)
    setSuggestions([])
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open || suggestions.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((i) => (i + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((i) => (i - 1 + suggestions.length) % suggestions.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      handleSelect(suggestions[selectedIndex])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="search-input-wrap" ref={wrapRef}>
      <span className="search-icon" aria-hidden>
        🔍
      </span>
      <input
        type="text"
        className="search-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
      />
      {open && (
        <ul className="autocomplete-list glass-subtle">
          {loading && <li className="autocomplete-item">Loading...</li>}
          {!loading &&
            suggestions.map((item, i) => (
              <li
                key={`${item.lat}-${item.lon}-${item.name}`}
                className="autocomplete-item"
                data-selected={i === selectedIndex}
                onClick={() => handleSelect(item)}
              >
                {item.name}, {item.region}, {item.country}
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}
