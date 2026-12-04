import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, Reorder } from 'motion/react'
import { ArrowLeft, ArrowRight, ChevronUp, ChevronDown, GripVertical, RotateCcw, Sparkles, Clock, ShieldCheck, Heart, Check } from 'lucide-react'
import { Page, cx } from '../components/ui'
import { COUNTRIES } from '../components/CountryPicker'
import { CATEGORIES } from '../data/categories'
import { QUESTION_BY_ID, SUBJECTS, LIFE_CHECK, STUDY_LENGTH, type Question } from '../data/questions'
import { computeProfile, drawQuestions, VALUE_LABEL, type Context } from '../data/scoring'
import { SKILLS, VALUES, type Skill, type Value } from '../data/types'
import { newSeed } from '../lib/rng'
import { actions, CURRENCY_OF, getState, useStore, type AgeBand, type CountryCode, type QuizAttempt } from '../lib/store'
import { play } from '../lib/sound'

type Ctx = Context & { _step?: number }
const CONTEXT_STEPS = ['age', 'country', 'values', 'parents', 'subjects', 'skills', 'study', 'life'] as const
type CtxStep = (typeof CONTEXT_STEPS)[number]
const AGES: { id: AgeBand; label: string }[] = [{ id: '10-12', label: '10–12' }, { id: '13-15', label: '13–15' }, { id: '16-18', label: '16–18' }, { id: '18+', label: '18+' }]

export default function Discover() {
  const navigate = useNavigate()
  const attempts = useStore((s) => s.attempts)
  const open = attempts.find((a) => !a.finished)
  const [id, setId] = useState<string | null>(null)
  const attempt = attempts.find((a) => a.id === id)

  const start = () => {
    const seen = new Set(getState().attempts.flatMap((a) => a.questionIds))
    const seed = newSeed()
    const s = getState().settings
    const a = actions.upsert('attempts', { seed, questionIds: drawQuestions(seed, seen), answers: {}, context: { country: s.country, ageBand: s.ageBand, _step: 0 }, finished: false })
    setId(a.id)
  }

  if (attempt && !attempt.finished) return <Runner key={attempt.id} attempt={attempt} onDone={(aid) => navigate(`/profile/${aid}`)} />

  return (
    <Page title="Discover yourself" description="A short set of scenarios — different every time — that maps your interests, values and strengths to careers worth exploring." palette="violet">
      <section className="relative overflow-hidden">
        <div className="orb absolute -left-32 top-10 h-96 w-96 opacity-60" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:py-24 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">Discover</p>
            <h1 className="mt-3 font-display text-6xl font-[900] leading-[.9] tracking-[-.04em] sm:text-8xl">Who are you <em className="font-[400] text-primary">becoming?</em></h1>
            <p className="mt-6 max-w-xl text-lg text-muted">About 30 quick moments — festivals, broken gadgets, group projects, free afternoons. No right answers, no grades. Just patterns in what you choose.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {open ? (
                <>
                  <button className="btn btn-primary" onClick={() => setId(open.id)}>Continue where you left off <ArrowRight size={18} aria-hidden /></button>
                  <button className="btn btn-ghost" onClick={() => { actions.remove('attempts', open.id); start() }}><RotateCcw size={16} aria-hidden /> Start fresh</button>
                </>
              ) : (
                <button className="btn btn-primary" onClick={start}>{attempts.length ? 'Take it again — new questions' : 'Start'} <ArrowRight size={18} aria-hidden /></button>
              )}
            </div>
            {attempts.some((a) => a.finished) && <p className="mt-4 text-sm"><Link to="/profile" className="font-semibold text-primary underline underline-offset-4">See your latest profile</Link></p>}
          </div>
          <ul className="space-y-3">
            {[
              [Clock, 'About 7–10 minutes', 'Your progress saves automatically — leave and come back any time.'],
              [Sparkles, 'Different every time', 'Questions are drawn from a large bank, so retakes feel fresh.'],
              [ShieldCheck, 'Suggestions, not predictions', 'Results point you to things worth exploring. You decide what fits.'],
            ].map(([I, t, b], i) => {
              const Icon = I as typeof Clock
              return (
                <motion.li key={t as string} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.1 }} className="card flex gap-4 p-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-tint"><Icon size={20} aria-hidden /></span>
                  <span><span className="block font-grotesk font-bold">{t as string}</span><span className="text-sm text-muted">{b as string}</span></span>
                </motion.li>
              )
            })}
          </ul>
        </div>
      </section>
    </Page>
  )
}

