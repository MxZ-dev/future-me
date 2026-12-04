import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { SlidersHorizontal, X, Bookmark, GitCompareArrows, Compass } from 'lucide-react'
import { Page, ArrowLink, cx, EmptyState } from '../components/ui'
import SearchBox from '../components/SearchBox'
import CareerCard from '../components/CareerCard'
import CountryPicker from '../components/CountryPicker'
import { CATEGORIES } from '../data/categories'
import { CAREERS, categoryCounts, searchCareers } from '../data/careers'
import { SKILLS, type Career } from '../data/types'
import { LETTERS, RIASEC_INFO } from '../data/scoring'
import { iconFor } from '../lib/icons'
import { useStore } from '../lib/store'

const EDU: Record<string, string> = { vocational: 'Apprenticeship / diploma', degree: 'Bachelor’s degree', postgrad: 'Master’s or PhD', professional: 'Professional degree + licence' }
const STYLE: Record<string, string> = { team: 'Mostly with a team', solo: 'Mostly on my own', mixed: 'A mix of both' }
const DEMAND: Record<string, string> = { high: 'High demand', growing: 'Growing', steady: 'Steady', competitive: 'Competitive' }
const SORTS = { az: 'A–Z', pay: 'Typical pay', demand: 'Demand' } as const
const DEMAND_RANK = { high: 0, growing: 1, steady: 2, competitive: 3 }

type Filters = { q: string; i: string[]; s: string[]; e: string[]; w: string[]; d: string[]; alt: boolean }

export function useFilters() {
  const [p, setP] = useSearchParams()
  const list = (k: string) => (p.get(k) ?? '').split(',').filter(Boolean)
  const f: Filters = { q: p.get('q') ?? '', i: list('i'), s: list('s'), e: list('e'), w: list('w'), d: list('d'), alt: p.get('alt') === '1' }
  const update = (patch: Partial<Filters>) => {
    const n = { ...f, ...patch }
    const out: Record<string, string> = {}
    if (n.q) out.q = n.q
    for (const k of ['i', 's', 'e', 'w', 'd'] as const) if (n[k].length) out[k] = n[k].join(',')
    if (n.alt) out.alt = '1'
    const sort = p.get('sort'); if (sort) out.sort = sort
    setP(out, { replace: true })
  }
  return { f, update, sort: (p.get('sort') ?? 'az') as keyof typeof SORTS, setSort: (s: string) => { const o = Object.fromEntries(p); o.sort = s; setP(o, { replace: true }) } }
}

