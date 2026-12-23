import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import Optional from '../Optional'
import { prefersReducedMotion } from '../fx/motion'
import { cx } from '../ui'
import type { Steer } from './ObjectScene'

const Scene = lazy(() => import('./ObjectScene'))
let ok: boolean | null = null
export function canRender() {
  if (ok === null) { try { const gl = document.createElement('canvas').getContext('webgl2'); ok = !!gl; gl?.getExtension('WEBGL_lose_context')?.loseContext() } catch { ok = false } }
  return ok
}

/** A field's 3D object. A picture first; the live model takes over on devices with a pointer. Drag it to spin. */
export default function FieldObject({ field, className, live = true }: { field: string; className?: string; live?: boolean }) {
  const ref = useRef<HTMLDivElement>(null), steer = useRef<Steer>({ x: 0, y: 0, spin: 0 })
  const [seen, setSeen] = useState(false), [vis, setVis] = useState(false), [ready, setReady] = useState(false)
  const [can] = useState(() => live && !prefersReducedMotion() && matchMedia('(hover: hover)').matches && canRender())
  useEffect(() => {
    if (!can) return
    const el = ref.current!; let px: number | null = null
    const io = new IntersectionObserver(([e]) => { const v = !!e?.isIntersecting; setVis(v); if (v) setSeen(true) }, { rootMargin: '80px' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return
      steer.current.x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (innerWidth / 2))); steer.current.y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (innerHeight / 2)))
      if (px !== null) { steer.current.spin = Math.max(-14, Math.min(14, steer.current.spin + (e.clientX - px) * 0.09)); px = e.clientX }
    }
    const down = (e: PointerEvent) => { px = e.clientX }, up = () => { px = null }
    io.observe(el); addEventListener('pointermove', move, { passive: true }); el.addEventListener('pointerdown', down); addEventListener('pointerup', up)
    return () => { io.disconnect(); removeEventListener('pointermove', move); el.removeEventListener('pointerdown', down); removeEventListener('pointerup', up) }
  }, [can])
  return (
    <div ref={ref} aria-hidden className={cx('relative select-none', can && 'cursor-grab active:cursor-grabbing', className)}>
      <img src={`/objects/${field}.webp`} alt="" draggable={false} width={900} height={900} className={cx('absolute inset-0 h-full w-full object-contain', ready ? 'opacity-0' : 'bob')} />
      {can && seen && <Optional onFail={() => setReady(false)}><Suspense fallback={null}><div className={cx('absolute inset-0', !ready && 'opacity-0')}><Scene field={field} steer={steer} live={vis} onReady={() => setReady(true)} /></div></Suspense></Optional>}
    </div>
  )
}
