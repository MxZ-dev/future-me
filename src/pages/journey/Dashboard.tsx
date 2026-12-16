import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, Flame, Target, Telescope, NotebookPen, Compass, Swords, Bookmark, Sparkles, Map, Footprints, CheckCircle2, Circle } from 'lucide-react'
import { Page, EmptyState, Meter, cx } from '../../components/ui'
import { Starfield, NumberTicker } from '../../components/fx'
import { AskButton } from '../../components/Companion'
import { useStore, getState, type State } from '../../lib/store'
import { nextStep, streak, week, EVENT_LABEL } from '../../lib/journey'
import { careerBySlug } from '../../data/careers'
import { MISSIONS } from '../../missions'
import { Ring, toggleStep, promptOfDay, SectionTitle } from './shared'

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening' }
const FEEL = { loved: 'Loved it', liked: 'Liked it', okay: 'It was okay', notforme: 'Not for me' } as const

/** Growth areas, built from things the user did — never a score. */
function growth(s: State) {
  const counts: Record<string, number> = {}
  for (const m of s.missions) for (const k of m.skills) counts[k] = (counts[k] ?? 0) + 1
  const profile = s.attempts.find((a) => a.finished && a.result)?.result
  for (const k of profile?.skills.slice(0, 5) ?? []) counts[k.name] = (counts[k.name] ?? 0) + 1
  const max = Math.max(1, ...Object.values(counts))
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, n]) => ({ name, value: (n / max) * 100, n }))
}

function milestones(s: State) {
  const explored = new Set(s.events.filter((e) => e.kind === 'explore').map((e) => e.label)).size
  return [
    { label: 'Took Discover', done: s.attempts.some((a) => a.finished), to: '/discover' },
    { label: 'Explored 5 careers', done: explored >= 5, to: '/careers' },
    { label: 'Tried a mission', done: s.missions.length > 0, to: '/try' },
    { label: 'Saved a career', done: s.saved.length > 0, to: '/careers' },
    { label: 'Set a goal', done: s.goals.length > 0, to: '/journey/goals' },
    { label: 'Ticked a roadmap step', done: s.roadmaps.some((r) => r.done.length > 0), to: '/careers' },
    { label: 'Wrote a reflection', done: s.reflections.length > 0, to: '/journey/reflections' },
    { label: 'Tried 3 different fields', done: new Set(s.missions.map((m) => m.category)).size >= 3, to: '/try' },
  ]
}

