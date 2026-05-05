import { useState, useCallback, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useTextAnalysis } from '../hooks/useTextAnalysis'
import { useScrollOn } from '../hooks/useScrollOn'
import AnalysisResultPanel from '../components/AnalysisResultPanel'

const CARDS = [
  {
    to: '/hallusinasjon',
    accent: 'H',
    title: 'Hallusinasjon & Personvern',
    desc: 'Sjekk om KI har funnet opp fakta, og om teksten din inneholder sensitiv informasjon.',
    tags: ['KI-analyse', 'Faktasjekk', 'GDPR'],
  },
  {
    to: '/integritet',
    accent: 'A',
    title: 'Akademisk integritet',
    desc: 'Hva er juks? Hvordan siterer du KI? Trafikklys-regler og FAQ for studenter.',
    tags: ['Juks-regler', 'Sitering', 'FAQ', 'Ordliste'],
  },
  {
    to: '/sjekkliste',
    accent: 'S',
    title: 'Sjekkliste-generator',
    desc: 'Velg din situasjon og få en tilpasset sjekkliste over hva som er tillatt, grå-sone og forbudt.',
    tags: ['Innlevering', 'Eksamen', 'Presentasjon'],
  },
]

const DEMO_TEXT = 'kuer er søte'
const DEMO_RESULT = {
  score: 0,
  findings: [
    { level: 'light', text: 'Teksten er enkel og uten hallusinasjonsindikatorer.' },
    { level: 'light', text: 'Ingen faktapåstander som krever kildeverifisering.' },
    { level: 'light', text: 'Lav personvernrisiko i dette utsnittet.' },
  ],
}

export default function HomePage() {
  const { text, setText, loading, setLoading, result, setResult, cacheHit, setCacheHit, analyze } =
    useTextAnalysis('basic')
  const [isTypingDemo, setIsTypingDemo] = useState(true)
  const [showDemoCursor, setShowDemoCursor] = useState(true)
  const [demoCursorStage, setDemoCursorStage] = useState('typing')
  const [hasUserScrolled, setHasUserScrolled] = useState(false)

  const resultRef = useRef(null)
  const typingTimerRef = useRef(null)
  const analyzeTimerRef = useRef(null)
  const demoStoppedRef = useRef(false)

  useScrollOn(Boolean(result), resultRef, 'bottom', 36)

  const stopDemo = useCallback(() => {
    demoStoppedRef.current = true
    clearTimeout(typingTimerRef.current)
    clearTimeout(analyzeTimerRef.current)
    setIsTypingDemo(false)
    setShowDemoCursor(false)
    setLoading(false)
  }, [setLoading])

  useEffect(() => {
    const unlock = () => setHasUserScrolled(true)
    const onKey = (e) => {
      if (['ArrowDown', 'PageDown', 'Space', ' '].includes(e.code || e.key)) unlock()
    }
    window.addEventListener('wheel', unlock, { passive: true })
    window.addEventListener('touchmove', unlock, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', unlock)
      window.removeEventListener('touchmove', unlock)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    let i = 0
    const step = () => {
      if (demoStoppedRef.current) return
      if (i <= DEMO_TEXT.length) {
        setText(DEMO_TEXT.slice(0, i++))
        typingTimerRef.current = setTimeout(step, 190)
        return
      }
      analyzeTimerRef.current = setTimeout(() => {
        if (demoStoppedRef.current) return
        setDemoCursorStage('moving')
        analyzeTimerRef.current = setTimeout(() => {
          if (demoStoppedRef.current) return
          setDemoCursorStage('clicking')
          setLoading(true)
          setResult(null)
          analyzeTimerRef.current = setTimeout(() => {
            if (demoStoppedRef.current) return
            setResult(DEMO_RESULT)
            setLoading(false)
            setIsTypingDemo(false)
            setShowDemoCursor(false)
          }, 1700)
        }, 1200)
      }, 800)
    }
    typingTimerRef.current = setTimeout(step, 1400)
    return () => {
      clearTimeout(typingTimerRef.current)
      clearTimeout(analyzeTimerRef.current)
    }
  }, [setLoading, setResult, setText])

  return (
    <div className="page page-home">
      <div className="hero">
        <h1>
          Bruk KI <em>smart.</em>
          <br />
          Bruk KI <em>ansvarlig.</em>
        </h1>
        <p>
          Edda er din sakkyndige veileder for bruk av kunstig intelligens i studiene – trygg, akademisk ærlig
          og praktisk.
        </p>
      </div>

      <div className="home-analysis">
        <div className="analysis-box home-analysis-box">
          <h3>KI-tekstanalyse</h3>
          <div className="home-prompt-box">
            <textarea
              className="home-analysis-input"
              placeholder="Hva vil du analysere i teksten?"
              value={text}
              onChange={(e) => {
                stopDemo()
                setText(e.target.value)
                setResult(null)
                setCacheHit(false)
              }}
            />
            <button
              type="button"
              className={`home-prompt-btn${isTypingDemo && text.trim() ? ' demo-armed' : ''}`}
              onClick={analyze}
              disabled={loading || !text.trim() || isTypingDemo}
            >
              {loading ? (
                <>
                  <span className="spinner" /> Analyserer...
                </>
              ) : (
                'Analyser tekst →'
              )}
            </button>
            {showDemoCursor ? (
              <span className={`demo-cursor demo-cursor-${demoCursorStage}`} aria-hidden="true" />
            ) : null}
          </div>

          {result ? (
            <AnalysisResultPanel
              ref={resultRef}
              result={result}
              cacheHit={cacheHit}
              variant="home"
              scoreSub="0-30 lav, 31-60 middels, 61-100 høy risiko."
            />
          ) : null}
        </div>
      </div>

      <div className={`cards-grid${hasUserScrolled ? '' : ' cards-grid-locked'}`}>
        {CARDS.map((c) => (
          <Link key={c.to} to={c.to} className="section-card section-card-compact">
            <span className="card-arrow">→</span>
            <div className="card-accent">{c.accent}</div>
            <h2>{c.title}</h2>
            <p>{c.desc}</p>
            <div className="card-tags">
              {c.tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>

      <div className="footer-note">
        <em>Inspirert av Kildekompasset.</em>
      </div>
    </div>
  )
}
