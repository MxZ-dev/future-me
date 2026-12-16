import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

/** Counts up to `value` once visible. Renders the final value for screen readers and reduced motion. */
export default function NumberTicker({ value, format = (n) => Math.round(n).toLocaleString(), duration = 1.4, className }: {
  value: number; format?: (n: number) => string; duration?: number; className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(reduce ? value : 0)
  useEffect(() => {
    if (!inView || reduce) { if (reduce) setShown(value); return }
    const c = animate(0, value, { duration, ease: [0.16, 1, 0.3, 1], onUpdate: setShown })
    return () => c.stop()
  }, [inView, value, reduce, duration])
  return (
    <span ref={ref} className={className}>
      <span aria-hidden className="tabular">{format(shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  )
}
