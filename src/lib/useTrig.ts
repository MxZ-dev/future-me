import { useEffect } from 'react'

declare global { interface Window { trig?: { trigInit: () => void } } }
let loaded: Promise<unknown> | null = null

/** Lightweight scroll reveals via trig-js: add `reveal` + `data-trig` to elements. */
export function useTrig(dep?: unknown) {
  useEffect(() => {
    loaded ??= import('trig-js')
    let cancelled = false
    loaded.then(() => { if (!cancelled) requestAnimationFrame(() => window.trig?.trigInit()) })
    return () => { cancelled = true }
  }, [dep])
}
