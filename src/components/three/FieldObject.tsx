import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { cx } from '../ui'

const FieldScene = lazy(() => import('./FieldScene'))

let ok: boolean | null = null
export function hasWebGL() {
  if (ok === null) { try { const gl = document.createElement('canvas').getContext('webgl2'); ok = !!gl; gl?.getExtension('WEBGL_lose_context')?.loseContext() } catch { ok = false } }
  return ok
}
/** 3D is decoration: if it fails, the page carries on without it. */
export class Safe3D extends Component<{ children: ReactNode; fallback?: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? this.props.fallback ?? null : this.props.children }
}

/** A field's 3D model. Drag to spin it. Loads after the page and only renders while visible. */
export default function FieldObject({ category, className }: { category: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = !!useReducedMotion()
  const [seen, setSeen] = useState(false)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { setOn(!!e?.isIntersecting); if (e?.isIntersecting && hasWebGL()) setSeen(true) }, { rootMargin: '80px' })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} aria-hidden className={cx('relative', className)}>{seen && <Safe3D><Suspense fallback={null}><FieldScene category={category} running={on} still={still} /></Suspense></Safe3D>}</div>
}
