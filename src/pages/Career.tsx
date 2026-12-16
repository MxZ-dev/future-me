import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useScroll, useSpring } from 'motion/react'
import { Swords, GitCompareArrows, Clock, Wrench, Sprout, BookOpen, GraduationCap, Microscope, Building2, TrendingUp, Heart, Eye, ExternalLink, ChevronRight, CheckCircle2, Users, MapPinned, Sparkles, Wallet, Briefcase, Hourglass, ArrowRight, EyeOff } from 'lucide-react'
import { Page, cx, Eyebrow } from '../components/ui'
import { Reveal, ScrollProgress, SpotlightCard, Stagger, StaggerItem, Starfield, Wave, EASE } from '../components/fx'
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
      <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.2em] text-accent"><span className="h-[3px] w-6 rounded-full bg-accent" aria-hidden />{kicker}</p>
      <motion.h2 initial={{ opacity: 0, y: 21 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, ease: EASE }} className="mt-g1 display text-3xl sm:text-5xl">{children}</motion.h2>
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
      <div className="inline-flex flex-wrap gap-1 rounded-full border-2 border-ink bg-soft p-1" role="tablist" aria-label="Country for salary">
        {COUNTRIES.map((k) => (
          <button key={k.code} role="tab" aria-selected={country === k.code} onClick={() => setCountry(k.code)} className={cx('relative rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors', country === k.code ? 'text-bg' : 'hover:bg-surface')}>
            {country === k.code && <motion.span layoutId="pay-tab" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="relative">{k.name}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">Yearly pay before tax{converted ? `, converted to ${currency} at an approximate rate` : ''}.</p>
      <dl className="mt-4 space-y-4">
        {rows.map(([label, v], i) => (
          <div key={label} className="grid grid-cols-[1fr_auto] items-baseline gap-x-3">
              <dt className="font-semibold">{label}</dt>
              <dd className="font-wide text-2xl font-[800] tabular"><motion.span key={country + currency} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="inline-block">{salaryText(v, country, currency)}</motion.span></dd>
            <div className="col-span-2 mt-1.5 h-4 overflow-hidden rounded-full border-2 border-ink bg-soft" aria-hidden>
              <motion.div className="h-full rounded-full" style={{ background: i === 1 ? 'linear-gradient(90deg, var(--primary), var(--accent))' : 'color-mix(in oklab, var(--primary) 55%, transparent)' }} initial={{ width: 0 }} animate={{ width: `${(v / max) * 100}%` }} transition={{ duration: 0.9, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }} />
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
    <Page title={`${c.name} — what it’s really like`} description={`${c.tagline} What a ${c.name.toLowerCase()} does, a realistic day, skills, salary and how to become one.`}>
      <ScrollProgress />
      {/* Hero */}
      <section className="dark-band sky-gradient relative -mt-[76px] overflow-hidden pt-[76px]">
        <Starfield />
        <CatIcon aria-hidden strokeWidth={0.8} className="pointer-events-none absolute -right-16 top-6 h-[30rem] w-[30rem] text-ink/[.06]" />
        <div className="relative mx-auto max-w-6xl px-5 pb-g4 pt-g4 sm:pt-g5">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-muted">
            <Link to="/careers" className="hover:text-ink">Careers</Link><ChevronRight size={14} aria-hidden />
            <Link to={`/careers/c/${cat.id}`} className="inline-flex items-center gap-1 hover:text-ink"><CatIcon size={14} aria-hidden /> {cat.name}</Link>
          </nav>
          <h1 className="mt-g3 overflow-hidden pb-1"><motion.span initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 0.9, ease: EASE }} className="display block text-[clamp(1.6rem,8.2vw,6.2rem)] [overflow-wrap:anywhere]">{c.name}</motion.span></h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="mt-g2 max-w-2xl font-display text-xl italic text-ink/85 sm:text-3xl">{c.tagline}</motion.p>
          <div className="mt-g4 flex flex-wrap items-center gap-g2">
            {missions[0] && <Link to={`/try/${missions[0].id}`} className="btn btn-accent shine-border rounded-full"><Swords size={18} aria-hidden /> Try it yourself · {missions[0].minutes} min</Link>}
            <div className="light-band rounded-full"><SaveButtons slug={c.slug} name={c.name} size="md" /></div>
            <Link to={`/compare?c=${c.slug}`} className="btn btn-ghost rounded-full"><GitCompareArrows size={18} aria-hidden /> Compare</Link>
          </div>
          <Stagger as="div" className="mt-g5 grid grid-cols-2 gap-g2 md:grid-cols-4">
            <dl className="contents">
              <Fact icon={Wallet} label="Typical pay"><TypicalPay slug={c.slug} /></Fact>
              <Fact icon={TrendingUp} label="Job market">{DEMAND_LABEL[c.demand]}</Fact>
              <Fact icon={Hourglass} label="Training">{EDU[c.education]}</Fact>
              <Fact icon={Briefcase} label="Works">{STYLE[c.style]}{c.outdoors ? ', often outdoors' : ''}</Fact>
            </dl>
          </Stagger>
        </div>
        <Wave fill="var(--color-cream)" />
      </section>

      {/* Section nav with scroll-spy */}
      <SectionNav />

      <div className="mx-auto max-w-6xl space-y-g6 px-5 py-g5">
        {/* What */}
        <section className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <H id="what" kicker="What it actually is">The job, plainly</H>
            <p className="mt-g3 text-xl leading-relaxed">{c.summary}</p>
            <p className="mt-4 flex items-start gap-2 text-muted"><Users size={18} aria-hidden className="mt-1 shrink-0" /> {c.worksWith}</p>
            <h3 className="mt-g4 font-wide text-lg font-[800] uppercase">Typical tasks</h3>
            <Stagger as="ul" className="mt-g2 grid gap-2 sm:grid-cols-2">
              {c.tasks.map((t) => <StaggerItem as="li" key={t} className="flex gap-3 rounded-2xl border-2 border-ink/10 bg-surface p-g2 transition-colors hover:border-ink"><CheckCircle2 size={20} aria-hidden className="mt-0.5 shrink-0 text-primary" />{t}</StaggerItem>)}
            </Stagger>
          </div>
          <div className="space-y-5">
            <div className="card p-g3">
              <h3 className="flex items-center gap-2 font-wide text-lg font-[800]"><Building2 size={18} aria-hidden /> Where they work</h3>
              <div className="mt-3 flex flex-wrap gap-2">{c.workplaces.map((w) => <span key={w} className="rounded-full border-2 border-ink/15 bg-surface px-3 py-1 text-sm">{w}</span>)}</div>
              <p className="mt-3 flex items-center gap-2 text-sm text-muted"><MapPinned size={15} aria-hidden /> Setting: {c.setting}</p>
            </div>
            <div className="card bg-tint p-g3">
              <h3 className="flex items-center gap-2 font-wide text-lg font-[800]"><Sparkles size={18} aria-hidden /> Often suits…</h3>
              <ul className="mt-3 space-y-2 text-sm">{letters.map((l) => <li key={l}><span className="font-semibold">{RIASEC_INFO[l].name}: </span>{RIASEC_INFO[l].blurb}</li>)}</ul>
            </div>
          </div>
        </section>

        {/* Day */}
        <section>
          <H id="day" kicker="A realistic day">What a day can look like</H>
          <p className="mt-2 text-muted">Days vary a lot — this is one honest example, not a promise.</p>
          <DayTimeline day={c.day} />
        </section>

        {/* Skills */}
        <section className="grid gap-8 md:grid-cols-2">
          <div className="md:col-span-2"><H id="skills" kicker="Skills">What helps, and what you’ll build</H></div>
          <div className="card p-g3 sm:p-g4">
            <h3 className="flex items-center gap-2 font-wide text-lg font-[800]"><Wrench size={18} aria-hidden /> Skills to have</h3>
            <div className="mt-g2 flex flex-wrap gap-2">{c.skills.map((s, i) => <motion.span key={s} initial={{ opacity: 0, scale: 0.6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05, type: 'spring', stiffness: 400, damping: 16 }}><Link to={`/careers?s=${encodeURIComponent(s)}`} className="chip h-10 px-4 text-sm hover:bg-primary hover:text-on-primary">{s}</Link></motion.span>)}</div>
            <p className="mt-4 text-sm text-muted">Tap a skill to see other careers that use it.</p>
          </div>
          <div className="card bg-lime p-g3 text-night sm:p-g4">
            <h3 className="flex items-center gap-2 font-wide text-lg font-[800]"><Sprout size={18} aria-hidden /> Build these, starting now</h3>
            <ul className="mt-g2 space-y-2">{c.build.map((b) => <li key={b} className="flex gap-2 font-medium"><ArrowRight size={18} aria-hidden className="mt-0.5 shrink-0" />{b}</li>)}</ul>
          </div>
        </section>

        {/* Study */}
        <section>
          <H id="study" kicker="Study">From school subjects to specialist</H>
          <div className="mt-g4 grid items-stretch gap-g2 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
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
          <div className="dark-band card p-g3 sm:p-g4">
            <h3 className="flex items-center gap-2 font-wide text-lg font-[800]"><TrendingUp size={18} aria-hidden /> Job market</h3>
            <DemandGauge demand={c.demand} />
            <p className="mt-4">{c.demandNote}</p>
            <p className="mt-4 text-sm text-muted">Outlook based on published projections (e.g. BLS 2024–34 in the US) and recent hiring trends. Markets change — check again before big decisions.</p>
          </div>
        </section>

        {/* Real talk */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="md:col-span-2"><H id="real" kicker="Real talk">The good bits, and the surprising bits</H></div>
          <div className="card bg-primary p-g3 text-on-primary sm:p-g4">
            <h3 className="flex items-center gap-2 font-wide text-lg font-[800]"><Heart size={18} aria-hidden /> Why people choose it</h3>
            <ul className="mt-g2 space-y-3">{c.why.map((w) => <li key={w} className="flex gap-3"><CheckCircle2 size={20} aria-hidden className="mt-0.5 shrink-0" />{w}</li>)}</ul>
          </div>
          <div className="card p-g3 sm:p-g4">
            <h3 className="flex items-center gap-2 font-wide text-lg font-[800]"><Eye size={18} aria-hidden /> Things people don’t realise</h3>
            <p className="mt-1 text-sm text-muted">Tap each one to reveal it.</p>
            <ul className="mt-g2 space-y-2">{c.realities.map((w, i) => <RevealFact key={w} n={i + 1} text={w} />)}</ul>
          </div>
        </section>

        {missions.length > 0 && (
          <Reveal>
            <section className="relative overflow-hidden rounded-[34px] border-2 border-ink p-g4 sm:p-g5" data-mode="mission" aria-labelledby="try-h">
              <div className="pixel-grid pointer-events-none absolute inset-0" aria-hidden />
              <p className="relative font-pixel text-xs uppercase tracking-widest text-accent">Try it yourself</p>
              <h2 id="try-h" className="relative mt-g2 display text-4xl sm:text-6xl">Reading is one thing.<br /><span className="gradient-text">Doing</span> is another.</h2>
              <div className="relative mt-g4 grid gap-g2 sm:grid-cols-3">
                {missions.slice(0, 3).map((m) => {
                  const MI = iconFor(m.icon)
                  return (
                    <Link key={m.id} to={`/try/${m.id}`} className="group rounded-[21px] border-2 border-ink/25 bg-surface p-g3 transition-all hover:-translate-y-1 hover:border-lime hover:shadow-[5px_5px_0_var(--color-lime)]">
                      <MI size={22} aria-hidden className="text-primary transition-transform group-hover:rotate-12" />
                      <span className="mt-g2 block font-wide font-[800]">{m.title}</span>
                      <span className="text-sm text-muted">{m.minutes} min · play as {m.role}</span>
                    </Link>
                  )
                })}
              </div>
            </section>
          </Reveal>
        )}
      </div>

      <Roadmap career={c} />

      <section className="mx-auto max-w-6xl space-y-g5 px-5 py-g5">
        <div>
          <H id="more" kicker="Keep exploring">Related careers</H>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((r, i) => <CareerCard key={r.slug} c={r} i={i} />)}</div>
        </div>
        {similar.length > 0 && (
          <div>
            <Eyebrow icon={Sparkles}>Beyond the obvious</Eyebrow>
            <h3 className="mt-2 font-wide text-2xl font-[800]">Similar strengths, <span className="font-display font-[500] italic">different setting</span></h3>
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
function Fact({ icon: I, label, children }: { icon: typeof Wallet; label: string; children: React.ReactNode }) {
  return (
    <StaggerItem className="rounded-[21px] border-2 border-ink bg-surface shadow-brut p-g2  sm:p-g3">
      <I size={20} aria-hidden className="text-accent" />
      <dt className="mt-g1 text-[11px] font-bold uppercase tracking-[.16em] text-muted">{label}</dt>
      <dd className="mt-1 font-bold leading-snug sm:text-lg">{children}</dd>
    </StaggerItem>
  )
}
function Flow({ icon: I, title, items }: { icon: typeof BookOpen; title: string; items: string[] }) {
  return (
    <Reveal className="h-full">
      <SpotlightCard className="card h-full p-g3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl border-2 border-ink bg-tint"><I size={20} aria-hidden /></span>
        <h3 className="mt-g2 font-wide font-[800]">{title}</h3>
        <ul className="mt-g2 flex flex-wrap gap-1.5 text-sm">{items.map((x) => <li key={x} className="rounded-full bg-soft px-3 py-1 font-medium">{x}</li>)}</ul>
      </SpotlightCard>
    </Reveal>
  )
}
function Arrow() {
  return (
    <div className="grid place-items-center text-primary" aria-hidden>
      <motion.span animate={{ x: [0, 6, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }} className="grid h-10 w-10 rotate-90 place-items-center rounded-full border-2 border-ink bg-surface lg:rotate-0"><ArrowRight size={20} /></motion.span>
    </div>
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
    <nav aria-label="On this page" className="sticky top-[84px] z-20 px-3">
      <div className="mx-auto flex max-w-max gap-1 overflow-x-auto rounded-full border-2 border-ink bg-surface/90 p-1 backdrop-blur [scrollbar-width:none]" style={{ maxWidth: 'min(100%, 72rem)' }}>
        {NAV.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}
            className={cx('relative shrink-0 rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors', active === id ? 'text-bg' : 'text-muted hover:text-ink')}>
            {active === id && <motion.span layoutId="sec-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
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
      <span aria-hidden className="absolute bottom-0 left-[13px] top-0 w-[3px] rounded-full bg-ink/10 sm:left-1/2 sm:-translate-x-1/2" />
      <motion.span aria-hidden style={{ scaleY }} className="absolute bottom-0 left-[13px] top-0 w-[3px] origin-top rounded-full sm:left-1/2 sm:-translate-x-1/2" >
        <span className="block h-full w-full rounded-full" style={{ background: 'linear-gradient(var(--color-violet), var(--color-sunrise))' }} />
      </motion.span>
      {day.map(([time, what], i) => (
        <li key={time + i} className={cx('relative sm:grid sm:grid-cols-2 sm:gap-g5', i % 2 && 'sm:[&>div]:col-start-2')}>
          <motion.span aria-hidden initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true, margin: '-30% 0px' }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}
            className="absolute -left-g4 top-g2 grid h-7 w-7 place-items-center rounded-full border-2 border-ink bg-accent sm:left-1/2 sm:-translate-x-1/2"><span className="h-2 w-2 rounded-full bg-night" /></motion.span>
          <motion.div initial={{ opacity: 0, x: i % 2 ? 34 : -34 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-15% 0px' }} transition={{ duration: 0.6, ease: EASE }}
            className={cx('card p-g3', i % 2 ? '' : 'sm:text-right')}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 font-mono text-sm font-semibold text-bg"><Clock size={14} aria-hidden /> {time}</span>
            <p className="mt-g2 text-lg">{what}</p>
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
        <motion.path d="M10,80 A70,70 0 0 1 150,80" fill="none" stroke="url(#dg)" strokeWidth="14" strokeLinecap="round" strokeDasharray={C}
          initial={{ strokeDashoffset: C }} whileInView={{ strokeDashoffset: C * (1 - v) }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EASE }} />
        <defs><linearGradient id="dg"><stop offset="0" stopColor="#9a83ff" /><stop offset="1" stopColor="#c8f560" /></linearGradient></defs>
      </svg>
      <p className="pb-1 font-wide text-xl font-[800] text-ink">{DEMAND_LABEL[demand]}</p>
    </div>
  )
}

function RevealFact({ n, text }: { n: number; text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <li>
      <button onClick={() => setOpen(true)} aria-expanded={open} className={cx('group flex w-full gap-3 rounded-2xl border-2 p-g2 text-left transition-all', open ? 'border-ink bg-soft' : 'border-dashed border-ink/30 hover:border-ink')}>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-accent font-wide text-sm font-[900] text-night">{n}</span>
        <span className="relative flex-1">
          <motion.span className="block" animate={{ filter: open ? 'blur(0px)' : 'blur(5px)', opacity: open ? 1 : 0.55 }} transition={{ duration: 0.45 }} aria-hidden={!open}>{text}</motion.span>
          {!open && <span className="absolute inset-0 flex items-center gap-1.5 text-sm font-bold"><EyeOff size={15} aria-hidden /> Tap to reveal</span>}
        </span>
      </button>
    </li>
  )
}