/* ================= Runner ================= */

function Runner({ attempt, onDone }: { attempt: QuizAttempt; onDone: (id: string) => void }) {
  const ctx = attempt.context as Ctx
  const step = ctx._step ?? 0
  const total = CONTEXT_STEPS.length + attempt.questionIds.length
  const [dir, setDir] = useState(1)
  const isCtx = step < CONTEXT_STEPS.length
  const q = isCtx ? undefined : QUESTION_BY_ID.get(attempt.questionIds[step - CONTEXT_STEPS.length]!)

  // Always read the latest copy so two saves in one click don't overwrite each other.
  const current = () => getState().attempts.find((a) => a.id === attempt.id) ?? attempt
  const save = (patch: { context?: Partial<Ctx>; answers?: Record<string, unknown> }) => {
    const a = current()
    actions.upsert('attempts', { ...a, context: { ...a.context, ...patch.context }, answers: { ...a.answers, ...patch.answers } })
  }
  const go = (to: number) => { setDir(to > step ? 1 : -1); save({ context: { _step: to } }) }
  const next = () => {
    play('select')
    if (step + 1 >= total) finish()
    else go(step + 1)
  }
  const finish = () => {
    const a = current()
    const result = computeProfile(a.answers, a.context as Context, getState().missions)
    actions.upsert('attempts', { ...a, result, finished: true })
    const c = a.context as Ctx
    if (c.ageBand) actions.setSettings({ ageBand: c.ageBand as AgeBand })
    actions.log('quiz', attempt.id)
    play('complete')
    onDone(attempt.id)
  }

  useEffect(() => { window.scrollTo({ top: 0 }) }, [step])
  const pct = Math.round((step / total) * 100)

  return (
    <Page title="Discover — in progress" palette="violet">
      <div className="sticky top-16 z-20 border-b-2 border-ink bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-4 px-5 py-3">
          <button className="btn btn-sm btn-ghost" disabled={step === 0} onClick={() => go(step - 1)}><ArrowLeft size={16} aria-hidden /> Back</button>
          <div className="flex-1">
            <div className="h-2.5 overflow-hidden rounded-full bg-soft" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step} aria-label="Progress">
              <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
            </div>
          </div>
          <span className="font-mono text-xs text-muted tabular">{step + 1}/{total}</span>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
        <p className="font-mono text-[11px] uppercase tracking-[.2em] text-muted">{isCtx ? 'About you' : 'Scenario'} · saved automatically</p>
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div key={step} custom={dir} initial={{ opacity: 0, x: 40 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 * dir }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}>
            {isCtx ? (
              <ContextStep kind={CONTEXT_STEPS[step]!} ctx={ctx} save={(c) => save({ context: c })} next={next} />
            ) : q ? (
              <QuestionStep q={q} value={attempt.answers[q.id]} onAnswer={(v) => save({ answers: { [q.id]: v } })} next={next} last={step + 1 >= total} />
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </Page>
  )
}

function Title({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <>
      <h1 className="mt-3 font-display text-3xl font-[800] leading-tight tracking-[-.02em] sm:text-5xl">{children}</h1>
      {hint && <p className="mt-3 text-muted">{hint}</p>}
    </>
  )
}
function NextBtn({ onClick, disabled, label = 'Next', skip }: { onClick: () => void; disabled?: boolean; label?: string; skip?: () => void }) {
  return (
    <div className="mt-10 flex flex-wrap items-center gap-3">
      <button className="btn btn-primary" disabled={disabled} onClick={onClick}>{label} <ArrowRight size={18} aria-hidden /></button>
      {skip && <button className="btn btn-ghost" onClick={skip}>Skip</button>}
    </div>
  )
}
function Choice({ on, onClick, children, role = 'radio' }: { on: boolean; onClick: () => void; children: React.ReactNode; role?: 'radio' | 'checkbox' }) {
  return (
    <button type="button" role={role} aria-checked={on} onClick={onClick}
      className={cx('flex w-full items-center gap-3 rounded-2xl border-2 border-ink p-4 text-left font-semibold transition-all', on ? 'bg-primary text-on-primary shadow-[4px_4px_0_var(--ink)]' : 'bg-surface hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--ink)]')}>
      <span className={cx('grid h-6 w-6 shrink-0 place-items-center border-2 border-current', role === 'radio' ? 'rounded-full' : 'rounded-md')}>{on && <Check size={14} strokeWidth={3} aria-hidden />}</span>
      <span className="flex-1">{children}</span>
    </button>
  )
}

/* ---------- Fixed context steps ---------- */
function ContextStep({ kind, ctx, save, next }: { kind: CtxStep; ctx: Ctx; save: (c: Partial<Ctx>) => void; next: () => void }) {
  const toggle = <T,>(list: T[] | undefined, v: T, max = 99) => { const l = list ?? []; return l.includes(v) ? l.filter((x) => x !== v) : l.length >= max ? l : [...l, v] }
  switch (kind) {
    case 'age':
      return (
        <div>
          <Title hint="So we can keep things age-appropriate. We only store the range, never your birthday.">How old are you?</Title>
          <div role="radiogroup" aria-label="Age range" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {AGES.map((a) => <Choice key={a.id} on={ctx.ageBand === a.id} onClick={() => save({ ageBand: a.id })}>{a.label}</Choice>)}
          </div>
          <NextBtn onClick={next} disabled={!ctx.ageBand} />
        </div>
      )
    case 'country':
      return (
        <div>
          <Title hint="Used for exams, universities and salaries. You can change it later.">Where do you live or study?</Title>
          <div role="radiogroup" aria-label="Country" className="mt-8 grid gap-3 sm:grid-cols-2">
            {COUNTRIES.map((c) => <Choice key={c.code} on={ctx.country === c.code} onClick={() => { save({ country: c.code }); actions.setSettings({ country: c.code as CountryCode, currency: CURRENCY_OF[c.code] }) }}>{c.name}</Choice>)}
          </div>
          <p className="mt-3 text-sm text-muted">Somewhere else? Pick the closest — more countries are coming.</p>
          <NextBtn onClick={next} disabled={!ctx.country} />
        </div>
      )
    case 'values':
      return (
        <div>
          <Title hint="Pick up to three. There are no wrong answers.">What would make a job feel worth it to you?</Title>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {VALUES.map((v) => <Choice key={v} role="checkbox" on={!!ctx.values?.includes(v)} onClick={() => save({ values: toggle<Value>(ctx.values, v, 3) })}>{VALUE_LABEL[v]}</Choice>)}
          </div>
          <Slider label="How important is a high income to you?" left="Not very" right="Very" value={ctx.income ?? 50} onChange={(income) => save({ income })} />
          <NextBtn onClick={next} disabled={!ctx.values?.length} />
        </div>
      )
    case 'parents':
      return (
        <div>
          <Title hint="Lots of families have hopes for their children's careers. It's fine either way — this just helps us balance suggestions.">Do your parents or family hope you'll go into a particular field?</Title>
          <label className="mt-8 block">
            <span className="label">Their hope (if any)</span>
            <select className="field" value={ctx.parentsField ?? ''} onChange={(e) => save({ parentsField: e.target.value })}>
              <option value="">Choose…</option>
              <option value="none">No particular field</option>
              <option value="unsure">I'm not sure</option>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          {ctx.parentsField && !['none', 'unsure'].includes(ctx.parentsField) && (
            <Slider label="How much do you want that to shape your suggestions?" left="Not at all" right="A lot" value={ctx.parentsWeight ?? 30} onChange={(parentsWeight) => save({ parentsWeight })} />
          )}
          <NextBtn onClick={next} disabled={!ctx.parentsField} />
        </div>
      )
    case 'subjects':
      return (
        <div>
          <Title hint="Pick any you genuinely enjoy — not just the ones you're good at.">Which school subjects do you enjoy?</Title>
          <div className="mt-8 flex flex-wrap gap-2">
            {SUBJECTS.map((s) => <button key={s.id} type="button" aria-pressed={!!ctx.subjects?.includes(s.id)} onClick={() => save({ subjects: toggle(ctx.subjects, s.id) })} className={cx('chip h-11 px-4 text-base', ctx.subjects?.includes(s.id) && 'chip-on')}>{s.label}</button>)}
          </div>
          <NextBtn onClick={next} skip={next} disabled={!ctx.subjects?.length} />
        </div>
      )
    case 'skills':
      return (
        <div>
          <Title hint="Up to five. Think about what friends or teachers say you're good at.">What are you already good at?</Title>
          <div className="mt-8 flex flex-wrap gap-2">
            {SKILLS.map((s) => <button key={s} type="button" aria-pressed={!!ctx.skills?.includes(s)} onClick={() => save({ skills: toggle<Skill>(ctx.skills, s, 5) })} className={cx('chip h-11 px-4 text-base', ctx.skills?.includes(s) && 'chip-on')}>{s}</button>)}
          </div>
          <NextBtn onClick={next} skip={next} disabled={!ctx.skills?.length} />
        </div>
      )
    case 'study':
      return (
        <div>
          <Title>How do you feel about studying after school?</Title>
          <div role="radiogroup" className="mt-8 space-y-3">
            {STUDY_LENGTH.map((s) => <Choice key={s.id} on={ctx.studyLength === s.id} onClick={() => save({ studyLength: s.id })}>{s.label}</Choice>)}
          </div>
          <NextBtn onClick={next} disabled={!ctx.studyLength} />
        </div>
      )
    case 'life':
      return (
        <div>
          <Title hint="Totally optional. It only changes how gently we pace suggestions — it isn't scored.">Last one before the scenarios: how's life going lately?</Title>
          <div role="radiogroup" className="mt-8 grid gap-3 sm:grid-cols-2">
            {LIFE_CHECK.map((l) => <Choice key={l.id} on={ctx.life === l.id} onClick={() => save({ life: l.id })}>{l.label}</Choice>)}
          </div>
          {ctx.life === 'hard' && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex gap-3 rounded-2xl border-2 border-ink bg-tint p-5">
              <Heart size={22} aria-hidden className="mt-0.5 shrink-0 text-primary" />
              <p>Thanks for being honest. Hard times are real, and you don't have to figure everything out right now. Talking to someone you trust — a parent, teacher or school counsellor — can really help. If you ever feel unsafe, contact a local helpline or emergency services straight away.</p>
            </motion.div>
          )}
          <NextBtn onClick={next} skip={() => { save({ life: 'skip' }); next() }} label="On to the scenarios" disabled={!ctx.life} />
        </div>
      )
  }
}

