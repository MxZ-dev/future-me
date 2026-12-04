import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Plus, Trash2, Archive, ArchiveRestore, Target, X, ArrowRight } from 'lucide-react'
import { Page, EmptyState, cx, toast } from '../../components/ui'
import { AskButton } from '../../components/Companion'
import { actions, useStore, type Goal, type GoalStep } from '../../lib/store'
import { uid } from '../../lib/rng'
import { play } from '../../lib/sound'
import { careerBySlug } from '../../data/careers'
import { RIGHT_NOW } from '../../data/pathways'
import { missionsForCareer } from '../../missions'
import { Ring, StepCheck, toggleStep } from './shared'

function draftFor(slug: string | null) {
  const c = careerBySlug(slug ?? undefined)
  if (!c) return null
  const m = missionsForCareer(c.slug, c.category)[0]
  const now = RIGHT_NOW[c.category]
  const steps = [
    `Read the ${c.name} page and note one thing that surprised you`,
    m ? `Play the “${m.title}” mission` : `Watch a day-in-the-life video of a ${c.name.toLowerCase()}`,
    now?.week ?? 'Try one small related activity this week',
    `Ask someone who knows the field one question about it`,
  ]
  return { title: `Find out if ${c.name.toLowerCase()} fits me`, why: '', careerSlug: c.slug, steps }
}

function Editor({ initial, onDone }: { initial?: { title: string; why: string; careerSlug?: string; steps: string[] } | null; onDone: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [why, setWhy] = useState(initial?.why ?? '')
  const [steps, setSteps] = useState<string[]>(initial?.steps.length ? initial.steps : ['', ''])
  const ok = title.trim() && steps.some((s) => s.trim())
  const save = () => {
    const g = actions.upsert('goals', { title: title.trim().slice(0, 120), why: why.trim().slice(0, 300) || undefined, careerSlug: initial?.careerSlug, steps: steps.filter((s) => s.trim()).map((text) => ({ id: uid(), text: text.trim().slice(0, 160), done: false })) })
    actions.log('goal', g.id); play('save'); toast('Goal created'); onDone()
  }
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="card p-6">
      <div className="flex items-start justify-between gap-3"><h2 className="font-grotesk text-xl font-bold">New goal</h2><button type="button" onClick={onDone} aria-label="Cancel" className="rounded-lg p-1.5 hover:bg-soft"><X size={18} aria-hidden /></button></div>
      <label className="mt-4 block"><span className="label">Goal</span><input className="field" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Find out if I’d enjoy design" /></label>
      <label className="mt-4 block"><span className="label">Why it matters to you (optional)</span><input className="field" value={why} maxLength={300} onChange={(e) => setWhy(e.target.value)} placeholder="e.g. I love making posters for school events" /></label>
      <fieldset className="mt-4">
        <legend className="label">Small steps</legend>
        <ol className="space-y-2">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-2">
              <span className="grid h-11 w-8 place-items-center font-mono text-sm text-muted">{i + 1}</span>
              <input className="field flex-1" value={s} maxLength={160} aria-label={`Step ${i + 1}`} onChange={(e) => setSteps(steps.map((x, j) => (j === i ? e.target.value : x)))} placeholder="Something you can do in under an hour" />
              <button type="button" aria-label={`Remove step ${i + 1}`} onClick={() => setSteps(steps.filter((_, j) => j !== i))} className="rounded-lg px-2 hover:bg-soft"><X size={16} aria-hidden /></button>
            </li>
          ))}
        </ol>
        {steps.length < 8 && <button type="button" onClick={() => setSteps([...steps, ''])} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"><Plus size={16} aria-hidden /> Add step</button>}
      </fieldset>
      <button className="btn btn-primary mt-6" disabled={!ok} onClick={save}>Save goal</button>
    </motion.div>
  )
}

