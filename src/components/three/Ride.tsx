import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { lineVars } from '../../lib/lines'
import LineBadge from '../wayfinding/LineBadge'
import { cx } from '../ui'
import { hasWebGL, Safe3D } from './FieldObject'

const RideScene = lazy(() => import('./RideScene'))
export type RideStop = { mission: string; title: string; category: string; line: string }

/** Scroll-driven 3D ride through the lines, stopping at one mission per field. */
export default function Ride({ stops, heading, body }: { stops: RideStop[]; heading: string; body: string }) {
  const reduce = !!useReducedMotion()
  const [flat, setFlat] = useState(false)
  const ref = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const [near, setNear] = useState(false)
  const [on, setOn] = useState(false)
  const [i, setI] = useState(0)
  const [narrow, setNarrow] = useState(() => innerWidth < 768)
  useEffect(() => { setFlat(!hasWebGL()) }, [])
  useEffect(() => {
    if (reduce || flat) return
    const el = ref.current!
    const read = () => {
      const r = el.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)))
      progress.current = p
      setI(Math.min(stops.length - 1, Math.floor(p * stops.length + 0.22)))
      setNarrow(innerWidth < 768)
    }
    const load = new IntersectionObserver(([e]) => { if (e?.isIntersecting) setNear(true) }, { rootMargin: '900px' })
    const vis = new IntersectionObserver(([e]) => setOn(!!e?.isIntersecting))
    load.observe(el); vis.observe(el); read()
    addEventListener('scroll', read, { passive: true }); addEventListener('resize', read)
    return () => { load.disconnect(); vis.disconnect(); removeEventListener('scroll', read); removeEventListener('resize', read) }
  }, [reduce, flat, stops.length])

  const head = <><h2 id="ride-h" className="display text-4xl sm:text-6xl">{heading}</h2><p className="mt-g1 max-w-md text-lg text-muted">{body}</p></>
  if (reduce || flat) {
    return (
      <section ref={ref} className="dark-band" aria-labelledby="ride-h">
        <div className="mx-auto max-w-[1440px] px-5 py-g6 sm:px-10">
          {head}
          <ul className="mt-g4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stops.map((s) => <li key={s.mission}><Link to={`/try/${s.mission}`} style={lineVars(s.category)} className="ln flex h-52 flex-col rounded-md bg-lc p-g3 text-on-lc"><span className="text-3xl font-extrabold leading-none tracking-[-.03em]">{s.title}</span><span className="mt-auto font-semibold">{s.line}</span></Link></li>)}
          </ul>
        </div>
      </section>
    )
  }
  const s = stops[i]!
  return (
    <section ref={ref} className="dark-band relative" style={{ height: `${stops.length * 105 + 60}vh` }} aria-labelledby="ride-h">
      <div className="sticky top-0 h-dvh overflow-hidden">
        <div className="absolute inset-0" aria-hidden>{near && <Safe3D fallback={null}><Suspense fallback={null}><RideScene progress={progress} stops={stops.map((x) => x.category)} running={on} narrow={narrow} /></Suspense></Safe3D>}</div>
        <div className="pointer-events-none relative mx-auto flex h-full max-w-[1440px] flex-col justify-between px-5 pb-28 pt-24 sm:px-10 lg:pb-g5">
          <motion.div className="w-fit rounded-lg bg-bg sm:p-g3 sm:pl-0" animate={{ opacity: i === 0 ? 1 : 0, y: i === 0 ? 0 : -20 }}>{head}</motion.div>
          <AnimatePresence mode="wait">
            <motion.div key={s.mission} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className={cx('pointer-events-auto w-full max-w-md rounded-lg bg-bg p-g3 sm:max-w-lg sm:p-g4', i % 2 === 1 && 'md:self-end')}>
              <LineBadge category={s.category} name className="text-lg" />
              <h3 className="mt-g1 text-3xl font-extrabold leading-[1.02] tracking-[-.035em] sm:text-5xl">{s.title}</h3>
              <p className="mt-g1 text-lg">{s.line}</p>
              <Link to={`/try/${s.mission}`} className="btn btn-primary mt-g2 group">Play this mission <ArrowRight size={18} className="arrow-nudge" aria-hidden /></Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
