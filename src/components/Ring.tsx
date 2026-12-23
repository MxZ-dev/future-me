import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { CATEGORIES } from '../data/categories'
import { fx } from '../lib/sound'
import { prefersReducedMotion } from './fx/motion'
import { cx } from './ui'

const N = CATEGORIES.length, STEP = (Math.PI * 2) / N
const ORDER = [15, 4, 7, 2, 6, 10, 8, 13, 1, 11, 9, 5, 14, 3, 12, 0].map((i) => CATEGORIES[i]!)

/** You stand inside a round room with a photo for every field. Drag to look around. */
export default function Ring({ className }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null), cards = useRef<(HTMLAnchorElement | null)[]>([])
  const st = useRef({ a: 0, v: 0, goal: null as number | null, drag: null as number | null, moved: 0, w: 210 })
  const [front, setFront] = useState(0)
  useEffect(() => {
    const el = box.current!, s = st.current, still = prefersReducedMotion()
    let raf = 0, last = performance.now(), on = true, idx = 0
    const size = () => { s.w = Math.max(132, Math.min(226, innerWidth * 0.155, innerHeight * 0.215)); el.style.setProperty('--w', `${s.w}px`) }
    const paint = () => {
      const R = s.w * 2.92
      cards.current.forEach((c, i) => {
        if (!c) return
        let d = (i * STEP + s.a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2
        const far = Math.abs(d), show = far < 1.42
        c.style.transform = `translateZ(${R * 0.62}px) rotateY(${-d}rad) translateZ(${-R}px)`
        c.style.opacity = show ? `${Math.min(1, (1.42 - far) * 6)}` : '0'; c.style.pointerEvents = show ? '' : 'none'
      })
      const k = ((Math.round(-s.a / STEP) % N) + N) % N
      if (k !== idx) { idx = k; setFront(k); if (s.drag !== null || s.goal !== null) fx('tick') }
    }
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t
      if (s.goal !== null) { s.a += (s.goal - s.a) * (1 - Math.exp(-dt * 7)); if (Math.abs(s.goal - s.a) < 0.002) { s.a = s.goal; s.goal = null } }
      else if (s.drag === null) { s.a += s.v * dt; s.v += ((still ? 0 : -0.07) - s.v) * (1 - Math.exp(-dt * 1.6)) }
      paint(); raf = on ? requestAnimationFrame(tick) : 0
    }
    const down = (e: PointerEvent) => { s.drag = e.clientX; s.moved = 0; s.goal = null }
    const move = (e: PointerEvent) => {
      if (s.drag === null) return
      const dx = e.clientX - s.drag; s.drag = e.clientX; s.moved += Math.abs(dx); const da = dx / (s.w * 2.5); s.a += da; s.v = s.v * 0.7 + (da / 0.016) * 0.3
    }
    const up = () => { if (s.drag !== null) { s.drag = null; s.v = Math.max(-4, Math.min(4, s.v)) } }
    const io = new IntersectionObserver(([e]) => { on = !!e?.isIntersecting; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick) } })
    size(); paint(); io.observe(el); raf = requestAnimationFrame(tick)
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('resize', size)
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('resize', size) }
  }, [])
  const go = (i: number) => { const s = st.current, near = Math.round((-s.a / STEP - i) / N) * N + i; s.goal = -near * STEP; s.v = 0 }
  const by = (d: number) => { const s = st.current; s.goal = (Math.round((s.goal ?? s.a) / STEP) - d) * STEP; s.v = 0 }
  return (
    <div className={cx('relative', className)}>
      <div ref={box} className="relative h-[calc(var(--w)*1.44)] cursor-grab touch-pan-y select-none active:cursor-grabbing [perspective:1100px]" style={{ ['--w' as string]: '210px' }}>
        <ul className="absolute left-1/2 top-1/2 h-0 w-0 [transform-style:preserve-3d]">
          {ORDER.map((c, i) => (
            <li key={c.id} className="[transform-style:preserve-3d]">
              <Link ref={(e) => { cards.current[i] = e }} to={`/careers/c/${c.id}`} draggable={false} onFocus={(e) => { if (e.target.matches(':focus-visible')) go(i) }} onClick={(e) => { if (st.current.moved > 8) e.preventDefault() }}
                className="group absolute block h-[calc(var(--w)*1.24)] w-[var(--w)] overflow-hidden rounded-[22px] bg-soft shadow-[0_10px_18px_-10px_rgb(6_19_31/.4)] [backface-visibility:hidden]" style={{ left: 'calc(var(--w)/-2)', top: 'calc(var(--w)*-.62)' }}>
                <img src={`/photos/${c.id}.webp`} alt="" draggable={false} className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-110" />
                <span className="absolute inset-x-2 bottom-2 rounded-[14px] bg-white px-3 py-2 text-[15px] font-semibold leading-tight text-night">{c.short}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative z-[4] mx-auto flex max-w-[1440px] items-center justify-center gap-g2 px-5">
        <button type="button" className="btn !min-h-12 w-12 !bg-white !p-0 !text-night" onClick={() => by(-1)} aria-label="Previous field"><ArrowLeft size={20} aria-hidden /></button>
        <p className="min-w-[10.5rem] text-center text-lg font-semibold" aria-hidden>{ORDER[front]!.short}</p>
        <button type="button" className="btn !min-h-12 w-12 !bg-white !p-0 !text-night" onClick={() => by(1)} aria-label="Next field"><ArrowRight size={20} aria-hidden /></button>
      </div>
    </div>
  )
}
