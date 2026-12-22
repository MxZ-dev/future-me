import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'motion/react'
import { ArrowLeft, GitCompareArrows, Wrench, Sprout, BookOpen, GraduationCap, Microscope, Building2, TrendingUp, Heart, Eye, ExternalLink, CheckCircle2, Users, MapPinned, Sparkles, ArrowRight, EyeOff } from 'lucide-react'
import { Page, cx } from '../components/ui'
import { Reveal, ScrollProgress, SplitReveal, Stagger, StaggerItem, EASE } from '../components/fx'
import CareerCard, { CareerList, SaveButtons, DEMAND_LABEL } from '../components/CareerCard'
import FieldObject from '../components/three/FieldObject'
import LineBadge from '../components/wayfinding/LineBadge'
import { lineVars } from '../lib/lines'
import Roadmap from '../components/Roadmap'
import CountryPicker, { COUNTRIES } from '../components/CountryPicker'
import { careerBySlug, careersInCategory, similarCareers } from '../data/careers'
import { categoryById } from '../data/categories'
import { CONTENT_UPDATED, SALARY_SOURCES, COUNTRY_CURRENCY } from '../data/sources'
import { RIASEC_INFO } from '../data/scoring'
import type { Riasec } from '../data/types'
import { missionsForCareer } from '../missions'
import { salaryText } from '../lib/format'
import { lowerName } from '../lib/words'
import { actions, useStore, type CountryCode } from '../lib/store'
import { useTrig } from '../lib/useTrig'
import NotFound from './NotFound'

