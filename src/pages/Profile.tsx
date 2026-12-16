import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { Compass, Info, RotateCcw, Sparkles, Users, Trees, History, ArrowRight, Swords, RefreshCw } from 'lucide-react'
import { Page, ArrowLink, EmptyState, Meter, cx } from '../components/ui'
import { NumberTicker, Reveal, SplitReveal, Stagger, StaggerItem, Starfield, Wave, EASE } from '../components/fx'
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
        <defs><linearGradient id="radar-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9a83ff" /><stop offset="1" stopColor="#ff7a3d" /></linearGradient></defs>
        <motion.polygon points={poly(r)} fill="url(#radar-g)" fillOpacity={0.4} stroke="url(#radar-g)" strokeWidth={3.5} strokeLinejoin="round"
          initial={{ scale: 0, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1], delay: 0.3 }} style={{ transformOrigin: 'center' }} />
        {LETTERS.map((l, i) => { const [x, y] = pt(i, Math.max(8, r[l])); return <motion.circle key={l} cx={x} cy={y} r={5} fill="var(--color-lime)" stroke="var(--color-night)" strokeWidth={2} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1 + i * 0.07, type: 'spring' }} /> })}
        {LETTERS.map((l, i) => {
          const [x, y] = pt(i, 122)
          return <text key={l} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="fill-[var(--ink)] text-[12px] font-bold">{RIASEC_INFO[l].name}</text>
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
      <Page title="Your profile">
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
    <Page title={`${res.archetype.name} — your Discover profile`} description="Your interests, values and strengths, with careers worth exploring.">
      <section className="dark-band sky-gradient relative -mt-[76px] overflow-hidden pt-[76px]">
        <Starfield />
        <div className="relative mx-auto grid max-w-6xl gap-g5 px-5 py-g5 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">Your profile · {fmt(attempt.createdAt)}</p>
            <p className="mt-g3 text-lg text-muted">You came out as</p>
            <SplitReveal as="h1" text={res.archetype.name} className="display text-[clamp(1.7rem,8.2vw,3rem)] [overflow-wrap:anywhere] sm:text-7xl" />
            <p className="mt-g3 max-w-xl text-lg text-ink/85">{res.archetype.blurb}</p>
            <p className="mt-g3 flex items-start gap-2 rounded-2xl border border-ink/25 bg-ink/5 p-g2 text-sm"><Info size={18} aria-hidden className="mt-0.5 shrink-0 text-accent" /><span><strong>Suggestions, not predictions.</strong> This is how you answered today. People change — that’s the point.</span></p>
          </div>
          <div className="relative rounded-[34px] border-2 border-ink bg-surface shadow-brut p-g3  glow-ring"><Radar r={res.riasec} compare={prev?.result?.riasec} /></div>
        </div>
        <Wave fill="var(--color-cream)" />
      </section>

      <section className="mx-auto max-w-6xl px-5" aria-label="What we noticed">
        <Stagger className="grid gap-g3 md:grid-cols-3">
          {res.summary.slice(0, 3).map((t, i) => (
            <StaggerItem key={t} className={cx('card relative overflow-hidden p-g3', i === 0 && 'bg-primary text-on-primary', i === 2 && 'bg-accent text-on-accent')}>
              <Sparkles size={20} aria-hidden />
              <p className="mt-g2 text-lg font-semibold leading-snug">{t}</p>
              <span aria-hidden className="absolute -bottom-6 -right-2 font-wide text-8xl font-[900] opacity-10">{i + 1}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {matches.length > 0 && (
        <section className="mx-auto mt-g6 max-w-6xl px-5" aria-labelledby="top3-h">
          <p className="eyebrow">Your top three</p>
          <h2 id="top3-h" className="mt-g1 display text-4xl sm:text-5xl">Tap to see <span className="font-display font-[500] normal-case italic tracking-normal">why</span></h2>
          <div className="mt-g4 grid gap-g3 md:grid-cols-3">
            {matches.slice(0, 3).map(({ m, c }, i) => <FlipCard key={m.slug} rank={i + 1} slug={m.slug} name={c!.name} tagline={c!.tagline} fit={m.fit} reasons={m.reasons} />)}
          </div>
          <Constellation items={matches.slice(0, 8).map(({ m, c }) => ({ slug: m.slug, name: c!.name, fit: m.fit }))} />
        </section>
      )}

      <div className="mx-auto max-w-6xl space-y-g6 px-5 py-g5">
        <section className="grid gap-6 md:grid-cols-3">
          <div className="card p-6">
            <h2 className="font-wide text-lg font-[800] uppercase">What matters</h2>
            <ul className="mt-4 space-y-3">{values.slice(0, 5).map((v) => <li key={v}><div className="flex justify-between text-sm"><span className="font-semibold">{VALUE_LABEL[v]}</span></div><Meter value={res.values[v]} label={VALUE_LABEL[v]} className="mt-1" /></li>)}</ul>
          </div>
          <div className="card p-6">
            <h2 className="font-wide text-lg font-[800] uppercase">Strengths</h2>
            <ul className="mt-4 space-y-3">{res.skills.slice(0, 5).map((s) => <li key={s.name}><span className="text-sm font-semibold">{s.name}</span><Meter value={s.score} label={s.name} color="var(--accent)" className="mt-1" /></li>)}</ul>
          </div>
          <div className="card p-6">
            <h2 className="font-wide text-lg font-[800] uppercase">How you work</h2>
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
              <SplitReveal text="All your _matches_" className="mt-2 display text-4xl sm:text-5xl" />
              <p className="mt-1 text-muted">Fit % shows how closely each career lines up with your answers — not how good you’d be at it.</p>
            </div>
            <Link to={`/compare?c=${matches.slice(0, 3).map((x) => x.m.slug).join(',')}`} className="btn btn-sm rounded-full">Compare top 3 <ArrowRight size={16} aria-hidden /></Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matches.slice(0, shown).map(({ m, c }, i) => <CareerCard key={m.slug} c={c!} fit={m.fit} reason={m.reasons[0]} i={i} />)}
          </div>
          {shown < matches.length && <div className="mt-6 text-center"><button className="btn btn-ghost" onClick={() => setShown((s) => s + 9)}>Show more matches</button></div>}
        </section>

        {outside.length > 0 && (
          <section className="daybreak rounded-[34px] border-2 border-dashed border-ink/25 p-g3 sm:p-g4">
            <p className="eyebrow">Explore outside your matches</p>
            <h2 className="mt-2 display text-3xl">Same strengths, <span className="font-display font-[500] normal-case italic tracking-normal">different worlds</span></h2>
            <p className="mt-1 text-muted">These aren’t in your top fields, but they use strengths you showed. Worth a look — surprises are part of exploring.</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{outside.map((c, i) => <CareerCard key={c.slug} c={c} i={i} />)}</div>
          </section>
        )}

        <section className="grid gap-5 md:grid-cols-2">
          {tryMission && (
            <Link to={`/try/${tryMission.id}`} className="card card-hover flex items-center gap-4 p-6">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-lime text-night">{(() => { const I = iconFor(tryMission.icon); return <I size={24} aria-hidden /> })()}</span>
              <span className="flex-1"><span className="block text-sm text-muted">Next step · {tryMission.minutes} min</span><span className="block font-wide text-lg font-[800]">Try it: {tryMission.title}</span></span>
              <Swords size={20} aria-hidden />
            </Link>
          )}
          <Link to="/discover" className="card card-hover flex items-center gap-4 p-6">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-tint"><RotateCcw size={24} aria-hidden /></span>
            <span className="flex-1"><span className="block text-sm text-muted">New questions every time</span><span className="block font-wide text-lg font-[800]">Take Discover again</span></span>
            <ArrowRight size={20} aria-hidden />
          </Link>
        </section>

        {attempts.length > 1 && (
          <section>
            <h2 className="flex items-center gap-2 font-wide text-xl font-[800] uppercase"><History size={20} aria-hidden /> Past results</h2>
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
      <p className="flex justify-between text-xs text-muted"><span>{left}</span><span>{right}</span></p>
      <div className="relative mt-1 h-2.5 rounded-full bg-soft" role="meter" aria-valuemin={-100} aria-valuemax={100} aria-valuenow={v} aria-label={`${left} to ${right}`}>
        <motion.span className="absolute top-1/2 grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-primary text-on-primary"
          initial={{ left: '50%' }} animate={{ left: `${50 + v / 2}%` }} transition={{ type: 'spring', stiffness: 90, damping: 16 }}><I size={14} aria-hidden /></motion.span>
      </div>
    </div>
  )
}

function FlipCard({ rank, slug, name, tagline, fit, reasons }: { rank: number; slug: string; name: string; tagline: string; fit: number; reasons: string[] }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <Reveal delay={rank * 0.08} className="[perspective:1200px]">
      <motion.div className="relative h-[290px] [transform-style:preserve-3d]" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.7, ease: EASE }}>
        <div className={cx('card absolute inset-0 flex flex-col p-g3 [backface-visibility:hidden]', rank === 1 ? 'shine-border bg-ink text-bg' : 'bg-surface')} aria-hidden={flipped}>
          <div className="flex items-center justify-between">
            <span className={cx('grid h-11 w-11 place-items-center rounded-full border-2 font-wide font-[900]', rank === 1 ? 'border-lime bg-lime text-night' : 'border-ink')}>#{rank}</span>
            <span className="text-right"><NumberTicker value={fit} format={(n) => `${Math.round(n)}%`} className="display text-4xl" /><span className="block text-xs opacity-70">fit</span></span>
          </div>
          <h3 className="mt-auto display text-2xl leading-tight">{name}</h3>
          <p className="mt-1 text-sm opacity-75">{tagline}</p>
          <button className="mt-g2 inline-flex w-fit items-center gap-2 rounded-full border-2 border-current px-3 py-1 text-sm font-bold" onClick={() => setFlipped(true)} tabIndex={flipped ? -1 : 0}><RefreshCw size={14} aria-hidden /> Why this?</button>
        </div>
        <div className="card absolute inset-0 flex flex-col bg-primary p-g3 text-on-primary [backface-visibility:hidden] [transform:rotateY(180deg)]" aria-hidden={!flipped}>
          <p className="eyebrow text-on-primary/80">Because you…</p>
          <ul className="mt-g2 space-y-2 overflow-y-auto text-sm" data-lenis-prevent>
            {reasons.slice(0, 4).map((r) => <li key={r} className="flex gap-2"><Sparkles size={14} aria-hidden className="mt-1 shrink-0" />{r}</li>)}
          </ul>
          <div className="mt-auto flex flex-wrap gap-2 pt-g2">
            <Link to={`/careers/${slug}`} tabIndex={flipped ? 0 : -1} className="btn btn-sm rounded-full border-on-primary bg-on-primary text-primary">Open career <ArrowRight size={14} aria-hidden /></Link>
            <button onClick={() => setFlipped(false)} tabIndex={flipped ? 0 : -1} className="rounded-full px-3 text-sm font-bold underline underline-offset-4">Flip back</button>
          </div>
        </div>
      </motion.div>
    </Reveal>
  )
}

/** "You" in the middle, matches as stars connected by animated beams. */
function Constellation({ items }: { items: { slug: string; name: string; fit: number }[] }) {
  const navigate = useNavigate()
  const W = 1000, H = 460, cx0 = W / 2, cy0 = H / 2
  const nodes = items.map((it, i) => {
    const a = (i / items.length) * Math.PI * 2 - Math.PI / 2 + 0.3
    const d = 0.55 + (1 - it.fit / 100) * 0.9
    return { ...it, x: cx0 + Math.cos(a) * 400 * Math.min(1, d), y: cy0 + Math.sin(a) * 175 * Math.min(1.1, d + 0.1) }
  })
  return (
    <Reveal className="dark-band relative mt-g5 hidden overflow-hidden rounded-[34px] border-2 border-ink md:block">
      <Starfield density={0.0003} shooting={false} />
      <p className="eyebrow absolute left-g3 top-g3">Your career constellation · closer = better fit</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="relative w-full" role="img" aria-label={`Your matches: ${items.map((i) => `${i.name} ${i.fit}%`).join(', ')}`}>
        <defs><linearGradient id="beam" x1="0" x2="1"><stop offset="0" stopColor="#9a83ff" /><stop offset="1" stopColor="#ff7a3d" /></linearGradient></defs>
        {nodes.map((n, i) => (
          <motion.path key={n.slug} d={`M${cx0},${cy0} Q${(cx0 + n.x) / 2},${(cy0 + n.y) / 2 - 40} ${n.x},${n.y}`} fill="none" stroke="url(#beam)" strokeWidth={2} strokeDasharray="1 0"
            initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 0.8 }} viewport={{ once: true }} transition={{ duration: 1.1, delay: 0.2 + i * 0.1, ease: EASE }} />
        ))}
        <circle cx={cx0} cy={cy0} r={40} fill="#6c4bff" stroke="#0e0b2b" strokeWidth={3} />
        <circle cx={cx0} cy={cy0} r={56} fill="none" stroke="#9a83ff" strokeOpacity=".4" strokeWidth={2}><animate attributeName="r" values="46;66;46" dur="3s" repeatCount="indefinite" /><animate attributeName="stroke-opacity" values=".6;0;.6" dur="3s" repeatCount="indefinite" /></circle>
        <text x={cx0} y={cy0 + 6} textAnchor="middle" fill="#fff" fontSize="18" fontWeight="900" fontFamily="Unbounded">YOU</text>
        {nodes.map((n, i) => (
          <motion.g key={n.slug} initial={{ opacity: 0, scale: 0.5 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.7 + i * 0.1, type: 'spring' }} style={{ transformOrigin: `${n.x}px ${n.y}px` }}>
            <a href={`/careers/${n.slug}`} onClick={(e) => { e.preventDefault(); navigate(`/careers/${n.slug}`) }} className="cursor-pointer" aria-label={`${n.name}, ${n.fit}% fit`}>
              <circle cx={n.x} cy={n.y} r={9 + n.fit / 14} fill={i === 0 ? '#c8f560' : '#ffffff'} stroke="#0e0b2b" strokeWidth={2} />
              <text x={n.x} y={n.y + (n.y > cy0 ? 34 : -22)} textAnchor="middle" fill="#0e0b2b" fontSize="14" fontWeight="700">{n.name.length > 24 ? n.name.slice(0, 22) + '…' : n.name}</text>
              <text x={n.x} y={n.y + (n.y > cy0 ? 52 : -40)} textAnchor="middle" fill="#ff9a66" fontSize="12" fontWeight="800">{n.fit}%</text>
            </a>
          </motion.g>
        ))}
      </svg>
    </Reveal>
  )
}
