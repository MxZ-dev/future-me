import { useEffect, useState } from 'react'
import { useLocation, type Location } from 'react-router-dom'
import { prefersReducedMotion } from './motion'
import { fx } from '../../lib/sound'

type Phase = 'idle' | 'cover' | 'reveal'
const COVER = 480, REVEAL = 580
const NAMES: Record<string, string> = { '': 'Future Me', discover: 'Discover', careers: 'Careers', try: 'Try it', compare: 'Compare', stories: 'Stories', journey: 'Journey', profile: 'You', about: 'About' }

/** Holds the old page until the wipe covers it, then swaps. Query-string changes pass straight through. */
export function useWipe(): { location: Location; phase: Phase } {
  const live = useLocation()
  const [shown, setShown] = useState(live)
  const [phase, setPhase] = useState<Phase>('idle')
  const inJourney = live.pathname.startsWith('/journey') && shown.pathname.startsWith('/journey')
  const pass = live.pathname === shown.pathname || inJourney || prefersReducedMotion()
  useEffect(() => {
    if (pass) { setShown(live); return }
    setPhase('cover'); fx('whoosh')
    const t = setTimeout(() => { setShown(live); setPhase('reveal') }, COVER)
    return () => clearTimeout(t)
  }, [live, pass])
  useEffect(() => {
    if (phase !== 'reveal') return
    const t = setTimeout(() => setPhase('idle'), REVEAL)
    return () => clearTimeout(t)
  }, [phase])
  return { location: pass ? live : shown, phase }
}

export default function Wipe({ phase }: { phase: Phase }) {
  const { pathname } = useLocation()
  return <div className="wipe pointer-events-none fixed inset-0 z-[90]" data-phase={phase} aria-hidden>{phase !== 'idle' && <span>{NAMES[pathname.split('/')[1] ?? ''] ?? 'Future Me'}</span>}</div>
}
