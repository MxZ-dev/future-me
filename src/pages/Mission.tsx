import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, BookOpen, Bookmark, BookmarkCheck, Check, Heart, RotateCcw, Shuffle, ThumbsUp, Meh, X, Target, Clock3 } from 'lucide-react'
import { animate, stagger } from 'animejs'
import { toneOf, toneVars } from '../lib/tones'
import FieldObject from '../components/three/FieldObject'
import { an, lowerName } from '../lib/words'
import { Page, cx, toast } from '../components/ui'
import { confetti } from '../components/fx'
import { missionById, missionsFor, MISSIONS } from '../missions'
import { prepare, ending } from '../missions/engine'
import { StepView } from '../missions/steps'
import { careerBySlug } from '../data/careers'
import { categoryById } from '../data/categories'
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
    else { play('complete'); setPhase('outcome'); confetti() }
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
    <Page title={`${mission.title} — Try being ${an(lowerName(mission.role))}`} description={`A ${mission.minutes}-minute interactive mission: ${mission.title}.`} palette="mission">
      {/* mission top bar */}
<div className="overflow-x-clip">
      <div className="sticky top-0 z-30 border-b border-line bg-bg">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <Link to={`/careers/${career.slug}`} className="grid h-11 w-11 place-items-center rounded-md border border-edge hover:border-ink" aria-label="Leave mission"><X size={20} /></Link>
          <span className="text-base font-semibold text-ink sm:text-sm">{phase === 'play' ? `Mission ${i + 1} / ${total}` : mission.title}</span>
          <div className="relative ml-auto flex w-40 items-center justify-between sm:w-72" role="img" aria-label={`Progress: step ${phase === 'play' ? i + 1 : phase === 'brief' ? 0 : total} of ${total}`}>
            <span className="absolute inset-x-1 h-[3px] bg-line" />
            <motion.span className="absolute left-1 h-[3px] bg-lc" initial={false} animate={{ width: `${phase === 'brief' ? 0 : phase === 'play' ? (i / Math.max(1, total - 1)) * 97 : 97}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
            {theCase.steps.map((_, k) => {
              const past = phase === 'outcome' || phase === 'reflect' || (phase === 'play' && k < i), here = phase === 'play' && k === i
              return <motion.span key={k} className={cx('relative h-2.5 w-2.5 rounded-full', past ? 'bg-lc' : here ? 'bg-ink' : 'bg-line')} initial={false} animate={{ scale: here ? 1.5 : 1 }} />
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <AnimatePresence mode="wait">
          {phase === 'brief' && (
            <motion.section key="brief" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="relative overflow-clip rounded-[32px] p-g3 sm:p-g4" style={toneVars(toneOf(mission.category))}>
              <FieldObject field={mission.category} className="-mt-g2 h-60 sm:float-right sm:-mr-g3 sm:h-[26rem] sm:w-[26rem]" />
              <h1 className="display text-4xl sm:text-6xl">{mission.title}</h1>
              <p className="mt-g1 text-lg text-muted">You’re the <b className="text-ink">{lowerName(mission.role)}</b></p>
              <p className="relative mt-g3 max-w-2xl text-lg leading-relaxed">{theCase.brief}</p>
              <div className="stripe mt-6 max-w-xl">
                <p className="flex items-center gap-2 text-sm font-bold "><Target size={16} aria-hidden /> Your objective</p>
                <p className="mt-1 text-lg">{theCase.objective}</p>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button className="btn btn-lg btn-primary btn-accent group" onClick={() => { play('select'); setPhase('play') }} autoFocus>
                  {mission.start} <ArrowRight size={18} className="arrow-nudge" aria-hidden />
                </button>
                <span className="inline-flex items-center gap-1.5 text-sm text-muted"><Clock3 size={15} aria-hidden /> About {mission.minutes} minutes · {total} steps, no score</span>
              </div>
              {past > 0 && <p className="mt-4 text-sm text-muted">You&apos;ve played this {past} time{past > 1 ? 's' : ''}. Each run uses different names{mission.cases.length > 1 ? ' and can bring a different case' : ' and a shuffled order'}.</p>}
            </motion.section>
          )}

          {phase === 'play' && (
            <motion.section key={`step-${i}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }} className="card p-g3 sm:p-g4">
              <StepView step={theCase.steps[i]!} onDone={onStep} />
            </motion.section>
          )}

          {phase === 'outcome' && end && (
            <motion.section key="outcome" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="card p-6 text-center sm:p-10">
              <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
                className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-lc text-on-lc">
                <Check size={40} strokeWidth={3} aria-hidden />
              </motion.div>
              <p className="mt-g3 text-base font-semibold text-accent">Mission complete</p>
              <h2 className="mt-2 display text-3xl sm:text-5xl">{end.title}</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-muted">{end.text}</p>
              {summary.length > 0 && (
                <div className="mx-auto mt-6 max-w-xl text-left">
                  <p className="text-sm font-bold ">Your choices</p>
                  <ol className="mt-2 space-y-1.5 text-sm">
                    {summary.map((s, k) => <li key={k} className="flex gap-2"><span className="font-mono text-muted">{k + 1}.</span>{s}</li>)}
                  </ol>
                </div>
              )}
              <button className="btn btn-lg btn-primary group mt-g4" onClick={() => setPhase('reflect')}>Reflect <ArrowRight size={18} className="arrow-nudge" aria-hidden /></button>
            </motion.section>
          )}

          {phase === 'reflect' && (
            <motion.section key="reflect" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="card p-6 sm:p-10">
                <p className="text-base font-semibold text-accent">You just tried…</p>
                <h2 className="mt-2 display text-4xl sm:text-6xl"><span className="hl">{career.name}</span></h2>
                <div className="mt-8 grid gap-8 sm:grid-cols-2">
                  <div>
                    <h3 className="font-semibold">What you did</h3>
                    <ul ref={didRef} className="mt-3 space-y-2">
                      {mission.did.map((d) => <li key={d} className="flex items-start gap-2"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-on-primary"><Check size={13} strokeWidth={3} aria-hidden /></span>{d}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold">Skills you used</h3>
                    <div className="mt-3 flex flex-wrap gap-2">{mission.skills.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                  </div>
                </div>
              </div>

              <div className="card p-6 sm:p-10">
                <h3 className="display text-3xl">How did that <span className="">feel?</span></h3>
                <p className="mt-1 text-muted">Your answer is saved to My Journey and gently shapes what we suggest next.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="How did that feel?">
                  {FEELINGS.map((f) => (
                    <motion.button key={f.id} role="radio" aria-checked={feeling === f.id} whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}
                      onClick={() => pickFeeling(f.id)}
                      className={cx('flex items-start gap-3 rounded-md border border-edge p-g3 text-left transition-colors', feeling === f.id ? 'bg-go text-night ' : 'bg-surface ')}>
                      <f.icon size={24} className={cx('shrink-0', feeling === f.id ? 'text-night' : 'text-accent')} aria-hidden />
                      <span><span className="block text-lg font-bold">{f.label}</span><span className="block text-sm opacity-80">{f.sub}</span></span>
                    </motion.button>
                  ))}
                </div>
              </div>

              <AnimatePresence>
                {feeling && (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card bg-tint p-6 sm:p-10">
                    <h3 className="text-sm font-bold ">What you just experienced</h3>
                    <p className="mt-2 max-w-2xl text-lg leading-relaxed">{mission.experienced}</p>
                    <p className="mt-g3 font-semibold">Want to explore more?</p>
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
      </div>
    </Page>
  )
}
