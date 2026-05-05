export default function SignBulletList({ items }) {
  return (
    <ul className="sign-list">
      {items.map((s, i) => (
        <li key={i} className="sign-item">
          <span className={`sign-dot ${s.dot}`} />
          <div>
            <strong>{s.title}</strong>
            <p>{s.desc}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
