import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { animate } from 'animejs'
import { MapPin, ChevronDown, HelpCircle, Check, Flag, Shuffle, Info, ArrowUpRight, Sun, CalendarDays, CalendarCheck, Target, School, Swords, Compass, ArrowRight, GitBranch, X, Lightbulb } from 'lucide-react'
import type { Career } from '../data/types'
import { buildRoadmap, HERE_OPTIONS, RIGHT_NOW, STAGE_ORDER, type StageId } from '../data/pathways'
import { careerBySlug } from '../data/careers'
import { SKILL_INFO } from '../data/skillInfo'
import { missionsForCareer } from '../missions'
import { actions, useStore } from '../lib/store'
import { play } from '../lib/sound'
import CountryPicker from './CountryPicker'
import { cx, toast } from './ui'

function useProgress(slug: string) {
  const rec = useStore((s) => s.roadmaps.find((r) => r.slug === slug))
  const done = useMemo(() => new Set(rec?.done ?? []), [rec])
  const toggle = (id: string, label: string) => {
    const next = new Set(done)
    const adding = !next.has(id)
    if (adding) next.add(id); else next.delete(id)
    actions.upsert('roadmaps', { ...(rec ?? {}), slug, done: [...next] })
    if (adding) { play('milestone'); actions.log('roadmap', `${slug}:${id}`); toast(`Nice — “${label}” ticked off`) }
  }
  return { done, toggle }
}

