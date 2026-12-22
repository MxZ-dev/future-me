import { useEffect, useState } from 'react'
import { useLocation, type Location } from 'react-router-dom'
import { CATEGORIES } from '../../data/categories'
import { lineOf } from '../../lib/lines'
import { prefersReducedMotion } from './motion'

type Phase = 'idle' | 'cover' | 'reveal'
const N = 5, STEP = 22

/** Holds the old page until the wipe covers it, then swaps. Query-string changes pass straight through. */
export function useWipe(): { location: Location; phase: Phase } {
  const live = useLocation()
  const [shown, setShown] = useState(live)
  const [phase, setPhase] = useState<Phase>('idle')
  const inJourney = live.pathname.startsWith('/journey') && shown.pathname.startsWith('/journey')
  const pass = live.pathname === shown.pathname || inJourney || prefersReducedMotion()
  useEffect(() => {
    if (pass) { setShown(live); return }
    setPhase('cover')
    const t = setTimeout(() => { setShown(live); setPhase('reveal') }, 250 + N * STEP)
    return () => clearTimeout(t)
  }, [live, pass])
  useEffect(() => {
    if (phase !== 'reveal') return
    const t = setTimeout(() => setPhase('idle'), 400 + N * STEP)
    return () => clearTimeout(t)
  }, [phase])
  return { location: pass ? live : shown, phase }
}

export default function Wipe({ phase, seed }: { phase: Phase; seed: number }) {
  return (
    <div className="wipe pointer-events-none fixed inset-0 z-[90] overflow-hidden" data-phase={phase} aria-hidden>
      {Array.from({ length: N }, (_, i) => <span key={i} style={{ top: `${i * 20}%`, background: lineOf(CATEGORIES[(seed + i * 3) % CATEGORIES.length]!.id).bright, transitionDelay: `${i * STEP}ms` }} />)}
    </div>
  )
}
