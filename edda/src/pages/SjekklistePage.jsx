import { useState, useCallback, useRef } from 'react'
import { mockChecklist } from '../utils/mockData'
import { useScrollOn } from '../hooks/useScrollOn'
import PageHeader from '../components/PageHeader'

const SITUATIONS = [
  { id: 'innlevering', label: 'Innlevering', sub: 'Oppgave / essay' },
  { id: 'eksamen', label: 'Eksamen', sub: 'Skriftlig / hjemme' },
  { id: 'presentasjon', label: 'Presentasjon', sub: 'Muntlig / slides' },
  { id: 'gruppearbeid', label: 'Gruppearbeid', sub: 'Felles oppgave' },
  { id: 'semesteroppgave', label: 'Semesteroppgave', sub: 'Større prosjekt' },
]

const SECTIONS = [
  { key: 'forbidden', title: 'Ikke tillatt', headingClass: 'check-heading-strong', dotClass: 'traffic-strong', itemClass: 'item-strong', idPrefix: 'f' },
  { key: 'grey', title: 'Gråsone – avklar med faglærer', headingClass: 'check-heading-mid', dotClass: 'traffic-mid', itemClass: 'item-mid', idPrefix: 'g' },
  { key: 'allowed', title: 'Tillatt', headingClass: 'check-heading-strong', dotClass: 'traffic-light', itemClass: 'item-light', idPrefix: 'a' },
]

export default function SjekklistePage() {
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(false)
  const [checklist, setChecklist] = useState(null)
  const [checked, setChecked] = useState({})
  const firstRef = useRef(null)

  const generate = useCallback(() => {
    if (!selected) return
    setLoading(true)
    setChecklist(null)
    setChecked({})
    setTimeout(() => {
      setChecklist(mockChecklist(selected))
      setLoading(false)
    }, 1300)
  }, [selected])

  useScrollOn(Boolean(checklist), firstRef, 'top', 88)

  return (
    <div className="page">
      <PageHeader
        title="Sjekkliste-generator"
        subtitle="Velg din akademiske situasjon og få en tilpasset KI-bruk-sjekkliste."
      />

      <div className="content">
        <div className="step-label">
          <span className="step-num">01</span> — Velg situasjon
        </div>

        <div className="situation-grid">
          {SITUATIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`situation-btn${selected === s.id ? ' selected' : ''}`}
              onClick={() => {
                setSelected(s.id)
                setChecklist(null)
              }}
            >
              <div className="sit-label">{s.label}</div>
              <div className="sit-sub">{s.sub}</div>
            </button>
          ))}
        </div>

        <button type="button" className="primary-btn" onClick={generate} disabled={loading || !selected}>
          {loading ? (
            <>
              <span className="spinner" /> Genererer sjekkliste...
            </>
          ) : (
            'Generer sjekkliste'
          )}
        </button>

        {checklist ? (
          <div className="checklist-result">
            <hr className="divider" />
            {SECTIONS.map((sec, idx) => (
              <div key={sec.key} ref={idx === 0 ? firstRef : undefined} className="check-section">
                <h4 className={sec.headingClass}>
                  <span className={`traffic-dot ${sec.dotClass}`} />
                  {sec.title}
                </h4>
                <div className="check-items">
                  {checklist[sec.key].map((item, i) => {
                    const id = `${sec.idPrefix}-${i}`
                    const done = Boolean(checked[id])
                    return (
                      <div key={id} className={`check-item ${sec.itemClass}`}>
                        <input type="checkbox" id={id} checked={done} onChange={() => setChecked((p) => ({ ...p, [id]: !p[id] }))} />
                        <label htmlFor={id} className={done ? 'is-done' : undefined}>
                          {item}
                        </label>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
            <div className="note-box">
              <p>
                Denne sjekklisten er veiledende og basert på generelle retningslinjer. Sjekk alltid med din
                institusjon og faglærer for spesifikke regler.
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
