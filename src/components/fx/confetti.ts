import { prefersReducedMotion } from './motion'

const COLORS = ['#6c4bff', '#ff7a3d', '#c8f560', '#fbf7ee', '#0e0b2b']

/** Celebration burst from a point (defaults to screen centre). No library, cleans itself up. */
export function confetti(origin?: { x: number; y: number }, count = 90) {
  if (typeof window === 'undefined' || prefersReducedMotion()) return
  const c = document.createElement('canvas')
  c.setAttribute('aria-hidden', 'true')
  Object.assign(c.style, { position: 'fixed', inset: '0', width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: '90' })
  document.body.appendChild(c)
  const dpr = Math.min(2, devicePixelRatio || 1)
  c.width = innerWidth * dpr; c.height = innerHeight * dpr
  const ctx = c.getContext('2d')!; ctx.scale(dpr, dpr)
  const ox = origin?.x ?? innerWidth / 2, oy = origin?.y ?? innerHeight / 2.4
  const parts = Array.from({ length: count }, () => {
    const a = Math.random() * Math.PI * 2, v = 5 + Math.random() * 9
    return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 7, h: 4 + Math.random() * 5, c: COLORS[(Math.random() * COLORS.length) | 0]!, round: Math.random() < 0.3 }
  })
  const start = performance.now()
  const tick = (t: number) => {
    const life = (t - start) / 1700
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    for (const p of parts) {
      p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - life * life); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c
      ctx.strokeStyle = '#0e0b2b'; ctx.lineWidth = 1
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.h / 1.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke() } else { ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h) }
      ctx.restore()
    }
    if (life < 1) requestAnimationFrame(tick); else c.remove()
  }
  requestAnimationFrame(tick)
}

/** Burst from an element's centre. */
export const confettiFrom = (el: Element | null) => {
  if (!el) return confetti()
  const r = el.getBoundingClientRect()
  confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
}