function Slider({ label, left, right, value, onChange }: { label: string; left: string; right: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="mt-8 block">
      <span className="label">{label}</span>
      <input type="range" min={0} max={100} step={5} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--primary)]" />
      <span className="mt-1 flex justify-between text-sm text-muted"><span>{left}</span><span>{right}</span></span>
    </label>
  )
}

/* ---------- Scenario questions ---------- */
function QuestionStep({ q, value, onAnswer, next, last }: { q: Question; value: unknown; onAnswer: (v: unknown) => void; next: () => void; last: boolean }) {
  const label = last ? 'See my profile' : 'Next'
  switch (q.type) {
    case 'pick':
      return (
        <div>
          <Title hint={q.hint}>{q.prompt}</Title>
          <div role="radiogroup" className="mt-8 grid gap-3 sm:grid-cols-2">
            {q.options.map((o) => <Choice key={o.id} on={value === o.id} onClick={() => onAnswer(o.id)}>{o.label}</Choice>)}
          </div>
          <NextBtn onClick={next} disabled={value == null} label={label} />
        </div>
      )
    case 'duo':
      return (
        <div>
          <Title hint={q.hint ?? 'Go with your gut.'}>{q.prompt}</Title>
          <div role="radiogroup" className="mt-8 grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
            {q.options.map((o, i) => (
              <div key={o.id} className="contents">
                {i === 1 && <span className="grid place-items-center font-display text-2xl italic text-muted" aria-hidden>or</span>}
                <button type="button" role="radio" aria-checked={value === o.id} onClick={() => { onAnswer(o.id) }}
                  className={cx('min-h-32 rounded-[22px] border-2 border-ink p-6 text-left font-grotesk text-xl font-bold transition-all', value === o.id ? 'bg-primary text-on-primary shadow-[6px_6px_0_var(--ink)]' : 'bg-surface hover:-translate-y-1 hover:shadow-[6px_6px_0_var(--ink)]')}>
                  {o.label}
                </button>
              </div>
            ))}
          </div>
          <NextBtn onClick={next} disabled={value == null} label={label} />
        </div>
      )
    case 'slider': {
      const v = typeof value === 'number' ? value : 50
      return (
        <div>
          <Title hint={q.hint ?? 'Slide towards whichever side feels more like you.'}>{q.prompt}</Title>
          <div className="mt-10 grid grid-cols-2 gap-4 font-grotesk text-lg font-bold">
            <p className={cx('transition-opacity', v > 60 && 'opacity-40')}>{q.left.label}</p>
            <p className={cx('text-right transition-opacity', v < 40 && 'opacity-40')}>{q.right.label}</p>
          </div>
          <input type="range" min={0} max={100} step={5} value={v} aria-label={`${q.left.label} or ${q.right.label}`} aria-valuetext={v < 40 ? q.left.label : v > 60 ? q.right.label : 'Somewhere in between'}
            onChange={(e) => onAnswer(Number(e.target.value))} className="mt-4 w-full accent-[var(--primary)]" />
          <NextBtn onClick={() => { if (value == null) onAnswer(50); next() }} label={label} />
        </div>
      )
    }
    case 'rank':
      return <RankQ q={q} value={value as string[] | undefined} onAnswer={onAnswer} next={next} label={label} />
    case 'text':
      return (
        <div>
          <Title hint="A sentence or two is plenty. This helps nudge suggestions — no one grades it.">{q.prompt}</Title>
          <textarea className="field mt-8 min-h-36 text-lg" maxLength={400} placeholder={q.placeholder} value={typeof value === 'string' ? value : ''} onChange={(e) => onAnswer(e.target.value)} />
          <p className="mt-2 text-xs text-muted">Please don't include your name, school or anything personal.</p>
          <NextBtn onClick={next} skip={next} label={label} disabled={typeof value !== 'string' || value.trim().length < 3} />
        </div>
      )
  }
}

