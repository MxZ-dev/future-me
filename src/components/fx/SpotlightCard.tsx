import { useRef, type ComponentPropsWithoutRef } from 'react'
import { cx } from '../ui'

/** Card with a soft violet light that follows the cursor. */
export default function SpotlightCard({ className, children, ...rest }: ComponentPropsWithoutRef<'div'>) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const el = ref.current; if (!el || e.pointerType !== 'mouse') return
        const r = el.getBoundingClientRect()
        el.style.setProperty('--mx', `${e.clientX - r.left}px`)
        el.style.setProperty('--my', `${e.clientY - r.top}px`)
      }}
      className={cx('group/spot relative isolate overflow-hidden', className)}
      {...rest}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{ background: 'radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, var(--primary) 22%, transparent), transparent 70%)' }} />
      {children}
    </div>
  )
}
