/**
 * Smooth-scroll so an element sits comfortably in the viewport.
 * @param {HTMLElement | null} el
 * @param {'bottom' | 'top'} mode
 * @param {number} edgePadding — extra px from viewport edge (used with top/bottom modes)
 */
export function scrollElementComfortably(el, mode, edgePadding = 88) {
  if (!el) return

  const rect = el.getBoundingClientRect()

  if (mode === 'bottom') {
    const bottom = window.scrollY + rect.bottom
    const target = Math.max(0, bottom - window.innerHeight + edgePadding)
    window.scrollTo({ top: target, behavior: 'smooth' })
    return
  }

  const top = window.scrollY + rect.top
  const target = Math.max(0, top - edgePadding)
  window.scrollTo({ top: target, behavior: 'smooth' })
}
