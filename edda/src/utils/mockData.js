/**
 * Simulates a hallucination + privacy check on a given text.
 * Replace this function with a real Claude API call when ready.
 */
export function mockHallucinationCheck(text) {
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length
  const hasNumbers = /\d{4}/.test(text)
  const hasNames = /[A-ZÆØÅ][a-zæøå]+ [A-ZÆØÅ][a-zæøå]+/.test(text)
  const score = Math.min(
    100,
    Math.round(
      20 +
        (hasNumbers ? 25 : 0) +
        (hasNames ? 20 : 0) +
        (wordCount > 100 ? 15 : 0) +
        Math.random() * 20
    )
  )

  return {
    score,
    findings: [
      {
        level: score > 60 ? 'strong' : 'light',
        text:
          score > 60
            ? 'Teksten inneholder udokumenterte faktapåstander som bør verifiseres'
            : 'Ingen åpenbare hallusinasjonsindikatorer funnet',
      },
      {
        level: hasNumbers ? 'mid' : 'light',
        text: hasNumbers
          ? 'Tall og årstall bør kryssjekkes mot primærkilder'
          : 'Ingen mistenkelige talloppgitt',
      },
      {
        level: hasNames ? 'mid' : 'light',
        text: hasNames
          ? 'Personnavn funnet – kontroller at disse eksisterer og er korrekt sitert'
          : 'Ingen personreferanser som krever verifisering',
      },
      {
        level: 'light',
        text: `Tekstlengde: ${wordCount} ord – ${wordCount > 80 ? 'anbefaler grundig gjennomgang' : 'relativt kort tekst'}`,
      },
    ],
    privacyRisks: [
      { level: 'low',                    title: 'Sensitive kategorier', info: 'Ingen åpenbart sensitive personkategorier funnet' },
      { level: hasNames ? 'med' : 'low', title: 'Personidentifisering', info: hasNames ? 'Teksten inneholder navn som kan knyttes til enkeltpersoner' : 'Lav risiko for reidentifisering' },
      { level: 'low',                    title: 'GDPR-samsvar',         info: 'Ingen åpenbare brudd på personvernreglene identifisert' },
      { level: 'low',                    title: 'Dataoverføring',       info: 'Teksten ser ikke ut til å inneholde særlig sensitive opplysninger' },
    ],
  }
}

/**
 * Returns a checklist for the given academic situation.
 * Replace with a Claude API call for dynamic, text-aware checklists.
 */
export function mockChecklist(situation) {
  const lists = {
    innlevering: {
      forbidden: [
        'Kopiere og lime inn KI-generert tekst uten endringer',
        'La KI skrive hele oppgaven din',
        'Ikke oppgi at du brukte KI',
      ],
      grey: [
        'Bruke KI til å komme med ideer (avklar med faglærer)',
        'La KI omformulere setninger (avklar med faglærer)',
        'Bruke KI til grammatikksjekk utover stavekontroll',
      ],
      allowed: [
        'Bruke KI til å forstå begreper',
        'Bruke KI til kildesøk (verifiser selv)',
        'Sitere KI-bruk korrekt i referanselisten',
      ],
    },
    eksamen: {
      forbidden: [
        'Bruke KI under eksamen med mindre det er eksplisitt tillatt',
        'Dele eksamensoppgaver med KI-tjenester',
        'Bruke KI til å formulere svar under eksamen',
      ],
      grey: [
        'Forberedelse med KI-verktøy (sjekk retningslinjer)',
        'Bruke KI til pensumsummering i forkant',
      ],
      allowed: [
        'Bruke KI til generelle studieforberedelser',
        'Bruke KI til øvingsoppgaver',
      ],
    },
    presentasjon: {
      forbidden: [
        'Bruke KI-generert innhold uten å oppgi det',
        'Presentere KI-svar som egne innsikter',
      ],
      grey: [
        'Bruke KI til å strukturere presentasjonen',
        'Bruke KI til å generere slides (avhenger av kurs)',
      ],
      allowed: [
        'Bruke KI til research og bakgrunnsinfo',
        'Bruke KI til å øve på presentasjonen',
        'Oppgi KI-bruk i kildelisten',
      ],
    },
    gruppearbeid: {
      forbidden: [
        'La KI skrive gruppemedlemmenes individuelle bidrag',
        'Dele konfidensiell gruppeinfo med KI',
      ],
      grey: [
        'Bruke KI til å sammenstille gruppenotater',
        'Bruke KI til felles idémyldring',
      ],
      allowed: [
        'Bruke KI som diskusjonspartner for ideer',
        'Bruke KI til litteratursøk for gruppen',
      ],
    },
    semesteroppgave: {
      forbidden: [
        'Bruke KI til å skrive analyser eller konklusjoner',
        'Ikke referere til KI-bruk i metodedelen',
      ],
      grey: [
        'Bruke KI til datainnsamling (avhenger av metode)',
        'Bruke KI til koding eller transkribering',
      ],
      allowed: [
        'Bruke KI til litteratursøk',
        'Bruke KI til språkvask (med åpenhet)',
        'Referere til KI-bruk i metodekapittelet',
      ],
    },
  }
  return lists[situation] ?? lists.innlevering
}
