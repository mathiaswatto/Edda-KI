export default function TabBar({ tabs, value, onChange }) {
  return (
    <div className="tabs">
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          className={`tab-btn${value === id ? ' active' : ''}`}
          onClick={() => onChange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
