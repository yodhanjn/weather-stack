import type { View } from '../App'

type Props = { activeView: View; onNavigate: (v: View) => void; children: React.ReactNode }

export default function Layout({ activeView, onNavigate, children }: Props) {
  const navItems = [
    { id: 'current' as const, label: 'Current' },
    { id: 'forecast' as const, label: 'Forecast' },
    { id: 'historical' as const, label: 'Historical' },
    { id: 'marine' as const, label: 'Marine' },
    { id: 'location' as const, label: 'Locations' },
  ]

  return (
    <div className="layout">
      <aside className="sidebar glass-subtle">
        <div style={{ padding: '0 0.5rem 0.75rem', borderBottom: '1px solid var(--glass-border)', marginBottom: '0.5rem' }}>
          <span style={{ fontWeight: 600, fontSize: '1rem' }}>WeatherStack</span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(({ id, label }) => (
            <a
              key={id}
              href="#"
              className={activeView === id ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault()
                onNavigate(id)
              }}
            >
              {label}
            </a>
          ))}
        </nav>
      </aside>
      <main className="main">
        {children}
      </main>
    </div>
  )
}