const EDU = { vocational: 'Apprenticeship, diploma or on-the-job training', degree: 'Usually a bachelor’s degree', postgrad: 'Usually a master’s or PhD', professional: 'A professional degree plus a licence' }
const STYLE = { team: 'Mostly with a team', solo: 'Mostly independent', mixed: 'A mix of team and solo' }
const NAV = [['what', 'The job'], ['day', 'A day'], ['skills', 'Skills'], ['study', 'Study'], ['pay', 'Pay & demand'], ['real', 'Real talk'], ['roadmap', 'Roadmap'], ['more', 'Related']] as const
const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function H({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <div id={id} className="scroll-mt-28">
      <motion.h2 initial={{ opacity: 0, y: 21 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE }} className="display text-4xl sm:text-5xl">{children}</motion.h2>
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
    <div className="card p-g3 sm:p-g4">
      <div className="inline-flex flex-wrap gap-1 rounded-md bg-soft p-1" role="tablist" aria-label="Country for salary">
        {COUNTRIES.map((k) => (
          <button key={k.code} role="tab" aria-selected={country === k.code} onClick={() => setCountry(k.code)} className={cx('relative min-h-11 rounded px-3.5 pt-0.5 text-sm font-bold transition-colors', country === k.code ? 'text-bg' : 'hover:bg-surface')}>
            {country === k.code && <motion.span layoutId="pay-tab" className="absolute inset-0 rounded bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="relative">{k.name}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">Yearly pay before tax{converted ? `, converted to ${currency} at an approximate rate` : ''}.</p>
      <dl className="mt-4 space-y-4">
        {rows.map(([label, v], i) => (
          <div key={label} className="grid grid-cols-[1fr_auto] items-baseline gap-x-3">
              <dt className="font-semibold">{label}</dt>
              <dd className="text-2xl font-extrabold tabular"><motion.span key={country + currency} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="inline-block">{salaryText(v, country, currency)}</motion.span></dd>
            <div className="col-span-2 mt-1.5 h-3 overflow-hidden rounded-full bg-soft" aria-hidden>
              <motion.div className="h-full rounded-full" style={{ background: i === 1 ? 'var(--lc)' : 'color-mix(in oklab, var(--lc) 50%, var(--soft))' }} initial={{ width: 0 }} animate={{ width: `${(v / max) * 100}%` }} transition={{ duration: 0.9, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }} />
            </div>
          </div>
        ))}
      </dl>
      <details className="mt-6 rounded-md bg-soft p-4 text-sm">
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
  const stops = careersInCategory(cat.id), here = stops.indexOf(c), before = stops[here - 1], after = stops[here + 1]
  const missions = missionsForCareer(c.slug, c.category)
  const related = c.related.map((s) => careerBySlug(s)).filter((x): x is NonNullable<typeof x> => !!x)
  const letters = c.riasec.split('') as Riasec[]

  return (
    <Page title={`${c.name} — what it’s really like`} description={`${c.tagline} What a ${c.name.toLowerCase()} does, a realistic day, skills, salary and how to become one.`}>
      <ScrollProgress />
      {/* Hero */}
      <section className="dark-band ln line-scope relative overflow-hidden" style={lineVars(cat.id)}>
        <div className="mx-auto grid max-w-[1440px] items-center px-5 sm:px-10 lg:grid-cols-[1.45fr_1fr]">
          <div className="min-w-0 pt-g4">
            <Link to={`/careers/c/${cat.id}`} className="inline-flex min-h-11 items-center hover:underline"><LineBadge category={cat.id} name className="text-lg" /></Link>
            <SplitReveal as="h1" text={c.name} className="display mt-g2 text-[clamp(2.4rem,11vw,3.6rem)] sm:text-[clamp(3.6rem,6.4vw,6rem)]" />
            <p className="mt-g2 max-w-2xl text-xl text-muted sm:text-2xl">{c.tagline}</p>
            <div className="mt-g3 flex flex-wrap items-center gap-2">
              {missions[0] && <Link to={`/try/${missions[0].id}`} className="btn btn-primary">Try it yourself, {missions[0].minutes} min</Link>}
              <SaveButtons slug={c.slug} name={c.name} size="md" />
              <Link to={`/compare?c=${c.slug}`} className="btn"><GitCompareArrows size={18} aria-hidden /> Compare</Link>
            </div>
          </div>
          <FieldObject category={cat.id} className="h-[260px] lg:h-[420px]" />
        </div>
        {/* The line through the station, with the stops either side */}
        <div className="relative mt-g2">
          <motion.span aria-hidden className="absolute inset-x-0 top-0 h-4 origin-left bg-lc" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.1, ease: EASE }} />
          <div className="relative mx-auto max-w-[1440px] px-5 sm:px-10">
            <span aria-hidden className="absolute -top-2 left-5 h-8 w-8 rounded-full border-[7px] border-lc bg-white sm:left-10" />
            <nav aria-label={`Other careers in ${cat.name}`} className="flex justify-between gap-g3 pl-g5 pt-6 font-semibold text-muted">
              {before ? <Link to={`/careers/${before.slug}`} className="inline-flex min-h-11 items-center gap-2 hover:text-ink hover:underline"><ArrowLeft size={18} aria-hidden className="shrink-0" /> {before.name}</Link> : <span />}
              {after ? <Link to={`/careers/${after.slug}`} className="inline-flex min-h-11 items-center gap-2 text-right hover:text-ink hover:underline">{after.name} <ArrowRight size={18} aria-hidden className="shrink-0" /></Link> : <span />}
            </nav>
          </div>
        </div>
        <dl className="mx-auto grid max-w-[1440px] gap-x-g4 px-5 pb-g4 pt-g3 sm:grid-cols-2 sm:px-10 lg:grid-cols-4">
          <Fact label="Typical pay"><TypicalPay slug={c.slug} /></Fact>
          <Fact label="Job market">{DEMAND_LABEL[c.demand]}</Fact>
          <Fact label="Training">{EDU[c.education]}</Fact>
          <Fact label="Works">{STYLE[c.style]}{c.outdoors ? ', often outdoors' : ''}</Fact>
        </dl>
      </section>

      <div className="ln line-scope overflow-x-clip" style={lineVars(cat.id)}>
      {/* Section nav with scroll-spy */}
      <SectionNav />

      <div className="mx-auto max-w-[1440px] space-y-g6 px-5 sm:px-10 py-g5">
        {/* What */}
        <section className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <H id="what">The job, plainly</H>
            <p className="mt-g3 text-xl leading-relaxed">{c.summary}</p>
            <p className="mt-4 flex items-start gap-2 text-muted"><Users size={18} aria-hidden className="mt-1 shrink-0" /> {c.worksWith}</p>
            <h3 className="mt-g4 text-lg font-extrabold ">Typical tasks</h3>
            <Stagger as="ul" className="mt-g1 grid gap-x-g3 sm:grid-cols-2">
              {c.tasks.map((t) => <StaggerItem as="li" key={t} className="flex gap-3 border-t border-line py-3"><CheckCircle2 size={20} aria-hidden className="mt-0.5 shrink-0 text-primary" />{t}</StaggerItem>)}
            </Stagger>
          </div>
          <div className="space-y-5">
            <div className="card p-g3">
              <h3 className="flex items-center gap-2 text-lg font-extrabold"><Building2 size={18} aria-hidden /> Where they work</h3>
              <div className="mt-3 flex flex-wrap gap-2">{c.workplaces.map((w) => <span key={w} className="rounded bg-soft px-3 pb-1 pt-1.5 text-base">{w}</span>)}</div>
              <p className="mt-3 flex items-center gap-2 text-sm text-muted"><MapPinned size={15} aria-hidden /> Setting: {c.setting}</p>
            </div>
            <div className="card p-g3">
              <h3 className="flex items-center gap-2 text-lg font-extrabold"><Sparkles size={18} aria-hidden /> Often suits…</h3>
              <ul className="mt-3 space-y-2 text-sm">{letters.map((l) => <li key={l}><span className="font-semibold">{RIASEC_INFO[l].name}: </span>{RIASEC_INFO[l].blurb}</li>)}</ul>
            </div>
          </div>
        </section>

        {/* Day */}
        <section>
          <H id="day">What a day can look like</H>
          <p className="mt-2 text-muted">Days vary a lot — this is one honest example, not a promise.</p>
          <DayTimeline day={c.day} />
        </section>

        {/* Skills */}
        <section className="grid gap-8 md:grid-cols-2">
          <div className="md:col-span-2"><H id="skills">What helps, and what you’ll build</H></div>
          <div className="card p-g3 sm:p-g4">
            <h3 className="flex items-center gap-2 text-lg font-extrabold"><Wrench size={18} aria-hidden /> Skills to have</h3>
            <div className="mt-g2 flex flex-wrap gap-2">{c.skills.map((s, i) => <motion.span key={s} initial={{ opacity: 0, scale: 0.6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05, type: 'spring', stiffness: 400, damping: 16 }}><Link to={`/careers?s=${encodeURIComponent(s)}`} className="chip h-10 px-4 text-sm hover:bg-primary hover:text-on-primary">{s}</Link></motion.span>)}</div>
            <p className="mt-4 text-sm text-muted">Tap a skill to see other careers that use it.</p>
          </div>
          <div className="flood rounded-lg p-g3 sm:p-g4">
            <h3 className="flex items-center gap-2 text-lg font-extrabold"><Sprout size={18} aria-hidden /> Build these, starting now</h3>
            <ul className="mt-g2 space-y-2">{c.build.map((b) => <li key={b} className="flex gap-2 font-medium"><ArrowRight size={18} aria-hidden className="mt-0.5 shrink-0" />{b}</li>)}</ul>
          </div>
        </section>

        {/* Study */}
        <section>
          <H id="study">From school subjects to specialist</H>
          <div className="relative mt-g4 grid gap-g4 lg:grid-cols-3">
            <span aria-hidden className="absolute bottom-0 left-[14px] top-0 w-2 bg-lc lg:bottom-auto lg:left-0 lg:right-0 lg:top-[14px] lg:h-2 lg:w-auto" />
            <Flow icon={BookOpen} title="School subjects" items={c.subjects} />
            <Flow icon={GraduationCap} title="Degrees & courses" items={c.degrees} />
            <Flow icon={Microscope} title="Specialisations" items={c.specialisations} />
          </div>
          <p className="mt-4 text-sm text-muted">Universities and exams for your country are in the roadmap below.</p>
        </section>

        {/* Pay & demand */}
        <section className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div className="lg:col-span-2 flex flex-wrap items-end justify-between gap-4">
            <H id="pay">Money and demand</H>
            <CountryPicker compact />
          </div>
          <Salary slug={c.slug} />
          <div className="dark-band card p-g3 sm:p-g4">
            <h3 className="flex items-center gap-2 text-lg font-extrabold"><TrendingUp size={18} aria-hidden /> Job market</h3>
            <DemandGauge demand={c.demand} />
            <p className="mt-4">{c.demandNote}</p>
            <p className="mt-4 text-sm text-muted">Outlook based on published projections (e.g. BLS 2024–34 in the US) and recent hiring trends. Markets change — check again before big decisions.</p>
          </div>
        </section>

        {/* Real talk */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="md:col-span-2"><H id="real">The good bits, and the surprising bits</H></div>
          <div className="flood rounded-lg p-g3 sm:p-g4">
            <h3 className="flex items-center gap-2 text-lg font-extrabold"><Heart size={18} aria-hidden /> Why people choose it</h3>
            <ul className="mt-g2 space-y-3">{c.why.map((w) => <li key={w} className="flex gap-3"><CheckCircle2 size={20} aria-hidden className="mt-0.5 shrink-0" />{w}</li>)}</ul>
          </div>
          <div className="card p-g3 sm:p-g4">
            <h3 className="flex items-center gap-2 text-lg font-extrabold"><Eye size={18} aria-hidden /> Things people don’t realise</h3>
            <p className="mt-1 text-sm text-muted">Tap each one to reveal it.</p>
            <ul className="mt-g2 space-y-2">{c.realities.map((w, i) => <RevealFact key={w} n={i + 1} text={w} />)}</ul>
          </div>
        </section>

        {missions.length > 0 && (
          <Reveal>
            <section className="dark-band rounded-lg p-g3 sm:p-g5" aria-labelledby="try-h">
              <h2 id="try-h" className="display text-4xl sm:text-6xl">Reading is one thing.<br /><span className="hl">Doing</span> is another.</h2>
              <ul className="mt-g3 divide-y divide-line border-y border-line">
                {missions.slice(0, 3).map((m) => (
                  <li key={m.id}><Link to={`/try/${m.id}`} className="group flex min-h-[72px] items-center gap-g2 py-2"><span className="flex-1 text-xl font-extrabold leading-tight sm:text-3xl">{m.title}<span className="mt-1 block text-base font-medium text-muted">{m.minutes} min, you’re the {lowerName(m.role)}</span></span><ArrowRight size={26} aria-hidden className="arrow-nudge shrink-0 text-accent" /></Link></li>
                ))}
              </ul>
            </section>
          </Reveal>
        )}
      </div>

      <Roadmap career={c} />

      <section className="mx-auto max-w-[1440px] space-y-g5 px-5 sm:px-10 py-g5">
        <div>
          <H id="more">Related careers</H>
          <CareerList className="mt-g2">{related.map((r) => <CareerCard key={r.slug} c={r} />)}</CareerList>
        </div>
        {similar.length > 0 && (
          <div>
            <h3 className="mt-2 text-2xl font-extrabold">Similar strengths, <span className="">different setting</span></h3>
            <CareerList className="mt-g2">{similar.map((r) => <CareerCard key={r.slug} c={r} />)}</CareerList>
          </div>
        )}
        <p className="text-sm text-muted">Content last reviewed {fmtDate(CONTENT_UPDATED)}. Spotted something wrong? Use “Report a problem” at the bottom of the page.</p>
      </section>
      </div>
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
  return <div className="border-t border-line py-g2"><dt className="text-muted">{label}</dt><dd className="text-lg font-bold leading-snug">{children}</dd></div>
}
function Flow({ icon: I, title, items }: { icon: typeof BookOpen; title: string; items: string[] }) {
  return (
    <Reveal className="relative pl-12 lg:pl-0 lg:pt-14">
      <span aria-hidden className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full border-[5px] border-lc bg-bg"><I size={15} /></span>
      <h3 className="text-xl font-extrabold">{title}</h3>
      <ul className="mt-g1 space-y-1 text-muted">{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </Reveal>
  )
}

function SectionNav() {
  const [active, setActive] = useState<string>(NAV[0][0])
  useEffect(() => {
    const els = NAV.map(([id]) => document.getElementById(id)).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (vis) setActive(vis.target.id)
    }, { rootMargin: '-30% 0px -60% 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [])
  return (
    <nav aria-label="On this page" className="sticky top-16 z-20 border-b border-line bg-bg">
      <div className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-3 [scrollbar-width:none] sm:px-7">
        {NAV.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}
            className={cx('relative flex min-h-12 shrink-0 items-center px-3 pt-1 font-semibold transition-colors', active === id ? 'text-ink' : 'text-muted hover:text-ink')}>
            {active === id && <motion.span layoutId="sec-pill" className="absolute inset-x-3 bottom-0 h-1.5 bg-lc" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className="relative">{label}</span>
          </a>
        ))}
      </div>
    </nav>
  )
}

/** Vertical timeline whose line draws as you scroll. */
function DayTimeline({ day }: { day: [string, string][] }) {
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 60%'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return (
    <ol ref={ref} className="relative mt-g4 space-y-g3 pl-g4 sm:pl-0">
      <span aria-hidden className="absolute bottom-0 left-[10px] top-0 w-2 bg-line sm:left-1/2 sm:-translate-x-1/2" />
      <motion.span aria-hidden style={{ scaleY }} className="absolute bottom-0 left-[10px] top-0 w-2 origin-top sm:left-1/2 sm:-translate-x-1/2" >
        <span className="block h-full w-full " style={{ background: 'var(--lc)' }} />
      </motion.span>
      {day.map(([time, what], i) => (
        <li key={time + i} className={cx('relative sm:grid sm:grid-cols-2 sm:gap-g5', i % 2 && 'sm:[&>div]:col-start-2')}>
          <motion.span aria-hidden initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true, margin: '-30% 0px' }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}
            className="absolute -left-g4 top-0.5 grid h-7 w-7 place-items-center rounded-full border-[6px] border-lc bg-bg sm:left-1/2 sm:-translate-x-1/2" />
          <motion.div initial={{ opacity: 0, x: i % 2 ? 34 : -34 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-15% 0px' }} transition={{ duration: 0.6, ease: EASE }}
            className={cx(i % 2 ? '' : 'sm:text-right')}>
            <span className="text-2xl font-extrabold tracking-[-.02em] tabular">{time}</span>
            <p className="mt-1 text-lg">{what}</p>
          </motion.div>
        </li>
      ))}
    </ol>
  )
}

function DemandGauge({ demand }: { demand: keyof typeof DEMAND_LABEL }) {
  const v = { high: 0.92, growing: 0.72, steady: 0.5, competitive: 0.3 }[demand]
  const R = 70, C = Math.PI * R
  return (
    <div className="mt-g2 flex items-end gap-g3">
      <svg viewBox="0 0 160 90" className="w-40" aria-hidden>
        <path d="M10,80 A70,70 0 0 1 150,80" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="14" strokeLinecap="round" />
        <motion.path d="M10,80 A70,70 0 0 1 150,80" fill="none" stroke="var(--lc)" strokeWidth="14" strokeLinecap="round" strokeDasharray={C}
          initial={{ strokeDashoffset: C }} whileInView={{ strokeDashoffset: C * (1 - v) }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE }} />
      </svg>
      <p className="pb-1 text-xl font-extrabold text-ink">{DEMAND_LABEL[demand]}</p>
    </div>
  )
}

function RevealFact({ n, text }: { n: number; text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <li>
      <button onClick={() => setOpen(true)} aria-expanded={open} className={cx('group flex w-full gap-3 rounded-md border p-g2 text-left transition-colors', open ? 'border-line bg-soft' : 'border-dashed border-edge hover:border-ink')}>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-on-primary">{n}</span>
        <span className="relative flex-1">
          <motion.span className="block" animate={{ filter: open ? 'blur(0px)' : 'blur(5px)', opacity: open ? 1 : 0.55 }} transition={{ duration: 0.45 }} aria-hidden={!open}>{text}</motion.span>
          {!open && <span className="absolute inset-0 flex items-center gap-1.5 text-sm font-bold"><EyeOff size={15} aria-hidden /> Tap to reveal</span>}
        </span>
      </button>
    </li>
  )
}
