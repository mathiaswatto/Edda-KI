import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

function extractJsonObject(text) {
  const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidate = fencedMatch ? fencedMatch[1] : text

  const start = candidate.indexOf('{')
  const end = candidate.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Fant ikke gyldig JSON i modelsvar.')
  }

  return candidate.slice(start, end + 1)
}

async function callAnthropic(apiKey, body, signal) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(body),
    signal,
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Anthropic-feil (${response.status}): ${errorText}`)
  }

  const data = await response.json()
  const contentText = data?.content?.[0]?.text
  if (!contentText) {
    throw new Error('Fikk tomt svar fra modellen.')
  }

  return contentText
}

async function parseAnalysisJson(apiKey, rawModelText, signal) {
  const jsonText = extractJsonObject(rawModelText)

  try {
    return JSON.parse(jsonText)
  } catch {
    const repairPrompt = `
Gjør denne teksten om til gyldig JSON uten ekstra tekst.
Behold samme innhold og bruk nøyaktig dette skjemaet:
{
  "score": 0-100,
  "findings": [{"level":"strong|mid|light","text":"..."}],
  "privacyRisks": [{"level":"high|med|low","title":"...","info":"..."}]
}

Krav:
- Kun gyldig JSON
- Ingen markdown
- Ingen forklaring
- Ingen trailing commas

Tekst:
${jsonText}
`.trim()

    const repairedText = await callAnthropic(
      apiKey,
      {
        model: 'claude-3-haiku-20240307',
        max_tokens: 450,
        messages: [{ role: 'user', content: repairPrompt }],
      },
      signal
    )

    const repairedJson = extractJsonObject(repairedText)
    try {
      return JSON.parse(repairedJson)
    } catch {
      throw new Error('Modellsvar kunne ikke tolkes som gyldig JSON. Prøv igjen.')
    }
  }
}

async function handleAnalyzeRequest(req, apiKey) {
  const chunks = []

  await new Promise((resolve, reject) => {
    req.on('data', chunk => chunks.push(chunk))
    req.on('end', resolve)
    req.on('error', reject)
  })

  const rawBody = Buffer.concat(chunks).toString('utf8')
  let parsedBody = {}

  try {
    parsedBody = JSON.parse(rawBody || '{}')
  } catch {
    throw new Error('Ugyldig JSON i request body.')
  }

  const text = typeof parsedBody.text === 'string' ? parsedBody.text.trim() : ''
  if (!text) {
    throw new Error('Tekst er obligatorisk.')
  }

  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY mangler i miljøet.')
  }

  const prompt = `
Du analyserer tekst for faktafeil, hallusinasjon og personvernrisiko for studenter.
Vær nøktern og fornuftig: ikke overtolk tekst som ikke er faktapåstander.
Svar KUN med gyldig JSON i dette formatet:
{
  "score": 0-100,
  "findings": [{"level":"strong|mid|light","text":"..."}],
  "privacyRisks": [{"level":"high|med|low","title":"...","info":"..."}]
}

Regler:
- Norsk språk.
- 3-5 funn i "findings".
- 3-4 elementer i "privacyRisks".
- Funnrekkefølge: mest kritisk først.
- Ikke vurder eller kritiser rene personlige meninger/smakspreferanser (f.eks. "kuer er søte", "jeg liker vinter").
- For subjektive utsagn uten faktapåstand eller persondata: hold funn svært korte og nøytrale.
- Skill tydelig mellom konkrete og vage påstander:
  - Konkret = etterprøvbar (tall, årstall, navngitte fakta, eksakt årsakssammenheng).
  - Vag = generell formulering uten konkret faktakrav (f.eks. "jorda er veldig gammel").
- Hvis teksten inneholder en tydelig uriktig påstand (eks. "jorda er 10 år gammel"), må du skrive eksplisitt at den er "faktuelt feil".
- Ikke bruk vagt språk ved klare faktafeil.
- Gi tydelig begrunnelse for hvorfor noe er feil/usikkert.
- "score" skal være streng:
  - 0-30: lav risiko
  - 31-60: middels
  - 61-80: høy
  - 81-100: kritisk
- Ved klare faktiske feil eller alvorlig personvernbrudd skal score være minst 70.
- Vage og generelle formuleringer uten konkret feil skal normalt ikke få høy risiko alene.
- Rene meningsytringer uten faktapåstander/persondata skal normalt gi score 0-20.
- Ikke lag kunstige advarsler kun for å fylle antall funn.
- Ingen ekstra tekst utenfor JSON.

Tekst:
${text}
`.trim()

  const controller = new AbortController()
  const timeoutMs = 12000
  const timeoutId = setTimeout(() => controller.abort('timeout'), timeoutMs)

  let response
  try {
    const contentText = await callAnthropic(
      apiKey,
      {
        model: 'claude-3-haiku-20240307',
        max_tokens: 350,
        messages: [{ role: 'user', content: prompt }],
      },
      controller.signal
    )
    response = { parsed: await parseAnalysisJson(apiKey, contentText, controller.signal) }
  } catch (error) {
    if (error && typeof error === 'object' && error.name === 'AbortError') {
      throw new Error('Analyse tok for lang tid (12s). Prøv igjen med kortere tekst.')
    }
    throw error
  } finally {
    clearTimeout(timeoutId)
  }

  return response.parsed
}

function analyzeApiPlugin(apiKey) {
  const register = server => {
    server.middlewares.use(async (req, res, next) => {
      if (req.url !== '/api/analyze' || req.method !== 'POST') {
        next()
        return
      }

      try {
        const result = await handleAnalyzeRequest(req, apiKey)
        res.statusCode = 200
        res.setHeader('content-type', 'application/json')
        res.end(JSON.stringify(result))
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Ukjent feil'
        res.statusCode = message.includes('tok for lang tid') ? 504 : 500
        res.setHeader('content-type', 'text/plain; charset=utf-8')
        res.end(message)
      }
    })
  }

  return {
    name: 'analyze-api',
    configureServer(server) {
      register(server)
    },
    configurePreviewServer(server) {
      register(server)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiKey = env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY || ''

  return {
    plugins: [react(), analyzeApiPlugin(apiKey)],
  }
})
