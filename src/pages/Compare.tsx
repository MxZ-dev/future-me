import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { PenLine, Search, Users, Palette, Calculator, Hammer, X, GraduationCap, Building2, Wallet, TrendingUp, Gauge, Plus, Heart, Info } from 'lucide-react'
import { Page, cx, EmptyState } from '../components/ui'
import { Starfield, Wave } from '../components/fx'
import SearchBox from '../components/SearchBox'
import { DEMAND_LABEL } from '../components/CareerCard'
import CountryPicker from '../components/CountryPicker'
import { careerBySlug, CAREERS } from '../data/careers'
import { categoryById } from '../data/categories'
import type { Career } from '../data/types'
import { salaryText } from '../lib/format'
import { actions, useStore } from '../lib/store'

const TRAITS = [
  ['writing', 'Writing', PenLine], ['research', 'Research', Search], ['people', 'Working with people', Users],
  ['creativity', 'Creativity', Palette], ['numbers', 'Numbers', Calculator], ['handsOn', 'Hands-on work', Hammer],
] as const
const STUDY = { vocational: ['Shorter', '1–3 years training, often paid'], degree: ['Medium', 'About 3–4 years'], postgrad: ['Longer', 'About 5–7 years'], professional: ['Longest', '5–10+ years incl. licensing'] } as const
const PACE: Record<Career['demand'], string> = { high: 'Lots of openings', growing: 'More openings each year', steady: 'Stable', competitive: 'Many applicants per role' }
const COLORS = ['var(--color-violet)', 'var(--color-sunrise)', '#7fb81f']

