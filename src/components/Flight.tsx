import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import Optional from './Optional'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { CATEGORIES, categoryById } from '../data/categories'
import { fx } from '../lib/sound'
import { TONES, toneOf } from '../lib/tones'
import { confettiFrom, prefersReducedMotion } from './fx'
import Sky from './Sky'
import { canRender } from './three/FieldObject'
import type { Pilot } from './three/FlightScene'

const Scene = lazy(() => import('./three/FlightScene'))
const short = (id: string) => categoryById(id)!.short
const deal = () => { const a = CATEGORIES.map((c) => c.id).sort(() => Math.random() - 0.5); return Array.from({ length: 8 }, (_, i) => [a[i * 2]!, a[i * 2 + 1]!] as const) }

/** Steer a paper plane through the fields you like. Eight gates, one choice each. */
export default function Flight() {
  const box = useRef<HTMLDivElement>(null), pilot = useRef<Pilot>({ x: 0, y: 0, lock: 0, boost: 0 }), tray = useRef<HTMLUListElement>(null), title = useRef<HTMLHeadingElement>(null)
  const [pairs, setPairs] = useState(deal), [mode, setMode] = useState<'idle' | 'fly' | 'done'>('idle'), [picks, setPicks] = useState<string[]>([])
  const [near, setNear] = useState(false), [seen, setSeen] = useState(false), [can, setCan] = useState(() => !prefersReducedMotion() && canRender())
  const at = picks.length, pair = pairs[at]
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { const v = !!e?.isIntersecting; setNear(v); if (v) setSeen(true) }, { rootMargin: '60px' })
    io.observe(box.current!); return () => io.disconnect()
  }, [])
  useEffect(() => { if (mode !== 'idle') title.current?.focus({ preventScroll: true }) }, [mode])
  const pass = (side: 0 | 1) => {
    const p = pairs[at]; if (!p) return
    const next = [...picks, p[side]]; setPicks(next); fx(next.length === 8 ? 'chime' : 'pop')
    if (next.length === 8) setTimeout(() => { setMode('done'); if (tray.current) confettiFrom(tray.current) }, can ? 650 : 0)
  }
  const start = () => { setPairs(deal()); setPicks([]); pilot.current = { x: 0, y: 0, lock: 0, boost: 0 }; setMode('fly'); fx('whoosh') }
  const go = (side: 0 | 1) => { if (can) { pilot.current.lock = side ? 1 : -1; pilot.current.boost = 1.5; fx('pull') } else pass(side) }
  const steer = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); pilot.current.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2.6)); pilot.current.y = Math.max(-0.8, Math.min(0.8, (0.5 - (e.clientY - r.top) / r.height) * 1.8)); if (e.pointerType === 'mouse') pilot.current.lock = 0 }
  const scene = useMemo(() => pairs, [pairs])
  return (
    <section aria-labelledby="fly-h" className="mt-2">
      <Sky className="mx-2 rounded-[32px]" sun={false} bank="h-[70px] sm:h-[120px]">
        <div ref={box} onPointerMove={steer} onPointerDown={steer} onKeyDown={(e) => { if (mode === 'fly' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); go(e.key === 'ArrowLeft' ? 0 : 1) } }} className="relative flex h-[calc(100svh-16px)] max-h-[980px] min-h-[620px] touch-pan-y flex-col">
          {can && seen && mode !== 'done' && <Optional onFail={() => setCan(false)}><Suspense fallback={null}><div className="absolute inset-0"><Scene live={near} pairs={scene} names={short} at={at} flying={mode === 'fly'} pilot={pilot} onPass={pass} /></div></Suspense></Optional>}
          {mode === 'idle' && (
            <div className="relative z-[3] mx-auto flex h-full max-w-4xl flex-col items-center px-5 pb-[170px] pt-[96px] text-center sm:pb-[150px]">
              <h2 id="fly-h" className="display text-[clamp(2.9rem,8vw,7.4rem)]">Fly at what you <span className="hl">like.</span></h2>
              <p className="mt-g2 max-w-md text-lg">Eight gates, two fields at each. Steer your plane through the one that pulls you.</p>
              <button type="button" onClick={start} className="btn btn-lg btn-go mt-auto">Take off <i aria-hidden><ArrowUpRight size={20} /></i></button>
            </div>
          )}
          {mode === 'fly' && pair && (
            <div className="pointer-events-none relative z-[3] flex h-full flex-col items-center px-3 pb-[164px] pt-[92px] sm:pb-[130px]">
              <h2 id="fly-h" ref={title} tabIndex={-1} className="text-xl font-semibold outline-none">Gate {at + 1} of 8</h2>
              <div className="mt-2 flex gap-1.5" aria-hidden>{pairs.map((_, i) => <span key={i} className="h-2.5 w-2.5 rounded-full border border-ink transition-colors" style={{ background: picks[i] ? TONES[toneOf(picks[i]!)].bg : 'transparent' }} />)}</div>
              <p className="sr-only" aria-live="polite">{short(pair[0])} or {short(pair[1])}?</p>
              <div className="pointer-events-auto mt-auto grid w-full max-w-xl grid-cols-2 gap-2">
                {pair.map((id, j) => <button key={id} type="button" onClick={() => go(j as 0 | 1)} className="btn btn-lg !border-transparent !bg-white !px-3 !text-night">{j === 0 && <ArrowLeft size={18} aria-hidden />}{short(id)}{j === 1 && <ArrowRight size={18} aria-hidden />}</button>)}
              </div>
            </div>
          )}
          {mode === 'done' && (
            <div className="relative z-[3] mx-auto flex h-full w-full max-w-5xl flex-col items-center justify-center px-5 pb-[70px] pt-[70px] text-center">
              <h2 id="fly-h" ref={title} tabIndex={-1} className="display text-[clamp(2.4rem,6.4vw,5.6rem)] outline-none">You flew at <span className="hl">these.</span></h2>
              <ul ref={tray} className="mt-g3 grid w-full grid-cols-4 gap-1.5 sm:gap-2">
                <AnimatePresence>{picks.map((id, i) => (
                  <motion.li key={id} initial={{ y: 60, rotate: i % 2 ? 14 : -14, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 210, damping: 16, delay: i * 0.06 }}>
                    <Link to={`/careers/c/${id}`} className="flex h-full flex-col items-center rounded-[20px] p-1.5 pb-3 sm:rounded-[26px] sm:p-3" style={{ background: TONES[toneOf(id)].bg, color: TONES[toneOf(id)].fg }}><img src={`/objects/${id}.webp`} alt="" className="h-[clamp(56px,13svh,130px)]" /><span className="text-[.82rem] font-semibold leading-tight sm:text-lg">{short(id)}</span></Link>
                  </motion.li>))}</AnimatePresence>
              </ul>
              <p className="mt-g3 max-w-md text-lg">Open one, or take the quiz to see which careers inside them fit you.</p>
              <div className="mt-g2 flex flex-wrap justify-center gap-2"><Link to="/discover" className="btn btn-lg btn-go">Start discovering <i aria-hidden><ArrowUpRight size={20} /></i></Link><button type="button" onClick={start} className="btn btn-lg !border-transparent !bg-white !text-night">Fly again</button></div>
            </div>
          )}
        </div>
      </Sky>
    </section>
  )
}
