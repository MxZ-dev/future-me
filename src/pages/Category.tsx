import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Clock3, Swords, ArrowLeft, CalendarCheck, Sun, CalendarDays } from 'lucide-react'
import { Page, cx } from '../components/ui'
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
    <Page title={`${cat.name} careers`} description={`${cat.blurb} Explore ${all.length} careers in ${cat.name}, try a mission and see how to get there.`} palette={cat.palette}>
      <section className="relative overflow-hidden border-b-2 border-ink bg-tint/50">
        <div className="orb absolute -right-24 -top-24 h-80 w-80 opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-10 sm:pt-14">
          <Link to="/careers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft size={16} aria-hidden /> All fields</Link>
          <div className="mt-6 flex items-start gap-5">
            <span className="hidden h-20 w-20 shrink-0 place-items-center rounded-3xl border-2 border-ink bg-surface shadow-[4px_4px_0_var(--ink)] sm:grid"><Icon size={36} aria-hidden /></span>
            <div>
              <h1 className="font-display text-5xl font-[900] leading-[.95] tracking-[-.03em] sm:text-7xl">{cat.name}</h1>
              <p className="mt-3 max-w-2xl text-lg text-muted">{cat.blurb}</p>
              <p className="mt-4 flex flex-wrap gap-2 text-sm">
                <span className="rounded-full bg-ink px-3 py-1 font-semibold text-bg tabular">{all.length} careers</span>
                {cat.riasec.split('').slice(0, 2).map((l) => <span key={l} className="rounded-full border-2 border-ink/20 px-3 py-1">Often suits a {RIASEC_INFO[l as Riasec].name.toLowerCase()}</span>)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-[1fr_320px]">
        <section aria-labelledby="list">
          <h2 id="list" className="sr-only">Careers in {cat.name}</h2>
          <Toolbar count={list.length} sort={sort} setSort={setSort} f={f} update={update} open={open} setOpen={setOpen} />
          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="card-soft mb-8 p-5"><FilterPanel f={f} update={update} /></div>
              </motion.div>
            )}
          </AnimatePresence>
          <Results key={sort} list={list} />
        </section>

        <aside className="space-y-6">
          {missions.length > 0 && (
            <div className="card p-5">
              <p className="font-pixel text-[10px] uppercase tracking-widest text-accent">Try it yourself</p>
              <h2 className="mt-1 font-grotesk text-xl font-bold">Play a {cat.short.toLowerCase()} mission</h2>
              <ul className="mt-4 space-y-2">
                {missions.map((m) => {
                  const MI = iconFor(m.icon)
                  return (
                    <li key={m.id}>
                      <Link to={`/try/${m.id}`} className="group flex items-center gap-3 rounded-xl border-2 border-transparent p-2 hover:border-ink hover:bg-soft">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-tint"><MI size={18} aria-hidden /></span>
                        <span className="flex-1"><span className="block font-semibold leading-tight">{m.title}</span><span className="inline-flex items-center gap-1 text-xs text-muted"><Clock3 size={12} aria-hidden /> {m.minutes} min</span></span>
                        <Swords size={16} aria-hidden className="text-muted group-hover:text-ink" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
          {now && (
            <div className="card-soft p-5">
              <h2 className="font-grotesk text-lg font-bold">What can I do right now?</h2>
              <ul className="mt-3 space-y-3 text-sm">
                {([['Today', now.today, Sun], ['This week', now.week, CalendarDays], ['This month', now.month, CalendarCheck]] as const).map(([k, v, I]) => (
                  <li key={k} className="flex gap-3"><I size={18} aria-hidden className="mt-0.5 shrink-0 text-accent" /><span><span className="font-semibold">{k}: </span>{v}</span></li>
                ))}
              </ul>
            </div>
          )}
          <div className="p-1">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-muted">Other fields</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {others.map((o) => <Link key={o.id} to={`/careers/c/${o.id}`} className={cx('chip')}>{o.short}</Link>)}
            </div>
          </div>
        </aside>
      </div>
    </Page>
  )
}
