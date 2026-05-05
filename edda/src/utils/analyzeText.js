const FALLBACK_RESULT = {
  score: 50,
  findings: [
    { level: 'mid', text: 'Klarte ikke hente en komplett analyse denne gangen.' },
    { level: 'light', text: 'Prøv igjen med litt mer kontekst i teksten.' },
    { level: 'light', text: 'Hvis problemet vedvarer, sjekk serverlogg for detaljer.' },
  ],
  privacyRisks: [
    { level: 'med', title: 'Status', info: 'Analyse utilgjengelig akkurat nå.' },
    { level: 'low', title: 'Tiltak', info: 'Prøv på nytt om et øyeblikk.' },
    { level: 'low', title: 'Feilsoking', info: 'Sjekk serverlogg og API-respons for detaljer.' },
    { level: 'low', title: 'Datatips', info: 'Unngå sensitive opplysninger ved testing.' },
  ],
}

const analysisCache = new Map()
const inflightRequests = new Map()

function findingSeverity(level) {
  if (level === 'strong') return 3
  if (level === 'mid') return 2
  return 1
}

function privacySeverity(level) {
  if (level === 'high') return 3
  if (level === 'med') return 2
  return 1
}

function hasConcreteClaimSignal(text) {
  const concretePattern = /\b\d{1,4}\b|%|prosent|årstall|ifølge|ifolge|bevist|studie|rapport|alltid|aldri|forskning viser/i
  return concretePattern.test(text)
}

function hasVagueClaimSignal(text) {
  const vaguePattern = /\bveldig\b|\bofte\b|\bkan\b|\bkanskje\b|\bvirker\b|\bser ut til\b|\bgenerelt\b/i
  return vaguePattern.test(text)
}

function isLikelySubjectiveOpinion(text) {
  const subjectivePattern = /\b(jeg synes|jeg mener|jeg liker|føles|føler|søte|fin|bra|dårlig|best|verst)\b/i
  const hasPersonalData = /\b\d{11}\b|@|telefon|adresse|personnummer|pasient/i
  return subjectivePattern.test(text) && !hasConcreteClaimSignal(text) && !hasPersonalData.test(text)
}

function normalizeResult(data, sourceText = '') {
  if (!data || typeof data !== 'object') return FALLBACK_RESULT

  let score = Number.isFinite(data.score)
    ? Math.max(0, Math.min(100, Math.round(data.score)))
    : FALLBACK_RESULT.score

  const findings = Array.isArray(data.findings) && data.findings.length
    ? data.findings.slice(0, 5).map(item => ({
      level: ['strong', 'mid', 'light'].includes(item?.level) ? item.level : 'light',
      text: typeof item?.text === 'string' && item.text.trim()
        ? item.text.trim()
        : 'Ingen detalj tilgjengelig.',
    })).sort((a, b) => findingSeverity(b.level) - findingSeverity(a.level))
    : FALLBACK_RESULT.findings

  const privacyRisks = Array.isArray(data.privacyRisks) && data.privacyRisks.length
    ? data.privacyRisks.slice(0, 4).map(item => ({
      level: ['high', 'med', 'low'].includes(item?.level) ? item.level : 'low',
      title: typeof item?.title === 'string' && item.title.trim()
        ? item.title.trim()
        : 'Ukjent',
      info: typeof item?.info === 'string' && item.info.trim()
        ? item.info.trim()
        : 'Ingen informasjon tilgjengelig.',
    })).sort((a, b) => privacySeverity(b.level) - privacySeverity(a.level))
    : FALLBACK_RESULT.privacyRisks

  const strongFindings = findings.filter(f => f.level === 'strong').length
  const highPrivacyRisks = privacyRisks.filter(r => r.level === 'high').length
  const explicitFactualError = findings.some(f => /faktuelt feil|feil fakta|direkte feil/i.test(f.text))
  const concreteClaim = hasConcreteClaimSignal(sourceText) || findings.some(f => hasConcreteClaimSignal(f.text))
  const mostlyVagueClaim = hasVagueClaimSignal(sourceText) && !concreteClaim
  const subjectiveOpinion = isLikelySubjectiveOpinion(sourceText)
  const noRealRiskSignals = !explicitFactualError && highPrivacyRisks === 0 && !concreteClaim

  if (explicitFactualError) score = Math.max(score, 68)
  if (strongFindings >= 2 && concreteClaim) score = Math.max(score, 62)
  if (highPrivacyRisks >= 1) score = Math.max(score, 68)
  if (highPrivacyRisks >= 2) score = Math.max(score, 78)
  if (!explicitFactualError && highPrivacyRisks === 0 && strongFindings === 0 && mostlyVagueClaim) {
    score = Math.min(score, 35)
  }
  if (noRealRiskSignals && subjectiveOpinion) {
    score = Math.min(score, 20)
    return {
      score,
      findings: [
        { level: 'light', text: 'Ingen klare faktafeil eller personvernrisiko funnet i teksten.' },
      ],
      privacyRisks: [
        { level: 'low', title: 'Personvern', info: 'Ingen tydelige personopplysninger oppdaget.' },
        { level: 'low', title: 'Fakta', info: 'Ingen konkrete faktapåstander som krever faktasjekk.' },
      ],
    }
  }

  if (noRealRiskSignals && !subjectiveOpinion) {
    score = Math.min(score, 30)
  }

  // Gjør indeksen litt mildere i normaltilfeller, men behold tydelighet ved alvorlige funn.
  if (!explicitFactualError && highPrivacyRisks === 0) {
    score = Math.max(0, Math.round(score * 0.88))
  }

  return { score, findings, privacyRisks }
}

export async function analyzeText(text) {
  const normalizedText = typeof text === 'string' ? text.trim() : ''
  if (!normalizedText) {
    throw new Error('Skriv inn tekst for analyse.')
  }

  if (analysisCache.has(normalizedText)) {
    return { ...analysisCache.get(normalizedText), _cacheHit: true }
  }

  if (inflightRequests.has(normalizedText)) {
    return inflightRequests.get(normalizedText)
  }

  const requestPromise = (async () => {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: normalizedText }),
    })

    if (!response.ok) {
      const message = await response.text()
      throw new Error(message || 'Analysefeil')
    }

    const data = await response.json()
    const result = normalizeResult(data, normalizedText)
    analysisCache.set(normalizedText, result)
    return { ...result, _cacheHit: false }
  })()

  inflightRequests.set(normalizedText, requestPromise)

  try {
    return await requestPromise
  } finally {
    inflightRequests.delete(normalizedText)
  }
}
