import { motion, type HTMLMotionProps } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useMeta } from '../lib/useMeta'
import clsx from 'clsx'

export const cx = clsx

/** Page wrapper: palette, meta, and a soft enter/exit transition. */
export function Page({ title, description, palette, children, className, image }: {
  title: string; description?: string; palette: string; children: ReactNode; className?: string; image?: string
}) {
  useMeta({ title, description, palette, image })
  useEffect(() => { window.scrollTo(0, 0) }, [])
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
      exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
      className={cx('min-h-[70vh]', className)}
    >
      {children}
    </motion.div>
  )
}

export function PageLoader() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="skeleton h-5 w-32" />
      <div className="skeleton mt-5 h-14 w-3/4 max-w-xl" />
      <div className="skeleton mt-3 h-5 w-1/2 max-w-md" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="skeleton h-44" />)}
      </div>
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('skeleton', className)} aria-hidden />
}

export function ArrowLink({ to, children, className, variant = 'primary', onClick }: {
  to: string; children: ReactNode; className?: string; variant?: 'primary' | 'accent' | 'plain' | 'ghost'; onClick?: () => void
}) {
  return (
    <Link to={to} onClick={onClick} className={cx('btn', variant === 'primary' && 'btn-primary', variant === 'accent' && 'btn-accent', variant === 'ghost' && 'btn-ghost', 'group', className)}>
      {children}
      <ArrowRight size={18} className="arrow-nudge" aria-hidden />
    </Link>
  )
}

export function Eyebrow({ children, icon: Icon, className }: { children: ReactNode; icon?: LucideIcon; className?: string }) {
  return (
    <p className={cx('eyebrow inline-flex items-center gap-2', className)}>
      {Icon && <Icon size={14} aria-hidden />}
      {children}
    </p>
  )
}

/** Typographic contrast heading: one big word + small rest. */
export function SplitHeading({ big, small, as: Tag = 'h2', className, italic }: { big: string; small: string; as?: 'h1' | 'h2' | 'h3'; className?: string; italic?: boolean }) {
  return (
    <Tag className={cx('leading-[.95]', className)}>
      <span className="block font-grotesk text-base font-medium tracking-[.02em] text-muted sm:text-lg">{small}</span>
      <span className={cx('mt-1 block font-display text-5xl font-[900] tracking-[-.035em] sm:text-6xl', italic && 'italic font-[600]')}>{big}</span>
    </Tag>
  )
}

export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="card-soft flex flex-col items-start gap-3 p-6">
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-tint text-ink"><Icon size={20} aria-hidden /></span>
      <h2 className="font-grotesk text-lg font-bold">{title}</h2>
      <p className="text-muted">{body}</p>
      {action}
    </div>
  )
}

export function Meter({ value, label, className, color = 'var(--primary)' }: { value: number; label?: string; className?: string; color?: string }) {
  return (
    <div className={cx('h-2.5 w-full overflow-hidden rounded-full bg-soft', className)} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} aria-label={label}>
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} whileInView={{ width: `${Math.max(2, Math.min(100, value))}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
    </div>
  )
}

export function MotionCard(props: HTMLMotionProps<'div'>) {
  return <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 320, damping: 24 }} {...props} />
}

/* ---------- Toasts ---------- */
type Toast = { id: number; text: string }
let toastId = 0
const toastListeners = new Set<(t: Toast[]) => void>()
let toasts: Toast[] = []
export function toast(text: string) {
  const t = { id: ++toastId, text }
  toasts = [...toasts, t]
  toastListeners.forEach((l) => l(toasts))
  setTimeout(() => { toasts = toasts.filter((x) => x.id !== t.id); toastListeners.forEach((l) => l(toasts)) }, 3200)
}
export function Toaster() {
  const [list, setList] = useState<Toast[]>([])
  useEffect(() => { toastListeners.add(setList); return () => { toastListeners.delete(setList) } }, [])
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-8" role="status" aria-live="polite">
      {list.map((t) => (
        <motion.div key={t.id} initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="pointer-events-auto rounded-2xl border-2 border-ink bg-ink px-4 py-2.5 text-sm font-semibold text-bg shadow-lg">
          {t.text}
        </motion.div>
      ))}
    </div>
  )
}
