import { categoryById } from '../../data/categories'
import { lineOf, lineVars } from '../../lib/lines'
import { cx } from '../ui'

/** Field code on its line colour, like a route badge on a station sign. */
export default function LineBadge({ category, size = 'md', name, className }: { category: string; size?: 'sm' | 'md' | 'lg'; name?: boolean; className?: string }) {
  const badge = (
    <span aria-hidden={name || undefined} title={name ? undefined : categoryById(category)?.name} style={lineVars(category)}
      className={cx('ln grid shrink-0 place-items-center rounded bg-lc font-extrabold leading-none text-on-lc',
        size === 'sm' && 'h-6 w-8 pt-[.15em] text-[13px]', size === 'md' && 'h-8 w-10 pt-[.15em] text-base', size === 'lg' && 'h-14 w-[4.4rem] pt-[.15em] text-3xl', !name && className)}>
      {lineOf(category).code}
    </span>
  )
  if (!name) return badge
  return <span className={cx('inline-flex items-center gap-2.5 font-bold', className)}>{badge}{categoryById(category)?.short}</span>
}
