import { NavLink } from 'react-router-dom'

const links = [
  { to: '/hallusinasjon', label: 'Hallusinasjon & Personvern' },
  { to: '/integritet',    label: 'Akademisk integritet' },
  { to: '/sjekkliste',    label: 'Sjekkliste' },
]

export default function Nav() {
  return (
    <nav>
      <NavLink to="/" className="nav-logo">
        Edda<span>*</span>
      </NavLink>
      <div className="nav-links">
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) => `nav-btn${isActive ? ' active' : ''}`}
          >
            {l.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
