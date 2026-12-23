import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from './motion'

/** Giant letters that thin out and lift as the pointer comes near. */
export default function Wordmark({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (prefersReducedMotion() || !matchMedia('(hover:hover)').matches) return
    const el = ref.current!, ls = [...el.querySelectorAll<HTMLElement>('span')], cur = ls.map(() => 0)
    let x = -9999, raf = 0, on = false
    const tick = () => {
      let live = false
      ls.forEach((l, i) => {
        const r = l.getBoundingClientRect(), want = x < -999 ? 0 : Math.max(0, 1 - Math.abs(x - (r.left + r.width / 2)) / (innerWidth * 0.22))
        cur[i]! += (want - cur[i]!) * 0.14; if (Math.abs(want - cur[i]!) > 0.004) live = true
        l.style.fontVariationSettings = `"wght" ${600 - cur[i]! * 450}`; l.style.transform = `translateY(${cur[i]! * -7}%)`
      })
      raf = live || on ? requestAnimationFrame(tick) : 0
    }
    const move = (e: PointerEvent) => { x = e.clientX; on = true; if (!raf) raf = requestAnimationFrame(tick) }
    const out = () => { x = -9999; on = false; if (!raf) raf = requestAnimationFrame(tick) }
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', out)
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', out) }
  }, [])
  return <p ref={ref} aria-hidden className="wordmark flex select-none justify-between pr-[.05em] whitespace-nowrap">{[...text].map((c, i) => <span key={i} className="inline-block">{c === ' ' ? '\u00a0' : c}</span>)}</p>
}
