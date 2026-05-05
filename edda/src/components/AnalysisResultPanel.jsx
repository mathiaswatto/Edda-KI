import { forwardRef } from 'react'
import { scorePresentation } from '../utils/analysisHelpers'

const AnalysisResultPanel = forwardRef(function AnalysisResultPanel(
  { result, cacheHit, scoreSub, variant = 'full' },
  ref
) {
  if (!result) return null
  const { scoreClass, scoreWord } = scorePresentation(result)
  const isHome = variant === 'home'
  const findings = isHome ? result.findings.slice(0, 3) : result.findings

  return (
    <div ref={ref} className={isHome ? 'result-panel home-result-panel' : 'result-panel'}>
      <div className="result-header">
        <h4>Analyseresultat</h4>
        {cacheHit ? <div className="score-sub">Hentet fra cache (identisk tekst).</div> : null}
      </div>
      <div className="result-body">
        <div className="score-row">
          <div className={`score-circle ${scoreClass}`}>{result.score}</div>
          <div>
            <div className="score-label">Risikoindeks: {scoreWord}</div>
            <div className="score-sub">{scoreSub}</div>
          </div>
        </div>
        {isHome ? <h5 className="home-findings-title">Nøkkelfunn</h5> : null}
        <div className="finding-list">
          {findings.map((f, i) => (
            <div key={i} className="finding">
              <span className={`finding-marker dot-${f.level}`} />
              <span>{f.text}</span>
            </div>
          ))}
        </div>
        {!isHome && result.privacyRisks ? (
          <>
            <hr className="divider" />
            <h4 className="privacy-section-title">Personvernvurdering</h4>
            <div className="privacy-grid">
              {result.privacyRisks.map((r, i) => (
                <div key={i} className={`priv-card risk-${r.level}`}>
                  <div className="title">{r.title}</div>
                  <p>{r.info}</p>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
})

export default AnalysisResultPanel
