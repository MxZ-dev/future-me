import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Bug, Lightbulb, Heart, MessageSquare, MessageSquareWarning, X, Star, Loader2 } from 'lucide-react'
import { cx, toast } from './ui'
import { play } from '../lib/sound'

const KINDS = [
  { id: 'problem', label: 'Report a problem', icon: Bug },
  { id: 'idea', label: 'Suggest an idea', icon: Lightbulb },
  { id: 'praise', label: 'Something I liked', icon: Heart },
  { id: 'other', label: 'Other', icon: MessageSquare },
] as const

export default function FeedbackButton({ dark, label = 'Feedback / report a problem' }: { dark?: boolean; label?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)} className={cx('btn btn-sm', dark && 'border-ink bg-transparent text-ink shadow-none hover:shadow-none')}>
        <MessageSquareWarning size={16} aria-hidden /> {label}
      </button>
      <AnimatePresence>{open && <FeedbackDialog onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  )
}

function FeedbackDialog({ onClose }: { onClose: () => void }) {
  const { pathname } = useLocation()
  const [kind, setKind] = useState<(typeof KINDS)[number]['id']>('problem')
  const [message, setMessage] = useState('')
  const [rating, setRating] = useState<number | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle')
  const send = async () => {
    if (message.trim().length < 3) return
    setStatus('sending')
    try {
      const { supabase } = await import('../lib/supabase')
      const { data } = await supabase.auth.getUser()
      const { error } = await supabase.from('feedback').insert({ kind, message: message.trim().slice(0, 2000), page: pathname.slice(0, 200), rating, user_id: data.user?.id ?? null })
      if (error) throw error
      play('save')
      toast('Thanks — we read every message.')
      onClose()
    } catch {
      setStatus('error')
    }
  }
  return (
    <motion.div className="fixed inset-0 z-[70] grid place-items-end bg-ink/40 p-0 sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="fb-title" onClick={(e) => e.stopPropagation()}
        className="card w-full max-w-lg rounded-b-none p-6 text-ink sm:rounded-b-[22px]"
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
        <div className="flex items-start justify-between">
          <div>
            <p className="eyebrow">Student feedback</p>
            <h2 id="fb-title" className="font-display text-3xl font-[900]">Tell us <i className="font-[300]">anything.</i></h2>
          </div>
          <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-soft" aria-label="Close"><X /></button>
        </div>
        <fieldset className="mt-4 grid grid-cols-2 gap-2">
          <legend className="sr-only">Type of feedback</legend>
          {KINDS.map((k) => (
            <button key={k.id} onClick={() => setKind(k.id)} aria-pressed={kind === k.id} className={cx('flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-left text-sm font-semibold', kind === k.id ? 'border-ink bg-tint' : 'border-ink/15 hover:border-ink/40')}>
              <k.icon size={16} aria-hidden /> {k.label}
            </button>
          ))}
        </fieldset>
        <label className="mt-4 block">
          <span className="label">{kind === 'problem' ? 'What went wrong? What were you trying to do?' : 'Your message'}</span>
          <textarea className="field min-h-28" maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={kind === 'problem' ? 'e.g. The roadmap did not save when I ticked a step.' : 'Type here…'} />
        </label>
        <div className="mt-3 flex items-center gap-1" role="radiogroup" aria-label="How useful is Future Me so far? (optional)">
          <span className="mr-2 text-sm text-muted">Useful so far?</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} role="radio" aria-checked={rating === n} aria-label={`${n} of 5`} onClick={() => setRating(n)} className="rounded-lg p-1">
              <Star size={20} className={cx(rating && n <= rating ? 'fill-accent text-accent' : 'text-muted')} />
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">Please don't include personal details like your phone number or address. We store your message and the page you were on.</p>
        {status === 'error' && <p className="mt-2 text-sm font-semibold text-accent" role="alert">Couldn't send — check your connection and try again.</p>}
        <button className="btn btn-primary mt-4 w-full" disabled={message.trim().length < 3 || status === 'sending'} onClick={send}>
          {status === 'sending' ? <><Loader2 className="animate-spin" size={18} /> Sending…</> : 'Send feedback'}
        </button>
      </motion.div>
    </motion.div>
  )
}
