import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Sparkles, X, Send, Compass, ListTree, NotebookPen, LineChart, Telescope, Info } from 'lucide-react'
import { actions, getState, useAuth, useStore } from '../lib/store'
import { cx } from './ui'

/* ---------- Global open API so any section can offer contextual AI actions ---------- */
type OpenDetail = { prompt?: string; topic?: string }
export function openCompanion(prompt?: string, topic?: string) {
  window.dispatchEvent(new CustomEvent<OpenDetail>('futureme:companion', { detail: { prompt, topic } }))
}
export const QUICK = [
  { label: 'What’s my next step?', icon: Compass, topic: 'next' },
  { label: 'Help me plan a goal', icon: ListTree, topic: 'plan' },
  { label: 'Help me reflect', icon: NotebookPen, topic: 'reflect' },
  { label: 'Review my progress', icon: LineChart, topic: 'progress' },
  { label: 'Turn my vision into a plan', icon: Telescope, topic: 'vision' },
] as const

export function AskButton({ prompt, topic, children, className }: { prompt: string; topic?: string; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" onClick={() => openCompanion(prompt, topic)} className={cx('inline-flex items-center gap-1.5 rounded-full border-2 border-ink/15 bg-surface px-3 py-1.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-ink', className)}>
      <Sparkles size={14} aria-hidden className="text-accent" /> {children}
    </button>
  )
}

const ERR: Record<string, string> = {
  daily_limit: 'You’ve reached today’s limit for the AI companion — here’s the on-device guide instead.',
  sign_in_required: 'Sign in (13+) to use the full AI companion. Here’s the on-device guide meanwhile.',
}

async function askAI(prompt: string, topic: string | undefined, signedIn: boolean): Promise<{ text: string; offline: boolean; note?: string }> {
  const s = getState()
  const { aiContext, offlineGuide, isCrisis, CRISIS_REPLY } = await import('../lib/journey')
  if (isCrisis(prompt)) return { text: CRISIS_REPLY, offline: true }
  if (!signedIn || s.settings.ageBand === '10-12') return { text: offlineGuide(prompt, s), offline: true }
  try {
    const { supabase } = await import('../lib/supabase')
    const history = [...s.ai].reverse().slice(-11).map((m) => ({ role: m.role, content: m.content }))
    const { data, error } = await supabase.functions.invoke('companion', { body: { messages: [...history, { role: 'user', content: prompt }], context: { ...aiContext(s), topic } } })
    if (error) {
      let code = 'unavailable'
      try { code = (await (error as { context?: Response }).context?.json())?.error ?? code } catch { /* keep default */ }
      return { text: offlineGuide(prompt, s), offline: true, note: ERR[code] ?? 'The AI companion isn’t available right now — here’s the on-device guide instead.' }
    }
    return { text: String((data as { reply?: string }).reply ?? ''), offline: false }
  } catch {
    return { text: offlineGuide(prompt, s), offline: true, note: 'You seem to be offline — here’s the on-device guide.' }
  }
}

