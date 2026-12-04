import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Check, Target } from 'lucide-react'
import { Page, cx, toast } from '../../components/ui'
import { AskButton } from '../../components/Companion'
import { actions, useStore } from '../../lib/store'
import { play } from '../../lib/sound'
import { AmbientPicker } from './shared'

const WORDS = ['Curious', 'Creative', 'Calm', 'Brave', 'Helpful', 'Independent', 'Inventive', 'Kind', 'Confident', 'Adventurous', 'Organised', 'Respected', 'Free', 'Skilled', 'Healthy', 'Connected', 'Thoughtful', 'Ambitious']
const STARTERS = ['In a few years, I’d love to be someone who…', 'On a normal day in my future, I…', 'People come to me when they need…', 'I want my work to make…']

export default function Vision() {
  const saved = useStore((s) => s.settings.vision ?? '')
  const words = useStore((s) => s.settings.visionWords ?? [])
  const [text, setText] = useState(saved)
  useEffect(() => setText(saved), [saved])
  const dirty = text.trim() !== saved.trim()
  const save = () => { actions.setSettings({ vision: text.trim().slice(0, 1200) }); actions.log('reflect', 'vision'); play('save'); toast('Vision saved') }
  const flip = (w: string) => actions.setSettings({ visionWords: words.includes(w) ? words.filter((x) => x !== w) : [...words, w].slice(0, 5) })

  return (
    <Page title="Your vision" description="Imagine the person you want to become." palette="violet">
      <div className="space-y-10 px-5 py-8 lg:px-0 lg:py-10">
        <header className="relative overflow-hidden rounded-[28px] border-2 border-ink bg-tint/60 p-6 sm:p-10">
          <div className="orb absolute -bottom-24 -right-16 h-72 w-72 opacity-70" aria-hidden />
          <p className="eyebrow relative">Future self</p>
          <h1 className="relative mt-3 font-display text-5xl font-[200] leading-[.95] tracking-[-.02em] sm:text-7xl">Picture <span className="font-[900] italic">you</span>, later.</h1>
          <p className="relative mt-4 max-w-xl text-muted">Not a job title — a person. How you spend your days, what you’re good at, who you help. You can change this whenever you change.</p>
          <div className="relative mt-6"><AmbientPicker /></div>
        </header>

        <section className="card p-6 sm:p-8">
          <label htmlFor="vision" className="font-grotesk text-lg font-bold">Your vision</label>
          <div className="mt-3 flex flex-wrap gap-2">
            {STARTERS.map((s) => <button key={s} type="button" className="chip" onClick={() => setText((t) => (t ? `${t}\n${s} ` : `${s} `))}>{s}</button>)}
          </div>
          <textarea id="vision" className="field mt-4 min-h-44 font-display text-xl italic leading-relaxed" maxLength={1200} value={text} onChange={(e) => setText(e.target.value)} placeholder="In a few years, I’d love to be someone who…" />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button className="btn btn-primary" disabled={!dirty || !text.trim()} onClick={save}><Check size={18} aria-hidden /> Save vision</button>
            {saved && <AskButton prompt="Help me turn my vision into a plan with one or two goals." topic="vision">Turn this into a plan</AskButton>}
            <span className="text-xs text-muted">{text.length}/1200 · saved privately{dirty ? ' · unsaved changes' : ''}</span>
          </div>
        </section>

        <section className="card p-6 sm:p-8">
          <h2 className="font-grotesk text-lg font-bold">Five words for future you</h2>
          <p className="text-sm text-muted">Pick up to five.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {WORDS.map((w) => (
              <motion.button key={w} type="button" layout aria-pressed={words.includes(w)} onClick={() => flip(w)} whileTap={{ scale: 0.94 }} className={cx('chip h-11 px-4 text-base', words.includes(w) && 'chip-on')}>{w}</motion.button>
            ))}
          </div>
          {words.length > 0 && <p className="mt-6 font-wide text-2xl font-[800] uppercase tracking-tight sm:text-4xl">{words.join(' · ')}</p>}
        </section>

        <section className="card-soft flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
          <Target size={26} aria-hidden className="shrink-0" />
          <p className="flex-1"><span className="font-semibold">Next:</span> pick the part of your vision that excites you most and make it a small goal.</p>
          <Link to="/journey/goals" className="btn btn-primary btn-sm">Create a goal</Link>
        </section>
      </div>
    </Page>
  )
}
