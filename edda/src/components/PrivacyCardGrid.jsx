export default function PrivacyCardGrid({ items, textKey = 'info' }) {
  return (
    <div className="privacy-grid">
      {items.map((r, i) => (
        <div key={i} className={`priv-card risk-${r.level}`}>
          <div className="title">{r.title}</div>
          <p>{r[textKey]}</p>
        </div>
      ))}
    </div>
  )
}
