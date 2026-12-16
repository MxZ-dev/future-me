import { motion, type HTMLMotionProps } from 'motion/react'
import { Link } from 'react-router-dom'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useMeta } from '../lib/useMeta'
import clsx from 'clsx'

export const cx = clsx

/** Page wrapper: palette, meta, and a soft enter/exit transition. */
export function Page({ title, description, palette, children, className, image }: {
  title: string; description?: string; palette?: string; children: ReactNode; className?: string; image?: string
}) {
  useMeta({ title, description, palette, image })
  useEffect(() => { window.scrollTo(0, 0) }, [])
  return (
    <motion.div
      initial={{ opacity: 0, y: 21, filter: 'blur(8px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
      exit={{ opacity: 0, y: -13, filter: 'blur(4px)', transition: { duration: 0.2 } }}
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
      <span className="block text-base font-semibold tracking-[.01em] text-muted sm:text-lg">{small}</span>
      <motion.span
        initial={{ opacity: 0, y: '40%' }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={cx('mt-2 block', italic ? 'font-display text-5xl font-[500] italic tracking-[-.02em] sm:text-6xl' : 'display text-[2.6rem] sm:text-6xl')}>{big}</motion.span>
    </Tag>
  )
}

export function EmptyState({ icon: Icon, title, body, action }: { icon: LucideIcon; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="daybreak relative flex flex-col items-start gap-3 overflow-hidden rounded-[21px] border-2 border-dashed border-ink/30 p-g4">
      <motion.span animate={{ y: [0, -6, 0], rotate: [0, -6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="grid h-13 w-13 place-items-center rounded-2xl border-2 border-ink bg-primary text-on-primary shadow-[3px_3px_0_var(--shadow-c)]"><Icon size={22} aria-hidden /></motion.span>
      <h2 className="font-wide text-lg font-[800] uppercase tracking-tight">{title}</h2>
      <p className="text-muted">{body}</p>
      {action}
    </div>
  )
}

export function Meter({ value, label, className, color = 'linear-gradient(90deg, var(--primary), var(--accent))' }: { value: number; label?: string; className?: string; color?: string }) {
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
        <motion.div key={t.id} initial={{ opacity: 0, y: 21, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 26 }} className="pointer-events-auto flex items-center gap-2 rounded-full border-2 border-ink bg-ink px-5 py-2.5 text-sm font-semibold text-bg shadow-[4px_4px_0_var(--color-violet)]">
          <span className="h-2 w-2 rounded-full bg-lime" aria-hidden />
          {t.text}
        </motion.div>
      ))}
    </div>
  )
}
