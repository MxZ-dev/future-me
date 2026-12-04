import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { Clock3, Shuffle, Check, Swords, Heart } from 'lucide-react'
import { Page, cx } from '../components/ui'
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
      <section className="pixel-grid border-b-2 border-ink">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:py-20">
          <p className="font-pixel text-xs uppercase tracking-widest text-accent">Try it yourself</p>
          <h1 className="mt-3 max-w-4xl font-condensed text-6xl uppercase leading-[.9] sm:text-8xl">Don&apos;t read about it. <span className="text-primary">Do it.</span></h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">{MISSIONS.length} short missions across {CATEGORIES.length} fields. Each takes 3–7 minutes, has no score, and asks one question at the end: how did that feel?</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button className="btn btn-accent" onClick={surprise}><Shuffle size={18} aria-hidden /> Surprise me</button>
            <span className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-surface px-4 font-mono text-sm"><Check size={16} aria-hidden /> {done.size} / {MISSIONS.length} tried</span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-2" role="tablist" aria-label="Filter by field">
          <button role="tab" aria-selected={cat === 'all'} className={cx('chip shrink-0', cat === 'all' && 'chip-on')} onClick={() => setParams({})}>All fields</button>
          {CATEGORIES.map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} className={cx('chip shrink-0', cat === c.id && 'chip-on')} onClick={() => setParams({ c: c.id })}>{c.short}</button>
          ))}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((m, i) => {
            const Icon = iconFor(m.icon)
            const career = careerBySlug(m.career)
            const feel = done.get(m.id)
            return (
              <motion.div key={m.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 9) * 0.04 }}>
                <Link to={`/try/${m.id}`} className="card card-hover group flex h-full flex-col p-5">
                  <div className="flex items-start justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-ink bg-tint transition-transform group-hover:-rotate-6"><Icon size={22} aria-hidden /></span>
                    {done.has(m.id) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-on-primary">
                        {feel === 'loved' ? <Heart size={12} className="fill-current" aria-hidden /> : <Check size={12} aria-hidden />} {feel === 'loved' ? 'Loved' : 'Tried'}
                      </span>
                    )}
                  </div>
                  <p className="mt-4 font-pixel text-[10px] uppercase tracking-widest text-accent">{CATEGORIES.find((c) => c.id === m.category)?.short}</p>
                  <h2 className="mt-1 font-grotesk text-xl font-bold">{m.title}</h2>
                  <p className="mt-1 text-sm text-muted">Play as: {m.role}{career ? ` · ${career.name}` : ''}</p>
                  <div className="mt-auto flex items-center justify-between pt-5 text-sm">
                    <span className="inline-flex items-center gap-1.5 text-muted"><Clock3 size={14} aria-hidden /> {m.minutes} min{m.cases.length > 1 ? ` · ${m.cases.length} cases` : ''}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-primary"><Swords size={15} aria-hidden /> Start</span>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>
    </Page>
  )
}
