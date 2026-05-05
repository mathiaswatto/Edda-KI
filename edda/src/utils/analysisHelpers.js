export function scorePresentation(result) {
  if (!result) return { scoreClass: '', scoreWord: '' }
  const tier = result.score > 60 ? 'high' : result.score > 35 ? 'mid' : 'low'
  return {
    scoreClass: `score-${tier}`,
    scoreWord: tier === 'high' ? 'Høy' : tier === 'mid' ? 'Middels' : 'Lav',
  }
}

export function analysisErrorFindings(message) {
  return {
    score: 50,
    findings: [
      { level: 'mid', text: message },
      { level: 'light', text: 'Analyse feilet for denne teksten.' },
      { level: 'light', text: 'Forsøk på nytt om et øyeblikk.' },
    ],
  }
}

export function analysisErrorWithPrivacy(message) {
  return {
    ...analysisErrorFindings(message),
    privacyRisks: [
      { level: 'med', title: 'Status', info: 'Kunne ikke hente personvernanalyse.' },
      { level: 'low', title: 'Tiltak', info: 'Forsøk på nytt eller sjekk serveroppsett.' },
    ],
  }
}
