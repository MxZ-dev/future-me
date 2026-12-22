import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { SlidersHorizontal, X, Bookmark, GitCompareArrows, Compass } from 'lucide-react'
import { Page, cx, EmptyState } from '../components/ui'
import PageHead from '../components/wayfinding/PageHead'
import FieldLines from '../components/wayfinding/FieldLines'
import Reel from '../components/three/Reel'
import SearchBox from '../components/SearchBox'
import CareerCard, { CareerList } from '../components/CareerCard'
import CountryPicker from '../components/CountryPicker'
import { CAREERS, searchCareers } from '../data/careers'
import { SKILLS, type Career } from '../data/types'
import { LETTERS, RIASEC_INFO } from '../data/scoring'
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
    <fieldset className="border-t border-line pt-4">
      <legend className="eyebrow mb-2 text-sm">{title}</legend>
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

export function Results({ list, badge = true }: { list: Career[]; badge?: boolean }) {
  const [shown, setShown] = useState(24)
  if (!list.length) return <EmptyState icon={Compass} title="Nothing matches all of those" body="Try removing a filter or two — narrow filters hide a lot of good options." />
  return (
    <>
      <CareerList>{list.slice(0, shown).map((c) => <CareerCard key={c.slug} c={c} badge={badge} />)}</CareerList>
      {shown < list.length && (
        <div className="mt-8 text-center"><button className="btn" onClick={() => setShown((s) => s + 24)}>Show more ({list.length - shown} left)</button></div>
      )}
    </>
  )
}

export function Toolbar({ count, sort, setSort, f, update, open, setOpen }: { count: number; sort: keyof typeof SORTS; setSort: (s: string) => void; f: Filters; update: (p: Partial<Filters>) => void; open: boolean; setOpen: (o: boolean) => void }) {
  const active = f.i.length + f.s.length + f.e.length + f.w.length + f.d.length + (f.alt ? 1 : 0)
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <button className={cx('btn btn-sm', open && 'btn-primary')} aria-expanded={open} onClick={() => setOpen(!open)}>
        <SlidersHorizontal size={16} aria-hidden /> Filters{active ? ` (${active})` : ''}
      </button>
      {active > 0 && <button className="btn btn-sm btn-ghost" onClick={() => update({ i: [], s: [], e: [], w: [], d: [], alt: false })}><X size={16} aria-hidden /> Clear</button>}
      <p className="text-sm text-muted tabular" aria-live="polite">{count} career{count === 1 ? '' : 's'}</p>
      <label className="ml-auto flex items-center gap-2 text-sm">
        <span className="text-muted">Sort</span>
        <select className="field min-h-11 py-0" value={sort} onChange={(e) => setSort(e.target.value)}>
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
    <Page title="Career Explorer — 190+ careers" description="Search and filter 190+ careers by interests, skills, education and work style. See what each job is really like, salaries in your country and how to get there.">
      <PageHead title={`${CAREERS.length} ways to spend a working life`} lead="Search by job, subject or anything you enjoy." aside={<Reel className="hidden h-[360px] lg:block" start={3} />} className="z-10">
        <div className="light-band mt-g3 max-w-2xl rounded-md bg-transparent"><SearchBox value={f.q} onChange={(q) => update({ q })} /></div>
        <div className="mt-g2 flex flex-wrap gap-2">
          {['animals', 'coding', 'helping people', 'art', 'space'].map((t) => <button key={t} onClick={() => update({ q: t })} className="chip">{t}</button>)}
        </div>
        <div className="mt-g2 flex flex-wrap gap-x-g3 font-semibold">
          <Link to="/journey/progress" className="inline-flex min-h-11 items-center gap-2 hover:underline"><Bookmark size={18} aria-hidden /> {saved.length} saved</Link>
          <Link to="/compare" className="inline-flex min-h-11 items-center gap-2 hover:underline"><GitCompareArrows size={18} aria-hidden /> Compare careers</Link>
        </div>
      </PageHead>

      {browsing && (
        <section className="mx-auto max-w-[1440px] px-5 pt-g5 sm:px-10" aria-labelledby="cats">
          <h2 id="cats" className="display text-4xl sm:text-5xl">Pick a line</h2>
          <p className="mb-g3 mt-g1 max-w-xl text-lg text-muted">Every line is a field and every stop is a career.</p>
          <FieldLines />
        </section>
      )}

      <section className="mx-auto max-w-[1440px] px-5 sm:px-10 py-g5" aria-labelledby="all">
        <h2 id="all" className="mb-g3 display text-3xl sm:text-4xl">{f.q.trim() ? `Results for “${f.q.trim()}”` : 'All careers'}</h2>
        <Toolbar count={list.length} sort={sort} setSort={setSort} f={f} update={update} open={open} setOpen={setOpen} />
        <AnimatePresence initial={false}>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="card mb-g4 p-g3"><FilterPanel f={f} update={update} /></div>
            </motion.div>
          )}
        </AnimatePresence>
        <Results key={`${f.q}|${sort}`} list={list} />
        <div className="mt-g5 flex flex-col items-start gap-g2 rounded-lg bg-sign p-g4 text-night sm:flex-row sm:items-center">
          <p className="flex-1 text-lg"><span className="block text-3xl font-extrabold leading-tight tracking-[-.03em]">Not sure where to start?</span> A short set of scenarios can suggest careers that fit how you think.</p>
          <Link to="/discover" className="btn border-night bg-night text-white">Take the quiz</Link>
        </div>
      </section>
    </Page>
  )
}
