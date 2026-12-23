import { lazy, Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import Optional from './Optional'
import { fx } from '../lib/sound'
import { finePointer, prefersReducedMotion } from './fx/motion'
import { cx } from './ui'

const CloudShader = lazy(() => import('./fx/CloudShader'))

/* Day or night is one switch for every sky on the site. */
let night = false
const subs = new Set<() => void>()
export function setNight(v: boolean) { night = v; fx(v ? 'night' : 'chime'); subs.forEach((f) => f()) }
export const useNight = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => night, () => false)

const vars = (n: boolean) => ({
  '--bg': n ? '#142459' : '#a9dcff', '--ink': n ? '#ffffff' : '#06131f', '--muted': n ? '#dbe3ff' : '#123650', '--line': n ? 'rgb(255 255 255 / .3)' : 'rgb(6 19 31 / .2)', '--edge': n ? 'rgb(255 255 255 / .7)' : '#2a4c65',
  '--surface': n ? 'rgb(255 255 255 / .16)' : 'rgb(255 255 255 / .62)', '--soft': n ? 'rgb(255 255 255 / .24)' : 'rgb(255 255 255 / .8)', '--primary': n ? '#ffffff' : '#06131f', '--on-primary': n ? '#06131f' : '#ffffff',
  '--accent-text': 'var(--ink)', '--focus': n ? '#ffffff' : '#06131f',
}) as CSSProperties

const PUFFS = [{ y: 13, w: 330, t: 95, o: -20, z: 0.5 }, { y: 30, w: 210, t: 130, o: -88, z: 0.3 }, { y: 6, w: 240, t: 112, o: -64, z: 0.35 }, { y: 44, w: 420, t: 84, o: -50, z: 0.8 }]

/** A sky with drifting clouds. Click the sun and it becomes night, everywhere. */
export default function Sky({ children, className, bank = 'h-[20%]', sun = true, sunClass = 'right-[7%] top-24', living }: { /** Clouds you can push with the pointer. */ living?: boolean; children: ReactNode; className?: string; bank?: string; sun?: boolean; sunClass?: string }) {
  const n = useNight(), ref = useRef<HTMLDivElement>(null)
  const [gl, setGl] = useState<'off' | 'load' | 'on'>(() => living && finePointer() && !prefersReducedMotion() ? 'load' : 'off'), [marks, setMarks] = useState<{ id: number; x: number; y: number; n: boolean }[]>([])
  // Press the open sky: a cloud puffs up by day, a star shoots by night
  const poke = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || (e.target as Element).closest('a, button, input, select, textarea, label, li, [role=group]')) return
    const r = ref.current!.getBoundingClientRect(), m = { id: performance.now(), x: e.clientX - r.left, y: e.clientY - r.top, n }
    setMarks((l) => [...l.slice(-7), m]); fx(n ? 'chime' : 'pop'); setTimeout(() => setMarks((l) => l.filter((k) => k.id !== m.id)), n ? 1300 : 4200)
  }
  const stars = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ x: (i * 61.8) % 100, y: (i * 37.7 + (i % 7) * 9) % 72, s: 1 + (i % 3), d: (i % 9) * 0.45 })), [])
  useEffect(() => {
    if (prefersReducedMotion() || !matchMedia('(hover: hover)').matches) return
    const el = ref.current!
    let raf = 0, x = 0, y = 0, tx = 0, ty = 0
    const tick = () => { x += (tx - x) * 0.07; y += (ty - y) * 0.07; el.style.setProperty('--px', x.toFixed(4)); el.style.setProperty('--py', y.toFixed(4)); raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(tick) : 0 }
    const move = (e: PointerEvent) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; if (!raf) raf = requestAnimationFrame(tick) }
    el.addEventListener('pointermove', move, { passive: true })
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move) }
  }, [])
  return (
    <div ref={ref} onClick={poke} className={cx('sky', className)} data-night={n} style={vars(n)}>
      <div className="sky-night" aria-hidden>{stars.map((s, i) => <span key={i} className="absolute rounded-full bg-white" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animation: `twinkle ${3 + (i % 4)}s ease-in-out ${s.d}s infinite` }} />)}</div>
      <div className="absolute inset-0 -z-[2] overflow-hidden" aria-hidden>
        {gl !== 'off' && <Optional onFail={() => setGl('off')}><Suspense fallback={null}><div className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: gl === 'on' ? 1 : 0 }}><CloudShader night={n} onReady={() => setGl('on')} onFail={() => setGl('off')} /></div></Suspense></Optional>}
        {marks.map((m) => m.n ? <i key={m.id} className="shoot" style={{ left: m.x, top: m.y }} /> : <img key={m.id} src="/sky/puff.webp" alt="" className="puffed" style={{ left: m.x, top: m.y }} />)}
        {gl !== 'on' && PUFFS.map((c, i) => <div key={i} className="absolute left-0" style={{ top: `${c.y}%`, animation: `drift ${c.t}s linear ${(c.o / 100) * c.t}s infinite` }}><img src="/sky/puff.webp" alt="" className="cloud static opacity-95" style={{ width: c.w, transform: `translate(calc(var(--px,0) * ${-90 * c.z}px), calc(var(--py,0) * ${-50 * c.z}px)) scaleX(${i % 2 ? -1 : 1})` }} /></div>)}
      </div>
      {sun && (
        <button type="button" onClick={() => setNight(!n)} aria-pressed={n} aria-label={n ? 'Turn it back to day' : 'Turn day into night'} className={cx('group absolute z-[5] grid h-24 w-24 place-items-center rounded-full', sunClass)}>
          <span className="absolute inset-0 rounded-full transition-all duration-[1200ms]" style={{ background: n ? 'radial-gradient(circle at 34% 34%, #fff, #dfe6ff 60%, #b9c6f5)' : 'radial-gradient(circle at 40% 36%, #fffbe0, #ffe45c 55%, #ffc62b)', boxShadow: n ? '0 0 70px 10px rgb(190 205 255 / .45)' : '0 0 90px 26px rgb(255 236 140 / .75)', scale: n ? '.72' : '.86' }} />
          <span className="absolute inset-0 rounded-full transition-opacity duration-700" aria-hidden style={{ opacity: n ? 0.6 : 0, scale: '.72', background: 'radial-gradient(circle at 62% 30%, #b3c0ee 9%, transparent 10%), radial-gradient(circle at 38% 62%, #b3c0ee 13%, transparent 14%), radial-gradient(circle at 70% 66%, #b3c0ee 6%, transparent 7%)' }} />
          <span className="hand pointer-events-none absolute hidden sm:block top-full mt-1 whitespace-nowrap transition-transform group-hover:-rotate-3" aria-hidden>{n ? 'back to day' : 'click the sun'}</span>
        </button>
      )}
      {children}
      {bank && <div aria-hidden className={cx('cloud bank inset-x-[-4%] bottom-[-2px] z-[2]', bank)} style={{ ['--bw' as string]: '1100px', backgroundSize: 'auto 100%', transform: 'translateX(calc(var(--px,0) * -46px))' }} />}
    </div>
  )
}
