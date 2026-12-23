import { categoryById } from '../data/categories'
import { iconFor } from '../lib/icons'
import { cx } from './ui'

/** A field's icon, with its name when asked. */
export default function FieldBadge({ category, name, className }: { category: string; name?: boolean; className?: string }) {
  const c = categoryById(category), Icon = iconFor(c?.icon ?? '')
  if (!name) return <span title={c?.name} className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors group-hover:border-ink group-hover:text-ink', className)}><Icon size={19} aria-hidden /></span>
  return <span className={cx('inline-flex items-center gap-2.5 font-semibold', className)}><Icon size={20} aria-hidden />{c?.short}</span>
}
