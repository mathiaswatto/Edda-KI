import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import TabBar from '../components/TabBar'
import SignBulletList from '../components/SignBulletList'

const RULES = {
  forbidden: [
    'La KI skrive hele eller store deler av oppgaven din',
    'Bruke KI-generert tekst uten å oppgi det (plagiat)',
    'Bruke KI under eksamen uten tillatelse',
    'Fabrikkere referanser som KI har funnet opp',
  ],
  grey: [
    'Bruke KI til å omformulere egne setninger',
    'La KI strukturere eller disponere oppgaven',
    'Bruke KI til å generere ideer du selv bearbeider',
    'Bruke KI til oversettelse av fagstoff',
  ],
  allowed: [
    'Bruke KI til å forstå vanskelige begreper',
    'Bruke KI til litteratursøk (verifiser kildene selv)',
    'Bruke KI til korrekturlesing av språk og grammatikk',
    'Spørre KI om feedback på argumentasjon (med åpenhet)',
  ],
}

const CITATIONS = [
  {
    style: 'APA 7',
    example:
      'OpenAI. (2024). ChatGPT (versjon GPT-4) [Stor språkmodell]. OpenAI. https://chat.openai.com',
  },
  {
    style: 'APA 7 – Claude',
    example:
      'Anthropic. (2024). Claude (versjon 3.5 Sonnet) [Stor språkmodell]. Anthropic. https://claude.ai',
  },
  {
    style: 'Metodekapittel (anbefalt i oppgaver)',
    example:
      'KI-støtte ble brukt i idéfasen og til språkvask. Promptlogg med dato, verktøy og versjon er vedlagt i appendiks. Alt faglig innhold og kildevurdering er gjennomført av forfatter.',
  },
  {
    style: 'Promptlogg i vedlegg',
    example:
      'Vedlegg A viser: (1) dato/tid, (2) verktøy og modellversjon, (3) eksakt prompt, (4) kort beskrivelse av hvordan svaret ble brukt/ikke brukt. Dette gir etterprøvbar KI-bruk uten å sitere KI som en tradisjonell fagkilde.',
  },
]

const FAQS = [
  {
    q: 'Er det lov å bruke ChatGPT til å skrive oppgaven min?',
    a: 'Det avhenger av institusjonens regler og faglærers instrukser. Som hovedregel er det ikke tillatt å la KI skrive oppgaven på dine vegne. Du kan bruke KI som støtte, men det faglige innholdet og vurderingen skal være din.',
  },
  {
    q: 'Hva skjer hvis jeg blir tatt for KI-juks?',
    a: 'Konsekvensene varierer, men kan inkludere stryk på oppgaven, annullering av eksamen, midlertidig utestengelse eller utvisning fra institusjonen. NOKUT og institusjonenes fuskeregler er tydelige på at uredelig bruk av KI er juks.',
  },
  {
    q: 'Kan jeg bruke KI til å forbedre skrivestilen min?',
    a: 'Dette er en gråsone. Mange institusjoner tillater bruk av KI til grammatikksjekk og korrekturlesing, men ikke til å omskrive innhold. Sjekk alltid med faglærer og beskriv bruken din tydelig.',
  },
  {
    q: 'Hvordan vet faglærer at jeg har brukt KI?',
    a: 'Faglærere bruker en kombinasjon av KI-deteksjonsverktøy (som Turnitin), kjennskap til studentens skrivestil og vurdering av innholdet. Disse verktøyene er ikke perfekte, men risikoen ved oppdagelse er stor.',
  },
  {
    q: 'Kan jeg sitere KI som en kilde?',
    a: 'Ja, og du bør. Se "Sitering"-fanen for eksempler på hvordan du korrekt siterer bruk av ChatGPT, Claude og andre KI-verktøy i APA, Chicago og Harvard-stil.',
  },
]

const TERMS = [
  {
    term: 'Hallusinasjon',
    def: 'Når en KI-modell genererer informasjon som ser troverdig ut, men som er feil eller oppdiktet. F.eks. fiktive forskningsstudier eller feilaktige fakta.',
  },
  {
    term: 'Prompt',
    def: 'Instruksjonen eller spørsmålet du gir til en KI-modell. Kvaliteten på prompten påvirker svaret betydelig.',
  },
  {
    term: 'Generativ KI',
    def: 'KI-systemer som kan generere nytt innhold (tekst, bilder, kode) basert på mønstre lært fra treningsdata. Eks: ChatGPT, Claude, Gemini.',
  },
  {
    term: 'Treningsdata',
    def: 'Datasettet som en KI-modell har lært fra. Modellens kunnskap og eventuelle skjevheter reflekterer dette datasettet.',
  },
  {
    term: 'Sitering',
    def: 'Å oppgi kilden til informasjon du bruker, inkludert KI-verktøy. Manglende sitering av KI kan regnes som plagiat.',
  },
  {
    term: 'GDPR',
    def: 'EUs personvernforordning. Regulerer behandling av personopplysninger, og gjelder også ved bruk av KI-tjenester i akademisk sammenheng.',
  },
  {
    term: 'Opphavsrett',
    def: 'Juridisk beskyttelse av skaperens verk. Det er uavklart om KI-generert innhold er opphavsrettsbeskyttet – dette varierer per jurisdiksjon.',
  },
]

