import { useState, useRef } from 'react'
import { useTextAnalysis } from '../hooks/useTextAnalysis'
import { useScrollOn } from '../hooks/useScrollOn'
import PageHeader from '../components/PageHeader'
import TabBar from '../components/TabBar'
import AnalysisResultPanel from '../components/AnalysisResultPanel'
import SignBulletList from '../components/SignBulletList'
import PrivacyCardGrid from '../components/PrivacyCardGrid'

const HALLU_SIGNS = [
  { dot: 'dot-strong', title: 'Oppdiktede referanser', desc: 'KI kan finne på studier, bøker og forfattere som ikke eksisterer.' },
  { dot: 'dot-strong', title: 'Feil tall og årstall', desc: 'Statistikk, datoer og prosentsatser kan være fullstendig feil.' },
  { dot: 'dot-mid', title: 'For selvsikre påstander', desc: 'KI fremstiller usikker informasjon som faktum uten forbehold.' },
  { dot: 'dot-mid', title: 'Vage attribusjoner', desc: 'Setninger som "forskning viser" uten konkrete kilder.' },
  { dot: 'dot-light', title: 'Samsvar med kjente fakta', desc: 'Informasjon som lar seg verifisere i anerkjente kilder.' },
]

const PRIVACY_INFO = [
  { level: 'high', title: 'Høy risiko', info: 'Pasientjournaler, personnummer, bankopplysninger – aldri del dette med KI.' },
  { level: 'med', title: 'Middels risiko', info: 'Navn + bosted + arbeidsgiver kombinert kan identifisere enkeltpersoner.' },
  { level: 'low', title: 'Lav risiko', info: 'Anonymiserte eksempler, generelle faglige spørsmål, offentlig informasjon.' },
  { level: 'med', title: 'GDPR', info: 'Europeisk personvernlovgivning gjelder også for KI-bruk i forskning og studier.' },
]

const TABS = [
  { id: 'analyse', label: 'KI-analyse' },
  { id: 'info', label: 'Info-panel' },
]

export default function HallusPage() {
  const [tab, setTab] = useState('analyse')
  const { text, setText, loading, result, setResult, cacheHit, setCacheHit, analyze } = useTextAnalysis('privacy')
  const resultRef = useRef(null)

  useScrollOn(Boolean(result && tab === 'analyse'), resultRef, 'top', 88)

  return (
    <div className="page">
      <PageHeader
        title="Hallusinasjon & Personvern"
        subtitle="Analyser KI-generert tekst for faktafeil og sensitiv informasjon."
      />

      <div className="content">
        <TabBar tabs={TABS} value={tab} onChange={setTab} />

        {tab === 'analyse' ? (
          <div className="analysis-box hallus-analysis-box">
            <h3>KI-tekstanalyse</h3>
            <div className="hallus-prompt-box">
              <textarea
                className="hallus-analysis-input"
                placeholder="Hva vil du analysere i teksten?"
                value={text}
                onChange={(e) => {
                  setText(e.target.value)
                  setResult(null)
                  setCacheHit(false)
                }}
              />
              <button type="button" className="hallus-prompt-btn" onClick={analyze} disabled={loading || !text.trim()}>
                {loading ? (
                  <>
                    <span className="spinner" /> Analyserer...
                  </>
                ) : (
                  'Analyser tekst →'
                )}
              </button>
            </div>

            {result ? (
              <AnalysisResultPanel
                ref={resultRef}
                result={result}
                cacheHit={cacheHit}
                variant="full"
                scoreSub="Basert på mønstre i teksten. Erstatter ikke manuell kildekritikk."
              />
            ) : null}
          </div>
        ) : null}

        {tab === 'info' ? (
          <>
            <div className="info-panel">
              <h3>Tegn på hallusinasjon</h3>
              <SignBulletList items={HALLU_SIGNS} />
            </div>
            <div className="info-panel">
              <h3>Personvern-risiko ved bruk av KI</h3>
              <p className="panel-lead">
                Vær forsiktig med hva du deler med KI-tjenester. Her er de viktigste risikoene:
              </p>
              <PrivacyCardGrid items={PRIVACY_INFO} />
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}