export default function Dashboard() {
  const s = useStore((x) => x)
  const step = useMemo(() => nextStep(s), [s])
  const st = streak(s.events)
  const days = week(s.events)
  const goals = s.goals.filter((g) => !g.archived)
  const grow = growth(s)
  const ms = milestones(s)
  const doneMs = ms.filter((m) => m.done).length
  const lastRef = s.reflections[0]
  const recent = s.events.slice(0, 6)
  const name = s.settings.name?.split(' ')[0]
  const xp = s.events.length * 10 + s.missions.length * 40 + s.reflections.length * 25 + s.goals.reduce((n, g) => n + g.steps.filter((x) => x.done).length * 20, 0) + (s.attempts.some((a) => a.finished) ? 60 : 0)
  const isNew = !s.events.length && !s.attempts.length && !s.goals.length

  return (
    <Page title="My Journey" description="Your Future Me dashboard: who you’re becoming, where you are, and your next step.">
      <div className="space-y-10 px-5 py-8 lg:px-0 lg:py-10">
        {/* 1. Future self */}
        <section className="dark-band sky-gradient relative overflow-hidden rounded-[34px] border-2 border-ink p-g4 shadow-[6px_6px_0_var(--color-violet)] sm:p-g5">
          <div className="absolute inset-0" aria-hidden><Starfield /></div>
          <div className="animate-blob absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(circle,#ff7a3d_0%,transparent_65%)] opacity-50" aria-hidden />
          <div className="relative grid gap-g4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-ink/80">{greet()}{name ? `, ${name}` : ''}.</p>
            {s.settings.vision ? (
              <>
                <h1 className="mt-2 font-display text-3xl font-[400] italic leading-tight sm:text-5xl">“{s.settings.vision.length > 140 ? `${s.settings.vision.slice(0, 140)}…` : s.settings.vision}”</h1>
                <p className="mt-3 text-sm text-ink/80">The person you’re becoming. <Link to="/journey/vision" className="font-semibold text-ink underline underline-offset-4">Edit</Link></p>
              </>
            ) : (
              <>
                <h1 className="mt-2 display text-4xl leading-[.95] sm:text-6xl">Who are you <em className="font-display font-[400] normal-case gradient-text">becoming?</em></h1>
                <p className="mt-3 text-ink/80">Start imagining the person you want to become — it doesn’t need a job title.</p>
              </>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#next" className="btn btn-primary">See your next step <ArrowRight size={18} aria-hidden /></a>
              {!s.settings.vision && <Link to="/journey/vision" className="btn btn-ghost"><Telescope size={18} aria-hidden /> Write your vision</Link>}
            </div>
          </div>
          <LevelCard xp={xp} streak={st.count} />
          </div>
        </section>

        {/* 2. Next step */}
        <section id="next" aria-labelledby="next-h" className="scroll-mt-32">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card shine-border flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
            <motion.span animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }} className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-accent text-on-accent shadow-brut"><Footprints size={26} aria-hidden /></motion.span>
            <div className="flex-1">
              <p id="next-h" className="eyebrow text-[11px]">Your next step{step.goal ? ` · ${step.goal}` : ''}</p>
              <p className="mt-1 font-wide text-2xl font-[800] leading-tight tracking-[-.02em]">{step.title}</p>
              <p className="mt-1 text-muted">{step.why}</p>
            </div>
            {step.goalId && step.stepId ? (
              <button className="btn btn-primary" onClick={() => { const g = getState().goals.find((x) => x.id === step.goalId); if (g) toggleStep(g, step.stepId!) }}><CheckCircle2 size={18} aria-hidden /> {step.action}</button>
            ) : step.to ? (
              <Link to={step.to} className="btn btn-primary">{step.action} <ArrowRight size={18} aria-hidden /></Link>
            ) : null}
          </motion.div>
        </section>

        {isNew && (
          <section className="grid gap-4 md:grid-cols-3">
            {[
              [Sparkles, 'Discover yourself', 'Scenarios that map what you enjoy.', '/discover'],
              [Compass, 'Explore careers', '190+ careers, honestly explained.', '/careers'],
              [Swords, 'Try a mission', 'Do a tiny piece of a real job.', '/try'],
            ].map(([I, t, b, to]) => { const Icon = I as typeof Sparkles; return (
              <Link key={t as string} to={to as string} className="card card-hover p-5"><Icon size={22} aria-hidden /><p className="mt-3 font-grotesk font-bold">{t as string}</p><p className="text-sm text-muted">{b as string}</p></Link>
            ) })}
          </section>
        )}

        <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
          {/* 3. Goals */}
          <section aria-labelledby="goals-h">
            <SectionTitle kicker="Goals" action={<Link to="/journey/goals" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">All goals</Link>}><span id="goals-h">What you’re working toward</span></SectionTitle>
            {goals.length === 0 ? (
              <EmptyState icon={Target} title="Turn your vision into your first goal" body="A goal can be small: “Find out if I’d enjoy design.” Give it a few steps and tick them off." action={<Link to="/journey/goals" className="btn btn-primary btn-sm">Create a goal</Link>} />
            ) : (
              <ul className="space-y-3">
                {goals.slice(0, 3).map((g) => {
                  const done = g.steps.filter((x) => x.done).length
                  const pct = g.steps.length ? (done / g.steps.length) * 100 : 0
                  const next = g.steps.find((x) => !x.done)
                  return (
                    <li key={g.id}>
                      <Link to={`/journey/goals#${g.id}`} className="card card-hover flex items-center gap-4 p-4">
                        <span className="relative grid place-items-center"><Ring value={pct} size={54} label={`${done} of ${g.steps.length} steps`} /><span className="absolute font-mono text-xs font-bold">{done}/{g.steps.length}</span></span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-grotesk font-bold">{g.title}</span>
                          <span className="block truncate text-sm text-muted">{next ? `Next: ${next.text}` : 'All steps done'}</span>
                        </span>
                        <ArrowRight size={18} aria-hidden className="shrink-0 text-muted" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <AskButton prompt="Help me plan my goal and break it into small steps." topic="plan">Break a goal down</AskButton>
              <AskButton prompt="What's my next step?" topic="next">What’s my next step?</AskButton>
            </div>
          </section>

          {/* 5. Streak */}
          <section aria-labelledby="streak-h" className="rounded-[22px] border-2 border-ink bg-bg p-5 text-ink">
            <div className="flex items-center gap-4">
              <motion.span animate={st.today ? { scale: [1, 1.12, 1] } : {}} transition={{ repeat: Infinity, duration: 2.4 }} className={cx('grid h-14 w-14 place-items-center rounded-2xl', st.count ? 'bg-accent text-on-accent' : 'bg-soft text-muted')}><Flame size={28} aria-hidden /></motion.span>
              <div>
                <p id="streak-h" className="font-grotesk text-2xl font-bold tabular">{st.count}-day exploring streak</p>
                <p className="text-sm text-muted">{st.today ? 'You explored today.' : st.count ? 'Explore anything today to keep it going.' : 'Explore one thing today to start one.'}</p>
              </div>
            </div>
            <ol className="mt-5 grid grid-cols-7 gap-1.5">
              {days.map((d) => (
                <li key={d.key} className="text-center" title={d.first ? EVENT_LABEL[d.first.kind] : 'Nothing yet'}>
                  <span className={cx('mx-auto grid h-9 w-9 place-items-center rounded-xl border-2', d.list.length ? 'border-ink bg-primary text-on-primary' : 'border-ink/15 bg-surface')}>{d.list.length ? <CheckCircle2 size={16} aria-hidden /> : <Circle size={10} aria-hidden className="text-muted" />}</span>
                  <span className="mt-1 block text-[11px] text-muted">{d.label}</span>
                </li>
              ))}
            </ol>
            <ul className="mt-4 space-y-1 text-sm">
              {days.filter((d) => d.first).slice(-3).reverse().map((d) => <li key={d.key} className="flex justify-between gap-2"><span className="text-muted">{d.label}</span><span className="truncate font-semibold">{EVENT_LABEL[d.first!.kind]}</span></li>)}
            </ul>
            <p className="mt-3 text-xs text-muted">Streaks count exploring — a career, a mission, a reflection — not hours.</p>
          </section>
        </div>

        {/* 4. Progress */}
        <section aria-labelledby="growth-h" className="grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <SectionTitle kicker="Growth"><span id="growth-h">Strengths you’re discovering</span></SectionTitle>
            {grow.length ? (
              <ul className="space-y-3">{grow.map((g) => <li key={g.name}><div className="flex justify-between text-sm"><span className="font-semibold">{g.name}</span><span className="text-muted">used {g.n}×</span></div><Meter value={g.value} label={g.name} className="mt-1" /></li>)}</ul>
            ) : <p className="text-muted">Your journey starts here — try a mission or take Discover and the skills you use will show up.</p>}
            <div className="mt-4"><AskButton prompt="Review my progress — what patterns do you notice?" topic="progress">Help me understand my progress</AskButton></div>
          </div>
          <div className="card p-6">
            <SectionTitle kicker="Milestones" action={<span className="font-mono text-sm text-muted">{doneMs}/{ms.length}</span>}>Your path so far</SectionTitle>
            <ol className="relative space-y-3 pl-7">
              <span className="absolute bottom-2 left-[11px] top-2 w-0.5 bg-soft" aria-hidden />
              {ms.map((m, i) => (
                <motion.li key={m.label} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="relative">
                  <span className={cx('absolute -left-7 top-0.5 grid h-6 w-6 place-items-center rounded-full border-2', m.done ? 'border-ink bg-primary text-on-primary' : 'border-ink/20 bg-surface')} aria-hidden>{m.done && <CheckCircle2 size={14} />}</span>
                  {m.done ? <span className="font-semibold">{m.label}</span> : <Link to={m.to} className="text-muted hover:text-ink">{m.label}</Link>}
                  <span className="sr-only">{m.done ? ' — done' : ' — not yet'}</span>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* 6. Reflection */}
          <section className="tex-grain rounded-[22px] border-2 border-ink bg-bg p-6 text-ink" aria-labelledby="ref-h">
            <p className="font-mono text-[11px] uppercase tracking-[.2em] text-muted">Reflection</p>
            <h2 id="ref-h" className="mt-2 font-display text-2xl font-[500] italic leading-snug">{promptOfDay()}</h2>
            {lastRef && <p className="mt-4 border-l-4 border-accent pl-3 text-sm text-muted">Last time: “{lastRef.text.slice(0, 140)}{lastRef.text.length > 140 ? '…' : ''}”</p>}
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/journey/reflections" className="btn btn-primary btn-sm"><NotebookPen size={16} aria-hidden /> Reflect</Link>
              <AskButton prompt="Help me reflect on what I've explored lately." topic="reflect">Reflect with AI</AskButton>
            </div>
          </section>

          {/* 7. Recent journey */}
          <section className="card p-6" aria-labelledby="recent-h">
            <SectionTitle kicker="Recently"><span id="recent-h">Your recent journey</span></SectionTitle>
            {recent.length ? (
              <ul className="space-y-2.5 text-sm">
                {recent.map((e) => {
                  const career = careerBySlug(e.label)
                  const mission = MISSIONS.find((m) => m.id === e.label)
                  const detail = career?.name ?? mission?.title ?? ''
                  return <li key={e.id} className="flex items-start gap-2"><CheckCircle2 size={16} aria-hidden className="mt-0.5 shrink-0 text-primary" /><span><span className="font-semibold">{EVENT_LABEL[e.kind]}</span>{detail && <span className="text-muted"> — {detail}</span>}</span></li>
                })}
              </ul>
            ) : <p className="text-muted">Nothing yet. Your first explored career will show up here.</p>}
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              {[[Bookmark, s.saved.length, 'saved', '/journey/progress'], [Swords, s.missions.length, 'missions', '/journey/progress'], [Map, s.roadmaps.filter((r) => r.done.length).length, 'roadmaps', '/journey/progress']].map(([I, n, l, to]) => { const Icon = I as typeof Map; return (
                <Link key={l as string} to={to as string} className="rounded-2xl bg-soft p-3 hover:bg-tint"><Icon size={18} aria-hidden className="mx-auto" /><span className="mt-1 block font-grotesk text-xl font-bold tabular">{n as number}</span><span className="text-xs text-muted">{l as string}</span></Link>
              ) })}
            </div>
            {s.missions[0]?.feeling && <p className="mt-4 text-sm text-muted">Last mission: {MISSIONS.find((m) => m.id === s.missions[0]!.missionId)?.title} — {FEEL[s.missions[0].feeling]}</p>}
          </section>
        </div>
      </div>
    </Page>
  )
}

const LEVELS = ['Starter', 'Explorer', 'Trailblazer', 'Navigator', 'Pathfinder', 'Future-builder']
function LevelCard({ xp, streak }: { xp: number; streak: number }) {
  const per = 200
  const lvl = Math.min(LEVELS.length - 1, Math.floor(xp / per))
  const into = lvl === LEVELS.length - 1 ? per : xp - lvl * per
  return (
    <div className="w-full rounded-[21px] border-2 border-ink bg-white p-g3 shadow-[4px_4px_0_var(--color-night)] lg:w-72">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-[.2em] text-ink/70">Level {lvl + 1}</p>
        <p className="flex items-center gap-1 text-sm font-bold"><motion.span animate={{ scale: [1, 1.18, 1], rotate: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} className="inline-grid"><Flame size={18} className="text-sunrise" aria-hidden /></motion.span><NumberTicker value={streak} /> day{streak === 1 ? '' : 's'}</p>
      </div>
      <p className="mt-1 font-wide text-xl font-[900] uppercase tracking-[-.01em]">{LEVELS[lvl]}</p>
      <div className="mt-g2 h-3 overflow-hidden rounded-full border-2 border-ink bg-soft" role="progressbar" aria-label="Experience to next level" aria-valuemin={0} aria-valuemax={per} aria-valuenow={into}>
        <motion.div className="h-full rounded-full bg-[linear-gradient(90deg,#c8f560,#ff7a3d)]" initial={{ width: 0 }} animate={{ width: `${(into / per) * 100}%` }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} />
      </div>
      <p className="mt-2 text-xs text-ink/70"><NumberTicker value={xp} /> XP · earned by exploring, trying and reflecting</p>
    </div>
  )
}
