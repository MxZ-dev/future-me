import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from './motion'

/** A small burst wherever you click something. */
export default function Sparks() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (prefersReducedMotion()) return
    const c = ref.current!, g = c.getContext('2d')!
    let list: { x: number; y: number; a: number; t: number; c: string; r: number }[] = [], raf = 0
    const fit = () => { const d = Math.min(devicePixelRatio, 2); c.width = innerWidth * d; c.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0) }
    const draw = (now: number) => {
      g.clearRect(0, 0, innerWidth, innerHeight); list = list.filter((s) => now - s.t < 460)
      for (const s of list) {
        const k = Math.max(0, now - s.t) / 460, e = 1 - (1 - k) ** 3, d = 10 + e * s.r, l = 11 * (1 - k)
        g.strokeStyle = s.c; g.lineWidth = 3.5 * (1 - k * 0.6); g.lineCap = 'round'; g.beginPath(); g.moveTo(s.x + Math.cos(s.a) * d, s.y + Math.sin(s.a) * d); g.lineTo(s.x + Math.cos(s.a) * (d + l), s.y + Math.sin(s.a) * (d + l)); g.stroke()
      }
      raf = list.length ? requestAnimationFrame(draw) : 0
    }
    const on = (e: MouseEvent) => {
      if (!e.clientX || !(e.target instanceof Element) || !e.target.closest('a, button, [role=switch], summary')) return
      const t = performance.now(); for (let i = 0; i < 9; i++) list.push({ x: e.clientX, y: e.clientY, a: (i / 9) * Math.PI * 2 + 0.3, t, r: 26 + (i % 3) * 9, c: ['#c6fb3f', '#ff6d1f', '#fb6cad'][i % 3]! })
      if (!raf) raf = requestAnimationFrame(draw)
    }
    fit(); addEventListener('resize', fit); addEventListener('click', on, true)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); removeEventListener('click', on, true) }
  }, [])
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[90] h-full w-full" />
}
