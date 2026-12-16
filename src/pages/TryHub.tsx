import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { Clock3, Shuffle, Check, Swords, Heart } from 'lucide-react'
import { Page, cx } from '../components/ui'
import { NumberTicker, Starfield, SpotlightCard, Magnetic } from '../components/fx'
import { MISSIONS } from '../missions'
import { CATEGORIES } from '../data/categories'
import { careerBySlug } from '../data/careers'
import { iconFor } from '../lib/icons'
import { useStore } from '../lib/store'
import { useTrig } from '../lib/useTrig'

export default function TryHub() {
  const [params, setParams] = useSearchParams()
  const cat = params.get('c') ?? 'all'
  const navigate = useNavigate()
  const results = useStore((s) => s.missions)
  const done = useMemo(() => new Map(results.map((r) => [r.missionId, r.feeling])), [results])
  const list = cat === 'all' ? MISSIONS : MISSIONS.filter((m) => m.category === cat)
  useTrig(cat)
  const surprise = () => {
    const fresh = MISSIONS.filter((m) => !done.has(m.id))
    const pool = fresh.length ? fresh : MISSIONS
    navigate(`/try/${pool[Math.floor(Math.random() * pool.length)]!.id}`)
  }
  return (
    <Page title="Try It Yourself — career missions" description="Short, game-like missions where you actually do a tiny piece of a career: investigate a case, debug a website, design a building and more." palette="mission">
      <section className="relative -mt-[76px] overflow-hidden border-b-2 border-ink/20 pt-[76px]">
        <div className="pixel-grid absolute inset-0" aria-hidden />
        <Starfield density={0.00012} />
        <div className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-[50%] bg-violet/40 blur-3xl" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-g4 px-5 py-g5 sm:py-g6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.4, 1] }} transition={{ duration: 0.8 }} className="font-pixel text-xs uppercase tracking-widest text-accent">&gt; Try it yourself_</motion.p>
            <h1 className="mt-g2 max-w-4xl display text-5xl sm:text-7xl">Don&apos;t read about it. <span className="gradient-text">Do it.</span></h1>
            <p className="mt-g3 max-w-2xl text-lg text-muted">{MISSIONS.length} short missions across {CATEGORIES.length} fields. 3–7 minutes each, no score — and one question at the end: how did that feel?</p>
            <div className="mt-g4 flex flex-wrap gap-g2">
              <Magnetic><button className="btn btn-lg btn-accent rounded-full" onClick={surprise}><Shuffle size={20} aria-hidden /> Surprise me</button></Magnetic>
            </div>
          </div>
          <div className="card flex items-center gap-g3 p-g3">
            <ProgressRing value={done.size} max={MISSIONS.length} />
            <div>
              <p className="font-pixel text-[10px] uppercase tracking-widest text-muted">Missions tried</p>
              <p className="display text-4xl"><NumberTicker value={done.size} /> <span className="text-xl text-muted">/ {MISSIONS.length}</span></p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted"><Check size={14} aria-hidden /> Every one adds to your streak</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="-mx-5 mb-g4 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none]" role="tablist" aria-label="Filter by field">
          {[{ id: 'all', short: 'All fields' }, ...CATEGORIES].map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} onClick={() => setParams(c.id === 'all' ? {} : { c: c.id })}
              className={cx('relative shrink-0 rounded-full border-2 px-4 py-1.5 text-sm font-bold transition-colors', cat === c.id ? 'border-lime text-night' : 'border-ink/20 hover:border-ink')}>
              {cat === c.id && <motion.span layoutId="try-tab" className="absolute inset-0 rounded-full bg-lime" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className="relative">{c.short}</span>
            </button>
          ))}
        </div>

        <div className="grid gap-g3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((m, i) => {
            const Icon = iconFor(m.icon)
            const career = careerBySlug(m.career)
            const feel = done.get(m.id)
            return (
              <motion.div key={m.id} initial={{ opacity: 0, y: 21, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: Math.min(i, 9) * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                <Link to={`/try/${m.id}`} className="group block h-full rounded-[21px]">
                 <SpotlightCard className="card card-hover flex h-full flex-col p-g3">
                  <div className="flex items-start justify-between">
                    <span className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-ink bg-lime text-night shadow-[3px_3px_0_var(--color-night)] transition-all duration-300 group-hover:-rotate-12 group-hover:scale-110 group-hover:bg-lime group-hover:text-night group-hover:shadow-[0_0_24px_rgb(200_245_96/.6)]"><Icon size={24} aria-hidden /></span>
                    {done.has(m.id) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-on-accent">
                        {feel === 'loved' ? <Heart size={12} className="fill-current" aria-hidden /> : <Check size={12} aria-hidden />} {feel === 'loved' ? 'Loved' : 'Tried'}
                      </span>
                    )}
                  </div>
                  <p className="mt-4 font-pixel text-[10px] uppercase tracking-widest text-accent">{CATEGORIES.find((c) => c.id === m.category)?.short}</p>
                  <h2 className="mt-1 font-wide text-xl font-[800] leading-tight">{m.title}</h2>
                  <p className="mt-1 text-sm text-muted">Play as: {m.role}{career ? ` · ${career.name}` : ''}</p>
                  <div className="mt-auto flex items-center justify-between pt-5 text-sm">
                    <span className="inline-flex items-center gap-1.5 text-muted"><Clock3 size={14} aria-hidden /> {m.minutes} min{m.cases.length > 1 ? ` · ${m.cases.length} cases` : ''}</span>
                    <span className="inline-flex items-center gap-1 font-pixel text-[11px] uppercase text-accent"><Swords size={15} aria-hidden /> <span className="group-hover:animate-pulse">Press start</span></span>
                  </div>
                 </SpotlightCard>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </Page>
  )
}

function ProgressRing({ value, max }: { value: number; max: number }) {
  const R = 34, C = 2 * Math.PI * R
  return (
    <svg viewBox="0 0 80 80" className="h-20 w-20 shrink-0 -rotate-90" aria-hidden>
      <circle cx="40" cy="40" r={R} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="8" />
      <motion.circle cx="40" cy="40" r={R} fill="none" stroke="var(--color-lime)" strokeWidth="8" strokeLinecap="round" strokeDasharray={C}
        initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - (max ? value / max : 0)) }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} />
    </svg>
  )
}