function RankQ({ q, value, onAnswer, next, label }: { q: Extract<Question, { type: 'rank' }>; value?: string[]; onAnswer: (v: unknown) => void; next: () => void; label: string }) {
  const initial = useMemo(() => value && value.length === q.options.length ? value : q.options.map((o) => o.id), [q, value])
  const [order, setOrder] = useState(initial)
  const move = (i: number, d: number) => { const n = [...order]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j]!, n[i]!]; setOrder(n); onAnswer(n) }
  return (
    <div>
      <Title hint={q.hint}>{q.prompt}</Title>
      <Reorder.Group axis="y" values={order} onReorder={(n) => { setOrder(n); onAnswer(n) }} className="mt-8 space-y-3">
        {order.map((id, i) => {
          const o = q.options.find((x) => x.id === id)!
          return (
            <Reorder.Item key={id} value={id} className="flex cursor-grab items-center gap-3 rounded-2xl border-2 border-ink bg-surface p-3 active:cursor-grabbing active:shadow-[6px_6px_0_var(--ink)]">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary font-mono font-bold text-on-primary">{i + 1}</span>
              <GripVertical size={18} aria-hidden className="shrink-0 text-muted" />
              <span className="flex-1 font-semibold">{o.label}</span>
              <span className="flex gap-1">
                <button type="button" aria-label={`Move “${o.label}” up`} disabled={i === 0} onClick={() => move(i, -1)} className="rounded-lg p-1.5 hover:bg-soft disabled:opacity-30"><ChevronUp size={18} aria-hidden /></button>
                <button type="button" aria-label={`Move “${o.label}” down`} disabled={i === order.length - 1} onClick={() => move(i, 1)} className="rounded-lg p-1.5 hover:bg-soft disabled:opacity-30"><ChevronDown size={18} aria-hidden /></button>
              </span>
            </Reorder.Item>
          )
        })}
      </Reorder.Group>
      <NextBtn onClick={() => { if (!value) onAnswer(order); next() }} label={label} />
    </div>
  )
}
