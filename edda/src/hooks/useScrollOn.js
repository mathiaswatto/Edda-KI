import { useEffect } from 'react'
import { scrollElementComfortably } from '../utils/scrollComfort'

export function useScrollOn(active, ref, mode, padding = 88) {
  useEffect(() => {
    if (!active) return
    scrollElementComfortably(ref.current, mode, padding)
  }, [active, mode, padding])
}