export function applyFilters(list: Career[], f: Filters) {
  return list.filter((c) =>
    (!f.i.length || f.i.some((l) => c.riasec.slice(0, 2).includes(l))) &&
    (!f.s.length || f.s.every((s) => c.skills.includes(s as Career['skills'][number]))) &&
    (!f.e.length || f.e.includes(c.education)) &&
    (!f.w.length || f.w.includes(c.style)) &&
    (!f.d.length || f.d.includes(c.demand)) &&
    (!f.alt || !!c.alt),
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t-2 border-ink/10 pt-4">
      <legend className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-muted">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}
function Toggle({ on, onClick, children, title }: { on: boolean; onClick: () => void; children: React.ReactNode; title?: string }) {
  return <button type="button" aria-pressed={on} title={title} onClick={onClick} className={cx('chip', on && 'chip-on')}>{children}</button>
}

export function FilterPanel({ f, update }: { f: Filters; update: (p: Partial<Filters>) => void }) {
  const flip = (k: 'i' | 's' | 'e' | 'w' | 'd', v: string) => update({ [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] })
  return (
    <div className="space-y-4">
      <Group title="Interests">
        {LETTERS.map((l) => <Toggle key={l} on={f.i.includes(l)} onClick={() => flip('i', l)} title={RIASEC_INFO[l].blurb}>{RIASEC_INFO[l].name}</Toggle>)}
      </Group>
      <Group title="Skills you enjoy using">
        {SKILLS.map((s) => <Toggle key={s} on={f.s.includes(s)} onClick={() => flip('s', s)}>{s}</Toggle>)}
      </Group>
      <Group title="Education">
        {Object.entries(EDU).map(([k, v]) => <Toggle key={k} on={f.e.includes(k)} onClick={() => flip('e', k)}>{v}</Toggle>)}
        <Toggle on={f.alt} onClick={() => update({ alt: !f.alt })}>Has a route without university</Toggle>
      </Group>
      <Group title="Work style">
        {Object.entries(STYLE).map(([k, v]) => <Toggle key={k} on={f.w.includes(k)} onClick={() => flip('w', k)}>{v}</Toggle>)}
      </Group>
      <Group title="Job market">
        {Object.entries(DEMAND).map(([k, v]) => <Toggle key={k} on={f.d.includes(k)} onClick={() => flip('d', k)}>{v}</Toggle>)}
      </Group>
    </div>
  )
}

export function sortCareers(list: Career[], sort: keyof typeof SORTS, country: 'IN' | 'US' | 'GB' | 'AE') {
  const l = [...list]
  if (sort === 'pay') l.sort((a, b) => b.salary[country][1] - a.salary[country][1])
  else if (sort === 'demand') l.sort((a, b) => DEMAND_RANK[a.demand] - DEMAND_RANK[b.demand] || a.name.localeCompare(b.name))
  else if (sort === 'az') l.sort((a, b) => a.name.localeCompare(b.name))
  return l
}

export function Results({ list }: { list: Career[] }) {
  const [shown, setShown] = useState(24)
  if (!list.length) return <EmptyState icon={Compass} title="Nothing matches all of those" body="Try removing a filter or two — narrow filters hide a lot of good options." />
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {list.slice(0, shown).map((c, i) => <CareerCard key={c.slug} c={c} i={i % 24} />)}
      </div>
      {shown < list.length && (
        <div className="mt-8 text-center"><button className="btn btn-ghost" onClick={() => setShown((s) => s + 24)}>Show more ({list.length - shown} left)</button></div>
      )}
    </>
  )
}

export function Toolbar({ count, sort, setSort, f, update, open, setOpen }: { count: number; sort: keyof typeof SORTS; setSort: (s: string) => void; f: Filters; update: (p: Partial<Filters>) => void; open: boolean; setOpen: (o: boolean) => void }) {
  const active = f.i.length + f.s.length + f.e.length + f.w.length + f.d.length + (f.alt ? 1 : 0)
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <button className={cx('btn btn-sm', open ? 'btn-primary' : 'btn-ghost')} aria-expanded={open} onClick={() => setOpen(!open)}>
        <SlidersHorizontal size={16} aria-hidden /> Filters{active ? ` (${active})` : ''}
      </button>
      {active > 0 && <button className="btn btn-sm btn-ghost" onClick={() => update({ i: [], s: [], e: [], w: [], d: [], alt: false })}><X size={16} aria-hidden /> Clear</button>}
      <p className="text-sm text-muted tabular" aria-live="polite">{count} career{count === 1 ? '' : 's'}</p>
      <label className="ml-auto flex items-center gap-2 text-sm">
        <span className="text-muted">Sort</span>
        <select className="field h-10 py-0" value={sort} onChange={(e) => setSort(e.target.value)}>
          {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <CountryPicker compact />
    </div>
  )
}

export default function Explorer() {
  const { f, update, sort, setSort } = useFilters()
  const [open, setOpen] = useState(f.i.length + f.s.length + f.e.length + f.w.length + f.d.length > 0)
  const country = useStore((s) => s.settings.country)
  const saved = useStore((s) => s.saved)
  const base = useMemo(() => (f.q.trim() ? searchCareers(f.q, 400) : CAREERS), [f.q])
  const filtered = useMemo(() => applyFilters(base, f), [base, f.i.join(), f.s.join(), f.e.join(), f.w.join(), f.d.join(), f.alt]) // eslint-disable-line react-hooks/exhaustive-deps
  const list = useMemo(() => (f.q.trim() && sort === 'az' ? filtered : sortCareers(filtered, sort, country)), [filtered, sort, country, f.q])
  const browsing = !f.q.trim() && filtered.length === CAREERS.length

  return (
    <Page title="Career Explorer — 190+ careers" description="Search and filter 190+ careers by interests, skills, education and work style. See what each job is really like, salaries in your country and how to get there." palette="royal">
      <section className="relative overflow-hidden border-b-2 border-ink bg-tint/40">
        <div className="dot-grid absolute inset-0 opacity-50" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-14 sm:pt-20">
          <p className="eyebrow">Career explorer</p>
          <h1 className="mt-3 max-w-4xl font-display text-5xl font-[900] leading-[.95] tracking-[-.03em] sm:text-7xl">
            {CAREERS.length} ways to spend <em className="font-[500] text-accent">a working life.</em>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">Search by job, subject or anything you enjoy. Nothing here is a final answer — it’s a map to wander.</p>
          <SearchBox value={f.q} onChange={(q) => update({ q })} className="mt-8 max-w-2xl" />
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <Link to="/journey/progress" className="inline-flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline"><Bookmark size={15} aria-hidden /> {saved.length} saved</Link>
            <Link to="/compare" className="inline-flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline"><GitCompareArrows size={15} aria-hidden /> Compare careers</Link>
          </div>
        </div>
      </section>

      {browsing && (
        <section className="mx-auto max-w-7xl px-5 pt-12" aria-labelledby="cats">
          <h2 id="cats" className="font-grotesk text-2xl font-bold">Browse by field</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((c, i) => {
              const Icon = iconFor(c.icon)
              return (
                <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 4) * 0.05 }}>
                  <Link to={`/careers/c/${c.id}`} className="card card-hover stripe group flex h-full flex-col p-5">
                    <Icon size={24} aria-hidden className="transition-transform group-hover:-rotate-6" />
                    <h3 className="mt-3 font-grotesk text-lg font-bold leading-tight">{c.name}</h3>
                    <p className="mt-1 text-sm text-muted">{c.blurb}</p>
                    <p className="mt-auto pt-3 font-mono text-xs text-muted">{categoryCounts[c.id] ?? 0} careers</p>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 py-12" aria-labelledby="all">
        <h2 id="all" className="mb-5 font-grotesk text-2xl font-bold">{f.q.trim() ? `Results for “${f.q.trim()}”` : 'All careers'}</h2>
        <Toolbar count={list.length} sort={sort} setSort={setSort} f={f} update={update} open={open} setOpen={setOpen} />
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="card-soft mb-8 p-5"><FilterPanel f={f} update={update} /></div>
            </motion.div>
          )}
        </AnimatePresence>
        <Results key={`${f.q}|${sort}`} list={list} />
        <div className="mt-14 card-soft flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center">
          <p className="flex-1 text-muted"><span className="font-semibold text-ink">Not sure where to start?</span> A 7-minute set of scenarios can suggest careers that fit how you think.</p>
          <ArrowLink to="/discover">Discover yourself</ArrowLink>
        </div>
      </section>
    </Page>
  )
}
