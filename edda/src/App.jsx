import { Routes, Route, useLocation } from 'react-router-dom'
import Nav from './components/Nav'
import HomePage from './pages/HomePage'
import HallusPage from './pages/HallusPage'
import IntegritetPage from './pages/IntegritetPage'
import SjekklistePage from './pages/SjekklistePage'

export default function App() {
  const location = useLocation()

  return (
    <>
      <Nav />
      <div key={location.pathname} className="route-transition">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/hallusinasjon" element={<HallusPage />} />
          <Route path="/integritet" element={<IntegritetPage />} />
          <Route path="/sjekkliste" element={<SjekklistePage />} />
        </Routes>
      </div>
    </>
  )
}
