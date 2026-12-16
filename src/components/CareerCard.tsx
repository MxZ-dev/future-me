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
import SpotlightCard from './fx/SpotlightCard'

export const DEMAND_LABEL = { high: 'High demand', growing: 'Growing', steady: 'Steady', competitive: 'Competitive' } as const

export function SaveButtons({ slug, name, size = 'sm' }: { slug: string; name: string; size?: 'sm' | 'md' }) {
  const s = useStore((st) => st.saved.find((x) => x.slug === slug))
  const saved = !!s
  const chart = !!s?.inChart
  return (
    <div className="flex gap-1.5">
      <button type="button" aria-pressed={saved} title={saved ? 'Remove bookmark' : 'Bookmark'}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); actions.toggleSaved(slug, 'saved'); play('save'); toast(saved ? `Removed ${name}` : `Bookmarked ${name}`) }}
        className={cx('inline-flex items-center gap-1.5 rounded-full border-2 border-ink font-semibold transition-all active:scale-90', size === 'sm' ? 'h-9 px-2.5 text-xs' : 'h-11 px-4 text-sm', saved ? 'bg-ink text-bg' : 'bg-surface hover:bg-soft')}>
        <motion.span key={saved ? 'on' : 'off'} initial={{ scale: 0.4, rotate: -25 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }} className="inline-flex">
          {saved ? <BookmarkCheck size={16} aria-hidden /> : <Bookmark size={16} aria-hidden />}
        </motion.span>
        <span className={size === 'sm' ? 'sr-only' : ''}>{saved ? 'Bookmarked' : 'Bookmark'}</span>
      </button>
      <button type="button" aria-pressed={chart} title={chart ? 'Remove from my chart' : 'Add to my profile chart'}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); actions.toggleSaved(slug, 'chart'); play('save'); toast(chart ? 'Removed from your chart' : `Added ${name} to your chart`) }}
        className={cx('inline-flex items-center gap-1.5 rounded-full border-2 border-ink font-semibold transition-all active:scale-90', size === 'sm' ? 'h-9 px-2.5 text-xs' : 'h-11 px-4 text-sm', chart ? 'bg-accent text-on-accent' : 'bg-surface hover:bg-soft')}>
        <motion.span key={chart ? 'on' : 'off'} initial={{ scale: 0.4, rotate: 25 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }} className="inline-flex"><ChartPie size={16} aria-hidden /></motion.span>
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
    <motion.div initial={{ opacity: 0, y: 21, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: Math.min(i, 10) * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="h-full">
      <Link to={`/careers/${c.slug}`} className="group block h-full rounded-[21px]">
        <SpotlightCard className="card card-hover flex h-full flex-col p-g3">
          <div className="flex items-start justify-between gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl border-2 border-ink bg-tint transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110 group-hover:bg-primary group-hover:text-on-primary"><Icon size={20} aria-hidden /></span>
            <SaveButtons slug={c.slug} name={c.name} />
          </div>
          <p className="mt-g2 text-[11px] font-bold uppercase tracking-[.14em] text-muted">{cat?.short}</p>
          <h3 className="mt-1 font-wide text-lg font-[800] leading-tight tracking-[-.02em]">{c.name}</h3>
          <p className="mt-1 text-sm text-muted">{c.tagline}</p>
          {reason && <p className="mt-2 rounded-xl bg-soft px-3 py-2 text-sm"><span className="font-semibold">Why: </span>{reason}</p>}
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-g2 text-xs">
            {fit != null && <span className="rounded-full border-2 border-ink bg-lime px-2.5 py-0.5 font-[800] text-night tabular">{fit}% fit</span>}
            <span className="rounded-full bg-soft px-2.5 py-1 font-semibold">{salaryText(c.salary[country][1], country, currency)} typical</span>
            <span className="rounded-full border border-ink/20 px-2.5 py-1">{DEMAND_LABEL[c.demand]}</span>
          </div>
        </SpotlightCard>
      </Link>
    </motion.div>
  )
}
