import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { Compass, Info, RotateCcw, Sparkles, Users, Trees, History, ArrowRight, Swords } from 'lucide-react'
import { Page, ArrowLink, EmptyState, Meter, cx } from '../components/ui'
import CareerCard from '../components/CareerCard'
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
        <motion.polygon points={poly(r)} fill="var(--primary)" fillOpacity={0.28} stroke="var(--primary)" strokeWidth={3} strokeLinejoin="round"
          initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} style={{ transformOrigin: 'center' }} />
        {LETTERS.map((l, i) => {
          const [x, y] = pt(i, 122)
          return <text key={l} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="fill-[var(--ink)] font-grotesk text-[12px] font-bold">{RIASEC_INFO[l].name}</text>
        })}
      </svg>
      {compare && <figcaption className="mt-2 text-center text-xs text-muted">Dashed line: your previous result</figcaption>}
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
      <Page title="Your profile" palette="violet">
        <div className="mx-auto max-w-3xl px-5 py-20">
          <h1 className="mb-6 font-display text-5xl font-[300]">Your <span className="font-[900] italic">profile</span></h1>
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
    <Page title={`${res.archetype.name} — your Discover profile`} description="Your interests, values and strengths, with careers worth exploring." palette="violet">
      <section className="relative overflow-hidden border-b-2 border-ink">
        <div className="orb absolute -right-24 -top-24 h-96 w-96 opacity-60" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">Your profile · {fmt(attempt.createdAt)}</p>
            <h1 className="mt-3 font-display text-5xl font-[900] leading-[.92] tracking-[-.035em] sm:text-7xl">{res.archetype.name.replace('The ', 'The ')}</h1>
            <p className="mt-4 max-w-xl text-lg">{res.archetype.blurb}</p>
            <ul className="mt-6 space-y-2">
              {res.summary.map((s) => <li key={s} className="flex gap-2"><Sparkles size={18} aria-hidden className="mt-1 shrink-0 text-primary" />{s}</li>)}
            </ul>
            <p className="mt-6 flex items-start gap-2 rounded-2xl border-2 border-dashed border-ink/30 p-4 text-sm"><Info size={18} aria-hidden className="mt-0.5 shrink-0" /><span><strong>Exploration suggestions, not predictions.</strong> This reflects how you answered today. People change — and that’s the point.</span></p>
          </div>
          <div className="card p-5"><Radar r={res.riasec} compare={prev?.result?.riasec} /></div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-5 py-14">
        <section className="grid gap-6 md:grid-cols-3">
          <div className="card p-6">
            <h2 className="font-grotesk text-lg font-bold">What matters to you</h2>
            <ul className="mt-4 space-y-3">{values.slice(0, 5).map((v) => <li key={v}><div className="flex justify-between text-sm"><span className="font-semibold">{VALUE_LABEL[v]}</span></div><Meter value={res.values[v]} label={VALUE_LABEL[v]} className="mt-1" /></li>)}</ul>
          </div>
          <div className="card p-6">
            <h2 className="font-grotesk text-lg font-bold">Strengths that showed up</h2>
            <ul className="mt-4 space-y-3">{res.skills.slice(0, 5).map((s) => <li key={s.name}><span className="text-sm font-semibold">{s.name}</span><Meter value={s.score} label={s.name} color="var(--accent)" className="mt-1" /></li>)}</ul>
          </div>
          <div className="card p-6">
            <h2 className="font-grotesk text-lg font-bold">How you like to work</h2>
            <Lean icon={Users} left="On my own" right="With a team" v={res.style.team} />
            <Lean icon={Trees} left="Indoors" right="Outdoors / on the move" v={res.style.outdoors} />
            <h3 className="mt-6 text-sm font-semibold">Fields that fit best</h3>
            <div className="mt-2 flex flex-wrap gap-2">{res.categories.slice(0, 4).map((c) => { const cat = categoryById(c.id); return cat ? <Link key={c.id} to={`/careers/c/${c.id}`} className="chip">{cat.short}</Link> : null })}</div>
          </div>
        </section>

        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Careers worth exploring</p>
              <h2 className="mt-2 font-display text-4xl font-[800] tracking-[-.02em]">Your matches</h2>
              <p className="mt-1 text-muted">Fit % shows how closely each career lines up with your answers — not how good you’d be at it.</p>
            </div>
            <Link to={`/compare?c=${matches.slice(0, 3).map((x) => x.m.slug).join(',')}`} className="btn btn-ghost btn-sm">Compare top 3</Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matches.slice(0, shown).map(({ m, c }, i) => <CareerCard key={m.slug} c={c!} fit={m.fit} reason={m.reasons[0]} i={i} />)}
          </div>
          {shown < matches.length && <div className="mt-6 text-center"><button className="btn btn-ghost" onClick={() => setShown((s) => s + 9)}>Show more matches</button></div>}
        </section>

        {outside.length > 0 && (
          <section className="card-soft p-6 sm:p-8">
            <p className="eyebrow">Explore outside your matches</p>
            <h2 className="mt-2 font-grotesk text-2xl font-bold">Same strengths, different worlds</h2>
            <p className="mt-1 text-muted">These aren’t in your top fields, but they use strengths you showed. Worth a look — surprises are part of exploring.</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{outside.map((c, i) => <CareerCard key={c.slug} c={c} i={i} />)}</div>
          </section>
        )}

        <section className="grid gap-5 md:grid-cols-2">
          {tryMission && (
            <Link to={`/try/${tryMission.id}`} className="card card-hover flex items-center gap-4 p-6">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-tint">{(() => { const I = iconFor(tryMission.icon); return <I size={24} aria-hidden /> })()}</span>
              <span className="flex-1"><span className="block text-sm text-muted">Next step · {tryMission.minutes} min</span><span className="block font-grotesk text-lg font-bold">Try it: {tryMission.title}</span></span>
              <Swords size={20} aria-hidden />
            </Link>
          )}
          <Link to="/discover" className="card card-hover flex items-center gap-4 p-6">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-tint"><RotateCcw size={24} aria-hidden /></span>
            <span className="flex-1"><span className="block text-sm text-muted">New questions every time</span><span className="block font-grotesk text-lg font-bold">Take Discover again</span></span>
            <ArrowRight size={20} aria-hidden />
          </Link>
        </section>

        {attempts.length > 1 && (
          <section>
            <h2 className="flex items-center gap-2 font-grotesk text-xl font-bold"><History size={20} aria-hidden /> Past results</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {attempts.map((a) => (
                <li key={a.id}>
                  <Link to={`/profile/${a.id}`} aria-current={a.id === attempt.id ? 'page' : undefined} className={cx('card card-hover block p-4', a.id === attempt.id && 'ring-4 ring-primary/30')}>
                    <span className="block text-sm text-muted">{fmt(a.createdAt)}</span>
                    <span className="block font-grotesk font-bold">{a.result!.archetype.name}</span>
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
      <p className="flex justify-between text-xs text-muted"><span>{left}</span><span>{right}</span></p>
      <div className="relative mt-1 h-2.5 rounded-full bg-soft" role="meter" aria-valuemin={-100} aria-valuemax={100} aria-valuenow={v} aria-label={`${left} to ${right}`}>
        <motion.span className="absolute top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-primary text-on-primary"
          initial={{ left: '50%' }} animate={{ left: `${50 + v / 2}%` }} transition={{ type: 'spring', stiffness: 90, damping: 16 }}><I size={14} aria-hidden /></motion.span>
      </div>
    </div>
  )
}
