import { watch } from 'vue'

export default defineNuxtPlugin((nuxtApp) => {
  const prefs = useGlassAppearance()
  const key = 'planilha-glass-v1'
  const root = document.documentElement
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
    if (saved) prefs.value = {
      tint: Number.isFinite(saved.tint) ? Math.max(0, Math.min(100, saved.tint)) : 45,
      solid: saved.solid === true,
      still: saved.still === true,
    }
  } catch { /* Storage can be unavailable in an embedded browser. */ }

  const stop = watch(prefs, ({ tint, solid, still }) => {
    root.style.setProperty('--glass-tint', String(30 + tint * 0.68) + '%')
    root.style.setProperty('--glass-blur', String(3 + tint * 0.26) + 'px')
    root.toggleAttribute('data-solid-glass', solid)
    root.toggleAttribute('data-still-glass', still)
    try { localStorage.setItem(key, JSON.stringify(prefs.value)) } catch { /* Keep session preferences. */ }
  }, { deep: true, immediate: true })

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let pending = 0
  function reflect(event: PointerEvent) {
    if (pending || prefs.value.solid || prefs.value.still || reduced.matches) return
    const surface = event.target instanceof Element ? event.target.closest<HTMLElement>('.liquid-glass') : null
    if (!surface) return
    pending = requestAnimationFrame(() => {
      const rect = surface.getBoundingClientRect()
      surface.style.setProperty('--glass-x', event.clientX - rect.left + 'px')
      surface.style.setProperty('--glass-y', event.clientY - rect.top + 'px')
      pending = 0
    })
  }
  document.addEventListener('pointermove', reflect, { passive: true })
  document.addEventListener('pointerdown', reflect, { passive: true })
  nuxtApp.vueApp.onUnmount(() => {
    stop()
    cancelAnimationFrame(pending)
    document.removeEventListener('pointermove', reflect)
    document.removeEventListener('pointerdown', reflect)
  })
})
