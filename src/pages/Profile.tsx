import { useMemo, useEffect, useState } from 'react'
import { Panel } from '../components/PageHead'
import { toneOf } from '../lib/tones'
import { fx } from '../lib/sound'
import FieldObject from '../components/three/FieldObject'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { Compass, RotateCcw, Users, Trees, History, ArrowRight, Swords, RefreshCw } from 'lucide-react'
import { Page, ArrowLink, EmptyState, Meter, cx } from '../components/ui'
import { NumberTicker, Reveal, SplitReveal, EASE } from '../components/fx'
import CareerCard, { CareerList } from '../components/CareerCard'
import { careerBySlug, CAREERS } from '../data/careers'
import { categoryById } from '../data/categories'
import { LETTERS, RIASEC_INFO, VALUE_LABEL, type ProfileResult } from '../data/scoring'
import { VALUES, type Riasec } from '../data/types'
import { missionsFor } from '../missions'
import { iconFor } from '../lib/icons'
import { useStore } from '../lib/store'

const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

function Radar({ r, compare }: { r: ProfileResult['riasec']; compare?: ProfileResult['riasec'] }) {
  const size = 320, c = size / 2, R = 120
  const pt = (i: number, v: number) => {
    const a = (Math.PI * 2 * i) / 6 - Math.PI / 2
    return [c + Math.cos(a) * R * (v / 100), c + Math.sin(a) * R * (v / 100)] as const
  }
  const poly = (rec: ProfileResult['riasec']) => LETTERS.map((l, i) => pt(i, Math.max(8, rec[l])).join(',')).join(' ')
  return (
    <figure>
      <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-sm" role="img" aria-labelledby="radar-t">
        <title id="radar-t">Interest shape: {LETTERS.map((l) => `${RIASEC_INFO[l].name} ${r[l]}`).join(', ')}</title>
        {[25, 50, 75, 100].map((g) => <polygon key={g} points={LETTERS.map((_, i) => pt(i, g).join(',')).join(' ')} fill="none" stroke="var(--ink)" strokeOpacity={0.12} strokeWidth={1.5} />)}
        {LETTERS.map((_, i) => { const [x, y] = pt(i, 100); return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--ink)" strokeOpacity={0.12} /> })}
        {compare && <polygon points={poly(compare)} fill="none" stroke="var(--muted)" strokeDasharray="5 5" strokeWidth={2} />}
        <motion.polygon points={poly(r)} fill="var(--accent)" fillOpacity={0.55} stroke="var(--ink)" strokeWidth={2.5} strokeLinejoin="round"
          initial={{ scale: 0, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1], delay: 0.3 }} style={{ transformOrigin: 'center' }} />
        {LETTERS.map((l, i) => { const [x, y] = pt(i, Math.max(8, r[l])); return <motion.circle key={l} cx={x} cy={y} r={5} fill="#fff" stroke="var(--color-night)" strokeWidth={2} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1 + i * 0.07, type: 'spring' }} /> })}
        {LETTERS.map((l, i) => {
          const [x, y] = pt(i, 122)
          return <text key={l} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="fill-[var(--ink)] text-[12px] font-bold">{RIASEC_INFO[l].name}</text>
        })}
      </svg>
      {compare && <figcaption className="mt-2 text-center text-sm text-muted">Dashed line: your previous result</figcaption>}
    </figure>
  )
}

