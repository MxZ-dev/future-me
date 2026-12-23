import { Link } from 'react-router-dom'
import { Bookmark, BookmarkCheck, ChartPie } from 'lucide-react'
import type { Career } from '../data/types'
import { actions, useStore } from '../lib/store'
import { salaryText } from '../lib/format'
import { play } from '../lib/sound'
import { cx, toast } from './ui'
import FieldBadge from './FieldBadge'

export const DEMAND_LABEL = { high: 'High demand', growing: 'Growing', steady: 'Steady', competitive: 'Competitive' } as const

export function SaveButtons({ slug, name, size = 'sm' }: { slug: string; name: string; size?: 'sm' | 'md' }) {
  const s = useStore((st) => st.saved.find((x) => x.slug === slug))
  const saved = !!s
  const chart = !!s?.inChart
  const base = size === 'sm' ? 'grid h-11 w-11 place-items-center rounded-md transition-colors hover:bg-soft' : 'btn'
  const on = size === 'sm' ? 'text-ink' : 'btn-primary'
  const off = size === 'sm' ? 'text-muted hover:text-ink' : ''
  return (
    <div className={cx('flex shrink-0', size === 'sm' ? '' : 'gap-2')}>
      <button type="button" aria-pressed={saved} title={saved ? 'Remove bookmark' : 'Bookmark'}
        onClick={() => { actions.toggleSaved(slug, 'saved'); play('save'); toast(saved ? `Removed ${name}` : `Bookmarked ${name}`) }} className={cx(base, saved ? on : off)}>
        {saved ? <BookmarkCheck size={20} className={size === 'sm' ? 'fill-current' : ''} aria-hidden /> : <Bookmark size={20} aria-hidden />}
        <span className={size === 'sm' ? 'sr-only' : ''}>{saved ? 'Bookmarked' : 'Bookmark'}</span>
      </button>
      <button type="button" aria-pressed={chart} title={chart ? 'Remove from my chart' : 'Add to my profile chart'}
        onClick={() => { actions.toggleSaved(slug, 'chart'); play('save'); toast(chart ? 'Removed from your chart' : `Added ${name} to your chart`) }} className={cx(base, chart ? on : off)}>
        <ChartPie size={20} className={size === 'sm' && chart ? 'fill-current' : ''} aria-hidden />
        <span className={size === 'sm' ? 'sr-only' : ''}>{chart ? 'In my chart' : 'Add to chart'}</span>
      </button>
    </div>
  )
}

/** Wrap rows in this: it gives them the width they adapt to. */
export function CareerList({ children, className }: { children: React.ReactNode; className?: string }) {
  return <ul className={cx('@container', className)}>{children}</ul>
}

/** A career as one row. Its name widens when you point at it. */
export default function CareerCard({ c, fit, reason, badge = true }: { c: Career; fit?: number; reason?: string; badge?: boolean }) {
  const country = useStore((s) => s.settings.country)
  const currency = useStore((s) => s.settings.currency)
  return (
    <li className="group relative">
      <div className="flex min-w-0 items-center gap-3 border-b border-line py-4 transition-[padding] duration-300 ease-out-expo group-hover:pl-3 @2xl:gap-6">
        <div className="min-w-0 flex-1">
          <h3 className="kinetic text-xl leading-tight sm:text-2xl">
            <Link to={`/careers/${c.slug}`} className="after:absolute after:inset-0">{c.name}</Link>
          </h3>
          <p className="mt-0.5 leading-snug text-muted">{c.tagline}</p>
          {reason && <p className="mt-1 leading-snug"><span className="font-bold">Why:</span> {reason}</p>}
          <p className="mt-1 font-semibold @2xl:hidden">{fit != null && <span className="mr-3 text-accent tabular">{fit}% fit</span>}{salaryText(c.salary[country][1], country, currency)} <span className="font-normal text-muted">typical, {DEMAND_LABEL[c.demand].toLowerCase()}</span></p>
        </div>
        {fit != null && <p className="hidden w-20 shrink-0 text-3xl font-semibold tracking-[-.04em] tabular @2xl:block">{fit}%<span className="block text-sm font-medium tracking-normal text-muted">fit</span></p>}
        <p className="hidden w-32 shrink-0 font-bold tabular @2xl:block">{salaryText(c.salary[country][1], country, currency)}<span className="block text-sm font-medium text-muted">{DEMAND_LABEL[c.demand]}</span></p>
        {badge && <FieldBadge category={c.category} className="hidden @md:grid" />}
        <div className="relative z-[1] flex flex-col @sm:block"><SaveButtons slug={c.slug} name={c.name} /></div>
      </div>
    </li>
  )
}
