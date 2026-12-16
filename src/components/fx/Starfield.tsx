import { useEffect, useRef } from 'react'
import { cx } from '../ui'
import { prefersReducedMotion } from './motion'

type Kind = 'circle' | 'star' | 'plus' | 'squiggle' | 'tri' | 'ring'
type Doodle = { x: number; y: number; s: number; r: number; vr: number; p: number; kind: Kind; fill: string }
const KINDS: Kind[] = ['circle', 'star', 'plus', 'squiggle', 'tri', 'ring']
const FILLS = ['#c8f560', '#ff7a3d', '#6c4bff', '#ffd84a', '#ffffff', '#ff8fc7']
const INK = '#0e0b2b'

function shape(ctx: CanvasRenderingContext2D, d: Doodle) {
  const s = d.s
  ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.fillStyle = d.fill; ctx.lineJoin = 'round'; ctx.lineCap = 'round'
  ctx.beginPath()
  switch (d.kind) {
    case 'circle': ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); break
    case 'ring': ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); break
    case 'star':
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2; const rr = i % 2 ? s * 0.24 : s * 0.55; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) }
      ctx.closePath(); ctx.fill(); ctx.stroke(); break
    case 'plus': { const t = s * 0.18, l = s * 0.5
      ctx.moveTo(-t, -l); ctx.lineTo(t, -l); ctx.lineTo(t, -t); ctx.lineTo(l, -t); ctx.lineTo(l, t); ctx.lineTo(t, t); ctx.lineTo(t, l); ctx.lineTo(-t, l); ctx.lineTo(-t, t); ctx.lineTo(-l, t); ctx.lineTo(-l, -t); ctx.lineTo(-t, -t)
      ctx.closePath(); ctx.fill(); ctx.stroke(); break }
    case 'tri': ctx.moveTo(0, -s * 0.5); ctx.lineTo(s * 0.48, s * 0.4); ctx.lineTo(-s * 0.48, s * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke(); break
    case 'squiggle':
      ctx.lineWidth = 3.5; ctx.moveTo(-s * 0.6, 0)
      for (let i = 1; i <= 4; i++) ctx.quadraticCurveTo(-s * 0.6 + (i - 0.5) * s * 0.3, i % 2 ? -s * 0.28 : s * 0.28, -s * 0.6 + i * s * 0.3, 0)
      ctx.strokeStyle = d.fill === '#ffffff' ? INK : d.fill; ctx.stroke(); break
  }
}

/** Playful floating doodles (stars, squiggles, blobs) for the bright pop bands. Pauses off-screen. */
export default function Starfield({ className, density = 0.000022 }: { className?: string; density?: number; shooting?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return
    const ctx = canvas.getContext('2d'); if (!ctx) return
    const reduce = prefersReducedMotion()
    let items: Doodle[] = []
    let w = 0, h = 0, raf = 0, visible = true
    const t0 = performance.now()
    let px = 0, py = 0
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      const sec = (t - t0) / 1000
      for (const d of items) {
        ctx.save()
        const bob = reduce ? 0 : Math.sin(sec * 0.9 + d.p) * 7
        ctx.translate(d.x + (reduce ? 0 : px * 10), d.y + bob + (reduce ? 0 : py * 10))
        ctx.rotate(d.r + (reduce ? 0 : sec * d.vr))
        shape(ctx, d); ctx.restore()
      }
    }
    const resize = () => {
      const r = canvas.getBoundingClientRect(); w = r.width; h = r.height
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.max(6, Math.min(22, Math.round(w * h * density)))
      // spread along the edges so text in the middle stays clear
      items = Array.from({ length: n }, (_, i) => {
        const edge = i % 4
        const x = edge === 0 ? Math.random() * w * 0.12 : edge === 1 ? w - Math.random() * w * 0.12 : Math.random() * w
        const y = edge === 2 ? Math.random() * h * 0.14 + 12 : edge === 3 ? h - Math.random() * h * 0.16 - 12 : Math.random() * h
        return { x, y, s: 16 + Math.random() * 18, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.5, p: Math.random() * 6, kind: KINDS[i % KINDS.length], fill: FILLS[(i * 7) % FILLS.length] }
      })
      draw(performance.now())
    }
    const loop = (t: number) => { if (visible) draw(t); raf = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting }); io.observe(canvas)
    const ro = new ResizeObserver(resize); ro.observe(canvas)
    const onMove = (e: PointerEvent) => { px = e.clientX / window.innerWidth - 0.5; py = e.clientY / window.innerHeight - 0.5 }
    resize()
    if (!reduce) { raf = requestAnimationFrame(loop); window.addEventListener('pointermove', onMove, { passive: true }) }
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener('pointermove', onMove) }
  }, [density])
  return <canvas ref={ref} aria-hidden className={cx('pointer-events-none absolute inset-0 h-full w-full', className)} />
}
