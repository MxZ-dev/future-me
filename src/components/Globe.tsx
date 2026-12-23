import { useEffect, useRef } from 'react'
import createGlobe from 'cobe'
import type { CountryCode } from '../lib/store'
import { prefersReducedMotion } from './fx/motion'
import { cx } from './ui'

const AT: Record<CountryCode, [number, number]> = { IN: [21, 78.5], US: [39, -98], GB: [53.5, -2], AE: [24, 54] }
const look = ([lat, lng]: [number, number]) => [(-Math.PI / 2 - (lng * Math.PI) / 180), (lat * Math.PI) / 180 * 0.8] as const

/** A dotted globe that turns to the chosen country. Drag it to spin. */
export default function Globe({ place, className }: { place: CountryCode; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), want = useRef(look(AT[place])), wake = useRef(() => {})
  useEffect(() => { want.current = look(AT[place]); wake.current() }, [place])
  useEffect(() => {
    const c = ref.current!, size = c.clientWidth, reduce = prefersReducedMotion()
    let [phi, theta] = want.current, spin = 0, px: number | null = null, raf = 0, seen = false, globe: ReturnType<typeof createGlobe>
    const markers = () => Object.entries(AT).map(([k, location]) => ({ location, size: look(AT[k as CountryCode])[0] === want.current[0] ? 0.11 : 0.04 }))
    try { globe = createGlobe(c, { devicePixelRatio: Math.min(devicePixelRatio, 2), width: size, height: size, phi, theta, dark: 1, diffuse: 1.1, shading: 0.25, mapColor: [0.93, 0.97, 1], mapFade: 0.25, mapSamples: 15000, mapBrightness: 7, baseColor: [0.16, 0.45, 0.98], markerColor: [0.78, 0.98, 0.25], glowColor: [0.16, 0.42, 0.95], markers: markers() }) } catch { return }
    const tick = () => {
      raf = seen ? requestAnimationFrame(tick) : 0
      if (px === null) { const d = Math.atan2(Math.sin(want.current[0] - phi), Math.cos(want.current[0] - phi)); spin *= 0.94; const calm = Math.abs(spin) < 0.004; phi += spin + (calm ? d * (reduce ? 1 : 0.055) : 0); theta += (want.current[1] - theta) * (reduce ? 1 : 0.055) }
      globe.update({ phi, theta, markers: markers() })
    }
    wake.current = () => { if (seen && !raf) raf = requestAnimationFrame(tick) }
    const io = new IntersectionObserver(([e]) => { seen = !!e?.isIntersecting; wake.current() }); io.observe(c)
    const down = (e: PointerEvent) => { px = e.clientX }, up = () => { px = null }, move = (e: PointerEvent) => { if (px !== null) { spin = (e.clientX - px) * 0.007; phi += spin; px = e.clientX } }
    c.addEventListener('pointerdown', down); addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up)
    return () => { cancelAnimationFrame(raf); io.disconnect(); globe.destroy(); c.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) }
  }, [])
  return <canvas ref={ref} aria-hidden className={cx('aspect-square touch-pan-y cursor-grab active:cursor-grabbing', className)} />
}
