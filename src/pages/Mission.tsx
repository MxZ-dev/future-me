import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, BookOpen, Bookmark, BookmarkCheck, Check, Heart, RotateCcw, Shuffle, ThumbsUp, Meh, X, Target, Clock3 } from 'lucide-react'
import { animate, stagger } from 'animejs'
import { Page, cx, toast } from '../components/ui'
import { missionById, missionsFor, MISSIONS } from '../missions'
import { prepare, ending } from '../missions/engine'
import { StepView } from '../missions/steps'
import { careerBySlug } from '../data/careers'
import { categoryById } from '../data/categories'
import { iconFor } from '../lib/icons'
import { newSeed } from '../lib/rng'
import { actions, useStore, type Feeling, type MissionResult } from '../lib/store'
import { play } from '../lib/sound'
import NotFound from './NotFound'

const FEELINGS: { id: Feeling; label: string; sub: string; icon: typeof Heart }[] = [
  { id: 'loved', label: 'I loved it', sub: 'I\'d definitely want to try more.', icon: Heart },
  { id: 'liked', label: 'I liked it', sub: 'It was interesting.', icon: ThumbsUp },
  { id: 'okay', label: 'It was okay', sub: 'Interesting, but probably not for me.', icon: Meh },
  { id: 'notforme', label: 'Not for me', sub: 'I don\'t think I\'d enjoy this regularly.', icon: X },
]

type Phase = 'brief' | 'play' | 'outcome' | 'reflect'

export default function MissionPage() {
  const { missionId } = useParams()
  const mission = missionById(missionId)
  if (!mission) return <NotFound />
  return <MissionRun key={mission.id} id={mission.id} />
}