function GoalCard({ g }: { g: Goal }) {
  const [adding, setAdding] = useState('')
  const done = g.steps.filter((s) => s.done).length
  const pct = g.steps.length ? (done / g.steps.length) * 100 : 0
  const career = careerBySlug(g.careerSlug)
  const add = () => { if (!adding.trim()) return; const step: GoalStep = { id: uid(), text: adding.trim().slice(0, 160), done: false }; actions.upsert('goals', { ...g, steps: [...g.steps, step] }); setAdding('') }
  return (
    <motion.li layout id={g.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={cx('card scroll-mt-32 p-5 sm:p-6', g.archived && 'opacity-70')}>
      <div className="flex items-start gap-4">
        <span className="relative grid shrink-0 place-items-center"><Ring value={pct} size={64} stroke={7} label={`${done} of ${g.steps.length} steps done`} /><span className="absolute font-mono text-sm font-bold">{Math.round(pct)}%</span></span>
        <div className="min-w-0 flex-1">
          <h2 className="font-grotesk text-xl font-bold leading-tight">{g.title}</h2>
          {g.why && <p className="mt-1 text-sm text-muted">Why: {g.why}</p>}
          {career && <Link to={`/careers/${career.slug}`} className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-primary">{career.name} <ArrowRight size={14} aria-hidden /></Link>}
        </div>
        <div className="flex shrink-0 gap-1">
          <button type="button" title={g.archived ? 'Restore' : 'Archive'} aria-label={g.archived ? 'Restore goal' : 'Archive goal'} onClick={() => actions.upsert('goals', { ...g, archived: !g.archived })} className="rounded-lg p-2 hover:bg-soft">{g.archived ? <ArchiveRestore size={17} aria-hidden /> : <Archive size={17} aria-hidden />}</button>
          <button type="button" title="Delete" aria-label="Delete goal" onClick={() => { if (confirm(`Delete “${g.title}”?`)) actions.remove('goals', g.id) }} className="rounded-lg p-2 hover:bg-soft"><Trash2 size={17} aria-hidden /></button>
        </div>
      </div>
      <ul className="mt-5 space-y-2">
        <AnimatePresence initial={false}>
          {g.steps.map((s) => (
            <motion.li key={s.id} layout className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-soft">
              <StepCheck done={s.done} onToggle={() => toggleStep(g, s.id)} label={`Mark “${s.text}” ${s.done ? 'not done' : 'done'}`} />
              <span className={cx('flex-1', s.done && 'text-muted line-through decoration-2')}>{s.text}</span>
              <button type="button" aria-label={`Remove step “${s.text}”`} onClick={() => actions.upsert('goals', { ...g, steps: g.steps.filter((x) => x.id !== s.id) })} className="rounded-lg p-1 text-muted opacity-60 hover:opacity-100"><X size={14} aria-hidden /></button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!g.archived && (
        <form onSubmit={(e) => { e.preventDefault(); add() }} className="mt-3 flex gap-2">
          <label className="sr-only" htmlFor={`add-${g.id}`}>Add a step</label>
          <input id={`add-${g.id}`} className="field h-10 flex-1 py-0" value={adding} maxLength={160} onChange={(e) => setAdding(e.target.value)} placeholder="Add a step…" />
          <button className="btn btn-ghost btn-sm" disabled={!adding.trim()}><Plus size={16} aria-hidden /> Add</button>
        </form>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {pct === 100
          ? <AskButton prompt={`I finished my goal "${g.title}". What could I work toward next?`} topic="plan">What could come next?</AskButton>
          : <AskButton prompt={`Break my goal "${g.title}" into smaller steps. Steps so far: ${g.steps.map((s) => s.text).join('; ')}.`} topic="plan">Break this goal down</AskButton>}
      </div>
    </motion.li>
  )
}

export default function Goals() {
  const [params, setParams] = useSearchParams()
  const draft = useMemo(() => draftFor(params.get('new')), [params])
  const [editing, setEditing] = useState(!!draft)
  useEffect(() => { if (draft) setEditing(true) }, [draft])
  const goals = useStore((s) => s.goals)
  const active = goals.filter((g) => !g.archived)
  const archived = goals.filter((g) => g.archived)
  const close = () => { setEditing(false); if (params.get('new')) setParams({}, { replace: true }) }

  return (
    <Page title="Goals" description="Small goals with steps you can actually take." palette="rust">
      <div className="space-y-8 px-5 py-8 lg:px-0 lg:py-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Goals</p>
            <h1 className="mt-2 font-condensed text-6xl uppercase leading-[.9] sm:text-7xl">Small steps, <span className="text-accent">real</span> moves.</h1>
          </div>
          {!editing && <button className="btn btn-primary" onClick={() => setEditing(true)}><Plus size={18} aria-hidden /> New goal</button>}
        </header>
        <AnimatePresence>{editing && <Editor key={params.get('new') ?? 'blank'} initial={draft} onDone={close} />}</AnimatePresence>
        {active.length === 0 && !editing ? (
          <EmptyState icon={Target} title="Turn your vision into your first goal" body="Goals here are about exploring, not exams. Try “Find out if I’d enjoy coding” with three small steps." action={<button className="btn btn-primary btn-sm" onClick={() => setEditing(true)}>Create a goal</button>} />
        ) : (
          <ul className="space-y-5">{active.map((g) => <GoalCard key={g.id} g={g} />)}</ul>
        )}
        {archived.length > 0 && (
          <details className="rounded-2xl border-2 border-ink/10 p-4">
            <summary className="cursor-pointer font-semibold">Archived ({archived.length})</summary>
            <ul className="mt-4 space-y-4">{archived.map((g) => <GoalCard key={g.id} g={g} />)}</ul>
          </details>
        )}
        <p className="text-sm text-muted">Changed direction? That’s part of it. Archive a goal any time — nothing is lost.</p>
      </div>
    </Page>
  )
}
