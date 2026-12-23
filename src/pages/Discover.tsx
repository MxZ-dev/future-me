import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, Reorder } from 'motion/react'
import { ArrowLeft, ArrowRight, ChevronUp, ChevronDown, GripVertical, RotateCcw, Heart, Check, Hammer, Lightbulb, Palette, HeartHandshake, Megaphone, ListChecks, CornerDownLeft } from 'lucide-react'
import { Page, cx, toast } from '../components/ui'
import Sky from '../components/Sky'
import PageHead from '../components/PageHead'
import Reel from '../components/three/Reel'
import { confetti, EASE } from '../components/fx'
import { COUNTRIES } from '../components/CountryPicker'
import { CATEGORIES } from '../data/categories'
import { QUESTION_BY_ID, SUBJECTS, LIFE_CHECK, STUDY_LENGTH, type Question } from '../data/questions'
import { computeProfile, drawQuestions, RIASEC_INFO, VALUE_LABEL, type Context } from '../data/scoring'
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
    <Page title="Discover yourself" description="A short set of scenarios — different every time — that maps your interests, values and strengths to careers worth exploring.">
      <PageHead title="Who are you *becoming?*" lead="About 30 quick moments: festivals, broken gadgets, group projects, free afternoons. No right answers, just patterns in what you choose." aside={<Reel className="h-[300px] lg:h-[440px]" />}>
        <div className="mt-g4 flex flex-wrap gap-2">
          {open ? (
            <>
              <button className="btn btn-lg btn-primary" onClick={() => setId(open.id)}>Continue where you left off <ArrowRight size={20} aria-hidden /></button>
              <button className="btn btn-lg btn-ghost" onClick={() => { actions.remove('attempts', open.id); start() }}><RotateCcw size={16} aria-hidden /> Start fresh</button>
            </>
          ) : (
            <button className="btn btn-lg btn-primary" onClick={start}>{attempts.length ? 'Take it again, new questions' : 'Start'} <ArrowRight size={20} aria-hidden /></button>
          )}
        </div>
        {attempts.some((a) => a.finished) && <p className="mt-g2"><Link to="/profile" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">See your latest profile</Link></p>}
      </PageHead>
      <section className="border-y border-line" aria-label="How the quiz works">
        <ul className="mx-auto grid max-w-[1440px] gap-g3 px-5 py-g4 sm:px-10 md:grid-cols-3 md:gap-g4">
          {[['About 10 minutes', 'It saves as you go, so leave and come back any time.'], ['Different every time', 'Drawn from a big bank, so retakes feel fresh.'], ['Suggestions, not predictions', 'Results point to things worth exploring. You decide.']].map(([t, b]) => <li key={t}><p className="text-2xl font-semibold tracking-[-.045em]">{t}</p><p>{b}</p></li>)}
        </ul>
      </section>
      <section className="mx-auto max-w-[1440px] px-5 pt-g6 sm:px-10" aria-labelledby="types-h">
        <h2 id="types-h" className="display text-4xl sm:text-6xl">Six types. You’re a mix.</h2>
        <ul className="mt-g3 grid gap-x-g4 sm:grid-cols-2 lg:grid-cols-3">
          {TYPES.map((t) => <li key={t.l} className="group flex gap-g2 border-t border-line py-g3"><t.icon size={34} strokeWidth={2.2} aria-hidden className="mt-1 shrink-0 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-125" /><div><h3 className="text-2xl font-semibold tracking-[-.045em]">{RIASEC_INFO[t.l].name}</h3><p className="text-muted">{RIASEC_INFO[t.l].blurb}</p></div></li>)}
        </ul>
      </section>
    </Page>
  )
}