function MissionRun({ id }: { id: string }) {
  const mission = missionById(id)!
  const navigate = useNavigate()
  const career = careerBySlug(mission.career)!
  const cat = categoryById(mission.category)!
  const Icon = iconFor(mission.icon)
  const lastKey = `futureme:lastcase:${mission.id}`
  const [seed, setSeed] = useState(() => newSeed())
  const theCase = useMemo(() => prepare(mission, seed, localStorage.getItem(lastKey) ?? undefined), [mission, seed, lastKey])
  const [phase, setPhase] = useState<Phase>('brief')
  const [i, setI] = useState(0)
  const [tags, setTags] = useState<string[]>([])
  const [summary, setSummary] = useState<string[]>([])
  const [result, setResult] = useState<MissionResult | null>(null)
  const [feeling, setFeeling] = useState<Feeling | null>(null)
  const saved = useStore((s) => s.saved.some((x) => x.slug === career.slug))
  const past = useStore((s) => s.missions.filter((m) => m.missionId === mission.id).length)
  const total = theCase.steps.length
  const didRef = useRef<HTMLUListElement>(null)

  const restart = () => {
    localStorage.setItem(lastKey, theCase.name)
    setSeed(newSeed()); setPhase('brief'); setI(0); setTags([]); setSummary([]); setResult(null); setFeeling(null)
    window.scrollTo(0, 0)
  }

  const onStep = (t: string[], s: string) => {
    setTags((x) => [...x, ...t])
    setSummary((x) => [...x, s])
    window.scrollTo({ top: 0, behavior: 'smooth' })
    if (i + 1 < total) setI(i + 1)
    else { play('complete'); setPhase('outcome') }
  }

  const end = phase === 'outcome' || phase === 'reflect' ? ending(theCase, tags) : null

  useEffect(() => {
    if (phase !== 'reflect' || result) return
    localStorage.setItem(lastKey, theCase.name)
    const r = actions.upsert('missions', { missionId: mission.id, careerSlug: career.slug, category: mission.category, skills: mission.skills, summary: summary.slice(0, 6) })
    setResult(r)
    actions.log('mission', mission.id)
  }, [phase, result, mission, career, summary, lastKey, theCase.name])

  useEffect(() => {
    if (phase !== 'reflect' || !didRef.current) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const items = didRef.current.querySelectorAll('li')
    animate(items, { opacity: [0, 1], translateX: [-12, 0], delay: stagger(110, { start: 250 }), duration: 520, ease: 'outExpo' })
  }, [phase])

  const pickFeeling = (f: Feeling) => {
    setFeeling(f)
    play('save')
    if (result) actions.upsert('missions', { ...result, feeling: f })
    toast('Saved to My Journey')
  }

  const others = missionsFor(mission.category).filter((m) => m.id !== mission.id)
  const randomOther = () => {
    const pool = MISSIONS.filter((m) => m.category !== mission.category)
    navigate(`/try/${pool[Math.floor(Math.random() * pool.length)]!.id}`)
  }

  return (
    <Page title={`${mission.title} — Try being a ${mission.role.toLowerCase()}`} description={`A ${mission.minutes}-minute interactive mission: ${mission.title}.`} palette="mission" className="pixel-grid">
      {/* mission top bar */}
      <div className="sticky top-0 z-30 border-b-2 border-ink bg-primary text-on-primary">
        <div className="mx-auto flex h-14 max-w-4xl items-center gap-3 px-4">
          <Link to={`/careers/${career.slug}`} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/15" aria-label="Leave mission"><X size={20} /></Link>
          <span className="font-pixel text-[11px] uppercase tracking-wider sm:text-xs">{phase === 'play' ? `Mission ${i + 1} / ${total}` : mission.title}</span>
          <div className="ml-auto flex items-center gap-1.5" role="img" aria-label={`Progress: step ${phase === 'play' ? i + 1 : phase === 'brief' ? 0 : total} of ${total}`}>
            {theCase.steps.map((_, k) => (
              <motion.span key={k} className="h-2.5 rounded-full bg-white"
                animate={{ width: phase === 'play' && k === i ? 22 : 10, opacity: (phase === 'play' && k <= i) || phase === 'outcome' || phase === 'reflect' ? 1 : 0.35 }} />
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <AnimatePresence mode="wait">
          {phase === 'brief' && (
            <motion.section key="brief" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: -10 }} className="card relative overflow-hidden p-6 sm:p-10">
              <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-accent/15" aria-hidden />
              <p className="font-pixel text-xs uppercase tracking-widest text-accent">Your mission</p>
              <div className="mt-4 flex items-center gap-3">
                <span className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-ink bg-tint"><Icon size={26} aria-hidden /></span>
                <div>
                  <h1 className="font-condensed text-4xl uppercase leading-none tracking-wide sm:text-5xl">{mission.title}</h1>
                  <p className="mt-1 text-sm text-muted">You are: <b className="text-ink">{mission.role}</b> · {cat.short}</p>
                </div>
              </div>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed">{theCase.brief}</p>
              <div className="stripe mt-6 max-w-2xl">
                <p className="flex items-center gap-2 font-grotesk text-sm font-bold uppercase tracking-wide"><Target size={16} aria-hidden /> Your objective</p>
                <p className="mt-1 text-lg">{theCase.objective}</p>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button className="btn btn-accent group" onClick={() => { play('select'); setPhase('play') }} autoFocus>
                  {mission.start} <ArrowRight size={18} className="arrow-nudge" aria-hidden />
                </button>
                <span className="inline-flex items-center gap-1.5 text-sm text-muted"><Clock3 size={15} aria-hidden /> About {mission.minutes} minutes · {total} stages · no score, just choices</span>
              </div>
              {past > 0 && <p className="mt-4 text-sm text-muted">You&apos;ve played this {past} time{past > 1 ? 's' : ''}. Each run uses different names{mission.cases.length > 1 ? ' and can bring a different case' : ' and a shuffled order'}.</p>}
            </motion.section>
          )}

          {phase === 'play' && (
            <motion.section key={`step-${i}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }} className="card p-5 sm:p-8">
              <StepView step={theCase.steps[i]!} onDone={onStep} />
            </motion.section>
          )}

          {phase === 'outcome' && end && (
            <motion.section key="outcome" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="card p-6 text-center sm:p-10">
              <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
                className="mx-auto grid h-20 w-20 place-items-center rounded-full border-2 border-ink bg-accent text-on-accent">
                <Check size={40} strokeWidth={3} aria-hidden />
              </motion.div>
              <p className="mt-6 font-pixel text-xs uppercase tracking-widest text-accent">Mission complete</p>
              <h2 className="mt-2 font-display text-4xl font-[800] tracking-tight sm:text-5xl">{end.title}</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-muted">{end.text}</p>
              {summary.length > 0 && (
                <div className="mx-auto mt-6 max-w-xl text-left">
                  <p className="font-grotesk text-sm font-bold uppercase tracking-wide">Your choices</p>
                  <ol className="mt-2 space-y-1.5 text-sm">
                    {summary.map((s, k) => <li key={k} className="flex gap-2"><span className="font-mono text-muted">{k + 1}.</span>{s}</li>)}
                  </ol>
                </div>
              )}
              <button className="btn btn-primary group mt-8" onClick={() => setPhase('reflect')}>Reflect <ArrowRight size={18} className="arrow-nudge" aria-hidden /></button>
            </motion.section>
          )}

          {phase === 'reflect' && (
            <motion.section key="reflect" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="card p-6 sm:p-10">
                <p className="font-pixel text-xs uppercase tracking-widest text-accent">You just tried…</p>
                <h2 className="mt-2 font-condensed text-6xl uppercase leading-[.9] sm:text-7xl">{career.name}</h2>
                <div className="mt-8 grid gap-8 sm:grid-cols-2">
                  <div>
                    <h3 className="font-grotesk font-bold">What you did</h3>
                    <ul ref={didRef} className="mt-3 space-y-2">
                      {mission.did.map((d) => <li key={d} className="flex items-start gap-2"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-on-primary"><Check size={13} strokeWidth={3} aria-hidden /></span>{d}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-grotesk font-bold">Skills you used</h3>
                    <div className="mt-3 flex flex-wrap gap-2">{mission.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                  </div>
                </div>
              </div>

              <div className="card p-6 sm:p-10">
                <h3 className="font-display text-3xl font-[800] tracking-tight">How did that feel?</h3>
                <p className="mt-1 text-muted">Your answer is saved to My Journey and gently shapes what we suggest next.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="How did that feel?">
                  {FEELINGS.map((f) => (
                    <motion.button key={f.id} role="radio" aria-checked={feeling === f.id} whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}
                      onClick={() => pickFeeling(f.id)}
                      className={cx('flex items-start gap-3 rounded-2xl border-2 border-ink p-5 text-left', feeling === f.id ? 'bg-ink text-bg' : 'bg-surface shadow-[3px_3px_0_0_var(--ink)]')}>
                      <f.icon size={24} className={cx('shrink-0', feeling === f.id ? 'text-bg' : 'text-accent')} aria-hidden />
                      <span><span className="block text-lg font-bold">{f.label}</span><span className="block text-sm opacity-80">{f.sub}</span></span>
                    </motion.button>
                  ))}
                </div>
              </div>

              <AnimatePresence>
                {feeling && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card bg-tint p-6 sm:p-10">
                    <h3 className="font-grotesk text-sm font-bold uppercase tracking-wide">What you just experienced</h3>
                    <p className="mt-2 max-w-2xl text-lg leading-relaxed">{mission.experienced}</p>
                    <p className="mt-6 font-grotesk font-bold">Want to explore more?</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <Link to={`/careers/${career.slug}`} className="btn btn-primary"><BookOpen size={18} aria-hidden /> Read about {career.name}</Link>
                      <button className="btn" onClick={() => { actions.toggleSaved(career.slug, 'saved'); play('save'); toast(saved ? 'Removed from saved' : `Saved ${career.name}`) }}>
                        {saved ? <BookmarkCheck size={18} aria-hidden /> : <Bookmark size={18} aria-hidden />} {saved ? 'Saved' : `Save ${career.name}`}
                      </button>
                      <button className="btn" onClick={randomOther}><Shuffle size={18} aria-hidden /> Try another career</button>
                      <button className="btn btn-ghost" onClick={restart}><RotateCcw size={18} aria-hidden /> Replay with a new case</button>
                    </div>
                    {others.length > 0 && (
                      <div className="mt-6">
                        <p className="text-sm text-muted">More {cat.short.toLowerCase()} missions:</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {others.map((o) => <Link key={o.id} to={`/try/${o.id}`} className="chip hover:bg-surface">{o.title}</Link>)}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </Page>
  )
}
