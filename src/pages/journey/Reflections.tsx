import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Trash2, Shuffle, Check, NotebookPen } from 'lucide-react'
import { Page, EmptyState, toast } from '../../components/ui'
import { AskButton } from '../../components/Companion'
import { actions, useStore } from '../../lib/store'
import { play } from '../../lib/sound'
import { AmbientPicker, PROMPTS, promptOfDay } from './shared'

const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' })

export default function Reflections() {
  const list = useStore((s) => s.reflections)
  const [prompt, setPrompt] = useState(promptOfDay())
  const [text, setText] = useState('')
  const save = () => {
    actions.upsert('reflections', { prompt, text: text.trim().slice(0, 3000) })
    actions.log('reflect', new Date().toISOString().slice(0, 10))
    play('save'); toast('Reflection saved'); setText('')
  }
  return (
    <Page title="Reflections" description="A quiet place to notice what you’re learning about yourself.">
      <div className="space-y-10 px-5 py-8 lg:px-0 lg:py-10">
        <header>
          <p className="eyebrow">Reflections</p>
          <h1 className="display mt-2 text-5xl sm:text-7xl">Notice yourself.</h1>
          <p className="mt-3 max-w-xl text-muted">Private, unhurried, no right answers. A sentence is enough.</p>
          <div className="mt-5"><AmbientPicker /></div>
        </header>

        <section className="card p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-2xl leading-snug sm:text-3xl">{prompt}</h2>
            <button type="button" onClick={() => setPrompt(PROMPTS[(PROMPTS.indexOf(prompt) + 1) % PROMPTS.length]!)} className="btn btn-ghost btn-sm shrink-0" aria-label="Different question"><Shuffle size={16} aria-hidden /> Another</button>
          </div>
          <label htmlFor="ref" className="sr-only">Your reflection</label>
          <textarea id="ref" className="field mt-5 min-h-40 bg-surface/80 text-lg leading-relaxed" maxLength={3000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write freely…" />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button className="btn btn-primary" disabled={text.trim().length < 3} onClick={save}><Check size={18} aria-hidden /> Save reflection</button>
            <AskButton prompt={text.trim() ? `Help me reflect on this: "${text.trim().slice(0, 600)}"` : 'Ask me a good reflection question about my journey so far.'} topic="reflect">Help me reflect on this</AskButton>
          </div>
          <p className="mt-3 text-sm text-muted">Only you can see your reflections. Please don’t include other people’s names or personal details.</p>
        </section>

        <section aria-labelledby="past-h">
          <h2 id="past-h" className="mb-4 text-xl font-bold">Past reflections</h2>
          {list.length === 0 ? <EmptyState icon={NotebookPen} title="Your first reflection will live here" body="Looking back later is where patterns show up." /> : (
            <ul className="grid gap-4 md:grid-cols-2">
              <AnimatePresence initial={false}>
                {list.map((r) => (
                  <motion.li key={r.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="card relative p-5">
                    <p className="text-base font-semibold text-muted">{fmt(r.createdAt)}</p>
                    <p className="mt-2 text-muted">{r.prompt}</p>
                    <p className="mt-3 whitespace-pre-line">{r.text}</p>
                    <button type="button" aria-label="Delete reflection" onClick={() => { if (confirm('Delete this reflection?')) actions.remove('reflections', r.id) }} className="absolute right-3 top-3 rounded-md p-1.5 text-muted hover:bg-soft hover:text-ink"><Trash2 size={15} aria-hidden /></button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </section>
      </div>
    </Page>
  )
}