const CITE_TIPS = [
  { dot: 'dot-light', title: 'Oppgi dato', desc: 'KI-modeller oppdateres. Oppgi alltid dato for samtalen.' },
  { dot: 'dot-light', title: 'Legg ved prompt', desc: 'For transparens: legg ved prompten du brukte som vedlegg eller fotnote.' },
  { dot: 'dot-mid', title: 'Verifiser innhold', desc: 'Siter kun KI der innholdet er verifisert mot primærkilder.' },
]

const TABS = [
  { id: 'regler', label: 'Juks-regler' },
  { id: 'siter', label: 'Sitering' },
  { id: 'faq', label: 'FAQ' },
  { id: 'ordliste', label: 'Ordliste' },
]

const TRAFFIC_BLOCKS = [
  {
    key: 'forbidden',
    title: 'Ikke tillatt – Juks',
    titleClass: 'traffic-title-strong',
    dotClass: 'traffic-strong',
    ruleClass: 'rule-strong',
    caption: 'Regnes som akademisk uredelighet og kan føre til disiplinære reaksjoner.',
    items: RULES.forbidden,
  },
  {
    key: 'grey',
    title: 'Gråsone – Avklar med faglærer',
    titleClass: 'traffic-title-mid',
    dotClass: 'traffic-mid',
    ruleClass: 'rule-mid',
    caption: 'Regelverk varierer – sjekk alltid med faglærer og beskriv bruken din.',
    items: RULES.grey,
  },
  {
    key: 'allowed',
    title: 'Generelt tillatt',
    titleClass: 'traffic-title-strong',
    dotClass: 'traffic-light',
    ruleClass: 'rule-light',
    caption: 'Husk å dokumentere bruken i tråd med institusjonens retningslinjer.',
    items: RULES.allowed,
  },
]

export default function IntegritetPage() {
  const [tab, setTab] = useState('regler')
  const [openFaq, setOpenFaq] = useState(null)

  return (
    <div className="page">
      <PageHeader title="Akademisk integritet" subtitle="Regler, sitering og ressurser for ansvarlig KI-bruk i akademia." />

      <div className="content">
        <TabBar tabs={TABS} value={tab} onChange={setTab} />

        {tab === 'regler' ? (
          <>
            <p className="content-lead">
              Vi bruker trafikklys-systemet for å tydelig vise hva som er tillatt, hva som er en gråsone og hva
              som regnes som juks.
            </p>
            {TRAFFIC_BLOCKS.map((block) => (
              <div key={block.key} className="traffic-section">
                <div className="traffic-header">
                  <span className={`traffic-dot ${block.dotClass}`} />
                  <h3 className={block.titleClass}>{block.title}</h3>
                </div>
                <div className="rule-cards">
                  {block.items.map((rule, i) => (
                    <div key={i} className={`rule-card ${block.ruleClass}`}>
                      <strong>{rule}</strong>
                      <span>{block.caption}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        ) : null}

        {tab === 'siter' ? (
          <>
            <p className="content-lead content-lead--tight">
              Korrekt sitering av KI-verktøy er nødvendig for akademisk ærlighet. Her er eksempler på de vanligste
              referansestilene.
            </p>
            {CITATIONS.map((c, i) => (
              <div key={i} className="cite-box">
                <div className="cite-label">{c.style}</div>
                <div className="cite-copy">{c.example}</div>
              </div>
            ))}
            <div className="info-panel cite-tips-panel">
              <h3 className="cite-tips-title">Tips for god sitatpraksis</h3>
              <SignBulletList items={CITE_TIPS} />
            </div>
          </>
        ) : null}

        {tab === 'faq' ? (
          <div>
            {FAQS.map((f, i) => (
              <div key={i} className="faq-item">
                <button type="button" className="faq-q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                  <span>{f.q}</span>
                  <span className="faq-chevron">{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i ? <div className="faq-a">{f.a}</div> : null}
              </div>
            ))}
          </div>
        ) : null}

        {tab === 'ordliste' ? (
          <dl className="term-list">
            {TERMS.map((t, i) => (
              <div key={i} className="term-item">
                <dt>{t.term}</dt>
                <dd>{t.def}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </div>
  )
}
