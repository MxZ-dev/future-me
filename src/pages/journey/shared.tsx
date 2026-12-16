import { useEffect, useRef, useState } from 'react'
import { actions, getState, useStore, type Goal, type Mood } from '../../lib/store'
import { motion } from 'motion/react'
import { animate } from 'animejs'
import { Check } from 'lucide-react'
import { play } from '../../lib/sound'
import { cx, toast } from '../../components/ui'
import { Pause, Play } from 'lucide-react'
import { MOODS } from '../../components/SoundToggle'
import { startAmbient, stopAmbient, ambientPlaying } from '../../lib/sound'
export const PROMPTS = [
  'What’s one thing you did this week where time seemed to fly?',
  'What’s something you’re curious about that nobody asked you to learn?',
  'When did you last help someone? What did you actually do?',
  'Which mission or career surprised you — and why?',
  'What would you try if you knew you couldn’t get it wrong?',
  'What’s a problem around you that you wish someone would fix?',
  'What do people often ask you for help with?',
  'What did you change your mind about recently?',
  'Which part of school feels most like “you”?',
  'Imagine a normal Tuesday ten years from now. What are you doing at 11am?',
]
export const promptOfDay = () => PROMPTS[Math.floor(Date.now() / 86400000) % PROMPTS.length]!

export function Ring({ value, size = 56, stroke = 6, label }: { value: number; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label ?? `${Math.round(value)}% complete`} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--soft)" strokeWidth={stroke} />
      <defs><linearGradient id={`ring-${size}`}><stop offset="0" stopColor="#6c4bff" /><stop offset="1" stopColor="#ff7a3d" /></linearGradient></defs>
      <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#ring-${size})`} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c}
        initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - value / 100) }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} />
    </svg>
  )
}

/** Toggle a goal step with a small celebration; logs to the streak. */
export function toggleStep(goal: Goal, stepId: string) {
  const fresh = getState().goals.find((g) => g.id === goal.id) ?? goal
  const steps = fresh.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s))
  const step = steps.find((s) => s.id === stepId)
  actions.upsert('goals', { ...fresh, steps })
  if (step?.done) {
    actions.log('goal', `${goal.id}:${stepId}`)
    const all = steps.every((s) => s.done)
    play(all ? 'milestone' : 'complete')
    toast(all ? `Goal complete: ${goal.title}` : 'Step done')
    if (all) void import('../../components/fx/confetti').then((m) => m.confetti())
  }
}

export function StepCheck({ done, onToggle, label }: { done: boolean; onToggle: () => void; label: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  return (
    <button type="button" role="checkbox" aria-checked={done} aria-label={label}
      onClick={() => { onToggle(); if (!done && ref.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) animate(ref.current, { scale: [0.4, 1.2, 1], duration: 500, ease: 'outBack' }) }}
      className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-xl border-2 border-ink transition-all active:scale-90', done ? 'bg-lime text-night' : 'bg-surface hover:bg-soft')}>
      <span ref={ref} className="grid place-items-center">{done && <Check size={16} strokeWidth={3} aria-hidden />}</span>
    </button>
  )
}

export function SectionTitle({ kicker, children, action }: { kicker?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        {kicker && <p className="eyebrow text-[11px]">{kicker}</p>}
        <h2 className="mt-1 font-wide text-xl font-[800] tracking-[-.02em]">{children}</h2>
      </div>
      {action}
    </div>
  )
}

/* ---------- Ambient moods for reflective pages (silent unless the user chooses) ---------- */

export function AmbientPicker() {
  const sound = useStore((s) => s.settings.sound)
  const mood = useStore((s) => s.settings.mood)
  const [on, setOn] = useState(ambientPlaying())
  useEffect(() => () => { stopAmbient() }, [])
  const choose = (m: Mood) => {
    actions.setSettings({ mood: m })
    if (!sound) actions.setSettings({ sound: true })
    setTimeout(() => { startAmbient(m); setOn(true) }, 0)
  }
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Ambient sound">
      <span className="text-sm text-muted">Background:</span>
      {MOODS.map((m) => (
        <button key={m.id} type="button" aria-pressed={on && mood === m.id} title={m.hint} onClick={() => (on && mood === m.id ? (stopAmbient(), setOn(false)) : choose(m.id))} className={cx('chip', on && mood === m.id && 'chip-on')}>
          <m.icon size={14} aria-hidden /> {m.label}
        </button>
      ))}
      {on && <button type="button" onClick={() => { stopAmbient(); setOn(false) }} className="chip" aria-label="Stop ambient sound"><Pause size={14} aria-hidden /> Stop</button>}
      {!on && !sound && <span className="inline-flex items-center gap-1 text-xs text-muted"><Play size={12} aria-hidden /> Off by default — tap a mood to play</span>}
    </div>
  )
}
