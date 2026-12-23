import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { CATEGORIES } from '../data/categories'
import { fx } from '../lib/sound'
import { prefersReducedMotion } from './fx/motion'
import { cx } from './ui'

type Body = { el: HTMLElement; x: number; y: number; vx: number; vy: number; a: number; va: number; r: number }

/** All sixteen field objects fall in and pile up. Throw them; tap one to open its field. */
export default function Pit({ className }: { className?: string }) {
  const box = useRef<HTMLUListElement>(null), nav = useNavigate()
  useEffect(() => {
    if (prefersReducedMotion()) return
    const el = box.current!; el.dataset.live = 'true'
    let W = el.clientWidth, H = el.clientHeight, raf = 0, last = 0, seen = false, still = 0, held: Body | null = null, hx = 0, hy = 0, moved = 0, lastHit = 0
    const R = () => Math.max(38, Math.min(112, Math.sqrt((W * H) / 16) * 0.44))
    const bodies: Body[] = [...el.children].map((n, i) => ({ el: n as HTMLElement, x: W * (0.1 + ((i * 0.618) % 1) * 0.8), y: -120 - i * 95, vx: (i % 2 ? 1 : -1) * 60, vy: 0, a: (i * 47) % 60 - 30, va: 0, r: R() * (0.86 + (i % 4) * 0.09) }))
    const paint = () => { for (const b of bodies) { b.el.style.width = b.el.style.height = `${b.r * 2}px`; b.el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${b.a}deg)` } }
    const step = (dt: number) => {
      for (const b of bodies) {
        if (b === held) { b.vx = (hx - b.x) / dt * 0.35; b.vy = (hy - b.y) / dt * 0.35 } else b.vy += 1900 * dt
        b.vx *= 0.997; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; b.va *= 0.985
      }
      for (let k = 0; k < 5; k++) {
        for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i]!, b = bodies[j]!, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, over = (a.r + b.r) * 0.78 - d
          if (over <= 0) continue
          const nx = dx / d, ny = dy / d, wa = a === held ? 0 : b === held ? 1 : 0.5
          a.x -= nx * over * wa; a.y -= ny * over * wa; b.x += nx * over * (1 - wa); b.y += ny * over * (1 - wa)
          const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
          if (rel < 0) {
            const im = rel * (rel < -120 ? 0.68 : 0.5); if (a !== held) { a.vx += im * nx; a.vy += im * ny } if (b !== held) { b.vx -= im * nx; b.vy -= im * ny }
            const slip = (b.vx - a.vx) * -ny + (b.vy - a.vy) * nx; a.va += slip * 0.02; b.va += slip * 0.02
            if (rel < -520 && last - lastHit > 90) { lastHit = last; fx('tick') }
          }
        }
        for (const b of bodies) {
          const e = b.r * 0.8
          if (b.x < e) { b.x = e; b.vx = Math.abs(b.vx) * 0.5 } else if (b.x > W - e) { b.x = W - e; b.vx = -Math.abs(b.vx) * 0.5 }
          if (b.y > H - b.r * 0.8) { b.y = H - b.r * 0.8; if (b.vy > 0) b.vy *= b.vy > 120 ? -0.32 : 0; b.vx *= 0.985; b.va = b.va * 0.8 + (b.vx / b.r) * 57 * 0.2 }
        }
      }
    }
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000) || 0.016; last = now
      step(dt / 2); step(dt / 2); paint()
      const e = Math.max(...bodies.map((b) => Math.abs(b.vx) + Math.abs(b.vy))); still = e < 34 && !held ? still + 1 : 0
      raf = seen && still < 50 ? requestAnimationFrame(tick) : 0
    }
    const wake = () => { still = 0; if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    const at = (e: PointerEvent) => { const b = el.getBoundingClientRect(); hx = Math.max(20, Math.min(W - 20, e.clientX - b.left)); hy = Math.min(H - 20, e.clientY - b.top) }
    const down = (e: PointerEvent) => { const li = (e.target as Element).closest('li'); if (!li) return; at(e); moved = 0; held = bodies.find((b) => b.el === li) ?? null; if (e.pointerType === 'mouse') e.preventDefault(); wake() }
    const move = (e: PointerEvent) => {
      if (held) { moved += Math.abs(e.movementX) + Math.abs(e.movementY); at(e); wake(); return }
      if (e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (x < 0 || y < 0 || x > W || y > H) return
      const sp = Math.hypot(e.movementX, e.movementY); if (sp < 6) return // a quick swipe knocks them about
      for (const b of bodies) if (Math.hypot(b.x - x, b.y - y) < b.r) { b.vx += e.movementX * 9; b.vy += Math.min(0, e.movementY * 9) - 40; b.va += e.movementX * 2; wake() }
    }
    const up = () => { if (held && moved > 10) fx('drop'); held = null }
    const click = (e: MouseEvent) => { if (moved > 10) { e.preventDefault(); e.stopPropagation(); moved = 0 } }
    const io = new IntersectionObserver(([e]) => { seen = !!e?.isIntersecting; if (seen) wake() }, { threshold: 0.12 })
    const ro = new ResizeObserver(() => { W = el.clientWidth; H = el.clientHeight; const r = R(); bodies.forEach((b, i) => { b.r = r * (0.86 + (i % 4) * 0.09) }); wake() })
    paint(); io.observe(el); ro.observe(el)
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up); el.addEventListener('click', click, true)
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); el.removeEventListener('click', click, true) }
  }, [])
  return (
    <ul ref={box} className={cx('pit', className)}>
      {CATEGORIES.map((c) => (
        <li key={c.id}><a href={`/careers/c/${c.id}`} draggable={false} aria-label={c.name} title={c.name} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); nav(`/careers/c/${c.id}`) }}><img src={`/objects/${c.id}.webp`} alt="" loading="lazy" draggable={false} /></a></li>
      ))}
    </ul>
  )
}