const TYPES = [
  { l: 'R', icon: Hammer }, { l: 'I', icon: Lightbulb }, { l: 'A', icon: Palette },
  { l: 'S', icon: HeartHandshake }, { l: 'E', icon: Megaphone }, { l: 'C', icon: ListChecks },
] as const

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
    if (step + 1 >= total) return finish()
    go(step + 1)
    const done = step + 1 - CONTEXT_STEPS.length
    if (done > 0 && done % 6 === 0) {
      const a = current()
      const r = computeProfile(a.answers, a.context as Context, [])
      const lead = r.top[0]
      toast(lead ? `Checkpoint: you’re leaning ${RIASEC_INFO[lead].name}. Keep going!` : 'Checkpoint reached. Keep going!')
    }
  }
  const finish = () => {
    const a = current()
    const result = computeProfile(a.answers, a.context as Context, getState().missions)
    actions.upsert('attempts', { ...a, result, finished: true })
    const c = a.context as Ctx
    if (c.ageBand) actions.setSettings({ ageBand: c.ageBand as AgeBand })
    actions.log('quiz', attempt.id)
    play('complete')
    confetti()
    onDone(attempt.id)
  }

  useEffect(() => { window.scrollTo({ top: 0 }) }, [step])
  const scope = useRef<HTMLDivElement>(null)
  useQuizKeys(scope)
  const pct = Math.round((step / total) * 100)

  return (
    <Page title="Discover — in progress">
      <Sky className="mx-2 -mt-[68px] min-h-[calc(100svh-16px)] rounded-[32px] pt-[80px]" bank="h-[70px] sm:h-[110px]" sun={false}>
      <div className="sticky top-[78px] z-20 px-2">
        <div className="day mx-auto flex h-14 max-w-4xl items-center gap-g2 rounded-full bg-bg px-3 text-ink shadow-[0_12px_26px_-18px_rgb(6_19_31/.6)] sm:px-5">
          <button className="btn btn-sm btn-ghost px-2" disabled={step === 0} onClick={() => go(step - 1)}><ArrowLeft size={18} aria-hidden /> Back</button>
          <div className="relative h-11 flex-1" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step} aria-label="Progress">
            <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-line" />
            <motion.span className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-lc" animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
            <motion.span aria-hidden className="absolute top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_18px_5px_rgb(255_214_70/.7)]" style={{ background: 'radial-gradient(circle at 40% 36%, #fffbe0, #ffe45c 55%, #ffc62b)' }} animate={{ left: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
          </div>
          <span className="min-w-[3.6rem] text-right font-bold tabular">{step + 1} of {total}</span>
        </div>
      </div>

      <div ref={scope} className="relative z-[3] mx-auto max-w-4xl px-5 pb-[110px] pt-g4 sm:pb-[150px] sm:pt-g5">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div key={step} custom={dir} initial={{ opacity: 0, x: 90 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -90 * dir }} transition={{ duration: 0.35, ease: EASE }}>
            {isCtx ? (
              <ContextStep kind={CONTEXT_STEPS[step]!} ctx={ctx} save={(c) => save({ context: c })} next={next} />
            ) : q ? (
              <QuestionStep q={q} value={attempt.answers[q.id]} onAnswer={(v) => save({ answers: { [q.id]: v } })} next={next} last={step + 1 >= total} />
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
      </Sky>
    </Page>
  )
}

function Title({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <>
      <h1 className="display text-4xl sm:text-6xl">{children}</h1>
      {hint && <p className="mt-g2 max-w-2xl text-lg text-muted">{hint}</p>}
    </>
  )
}
function NextBtn({ onClick, disabled, label = 'Next', skip }: { onClick: () => void; disabled?: boolean; label?: string; skip?: () => void }) {
  return (
    <div className="mt-g4 flex flex-wrap items-center gap-g2">
      <button className="btn btn-lg btn-primary" disabled={disabled} onClick={onClick} data-next>{label} <ArrowRight size={20} aria-hidden /></button>
      {skip && <button className="btn btn-ghost" onClick={skip}>Skip</button>}
      <span className="ml-auto hidden items-center gap-1.5 text-sm text-muted sm:flex" aria-hidden>Keys <kbd className="rounded border border-line bg-surface px-1.5 font-mono">1–9</kbd> to pick · <kbd className="inline-flex items-center rounded border border-line bg-surface px-1.5 font-mono"><CornerDownLeft size={11} /></kbd> next</span>
    </div>
  )
}
function Choice({ on, onClick, children, role = 'radio' }: { on: boolean; onClick: () => void; children: React.ReactNode; role?: 'radio' | 'checkbox' }) {
  return (
    <motion.button type="button" role={role} aria-checked={on} onClick={onClick} data-choice
      whileTap={{ scale: 0.97 }} animate={on ? { scale: [1, 1.03, 1] } : { scale: 1 }} transition={{ duration: 0.3 }}
      className={cx('flex min-h-[68px] w-full items-center gap-g2 rounded-md border p-g2 pr-g3 text-left font-semibold transition-colors duration-150', on ? 'border-sign bg-sign text-night' : 'border-edge bg-surface hover:border-ink hover:bg-soft')}>
      <span className={cx('grid h-8 w-8 shrink-0 place-items-center border-2 transition-colors', role === 'radio' ? 'rounded-full' : 'rounded-md', on ? 'border-night bg-night text-white' : 'border-edge')}>{on ? <Check size={16} strokeWidth={3} aria-hidden /> : null}</span>
      <span className="flex-1 text-[1.05rem]">{children}</span>
    </motion.button>
  )
}

/** Number keys pick the n-th choice; Enter presses Next. */
function useQuizKeys(scope: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || e.metaKey || e.ctrlKey || e.altKey) return
      const root = scope.current; if (!root) return
      if (/^[1-9]$/.test(e.key)) {
        const btn = root.querySelectorAll<HTMLButtonElement>('[data-choice]')[Number(e.key) - 1]
        if (btn) { e.preventDefault(); btn.click(); btn.focus() }
      } else if (e.key === 'Enter' && !(t instanceof HTMLButtonElement)) {
        const n = root.querySelector<HTMLButtonElement>('[data-next]')
        if (n && !n.disabled) { e.preventDefault(); n.click() }
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [scope])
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
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex gap-3 rounded-md border border-edge bg-tint p-5">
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
      <input type="range" min={0} max={100} step={5} value={value} onChange={(e) => onChange(Number(e.target.value))} className="fm-range mt-2 w-full" style={{ ['--v' as string]: `${value}%` }} />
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
                {i === 1 && <span className="grid h-12 w-12 place-items-center self-center justify-self-center rounded-full bg-soft font-bold" aria-hidden>or</span>}
                <motion.button type="button" role="radio" aria-checked={value === o.id} onClick={() => { onAnswer(o.id) }} data-choice
                  whileTap={{ scale: 0.96 }}
                  className={cx('min-h-52 rounded-lg p-g3 text-left text-2xl font-semibold leading-tight tracking-[-.045em] transition-colors sm:p-g4', value === o.id ? 'bg-sign text-night' : 'bg-soft text-ink hover:bg-line')}>
                  {o.label}
                </motion.button>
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
          <div className="mt-g5 grid grid-cols-2 gap-4 text-lg font-bold">
            <p className={cx('transition-opacity', v > 60 && 'opacity-40')}>{q.left.label}</p>
            <p className={cx('text-right transition-opacity', v < 40 && 'opacity-40')}>{q.right.label}</p>
          </div>
          <input type="range" min={0} max={100} step={5} value={v} aria-label={`${q.left.label} or ${q.right.label}`} aria-valuetext={v < 40 ? q.left.label : v > 60 ? q.right.label : 'Somewhere in between'}
            onChange={(e) => onAnswer(Number(e.target.value))} className="fm-range mt-g2 w-full" style={{ ['--v' as string]: `${v}%` }} />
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
          <p className="mt-2 text-sm text-muted">Please don't include your name, school or anything personal.</p>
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
            <Reorder.Item key={id} value={id} className="flex cursor-grab items-center gap-3 rounded-md border border-edge bg-surface p-3 active:cursor-grabbing active:border-ink active:bg-soft">
              <motion.span layout className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-edge bg-primary font-semibold text-on-primary">{i + 1}</motion.span>
              <GripVertical size={18} aria-hidden className="shrink-0 text-muted" />
              <span className="flex-1 font-semibold">{o.label}</span>
              <span className="flex gap-1">
                <button type="button" aria-label={`Move “${o.label}” up`} disabled={i === 0} onClick={() => move(i, -1)} className="rounded-md p-1.5 hover:bg-soft disabled:opacity-30"><ChevronUp size={18} aria-hidden /></button>
                <button type="button" aria-label={`Move “${o.label}” down`} disabled={i === order.length - 1} onClick={() => move(i, 1)} className="rounded-md p-1.5 hover:bg-soft disabled:opacity-30"><ChevronDown size={18} aria-hidden /></button>
              </span>
            </Reorder.Item>
          )
        })}
      </Reorder.Group>
      <NextBtn onClick={() => { if (!value) onAnswer(order); next() }} label={label} />
    </div>
  )
}
