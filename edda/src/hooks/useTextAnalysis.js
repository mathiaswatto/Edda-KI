import { useState, useCallback } from 'react'
import { analyzeText } from '../utils/analyzeText'
import { analysisErrorFindings, analysisErrorWithPrivacy } from '../utils/analysisHelpers'

/** @param {'basic' | 'privacy'} errorMode */
export function useTextAnalysis(errorMode = 'basic') {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [cacheHit, setCacheHit] = useState(false)

  const analyze = useCallback(async () => {
    if (!text.trim()) return
    setLoading(true)
    setResult(null)
    setCacheHit(false)
    const wrap = errorMode === 'privacy' ? analysisErrorWithPrivacy : analysisErrorFindings
    try {
      const data = await analyzeText(text)
      const { _cacheHit, ...rest } = data
      setResult(rest)
      setCacheHit(Boolean(_cacheHit))
    } catch (e) {
      setResult(wrap(e instanceof Error ? e.message : 'Ukjent analysefeil.'))
    } finally {
      setLoading(false)
    }
  }, [text, errorMode])

  return { text, setText, loading, setLoading, result, setResult, cacheHit, setCacheHit, analyze }
}