export default function Profile() {
  const { id } = useParams()
  const attempts = useStore((s) => s.attempts.filter((a) => a.finished && a.result))
  const missions = useStore((s) => s.missions)
  const attempt = id ? attempts.find((a) => a.id === id) : attempts[0]
  const idx = attempt ? attempts.indexOf(attempt) : -1
  const prev = idx >= 0 ? attempts[idx + 1] : undefined
  const [shown, setShown] = useState(9)
  const res = attempt?.result

  const outside = useMemo(() => {
    if (!res) return []
    const topCats = new Set(res.categories.slice(0, 4).map((c) => c.id))
    const lowLetters = [...LETTERS].sort((a, b) => res.riasec[a] - res.riasec[b]).slice(0, 2)
    // careers that still use some of their strengths, from fields outside their top ones
    const skills = res.skills.slice(0, 5).map((s) => s.name)
    return CAREERS.filter((c) => !topCats.has(c.category) && c.skills.some((k) => skills.includes(k)) && !lowLetters.includes(c.riasec[0] as Riasec))
      .sort((a, b) => b.skills.filter((k) => skills.includes(k)).length - a.skills.filter((k) => skills.includes(k)).length)
      .filter((c, i, arr) => arr.findIndex((x) => x.category === c.category) === i)
      .slice(0, 4)
  }, [res])

  if (!attempt || !res) {
    return (
      <Page title="Your profile">
        <div className="mx-auto max-w-3xl px-5 py-20">
          <h1 className="display mb-6 text-5xl sm:text-7xl">Your profile</h1>
          <EmptyState icon={Compass} title={id ? 'We couldn’t find that result' : 'No profile yet'} body={id ? 'It may have been made on another device. Sign in to sync, or take Discover again.' : 'Take Discover — about 7–10 minutes of scenarios — and your profile appears here.'} action={<ArrowLink to="/discover">Start Discover</ArrowLink>} />
        </div>
      </Page>
    )
  }

  const values = [...VALUES].sort((a, b) => res.values[b] - res.values[a])
  const matches = res.matches.map((m) => ({ m, c: careerBySlug(m.slug) })).filter((x) => x.c)
  const topCat = res.categories[0] ? categoryById(res.categories[0].id) : undefined
  const tryMission = topCat ? missionsFor(topCat.id).find((m) => !missions.some((r) => r.missionId === m.id)) : undefined

  return (
    <Page title={`${res.archetype.name} — your Discover profile`} description="Your interests, values and strengths, with careers worth exploring.">
      <Panel tone={toneOf(matches[0]?.c?.category ?? 'technology')}>
        <div className="mx-auto grid max-w-[1440px] gap-g4 px-5 py-g4 sm:px-9 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div className="min-w-0">
            <p className="text-lg text-muted">On {fmt(attempt.createdAt)} you came out as</p>
            <SplitReveal as="h1" text={res.archetype.name.replace(/([-–])/, '$1 ')} className="display mt-1 text-[clamp(2.6rem,12vw,4rem)] sm:text-[clamp(4rem,7vw,6.5rem)]" />
            <p className="mt-g3 max-w-xl text-lg">{res.archetype.blurb}</p>
            <p className="mt-g2 max-w-xl text-muted">Suggestions, not predictions. This is how you answered today, and people change.</p>
          </div>
          <YouTo category={matches[0]?.c?.category} name={matches[0]?.c?.name} />
        </div>
      </Panel>

      <section className="mx-auto grid max-w-[1440px] items-center gap-g5 px-5 py-g5 sm:px-10 lg:grid-cols-2" aria-label="What we noticed">
        <Radar r={res.riasec} compare={prev?.result?.riasec} />
        <ul className="divide-y divide-line">
          {res.summary.slice(0, 3).map((t) => <li key={t} className="py-g3 text-2xl font-semibold leading-snug tracking-[-.025em]">{t}</li>)}
        </ul>
      </section>

      {matches.length > 0 && (
        <section className="mx-auto max-w-[1440px] px-5 pt-g6 sm:px-10" aria-labelledby="top3-h">
          <h2 id="top3-h" className="display text-4xl sm:text-6xl">Your closest three</h2>
          <p className="mt-g1 text-lg text-muted">Flip a card to see why it’s there.</p>
          <div className="mt-g3 grid gap-3 md:grid-cols-3">
            {matches.slice(0, 3).map(({ m, c }, i) => <FlipCard key={m.slug} rank={i + 1} slug={m.slug} name={c!.name} tagline={c!.tagline} fit={m.fit} reasons={m.reasons} />)}
          </div>
        </section>
      )}

      <div className="mx-auto max-w-[1440px] space-y-g6 px-5 sm:px-10 py-g5">
        <section className="grid gap-6 md:grid-cols-3">
          <div className="border-t border-line pt-g2">
            <h2 className="text-2xl font-semibold tracking-[-.045em]">What matters</h2>
            <ul className="mt-4 space-y-3">{values.slice(0, 5).map((v) => <li key={v}><span className="font-semibold">{VALUE_LABEL[v]}</span><Meter value={res.values[v]} label={VALUE_LABEL[v]} className="mt-1" /></li>)}</ul>
          </div>
          <div className="border-t border-line pt-g2">
            <h2 className="text-2xl font-semibold tracking-[-.045em]">Strengths</h2>
            <ul className="mt-4 space-y-3">{res.skills.slice(0, 5).map((s) => <li key={s.name}><span className="font-semibold">{s.name}</span><Meter value={s.score} label={s.name} className="mt-1" /></li>)}</ul>
          </div>
          <div className="border-t border-line pt-g2">
            <h2 className="text-2xl font-semibold tracking-[-.045em]">How you work</h2>
            <Lean icon={Users} left="On my own" right="With a team" v={res.style.team} />
            <Lean icon={Trees} left="Indoors" right="Outdoors / on the move" v={res.style.outdoors} />
            <h3 className="mt-6 text-sm font-semibold">Fields that fit best</h3>
            <div className="mt-2 flex flex-wrap gap-2">{res.categories.slice(0, 4).map((c) => { const cat = categoryById(c.id); return cat ? <Link key={c.id} to={`/careers/c/${c.id}`} className="chip">{cat.short}</Link> : null })}</div>
          </div>
        </section>

        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <SplitReveal text="All your matches" className="mt-2 display text-4xl sm:text-5xl" />
              <p className="mt-1 text-muted">Fit % shows how closely each career lines up with your answers — not how good you’d be at it.</p>
            </div>
            <Link to={`/compare?c=${matches.slice(0, 3).map((x) => x.m.slug).join(',')}`} className="btn btn-sm">Compare top 3 <ArrowRight size={16} aria-hidden /></Link>
          </div>
          <CareerList className="mt-g3">{matches.slice(0, shown).map(({ m, c }) => <CareerCard key={m.slug} c={c!} fit={m.fit} reason={m.reasons[0]} />)}</CareerList>
          {shown < matches.length && <div className="mt-6 text-center"><button className="btn btn-ghost" onClick={() => setShown((s) => s + 9)}>Show more matches</button></div>}
        </section>

        {outside.length > 0 && (
          <section>
            <h2 className="display text-4xl sm:text-5xl">Same strengths, <span className="">different worlds</span></h2>
            <p className="mt-1 text-muted">These aren’t in your top fields, but they use strengths you showed. Worth a look — surprises are part of exploring.</p>
            <CareerList className="mt-g2">{outside.map((c) => <CareerCard key={c.slug} c={c} />)}</CareerList>
          </section>
        )}

        <section className="grid gap-5 md:grid-cols-2">
          {tryMission && (
            <Link to={`/try/${tryMission.id}`} className="card card-hover flex items-center gap-4 p-6">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-md border border-edge bg-go text-night">{(() => { const I = iconFor(tryMission.icon); return <I size={24} aria-hidden /> })()}</span>
              <span className="flex-1"><span className="block text-sm text-muted">Next step · {tryMission.minutes} min</span><span className="block text-lg font-semibold">Try it: {tryMission.title}</span></span>
              <Swords size={20} aria-hidden />
            </Link>
          )}
          <Link to="/discover" className="card card-hover flex items-center gap-4 p-6">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-md bg-tint"><RotateCcw size={24} aria-hidden /></span>
            <span className="flex-1"><span className="block text-sm text-muted">New questions every time</span><span className="block text-lg font-semibold">Take Discover again</span></span>
            <ArrowRight size={20} aria-hidden />
          </Link>
        </section>

        {attempts.length > 1 && (
          <section>
            <h2 className="flex items-center gap-2 text-xl font-semibold "><History size={20} aria-hidden /> Past results</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {attempts.map((a) => (
                <li key={a.id}>
                  <Link to={`/profile/${a.id}`} aria-current={a.id === attempt.id ? 'page' : undefined} className={cx('card card-hover block p-4', a.id === attempt.id && 'ring-4 ring-primary/30')}>
                    <span className="block text-sm text-muted">{fmt(a.createdAt)}</span>
                    <span className="block font-bold">{a.result!.archetype.name}</span>
                    <span className="block text-sm text-muted">Top: {careerBySlug(a.result!.matches[0]?.slug)?.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Page>
  )
}

function Lean({ icon: I, left, right, v }: { icon: typeof Users; left: string; right: string; v: number }) {
  return (
    <div className="mt-4">
      <p className="flex justify-between text-sm text-muted"><span>{left}</span><span>{right}</span></p>
      <div className="relative mt-1 h-2.5 rounded-full bg-soft" role="meter" aria-valuemin={-100} aria-valuemax={100} aria-valuenow={v} aria-label={`${left} to ${right}`}>
        <motion.span className="absolute top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-edge bg-primary text-on-primary"
          initial={{ left: '50%' }} animate={{ left: `${50 + v / 2}%` }} transition={{ type: 'spring', stiffness: 90, damping: 16 }}><I size={14} aria-hidden /></motion.span>
      </div>
    </div>
  )
}

/** You, then a beat later, your closest match. */
function YouTo({ category, name }: { category?: string; name?: string }) {
  const [then, setThen] = useState(false)
  useEffect(() => { const t = setTimeout(() => setThen(true), 2200); return () => clearTimeout(t) }, [])
  const on = then && category
  return <div aria-hidden><div className="relative h-[320px] lg:h-[480px]"><img src="/photos/sky-woman.webp" alt="" className="absolute left-1/2 top-1/2 h-[74%] w-[74%] -translate-x-1/2 -translate-y-1/2 rounded-full object-cover transition-all duration-700" style={{ opacity: on ? 0.35 : 1, scale: on ? '1.12' : '1' }} />{on && <FieldObject field={category} className="h-full" />}</div><p className="text-center font-semibold text-muted">{on ? name : 'You, today'}</p></div>
}

function FlipCard({ rank, slug, name, tagline, fit, reasons }: { rank: number; slug: string; name: string; tagline: string; fit: number; reasons: string[] }) {
  const [flipped, setFlipped] = useState(false), c = careerBySlug(slug)
  return (
    <Reveal delay={rank * 0.08} className="[perspective:1400px]">
      <motion.div className="relative h-[340px] [transform-style:preserve-3d]" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.7, ease: EASE }}>
        <div className="flood !absolute inset-0 flex flex-col rounded-lg p-g3 [backface-visibility:hidden]" aria-hidden={flipped}>
          {c && <img src={`/objects/${c.category}.webp`} alt="" className="absolute right-0 top-0 h-44 w-44" />}
          <NumberTicker value={fit} format={(n) => `${Math.round(n)}%`} className="display relative text-7xl" />
          <h3 className="mt-auto text-3xl font-semibold leading-[1.05] tracking-[-.03em]">{name}</h3>
          <p className="mt-1 leading-snug">{tagline}</p>
          <button className="btn btn-sm mt-g2 w-fit" onClick={() => { setFlipped(true); fx('pull') }} tabIndex={flipped ? -1 : 0}><RefreshCw size={16} aria-hidden /> Why this?</button>
        </div>
        <div className="absolute inset-0 flex flex-col rounded-lg border border-edge bg-soft p-g3 [backface-visibility:hidden] [transform:rotateY(180deg)]" aria-hidden={!flipped}>
          <p className="text-2xl font-semibold tracking-[-.045em]">Because you…</p>
          <ul className="mt-g1 divide-y divide-line overflow-y-auto" data-lenis-prevent>{reasons.slice(0, 4).map((r) => <li key={r} className="py-2 leading-snug">{r}</li>)}</ul>
          <div className="mt-auto flex flex-wrap gap-2 pt-g2">
            <Link to={`/careers/${slug}`} tabIndex={flipped ? 0 : -1} className="btn btn-sm btn-primary">Open career <ArrowRight size={16} aria-hidden /></Link>
            <button onClick={() => { setFlipped(false); fx('drop') }} tabIndex={flipped ? 0 : -1} className="btn btn-sm btn-ghost">Flip back</button>
          </div>
        </div>
      </motion.div>
    </Reveal>
  )
}
