import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Bookmark, BookmarkCheck, ChartPie } from 'lucide-react'
import type { Career } from '../data/types'
import { categoryById } from '../data/categories'
import { iconFor } from '../lib/icons'
import { actions, useStore } from '../lib/store'
import { salaryText } from '../lib/format'
import { play } from '../lib/sound'
import { cx, toast } from './ui'

export const DEMAND_LABEL = { high: 'High demand', growing: 'Growing', steady: 'Steady', competitive: 'Competitive' } as const

export function SaveButtons({ slug, name, size = 'sm' }: { slug: string; name: string; size?: 'sm' | 'md' }) {
  const s = useStore((st) => st.saved.find((x) => x.slug === slug))
  const saved = !!s
  const chart = !!s?.inChart
  return (
    <div className="flex gap-1.5">
      <button type="button" aria-pressed={saved} title={saved ? 'Remove bookmark' : 'Bookmark'}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); actions.toggleSaved(slug, 'saved'); play('save'); toast(saved ? `Removed ${name}` : `Bookmarked ${name}`) }}
        className={cx('inline-flex items-center gap-1.5 rounded-xl border-2 border-ink font-semibold transition-colors', size === 'sm' ? 'h-9 px-2.5 text-xs' : 'h-11 px-3.5 text-sm', saved ? 'bg-ink text-bg' : 'bg-surface hover:bg-soft')}>
        {saved ? <BookmarkCheck size={16} aria-hidden /> : <Bookmark size={16} aria-hidden />}
        <span className={size === 'sm' ? 'sr-only' : ''}>{saved ? 'Bookmarked' : 'Bookmark'}</span>
      </button>
      <button type="button" aria-pressed={chart} title={chart ? 'Remove from my chart' : 'Add to my profile chart'}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); actions.toggleSaved(slug, 'chart'); play('save'); toast(chart ? 'Removed from your chart' : `Added ${name} to your chart`) }}
        className={cx('inline-flex items-center gap-1.5 rounded-xl border-2 border-ink font-semibold transition-colors', size === 'sm' ? 'h-9 px-2.5 text-xs' : 'h-11 px-3.5 text-sm', chart ? 'bg-accent text-on-accent' : 'bg-surface hover:bg-soft')}>
        <ChartPie size={16} aria-hidden />
        <span className={size === 'sm' ? 'sr-only' : ''}>{chart ? 'In my chart' : 'Add to chart'}</span>
      </button>
    </div>
  )
}

export default function CareerCard({ c, fit, reason, i = 0 }: { c: Career; fit?: number; reason?: string; i?: number }) {
  const country = useStore((s) => s.settings.country)
  const currency = useStore((s) => s.settings.currency)
  const cat = categoryById(c.category)
  const Icon = iconFor(cat?.icon ?? '')
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.035 }} className="h-full">
      <Link to={`/careers/${c.slug}`} className="card card-hover group flex h-full flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted"><Icon size={13} aria-hidden /> {cat?.short}</span>
          <SaveButtons slug={c.slug} name={c.name} />
        </div>
        <h3 className="mt-2 font-grotesk text-xl font-bold leading-tight">{c.name}</h3>
        <p className="mt-1 text-sm text-muted">{c.tagline}</p>
        {reason && <p className="mt-2 text-sm"><span className="font-semibold">Why: </span>{reason}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4 text-xs">
          {fit != null && <span className="rounded-full bg-primary px-2.5 py-1 font-bold text-on-primary tabular">{fit}% fit</span>}
          <span className="rounded-full bg-soft px-2.5 py-1 font-semibold">{salaryText(c.salary[country][1], country, currency)} typical</span>
          <span className="rounded-full border border-ink/20 px-2.5 py-1">{DEMAND_LABEL[c.demand]}</span>
        </div>
      </Link>
    </motion.div>
  )
}
