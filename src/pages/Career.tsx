import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { Swords, GitCompareArrows, Clock, Wrench, Sprout, BookOpen, GraduationCap, Microscope, Building2, TrendingUp, Heart, Eye, ExternalLink, ChevronRight, CheckCircle2, Users, MapPinned, Sparkles } from 'lucide-react'
import { Page, cx, Eyebrow } from '../components/ui'
import CareerCard, { SaveButtons, DEMAND_LABEL } from '../components/CareerCard'
import Roadmap from '../components/Roadmap'
import CountryPicker, { COUNTRIES } from '../components/CountryPicker'
import { careerBySlug, similarCareers } from '../data/careers'
import { categoryById } from '../data/categories'
import { CONTENT_UPDATED, SALARY_SOURCES, COUNTRY_CURRENCY } from '../data/sources'
import { RIASEC_INFO } from '../data/scoring'
import type { Riasec } from '../data/types'
import { missionsForCareer } from '../missions'
import { salaryText } from '../lib/format'
import { iconFor } from '../lib/icons'
import { actions, useStore, type CountryCode } from '../lib/store'
import { useTrig } from '../lib/useTrig'
import NotFound from './NotFound'

const EDU = { vocational: 'Apprenticeship, diploma or on-the-job training', degree: 'Usually a bachelor’s degree', postgrad: 'Usually a master’s or PhD', professional: 'A professional degree plus a licence' }
const STYLE = { team: 'Mostly with a team', solo: 'Mostly independent', mixed: 'A mix of team and solo' }
const NAV = [['what', 'The job'], ['day', 'A day'], ['skills', 'Skills'], ['study', 'Study'], ['pay', 'Pay & demand'], ['real', 'Real talk'], ['roadmap', 'Roadmap'], ['more', 'Related']] as const
const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function H({ id, kicker, children }: { id: string; kicker: string; children: React.ReactNode }) {
  return (
    <div id={id} className="scroll-mt-28">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[.2em] text-accent">{kicker}</p>
      <h2 className="mt-1 font-display text-3xl font-[800] tracking-[-.02em] sm:text-4xl">{children}</h2>
    </div>
  )
}

