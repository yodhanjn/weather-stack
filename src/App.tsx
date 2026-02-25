import { useState } from 'react'
import Layout from './components/Layout'
import CurrentWeather from './views/CurrentWeather'
import Forecast from './views/Forecast'
import Historical from './views/Historical'
import Marine from './views/Marine'
import LocationSearch from './views/LocationSearch'

export type View = 'current' | 'forecast' | 'historical' | 'marine' | 'location'

function App() {
  const [view, setView] = useState<View>('current')

  return (
    <div className="app">
      <Layout activeView={view} onNavigate={setView}>
        {view === 'current' && <CurrentWeather />}
        {view === 'forecast' && <Forecast />}
        {view === 'historical' && <Historical />}
        {view === 'marine' && <Marine />}
        {view === 'location' && <LocationSearch />}
      </Layout>
    </div>
  )
}

export default App
