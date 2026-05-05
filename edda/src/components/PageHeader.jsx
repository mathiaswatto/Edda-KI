import { Link } from 'react-router-dom'

export default function PageHeader({ title, subtitle }) {
  return (
    <div className="page-header">
      <Link to="/" className="back-btn">
        ← Tilbake
      </Link>
      <h1>{title}</h1>
      {subtitle ? <p>{subtitle}</p> : null}
    </div>
  )
}