function Tick({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const click = () => {
    onClick()
    if (!on && ref.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) animate(ref.current, { scale: [0.6, 1.15, 1], rotate: [-20, 0], duration: 520, ease: 'outBack' })
  }
  return (
    <button type="button" role="checkbox" aria-checked={on} aria-label={label} onClick={click}
      className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 border-ink transition-colors', on ? 'bg-accent text-on-accent' : 'bg-surface hover:bg-soft')}>
      <span ref={ref} className="grid place-items-center">{on && <Check size={18} strokeWidth={3} aria-hidden />}</span>
    </button>
  )
}

export default function Roadmap({ career }: { career: Career }) {
  const country = useStore((s) => s.settings.country)
  const stage = (useStore((s) => s.settings.stage) ?? 'school') as StageId
  const { stages, route, places } = useMemo(() => buildRoadmap(career, country), [career, country])
  const hereIdx = Math.max(0, STAGE_ORDER.indexOf(stage))
  const [open, setOpen] = useState<StageId | null>(stage)
  const [why, setWhy] = useState<Set<StageId>>(new Set())
  const { done, toggle } = useProgress(career.slug)
  const line = useRef<HTMLDivElement>(null)
  const stagesDone = stages.filter((s) => done.has(`stage:${s.id}`)).length
  const now = RIGHT_NOW[career.category]
  const [skill, setSkill] = useState<{ stage: StageId; name: string } | null>(null)
  const [lane, setLane] = useState(0)
  const mission = useMemo(() => missionsForCareer(career.slug, career.category)[0], [career.slug, career.category])
  const related = useMemo(() => career.related.map((r) => careerBySlug(r)).filter((c): c is Career => !!c).slice(0, 5), [career.related])
  const lanes = [`${route.label} (most common)`, ...route.otherWays]
  const pickLane = (i: number) => {
    setLane(i)
    if (i === 0) { setOpen(stage); document.getElementById('roadmap-stages')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  }

  useEffect(() => { setOpen(stage) }, [stage])
  useEffect(() => {
    if (!line.current) return
    const pct = Math.max(hereIdx, stagesDone) / (stages.length - 1)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    animate(line.current, { scaleY: pct, duration: reduce ? 0 : 900, ease: 'outExpo' })
  }, [hereIdx, stagesDone, stages.length])

  return (
    <section id="roadmap" data-palette="plum" className="scroll-mt-28 border-y-2 border-ink bg-bg text-ink" aria-labelledby="roadmap-h">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <p className="eyebrow">How do I get there?</p>
        <h2 id="roadmap-h" className="mt-2 max-w-3xl font-display text-4xl font-[900] leading-[.95] tracking-[-.03em] sm:text-6xl">
          Your road to <em className="font-[500] text-primary">{career.name.toLowerCase()}</em>
        </h2>
        <p className="mt-3 max-w-2xl text-muted">One common route, adjusted for your country. Times are approximate — people take faster, slower and completely different paths.</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <fieldset>
            <legend className="label flex items-center gap-1.5"><MapPin size={14} aria-hidden /> You are here</legend>
            <div className="mt-1 flex flex-wrap gap-2">
              {HERE_OPTIONS.map((o) => (
                <button key={o.id} type="button" aria-pressed={stage === o.id} onClick={() => actions.setSettings({ stage: o.id })} className={cx('chip', stage === o.id && 'chip-on')}>{o.label}</button>
              ))}
            </div>
          </fieldset>
          <div className="w-full sm:w-72"><CountryPicker /></div>
        </div>

        <div className="mt-10">
          <h3 className="flex items-center gap-2 font-grotesk text-lg font-bold"><GitBranch size={18} aria-hidden /> Different ways to get there</h3>
          <p className="mt-1 text-sm text-muted">Paths split and rejoin. Pick one to see how it works.</p>
          <div className="mt-4 grid items-center gap-3 sm:grid-cols-[auto_56px_1fr_56px_auto] sm:gap-0">
            <span className="flex items-center gap-2 justify-self-start rounded-full border-2 border-ink bg-primary px-4 py-2 font-grotesk text-sm font-bold text-on-primary"><MapPin size={16} aria-hidden /> You</span>
            <Branches n={lanes.length} side="out" active={lane} />
            <ul className="space-y-2" role="list">
              {lanes.map((l, i) => (
                <li key={l}>
                  <button type="button" aria-pressed={lane === i} onClick={() => pickLane(i)}
                    className={cx('flex h-14 w-full items-center gap-3 rounded-2xl border-2 px-4 text-left text-sm transition-colors', lane === i ? 'border-ink bg-tint font-semibold' : 'border-ink/20 bg-surface hover:border-ink/60')}>
                    <span className={cx('grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-ink text-[11px] font-bold', i === 0 ? 'bg-accent text-on-accent' : 'bg-surface')}>{i === 0 ? '1' : String.fromCharCode(64 + i)}</span>
                    <span className="line-clamp-2">{l}</span>
                  </button>
                </li>
              ))}
            </ul>
            <Branches n={lanes.length} side="in" active={lane} />
            <span className="flex items-center gap-2 justify-self-start rounded-full border-2 border-ink bg-accent px-4 py-2 font-grotesk text-sm font-bold text-on-accent sm:justify-self-end"><Flag size={16} aria-hidden /> {career.name}</span>
          </div>
          <AnimatePresence mode="wait">
            {lane > 0 && (
              <motion.div key={lane} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 flex flex-col gap-3 rounded-2xl border-2 border-dashed border-ink/40 p-4 sm:flex-row sm:items-center">
                <Shuffle size={20} aria-hidden className="shrink-0 text-accent" />
                <p className="flex-1 text-sm"><span className="font-semibold">Another way in: </span>{lanes[lane]}. It can take a different amount of time, and the details depend on your country — ask a school counsellor or someone working in the field.</p>
                <Link to={`/journey/goals?new=${encodeURIComponent(career.slug)}`} className="btn btn-sm">Make it a goal</Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <h3 id="roadmap-stages" className="mt-12 scroll-mt-28 font-grotesk text-lg font-bold">The most common route, step by step</h3>
        <ol className="relative mt-5 space-y-4 pl-12 sm:pl-16">
          <div className="absolute bottom-6 left-[15px] top-6 w-1.5 rounded-full bg-soft sm:left-[23px]" aria-hidden>
            <div ref={line} className="h-full w-full origin-top rounded-full bg-accent" style={{ transform: 'scaleY(0)' }} />
          </div>
          {stages.map((s, i) => {
            const isOpen = open === s.id
            const here = i === hereIdx
            const past = i < hereIdx
            const ticked = done.has(`stage:${s.id}`)
            return (
              <li key={s.id} className="relative">
                <span className={cx('absolute -left-12 top-4 grid h-9 w-9 place-items-center rounded-full border-2 border-ink font-mono text-sm font-bold sm:-left-16 sm:h-12 sm:w-12',
                  ticked || past ? 'bg-accent text-on-accent' : here ? 'bg-primary text-on-primary' : 'bg-surface')} aria-hidden>
                  {ticked ? <Check size={18} strokeWidth={3} /> : here ? <MapPin size={18} /> : i + 1}
                </span>
                <div className={cx('card overflow-hidden', here && 'ring-4 ring-primary/25')}>
                  <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : s.id)} className="flex w-full items-center gap-4 p-5 text-left">
                    <span className="flex-1">
                      <span className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted">
                        {s.when}{here && <span className="rounded-full bg-primary px-2 py-0.5 text-on-primary">You are here</span>}
                      </span>
                      <span className="mt-1 block font-grotesk text-xl font-bold">{s.title}</span>
                    </span>
                    <ChevronDown size={20} aria-hidden className={cx('shrink-0 transition-transform', isOpen && 'rotate-180')} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                        <div className="space-y-4 border-t-2 border-ink/10 px-5 pb-5 pt-4">
                          <p>{s.what}</p>
                          <button type="button" aria-expanded={why.has(s.id)} onClick={() => setWhy((w) => { const n = new Set(w); if (n.has(s.id)) n.delete(s.id); else n.add(s.id); return n })}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
                            <HelpCircle size={16} aria-hidden /> Why this step?
                          </button>
                          {why.has(s.id) && <p className="rounded-xl bg-tint p-3 text-sm">{s.why}</p>}
                          <div>
                            <p className="label">Skills that grow here</p>
                            <div className="flex flex-wrap gap-1.5">
                              {s.skills.map((k) => {
                                const on = skill?.stage === s.id && skill.name === k
                                return <button key={k} type="button" aria-expanded={on} onClick={() => setSkill(on ? null : { stage: s.id, name: k })} className={cx('chip', on && 'chip-on')}><Lightbulb size={12} aria-hidden /> {k}</button>
                              })}
                            </div>
                            <AnimatePresence>
                              {skill?.stage === s.id && SKILL_INFO[skill.name] && (
                                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="relative mt-3 rounded-2xl border-2 border-ink bg-tint p-4">
                                  <button type="button" onClick={() => setSkill(null)} className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-lg hover:bg-soft" aria-label="Close skill card"><X size={16} /></button>
                                  <p className="font-grotesk font-bold">{skill.name}</p>
                                  <p className="mt-1 text-sm"><span className="font-semibold">Why it matters: </span>{SKILL_INFO[skill.name]!.why}</p>
                                  <p className="mt-2 text-sm font-semibold">How to practise</p>
                                  <ul className="mt-1 space-y-1 text-sm">{SKILL_INFO[skill.name]!.practise.map((x) => <li key={x} className="flex gap-2"><Check size={15} className="mt-0.5 shrink-0 text-primary" aria-hidden />{x}</li>)}</ul>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                          {s.id === 'study' && places.length > 0 && (
                            <div>
                              <p className="label flex items-center gap-1.5"><School size={14} aria-hidden /> Example places to study (not a ranking)</p>
                              <p className="text-sm">{places.join(' · ')}</p>
                            </div>
                          )}
                          <div className="flex items-start gap-3 rounded-xl border-2 border-dashed border-ink/30 p-3">
                            <Flag size={18} aria-hidden className="mt-0.5 shrink-0 text-accent" />
                            <div className="flex-1">
                              <p className="text-sm"><span className="font-semibold">Start here: </span>{s.start}</p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {(s.id === 'school' || s.id === 'qualify') && mission && <Link to={`/try/${mission.id}`} className="btn btn-sm btn-primary"><Swords size={15} aria-hidden /> Try “{mission.title}”</Link>}
                                {s.id === 'entry' && <Link to={`/journey/goals?new=${encodeURIComponent(career.slug)}`} className="btn btn-sm">Plan it as a goal</Link>}
                                {s.id === 'study' && <Link to={`/compare?c=${career.slug}${related[0] ? `,${related[0].slug}` : ''}`} className="btn btn-sm">Compare with a related career</Link>}
                                {s.id === 'grow' && <Link to="/stories" className="btn btn-sm">See how real paths grow</Link>}
                              </div>
                            </div>
                          </div>
                          <label className="flex items-center gap-3 text-sm font-semibold">
                            <Tick on={ticked} onClick={() => toggle(`stage:${s.id}`, s.title)} label={`Mark “${s.title}” as done`} />
                            {ticked ? 'Done — nice work' : 'Mark this stage as done'}
                          </label>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </li>
            )
          })}
        </ol>

        {now && (
          <div className="mt-12">
            <h3 className="font-grotesk text-2xl font-bold">What can I do right now?</h3>
            <p className="mt-1 text-muted">Small, real steps. Tick them off — they count towards your exploration streak.</p>
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {([['today', 'Today', now.today, Sun], ['week', 'This week', now.week, CalendarDays], ['month', 'This month', now.month, CalendarCheck]] as const).map(([id, label, text, I]) => {
                const key = `now:${id}`
                const on = done.has(key)
                return (
                  <li key={id} className={cx('card flex flex-col gap-3 p-5 transition-colors', on && 'bg-tint')}>
                    <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-muted"><I size={16} aria-hidden /> {label}</span>
                    <p className={cx('flex-1', on && 'text-muted line-through decoration-2')}>{text}</p>
                    <span className="flex items-center gap-2 text-sm font-semibold"><Tick on={on} onClick={() => toggle(key, label)} label={`Mark “${label}” task as done`} /> {on ? 'Done' : 'Mark done'}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <div className="card-soft p-5">
            <h3 className="flex items-center gap-2 font-grotesk text-lg font-bold"><Shuffle size={18} aria-hidden /> Other ways in</h3>
            <ul className="mt-3 space-y-2 text-sm">{route.otherWays.map((w) => <li key={w} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{w}</li>)}</ul>
          </div>
          <div className="card-soft p-5">
            <h3 className="flex items-center gap-2 font-grotesk text-lg font-bold"><Info size={18} aria-hidden /> Things to know</h3>
            <ul className="mt-3 space-y-2 text-sm">{route.thingsToKnow.map((w) => <li key={w} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{w}</li>)}</ul>
          </div>
          <div className="card-soft p-5">
            <h3 className="flex items-center gap-2 font-grotesk text-lg font-bold"><ArrowUpRight size={18} aria-hidden /> What comes after?</h3>
            <p className="mt-3 text-sm">{route.grow}</p>
            {career.specialisations.length > 0 && <p className="label mt-4">Branch into</p>}
            <div className="flex flex-wrap gap-1.5">
              {career.specialisations.slice(0, 5).map((sp) => <Link key={sp} to={`/careers?q=${encodeURIComponent(sp)}`} className="chip">{sp}</Link>)}
            </div>
            {related.length > 0 && <p className="label mt-4">Or move across to</p>}
            <div className="flex flex-wrap gap-1.5">
              {related.map((r) => <Link key={r.slug} to={`/careers/${r.slug}`} className="chip"><ArrowUpRight size={12} aria-hidden /> {r.name}</Link>)}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 rounded-[22px] border-2 border-ink bg-primary p-6 text-on-primary sm:flex-row sm:items-center">
          <Target size={28} aria-hidden className="shrink-0" />
          <div className="flex-1">
            <p className="font-grotesk text-xl font-bold">Your next step</p>
            <p className="opacity-90">{stages[hereIdx]?.start}</p>
          </div>
          <Link to={`/journey/goals?new=${encodeURIComponent(career.slug)}`} className="btn bg-surface text-ink">Make it a goal</Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {mission ? (
            <Link to={`/try/${mission.id}`} className="card card-hover group flex items-center gap-4 p-5">
              <Swords size={24} aria-hidden className="shrink-0 text-accent" />
              <span className="flex-1"><span className="block font-grotesk font-bold">Not sure yet? Try it yourself</span><span className="text-sm text-muted">{mission.title} · about {mission.minutes} minutes</span></span>
              <ArrowRight size={18} className="arrow-nudge" aria-hidden />
            </Link>
          ) : (
            <Link to="/try" className="card card-hover group flex items-center gap-4 p-5">
              <Swords size={24} aria-hidden className="shrink-0 text-accent" />
              <span className="flex-1 font-grotesk font-bold">Try a career mission</span>
              <ArrowRight size={18} className="arrow-nudge" aria-hidden />
            </Link>
          )}
          <Link to={`/careers/c/${career.category}`} className="card card-hover group flex items-center gap-4 p-5">
            <Compass size={24} aria-hidden className="shrink-0 text-primary" />
            <span className="flex-1"><span className="block font-grotesk font-bold">Explore more careers like this</span><span className="text-sm text-muted">You don’t have to choose just one.</span></span>
            <ArrowRight size={18} className="arrow-nudge" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  )
}

/** Curved connectors that split from one point into n lanes (out) or merge back (in). */
function Branches({ n, side, active }: { n: number; side: 'out' | 'in'; active: number }) {
  const lane = 56, gap = 8
  const h = n * lane + (n - 1) * gap
  const mid = h / 2
  return (
    <svg className="hidden h-full w-full sm:block" viewBox={`0 0 56 ${h}`} preserveAspectRatio="none" style={{ height: h }} aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const y = i * (lane + gap) + lane / 2
        const d = side === 'out' ? `M0 ${mid} C28 ${mid}, 28 ${y}, 56 ${y}` : `M0 ${y} C28 ${y}, 28 ${mid}, 56 ${mid}`
        return <path key={i} d={d} fill="none" stroke="var(--ink)" strokeWidth={i === active ? 3 : 1.5} strokeDasharray={i === 0 ? undefined : '4 4'} opacity={i === active ? 1 : 0.45} vectorEffect="non-scaling-stroke" />
      })}
    </svg>
  )
}
