import { useEffect, useRef } from 'react'
import { cx } from '../ui'
import { prefersReducedMotion } from './motion'

type Star = { x: number; y: number; z: number; r: number; p: number; hue: 0 | 1 | 2 }
const COLORS = ['251,247,238', '154,131,255', '255,154,102']

/** Twinkling, gently drifting stars for midnight bands. Pauses off-screen. */
export default function Starfield({ className, density = 0.00016, shooting = true }: { className?: string; density?: number; shooting?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return
    const ctx = canvas.getContext('2d'); if (!ctx) return
    const reduce = prefersReducedMotion()
    let stars: Star[] = []
    let w = 0, h = 0, raf = 0, visible = true, t0 = performance.now()
    let shoot: { x: number; y: number; vx: number; vy: number; life: number } | null = null
    let px = 0, py = 0
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const resize = () => {
      const r = canvas.getBoundingClientRect(); w = r.width; h = r.height
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.max(40, Math.min(420, Math.round(w * h * density)))
      stars = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, z: Math.random(), r: Math.random() * 1.3 + 0.3, p: Math.random() * Math.PI * 2, hue: (Math.random() < 0.8 ? 0 : Math.random() < 0.5 ? 1 : 2) as Star['hue'] }))
      draw(t0)
    }
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      const s = (t - t0) / 1000
      for (const st of stars) {
        const a = reduce ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(s * (0.4 + st.z) + st.p))
        const ox = reduce ? 0 : px * st.z * 14, oy = reduce ? 0 : py * st.z * 14 + ((s * 4 * st.z) % h)
        let y = st.y - oy; if (y < 0) y += h
        ctx.beginPath(); ctx.fillStyle = `rgba(${COLORS[st.hue]},${a})`
        ctx.arc(st.x - ox, y, st.r * (0.6 + st.z * 0.7), 0, Math.PI * 2); ctx.fill()
      }
      if (shoot) {
        const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 9, shoot.y - shoot.vy * 9)
        g.addColorStop(0, `rgba(255,255,255,${shoot.life})`); g.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x - shoot.vx * 9, shoot.y - shoot.vy * 9); ctx.stroke()
        shoot.x += shoot.vx; shoot.y += shoot.vy; shoot.life -= 0.012
        if (shoot.life <= 0) shoot = null
      } else if (shooting && Math.random() < 0.004) {
        shoot = { x: Math.random() * w * 0.8 + w * 0.2, y: Math.random() * h * 0.4, vx: -6 - Math.random() * 4, vy: 2.5 + Math.random() * 2, life: 1 }
      }
    }
    const loop = (t: number) => { if (visible) draw(t); raf = requestAnimationFrame(loop) }
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting })
    io.observe(canvas)
    const ro = new ResizeObserver(resize); ro.observe(canvas)
    const onMove = (e: PointerEvent) => { px = e.clientX / window.innerWidth - 0.5; py = e.clientY / window.innerHeight - 0.5 }
    resize()
    if (!reduce) { raf = requestAnimationFrame(loop); window.addEventListener('pointermove', onMove, { passive: true }) }
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.removeEventListener('pointermove', onMove) }
  }, [density, shooting])
  return <canvas ref={ref} aria-hidden className={cx('pointer-events-none absolute inset-0 h-full w-full', className)} />
}
