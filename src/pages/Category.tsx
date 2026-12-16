import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Clock3, Swords, ArrowLeft, CalendarCheck, Sun, CalendarDays } from 'lucide-react'
import { Page, cx } from '../components/ui'
import { NumberTicker, Starfield, Wave, Marquee, SpotlightCard } from '../components/fx'
import { categoryById, CATEGORIES } from '../data/categories'
import { careersInCategory } from '../data/careers'
import { RIGHT_NOW } from '../data/pathways'
import { RIASEC_INFO } from '../data/scoring'
import type { Riasec } from '../data/types'
import { missionsFor } from '../missions'
import { iconFor } from '../lib/icons'
import { useStore } from '../lib/store'
import { useFilters, applyFilters, sortCareers, FilterPanel, Results, Toolbar } from './Explorer'
import NotFound from './NotFound'

export default function Category() {
  const { category = '' } = useParams()
  const cat = categoryById(category)
  const { f, update, sort, setSort } = useFilters()
  const [open, setOpen] = useState(false)
  const country = useStore((s) => s.settings.country)
  const all = useMemo(() => careersInCategory(category), [category])
  const list = sortCareers(applyFilters(all, f), sort, country)
  if (!cat) return <NotFound />
  const Icon = iconFor(cat.icon)
  const missions = missionsFor(cat.id)
  const now = RIGHT_NOW[cat.id]
  const others = CATEGORIES.filter((c) => c.id !== cat.id)

  return (
    <Page title={`${cat.name} careers`} description={`${cat.blurb} Explore ${all.length} careers in ${cat.name}, try a mission and see how to get there.`}>
      <section className="dark-band sky-gradient relative -mt-[76px] overflow-hidden pt-[76px]">
        <Starfield />
        <Icon aria-hidden strokeWidth={1} className="pointer-events-none absolute -right-10 top-10 h-[26rem] w-[26rem] text-ink/[.07] animate-spin-slow" style={{ animationDuration: '120s' }} />
        <div className="relative mx-auto max-w-7xl px-5 pb-g4 pt-g4 sm:pt-g5">
          <Link to="/careers" className="inline-flex items-center gap-1.5 rounded-full border border-ink/25 px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-ink hover:text-bg"><ArrowLeft size={16} aria-hidden /> All fields</Link>
          <div className="mt-g4 flex items-start gap-g3">
            <motion.span initial={{ rotate: -20, scale: 0.6, opacity: 0 }} animate={{ rotate: -6, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}
              className="hidden h-g6 w-g6 shrink-0 place-items-center rounded-[28px] border-2 border-night bg-sunrise text-night shadow-[5px_5px_0_var(--color-violet)] sm:grid"><Icon size={40} aria-hidden /></motion.span>
            <div>
              <h1 className="display text-5xl sm:text-7xl">{cat.name}</h1>
              <p className="mt-g2 max-w-2xl text-lg text-ink/85">{cat.blurb}</p>
              <p className="mt-g3 flex flex-wrap items-center gap-2 text-sm">
                <span className="rounded-full bg-lime px-3 py-1 font-[800] text-night"><NumberTicker value={all.length} /> careers</span>
                {cat.riasec.split('').slice(0, 2).map((l) => <span key={l} className="rounded-full border border-ink/30 px-3 py-1">Often suits a {RIASEC_INFO[l as Riasec].name.toLowerCase()}</span>)}
              </p>
            </div>
          </div>
        </div>
        <Marquee className="relative border-y border-ink/15 py-3" duration={45}>
          {all.map((c) => <Link key={c.slug} to={`/careers/${c.slug}`} className="mx-g2 whitespace-nowrap font-wide text-lg font-[800] uppercase tracking-tight text-ink/70 transition-colors hover:text-accent">{c.name} <span className="text-accent">✦</span></Link>)}
        </Marquee>
        <Wave fill="var(--color-cream)" />
      </section>

      <div className="mx-auto grid max-w-7xl gap-g4 px-5 pb-g5 pt-g3 lg:grid-cols-[1fr_320px]">
        <section aria-labelledby="list">
          <h2 id="list" className="sr-only">Careers in {cat.name}</h2>
          <Toolbar count={list.length} sort={sort} setSort={setSort} f={f} update={update} open={open} setOpen={setOpen} />
          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="card mb-g4 p-g3"><FilterPanel f={f} update={update} /></div>
              </motion.div>
            )}
          </AnimatePresence>
          <Results key={sort} list={list} />
        </section>

        <aside className="space-y-g3 lg:sticky lg:top-[100px] lg:self-start">
          {missions.length > 0 && (
            <SpotlightCard className="dark-band card p-g3">
              <p className="font-pixel text-[10px] uppercase tracking-widest text-accent">Try it yourself</p>
              <h2 className="mt-1 font-wide text-xl font-[800]">Play a {cat.short.toLowerCase()} mission</h2>
              <ul className="mt-4 space-y-2">
                {missions.map((m) => {
                  const MI = iconFor(m.icon)
                  return (
                    <li key={m.id}>
                      <Link to={`/try/${m.id}`} className="group flex items-center gap-3 rounded-xl border-2 border-transparent p-2 transition-all hover:translate-x-1 hover:border-lime hover:bg-soft">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink bg-lime text-night shadow-[3px_3px_0_var(--color-night)] transition-transform group-hover:rotate-12"><MI size={18} aria-hidden /></span>
                        <span className="flex-1"><span className="block font-semibold leading-tight">{m.title}</span><span className="inline-flex items-center gap-1 text-xs text-muted"><Clock3 size={12} aria-hidden /> {m.minutes} min</span></span>
                        <Swords size={16} aria-hidden className="text-muted group-hover:text-accent" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </SpotlightCard>
          )}
          {now && (
            <div className="card p-g3">
              <h2 className="font-wide text-lg font-[800]">Do it right now</h2>
              <ul className="mt-3 space-y-3 text-sm">
                {([['Today', now.today, Sun], ['This week', now.week, CalendarDays], ['This month', now.month, CalendarCheck]] as const).map(([k, v, I]) => (
                  <li key={k} className="flex gap-3"><I size={18} aria-hidden className="mt-0.5 shrink-0 text-accent" /><span><span className="font-semibold">{k}: </span>{v}</span></li>
                ))}
              </ul>
            </div>
          )}
          <div className="p-1">
            <h2 className="eyebrow text-[11px]">Other fields</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {others.map((o) => <Link key={o.id} to={`/careers/c/${o.id}`} className={cx('chip')}>{o.short}</Link>)}
            </div>
          </div>
        </aside>
      </div>
    </Page>
  )
}