export default function Companion() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const chat = useCompanionChat()
  const { send } = chat

  useEffect(() => {
    const h = (e: Event) => {
      const d = (e as CustomEvent<OpenDetail>).detail
      setOpen(true)
      if (d?.prompt) void send(d.prompt, d.topic)
    }
    window.addEventListener('futureme:companion', h)
    return () => window.removeEventListener('futureme:companion', h)
  }) // re-bind each render so `send` sees fresh state
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', k)
    setTimeout(() => chat.field.current?.focus(), 200)
    return () => window.removeEventListener('keydown', k)
  }, [open])

  if (pathname.startsWith('/try/') || pathname === '/journey/ai') return null

  return (
    <>
      <motion.button type="button" onClick={() => setOpen(true)} aria-label="Open the Future Me companion" aria-expanded={open}
        whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}
        className={cx('fixed bottom-24 right-4 z-40 grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-primary text-on-primary shadow-[4px_4px_0_var(--ink)] lg:bottom-6 lg:right-6', open && 'pointer-events-none opacity-0')}>
        <Sparkles size={22} aria-hidden />
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-ink/20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} aria-hidden />
            <motion.aside role="dialog" aria-modal="true" aria-label="Future Me companion"
              initial={{ x: '105%' }} animate={{ x: 0 }} exit={{ x: '105%' }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              className="tex-glass fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l-2 border-ink shadow-2xl">
              <ChatPanel {...chat} onClose={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export function ChatPanel({ list, busy, note, input, setInput, send, field, end, onClose, signedIn, full }: {
  list: { id: string; role: 'user' | 'assistant'; content: string }[]; busy: boolean; note: string | null; input: string; setInput: (v: string) => void
  send: (t: string, topic?: string) => void; field: React.RefObject<HTMLTextAreaElement | null>; end: React.RefObject<HTMLDivElement | null>; onClose?: () => void; signedIn: boolean; full?: boolean
}) {
  return (
    <div className={cx('flex min-h-0 flex-1 flex-col', full && 'h-[70vh]')}>
      <header className="flex items-center gap-3 border-b-2 border-ink/10 px-5 py-4">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-on-primary"><Sparkles size={18} aria-hidden /></span>
        <div className="flex-1">
          <p className="font-grotesk font-bold leading-tight">Future Me companion</p>
          <p className="text-xs text-muted">{signedIn ? 'Guides, never decides' : 'On-device guide · sign in (13+) for full AI'}</p>
        </div>
        {onClose && <button type="button" onClick={onClose} aria-label="Close" className="rounded-xl p-2 hover:bg-soft"><X size={20} aria-hidden /></button>}
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4" aria-live="polite">
        {list.length === 0 && (
          <div className="space-y-3">
            <p className="text-muted">I can help you work out a next step, plan a goal, reflect, or turn a vision into something real. I’ll offer options — you decide.</p>
          </div>
        )}
        {list.map((m) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cx('max-w-[88%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed', m.role === 'user' ? 'ml-auto bg-ink text-bg' : 'border-2 border-ink/10 bg-surface')}>
            {m.content}
          </motion.div>
        ))}
        {busy && <div className="flex w-16 gap-1.5 rounded-2xl border-2 border-ink/10 bg-surface px-4 py-3" aria-label="Thinking">{[0, 1, 2].map((i) => <motion.span key={i} className="h-2 w-2 rounded-full bg-muted" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }} />)}</div>}
        {note && <p className="flex items-start gap-2 rounded-xl bg-soft p-3 text-xs text-muted"><Info size={14} aria-hidden className="mt-0.5 shrink-0" />{note}{!signedIn && <> <Link to="/signin" className="font-semibold underline">Sign in</Link></>}</p>}
        <div ref={end} />
      </div>
      <div className="border-t-2 border-ink/10 px-4 pb-4 pt-3">
        <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
          {QUICK.map((q) => <button key={q.topic} type="button" disabled={busy} onClick={() => send(q.label, q.topic)} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 border-ink/15 bg-surface px-3 py-1.5 text-xs font-semibold hover:border-ink disabled:opacity-50"><q.icon size={13} aria-hidden /> {q.label}</button>)}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(input) }} className="flex items-end gap-2">
          <label htmlFor="companion-input" className="sr-only">Message</label>
          <textarea id="companion-input" ref={field} rows={1} maxLength={1000} value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }}
            placeholder="Ask about goals, careers, next steps…" className="field max-h-32 min-h-11 flex-1 resize-none py-2.5" />
          <button type="submit" disabled={busy || !input.trim()} className="btn btn-primary h-11 w-11 shrink-0 p-0" aria-label="Send"><Send size={18} aria-hidden /></button>
        </form>
        <p className="mt-2 text-[11px] text-muted">Not a therapist, doctor or adviser. For anything serious, talk to a trusted adult. Don’t share personal details.</p>
      </div>
    </div>
  )
}

export function useCompanionChat() {
  const auth = useAuth()
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const messages = useStore((s) => s.ai)
  const list = [...messages].reverse().slice(-40)
  const end = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [list.length, busy])
  const send = async (text: string, topic?: string) => {
    const t = text.trim()
    if (!t || busy) return
    setInput(''); setBusy(true); setNote(null)
    actions.upsert('ai', { role: 'user', content: t.slice(0, 2000), topic })
    const r = await askAI(t, topic, !!auth.user)
    actions.upsert('ai', { role: 'assistant', content: r.text, topic })
    if (r.note) setNote(r.note)
    setBusy(false)
  }
  return { list, busy, note, input, setInput, send, field, end, signedIn: !!auth.user }
}