function Salary({ slug }: { slug: string }) {
  const c = careerBySlug(slug)!
  const home = useStore((s) => s.settings.country)
  const currency = useStore((s) => s.settings.currency)
  const [country, setCountry] = useState<CountryCode>(home)
  useEffect(() => setCountry(home), [home])
  const band = c.salary[country]
  const max = band[2] * 1.05
  const converted = currency !== COUNTRY_CURRENCY[country]
  const rows = [['Starting out', band[0]], ['Typical', band[1]], ['Experienced', band[2]]] as const
  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Country for salary">
        {COUNTRIES.map((k) => <button key={k.code} role="tab" aria-selected={country === k.code} onClick={() => setCountry(k.code)} className={cx('chip', country === k.code && 'chip-on')}>{k.name}</button>)}
      </div>
      <p className="mt-4 text-sm text-muted">Yearly pay before tax{converted ? `, converted to ${currency} at an approximate rate` : ''}.</p>
      <dl className="mt-4 space-y-4">
        {rows.map(([label, v], i) => (
          <div key={label} className="grid grid-cols-[1fr_auto] items-baseline gap-x-3">
              <dt className="font-semibold">{label}</dt>
              <dd className="font-grotesk text-2xl font-bold tabular">{salaryText(v, country, currency)}</dd>
            <div className="col-span-2 mt-1.5 h-3 overflow-hidden rounded-full bg-soft" aria-hidden>
              <motion.div className={cx('h-full rounded-full', i === 1 ? 'bg-primary' : 'bg-primary/50')} initial={{ width: 0 }} whileInView={{ width: `${(v / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }} />
            </div>
          </div>
        ))}
      </dl>
      <details className="mt-6 rounded-xl bg-soft p-4 text-sm">
        <summary className="cursor-pointer font-semibold">Where these numbers come from</summary>
        <ul className="mt-3 space-y-3">
          {SALARY_SOURCES[country].map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-4">{s.label} <ExternalLink size={13} aria-hidden /></a>
              <p className="text-muted">{s.note}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-muted">Figures are rounded estimates, last reviewed {fmtDate(CONTENT_UPDATED)}. Real pay depends on city, employer, sector and experience.</p>
      </details>
    </div>
  )
}

export default function Career() {
  const { slug } = useParams()
  const c = careerBySlug(slug)
  useTrig(slug)
  useEffect(() => { if (c) actions.log('explore', c.slug) }, [c])
  const similar = useMemo(() => (c ? similarCareers(c, 4) : []), [c])
  if (!c) return <NotFound />
  const cat = categoryById(c.category)!
  const CatIcon = iconFor(cat.icon)
  const missions = missionsForCareer(c.slug, c.category)
  const related = c.related.map((s) => careerBySlug(s)).filter((x): x is NonNullable<typeof x> => !!x)
  const letters = c.riasec.split('') as Riasec[]

  return (
    <Page title={`${c.name} — what it’s really like`} description={`${c.tagline} What a ${c.name.toLowerCase()} does, a realistic day, skills, salary and how to become one.`} palette="sand">
      {/* Hero */}
      <section className="relative overflow-hidden border-b-2 border-ink">
        <div className="tex-grain absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 pb-10 pt-8 sm:pt-12">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-muted">
            <Link to="/careers" className="hover:text-ink">Careers</Link><ChevronRight size={14} aria-hidden />
            <Link to={`/careers/c/${cat.id}`} className="inline-flex items-center gap-1 hover:text-ink"><CatIcon size={14} aria-hidden /> {cat.name}</Link>
          </nav>
          <h1 className="mt-6 font-display text-[clamp(2.75rem,8vw,6.5rem)] font-[900] leading-[.9] tracking-[-.04em]">{c.name}</h1>
          <p className="mt-4 max-w-2xl font-display text-xl italic text-muted sm:text-2xl">{c.tagline}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {missions[0] && <Link to={`/try/${missions[0].id}`} className="btn btn-accent"><Swords size={18} aria-hidden /> Try it yourself · {missions[0].minutes} min</Link>}
            <SaveButtons slug={c.slug} name={c.name} size="md" />
            <Link to={`/compare?c=${c.slug}`} className="btn btn-ghost"><GitCompareArrows size={18} aria-hidden /> Compare</Link>
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[22px] border-2 border-ink bg-ink md:grid-cols-4">
            <Fact label="Typical pay"><TypicalPay slug={c.slug} /></Fact>
            <Fact label="Job market">{DEMAND_LABEL[c.demand]}</Fact>
            <Fact label="Training">{EDU[c.education]}</Fact>
            <Fact label="Works">{STYLE[c.style]}{c.outdoors ? ', often outdoors' : ''}</Fact>
          </dl>
        </div>
      </section>

      {/* Section nav */}
      <nav aria-label="On this page" className="sticky top-16 z-20 border-b-2 border-ink bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5 py-2">
          {NAV.map(([id, label]) => <a key={id} href={`#${id}`} className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold text-muted hover:bg-soft hover:text-ink">{label}</a>)}
        </div>
      </nav>

      <div className="mx-auto max-w-6xl space-y-20 px-5 py-16">
        {/* What */}
        <section className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="reveal">
            <H id="what" kicker="What it actually is">The job, plainly</H>
            <p className="mt-5 text-lg leading-relaxed">{c.summary}</p>
            <p className="mt-4 flex items-start gap-2 text-muted"><Users size={18} aria-hidden className="mt-1 shrink-0" /> {c.worksWith}</p>
            <h3 className="mt-8 font-grotesk text-lg font-bold">Typical tasks</h3>
            <ul className="mt-3 space-y-2.5">
              {c.tasks.map((t) => <li key={t} className="flex gap-3"><CheckCircle2 size={20} aria-hidden className="mt-0.5 shrink-0 text-accent" />{t}</li>)}
            </ul>
          </div>
          <div className="space-y-5">
            <div className="card-soft p-5">
              <h3 className="flex items-center gap-2 font-grotesk text-lg font-bold"><Building2 size={18} aria-hidden /> Where they work</h3>
              <div className="mt-3 flex flex-wrap gap-2">{c.workplaces.map((w) => <span key={w} className="rounded-full border-2 border-ink/15 bg-surface px-3 py-1 text-sm">{w}</span>)}</div>
              <p className="mt-3 flex items-center gap-2 text-sm text-muted"><MapPinned size={15} aria-hidden /> Setting: {c.setting}</p>
            </div>
            <div className="card-soft p-5">
              <h3 className="flex items-center gap-2 font-grotesk text-lg font-bold"><Sparkles size={18} aria-hidden /> Often suits people who are…</h3>
              <ul className="mt-3 space-y-2 text-sm">{letters.map((l) => <li key={l}><span className="font-semibold">{RIASEC_INFO[l].name}: </span>{RIASEC_INFO[l].blurb}</li>)}</ul>
            </div>
          </div>
        </section>

        {/* Day */}
        <section>
          <H id="day" kicker="A realistic day">What a day can look like</H>
          <p className="mt-2 text-muted">Days vary a lot — this is one honest example, not a promise.</p>
          <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {c.day.map(([time, what], i) => (
              <motion.li key={time + i} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ delay: (i % 3) * 0.07 }} className="card stripe p-5">
                <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-accent"><Clock size={15} aria-hidden /> {time}</span>
                <p className="mt-2">{what}</p>
              </motion.li>
            ))}
          </ol>
        </section>

        {/* Skills */}
        <section className="grid gap-8 md:grid-cols-2">
          <div className="md:col-span-2"><H id="skills" kicker="Skills">What helps, and what you’ll build</H></div>
          <div className="card p-6">
            <h3 className="flex items-center gap-2 font-grotesk text-lg font-bold"><Wrench size={18} aria-hidden /> Skills to have</h3>
            <div className="mt-4 flex flex-wrap gap-2">{c.skills.map((s) => <Link key={s} to={`/careers?s=${encodeURIComponent(s)}`} className="chip">{s}</Link>)}</div>
            <p className="mt-4 text-sm text-muted">Tap a skill to see other careers that use it.</p>
          </div>
          <div className="card p-6">
            <h3 className="flex items-center gap-2 font-grotesk text-lg font-bold"><Sprout size={18} aria-hidden /> Skills to build (starting now)</h3>
            <ul className="mt-4 space-y-2">{c.build.map((b) => <li key={b} className="flex gap-2"><ChevronRight size={18} aria-hidden className="mt-0.5 shrink-0 text-accent" />{b}</li>)}</ul>
          </div>
        </section>

        {/* Study */}
        <section>
          <H id="study" kicker="Study">From school subjects to specialist</H>
          <div className="mt-8 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
            <Flow icon={BookOpen} title="School subjects" items={c.subjects} />
            <Arrow />
            <Flow icon={GraduationCap} title="Degrees & courses" items={c.degrees} />
            <Arrow />
            <Flow icon={Microscope} title="Specialisations" items={c.specialisations} />
          </div>
          <p className="mt-4 text-sm text-muted">Universities and exams for your country are in the roadmap below.</p>
        </section>

        {/* Pay & demand */}
        <section className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="lg:col-span-2 flex flex-wrap items-end justify-between gap-4">
            <H id="pay" kicker="Pay & job market">Money and demand</H>
            <CountryPicker compact />
          </div>
          <Salary slug={c.slug} />
          <div className="card-soft p-6">
            <h3 className="flex items-center gap-2 font-grotesk text-lg font-bold"><TrendingUp size={18} aria-hidden /> Job market</h3>
            <p className="mt-2 inline-block rounded-full bg-ink px-3 py-1 text-sm font-semibold text-bg">{DEMAND_LABEL[c.demand]}</p>
            <p className="mt-4">{c.demandNote}</p>
            <p className="mt-4 text-sm text-muted">Outlook based on published projections (e.g. BLS 2024–34 in the US) and recent hiring trends. Markets change — check again before big decisions.</p>
          </div>
        </section>

        {/* Real talk */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="md:col-span-2"><H id="real" kicker="Real talk">The good bits, and the surprising bits</H></div>
          <div className="card p-6">
            <h3 className="flex items-center gap-2 font-grotesk text-lg font-bold"><Heart size={18} aria-hidden /> Why people choose it</h3>
            <ul className="mt-4 space-y-3">{c.why.map((w) => <li key={w} className="flex gap-3"><CheckCircle2 size={20} aria-hidden className="mt-0.5 shrink-0 text-primary" />{w}</li>)}</ul>
          </div>
          <div className="card p-6 tex-grain">
            <h3 className="flex items-center gap-2 font-grotesk text-lg font-bold"><Eye size={18} aria-hidden /> Things people don’t realise</h3>
            <ul className="mt-4 space-y-3">{c.realities.map((w) => <li key={w} className="flex gap-3"><span aria-hidden className="font-display text-2xl leading-none text-accent">—</span>{w}</li>)}</ul>
          </div>
        </section>

        {missions.length > 0 && (
          <section data-palette="mission" className="overflow-hidden rounded-[22px] border-2 border-ink bg-primary p-6 text-on-primary sm:p-10">
            <p className="font-pixel text-xs uppercase tracking-widest opacity-80">Try it yourself</p>
            <h2 className="mt-2 font-condensed text-5xl uppercase leading-none sm:text-6xl">Reading is one thing. Doing is another.</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {missions.slice(0, 3).map((m) => (
                <Link key={m.id} to={`/try/${m.id}`} className="group rounded-2xl border-2 border-on-primary/30 p-4 transition-colors hover:bg-on-primary hover:text-primary">
                  <span className="block font-grotesk font-bold">{m.title}</span>
                  <span className="text-sm opacity-80">{m.minutes} min · play as {m.role}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <Roadmap career={c} />

      <section className="mx-auto max-w-6xl space-y-12 px-5 py-16">
        <div>
          <H id="more" kicker="Keep exploring">Related careers</H>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r, i) => <CareerCard key={r.slug} c={r} i={i} />)}</div>
        </div>
        {similar.length > 0 && (
          <div>
            <Eyebrow icon={Sparkles}>Beyond the obvious</Eyebrow>
            <h3 className="mt-2 font-grotesk text-2xl font-bold">Uses similar strengths, in a different setting</h3>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{similar.map((r, i) => <CareerCard key={r.slug} c={r} i={i} />)}</div>
          </div>
        )}
        <p className="text-sm text-muted">Content last reviewed {fmtDate(CONTENT_UPDATED)}. Spotted something wrong? Use “Report a problem” at the bottom of the page.</p>
      </section>
    </Page>
  )
}

function TypicalPay({ slug }: { slug: string }) {
  const c = careerBySlug(slug)!
  const country = useStore((s) => s.settings.country)
  const currency = useStore((s) => s.settings.currency)
  return <>{salaryText(c.salary[country][1], country, currency)} / yr</>
}
function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface p-4 sm:p-5">
      <dt className="font-mono text-[11px] uppercase tracking-widest text-muted">{label}</dt>
      <dd className="mt-1 font-grotesk font-bold leading-snug sm:text-lg">{children}</dd>
    </div>
  )
}
function Flow({ icon: I, title, items }: { icon: typeof BookOpen; title: string; items: string[] }) {
  return (
    <div className="card p-5">
      <h3 className="flex items-center gap-2 font-grotesk font-bold"><I size={18} aria-hidden /> {title}</h3>
      <ul className="mt-3 space-y-1.5 text-sm">{items.map((x) => <li key={x} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{x}</li>)}</ul>
    </div>
  )
}
function Arrow() {
  return <div className="grid place-items-center text-muted" aria-hidden><ChevronRight size={28} className="rotate-90 lg:rotate-0" /></div>
}