export default function Compare() {
  const [params, setParams] = useSearchParams()
  const slugs = (params.get('c') ?? '').split(',').filter((s) => careerBySlug(s)).slice(0, 3)
  const list = slugs.map((s) => careerBySlug(s)!)
  const [q, setQ] = useState('')
  const country = useStore((s) => s.settings.country)
  const currency = useStore((s) => s.settings.currency)
  const saved = useStore((s) => s.saved)
  const latest = useStore((s) => s.attempts.find((a) => a.finished && a.result))
  const missions = useStore((s) => s.missions)
  const fitOf = useMemo(() => new Map(latest?.result?.matches.map((m) => [m.slug, m.fit]) ?? []), [latest])
  const feelOf = (c: Career) => missions.find((m) => m.careerSlug === c.slug || m.category === c.category)?.feeling

  useEffect(() => { if (list.length >= 2) actions.log('compare', slugs.join('+')) }, [slugs.join()]) // eslint-disable-line react-hooks/exhaustive-deps

  const setSlugs = (s: string[]) => setParams(s.length ? { c: s.join(',') } : {}, { replace: true })
  const add = (slug: string) => { if (!slugs.includes(slug) && slugs.length < 3) setSlugs([...slugs, slug]); setQ('') }
  const remove = (slug: string) => setSlugs(slugs.filter((s) => s !== slug))
  const suggestions = saved.map((s) => careerBySlug(s.slug)).filter((c): c is Career => !!c && !slugs.includes(c.slug)).slice(0, 6)
  const fallback = suggestions.length ? suggestions : CAREERS.filter((c) => ['software-engineer', 'doctor', 'lawyer', 'graphic-designer', 'teacher', 'pilot'].includes(c.slug) && !slugs.includes(c.slug))
  const cols = `minmax(150px,1fr) repeat(${Math.max(list.length, 1)}, minmax(170px,1fr))`

  return (
    <Page title="Compare careers" description="Put 2–3 careers side by side: skills, study length, pay, workplace and how well each fits you.">
      <section className="dark-band sky-gradient relative z-10 -mt-[76px] pt-[76px]">
        <div className="absolute inset-0 overflow-hidden"><Starfield /></div>
        <div className="relative mx-auto max-w-6xl px-5 py-g5">
          <p className="eyebrow">Compare</p>
          <h1 className="mt-g2 display text-4xl sm:text-7xl">Side by side.<br /><span className="font-display font-[400] normal-case italic tracking-[-.02em] gradient-text">Not better — different.</span></h1>
          <p className="mt-g3 max-w-2xl text-lg text-ink/85">Pick up to three careers. There’s no winner here — just which one fits the way <em>you</em> like to work.</p>
          {slugs.length < 3 && (
            <div className="light-band mt-g4 max-w-xl">
              <SearchBox value={q} onChange={setQ} onPick={add} exclude={slugs} label="Add a career to compare" placeholder={slugs.length ? 'Add another career…' : 'Search a career to compare…'} />
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="text-cream/80">{suggestions.length ? 'From your saved:' : 'Quick picks:'}</span>
                {fallback.slice(0, 6).map((c) => <button key={c.slug} type="button" className="chip hover:bg-accent" onClick={() => add(c.slug)}><Plus size={14} aria-hidden /> {c.name}</button>)}
              </div>
            </div>
          )}
        </div>
        <Wave fill="var(--color-cream)" className="relative" />
      </section>

      <div className="mx-auto max-w-6xl px-5 py-g4">
        {list.length === 0 ? (
          <EmptyState icon={Gauge} title="Pick two careers to start" body="Search above or tap a quick pick. You can also press “Compare” on any career page." />
        ) : (
          <div className="-mx-5 overflow-x-auto px-5 pb-4">
            <div className="min-w-fit" role="table" aria-label="Career comparison">
              <div role="row" className="grid gap-3" style={{ gridTemplateColumns: cols }}>
                <div role="columnheader" className="flex items-end gap-2 pb-2"><CountryPicker compact /></div>
                <AnimatePresence initial={false}>
                  {list.map((c, i) => (
                    <motion.div key={c.slug} role="columnheader" layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="card relative overflow-hidden p-g3">
                      <motion.span aria-hidden className="absolute inset-x-0 top-0 h-2 origin-left" style={{ background: COLORS[i] }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} />
                      <button type="button" onClick={() => remove(c.slug)} aria-label={`Remove ${c.name}`} className="absolute right-2 top-2 rounded-lg p-1 hover:bg-soft"><X size={16} aria-hidden /></button>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{categoryById(c.category)?.short}</p>
                      <Link to={`/careers/${c.slug}`} className="mt-1 block pr-6 font-wide text-lg font-[800] leading-tight hover:underline">{c.name}</Link>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <Row label="Fit for you" icon={Heart} cols={cols} hint="From your latest Discover result and how missions felt.">
                {list.map((c) => {
                  const fit = fitOf.get(c.slug); const feel = feelOf(c)
                  return (
                    <div key={c.slug} className="text-sm">
                      {fit != null ? <p className="font-wide text-3xl font-[900] tabular">{fit}%{fitOf.size && fit === Math.max(...list.map((x) => fitOf.get(x.slug) ?? 0)) && list.length > 1 ? <span className="ml-2 inline-block rotate-[-4deg] rounded-full border-2 border-ink bg-lime px-2 py-0.5 align-middle text-[11px] font-[800] text-night">closest fit</span> : null}</p> : <p className="text-muted">{latest ? 'Not in your top matches' : <Link to="/discover" className="font-semibold text-primary underline">Take Discover</Link>}</p>}
                      {feel && <p className="mt-1 text-muted">Mission felt: <span className="font-semibold text-ink">{{ loved: 'loved it', liked: 'liked it', okay: 'okay', notforme: 'not for me' }[feel]}</span></p>}
                    </div>
                  )
                })}
              </Row>
              {TRAITS.map(([k, label, Icon]) => (
                <Row key={k} label={label} icon={Icon} cols={cols}>
                  {list.map((c, i) => (
                    <div key={c.slug} className="flex items-center gap-1.5" role="img" aria-label={`${label}: ${c.traits[k]} out of 5`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <motion.span key={n} initial={{ scaleY: 0.2, opacity: 0 }} whileInView={{ scaleY: 1, opacity: 1 }} viewport={{ once: true }} transition={{ delay: n * 0.06 + i * 0.1, type: 'spring', stiffness: 400, damping: 15 }} className={cx('h-4 flex-1 rounded-md', n <= c.traits[k] && 'border-2 border-ink')} style={{ background: n <= c.traits[k] ? COLORS[i] : 'var(--soft)' }} />
                      ))}
                    </div>
                  ))}
                </Row>
              ))}
              <Row label="Study length" icon={GraduationCap} cols={cols}>
                {list.map((c) => <div key={c.slug}><p className="font-semibold">{STUDY[c.education][0]}</p><p className="text-sm text-muted">{STUDY[c.education][1]}{c.alt ? ' · non-university route exists' : ''}</p></div>)}
              </Row>
              <Row label="Workplace" icon={Building2} cols={cols}>
                {list.map((c) => <div key={c.slug} className="text-sm"><p className="font-semibold">{c.setting}</p><p className="text-muted">{c.style === 'team' ? 'Mostly team' : c.style === 'solo' ? 'Mostly independent' : 'Team + solo'}{c.outdoors ? ' · outdoors' : ''}</p></div>)}
              </Row>
              <Row label="Pay range" icon={Wallet} cols={cols} hint="Starting → experienced, per year, before tax. Estimates.">
                {list.map((c) => <div key={c.slug}><p className="font-wide text-base font-[800] tabular">{salaryText(c.salary[country][0], country, currency)} – {salaryText(c.salary[country][2], country, currency)}</p><p className="text-sm text-muted">Typical {salaryText(c.salary[country][1], country, currency)}</p></div>)}
              </Row>
              <Row label="Job market" icon={TrendingUp} cols={cols}>
                {list.map((c) => <div key={c.slug}><p className="font-semibold">{DEMAND_LABEL[c.demand]}</p><p className="text-sm text-muted">{PACE[c.demand]}</p></div>)}
              </Row>
              <Row label="Key skills" icon={Gauge} cols={cols}>
                {list.map((c) => <div key={c.slug} className="flex flex-wrap gap-1">{c.skills.slice(0, 4).map((s) => <span key={s} className="rounded-full bg-soft px-2 py-0.5 text-xs font-semibold">{s}</span>)}</div>)}
              </Row>
            </div>
          </div>
        )}
        {list.length > 0 && (
          <p className={cx('mt-8 flex items-start gap-2 text-sm text-muted')}><Info size={16} aria-hidden className="mt-0.5 shrink-0" /> Trait levels (1–5) are our editorial estimates of how much of the typical job involves each thing — every workplace is different.</p>
        )}
      </div>
    </Page>
  )
}

function Row({ label, icon: Icon, cols, hint, children }: { label: string; icon: typeof Heart; cols: string; hint?: string; children: React.ReactNode }) {
  return (
    <div role="row" className="grid items-center gap-3 border-b-2 border-ink/10 py-4" style={{ gridTemplateColumns: cols }}>
      <div role="rowheader" className="pr-2">
        <p className="flex items-center gap-2 font-semibold"><Icon size={18} aria-hidden className="shrink-0" /> {label}</p>
        {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
      </div>
      {Array.isArray(children) ? children.map((ch, i) => <div role="cell" key={i}>{ch}</div>) : <div role="cell">{children}</div>}
    </div>
  )
}
