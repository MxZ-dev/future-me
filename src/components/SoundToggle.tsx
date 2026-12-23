import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Volume2, VolumeX, Waves, CloudRain, Feather, Sunrise } from 'lucide-react'
import { actions, useStore, type Mood } from '../lib/store'
import { play, startAmbient, stopAmbient, ambientPlaying } from '../lib/sound'
import { cx } from './ui'

export const MOODS: { id: Mood; label: string; hint: string; icon: typeof Waves }[] = [
  { id: 'calm', label: 'Calm', hint: 'Slow sea waves', icon: Waves },
  { id: 'focus', label: 'Focus', hint: 'Soft rain', icon: CloudRain },
  { id: 'dreamy', label: 'Dreamy', hint: 'Water & birdsong', icon: Feather },
  { id: 'motivated', label: 'Motivated', hint: 'Morning birds', icon: Sunrise },
]

export default function SoundToggle() {
  const sound = useStore((s) => s.settings.sound)
  const mood = useStore((s) => s.settings.mood)
  const [open, setOpen] = useState(false)
  const [amb, setAmb] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [open])

  const toggle = () => {
    const next = !sound
    actions.setSettings({ sound: next })
    if (next) play('on', true)
    else { stopAmbient(); setAmb(false) }
  }
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className={cx('grid h-10 w-10 place-items-center rounded-md transition-colors hover:bg-soft', sound && 'bg-tint')} aria-label={sound ? 'Sound on — open sound settings' : 'Sound off — open sound settings'} aria-expanded={open}>
        {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.18 }}
            className="absolute right-0 top-12 rounded-lg border border-line bg-bg shadow-xl z-50 w-72 p-4" role="dialog" aria-label="Sound settings">
            <div className="flex items-center justify-between">
              <p className="font-bold">Sound</p>
              <button role="switch" aria-checked={sound} onClick={toggle} className={cx('relative h-7 w-12 rounded-full border border-edge transition-colors', sound ? 'bg-primary' : 'bg-soft')}>
                <span className="sr-only">Sound</span>
                <motion.span layout className={cx('absolute top-0.5 h-5 w-5 rounded-full border border-edge bg-surface', sound ? 'right-0.5' : 'left-0.5')} />
              </button>
            </div>
            <p className="mt-1 text-sm text-muted">Small sounds answer what you tap, drag and finish.</p>
            <p className="eyebrow mt-4">Ambient mood</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {MOODS.map((m) => (
                <button key={m.id} disabled={!sound} onClick={() => { actions.setSettings({ mood: m.id }); startAmbient(m.id); setAmb(true) }}
                  className={cx('flex flex-col items-start rounded-md border-2 p-2.5 text-left text-sm transition-colors disabled:opacity-40', mood === m.id && amb ? 'border-ink bg-tint' : 'border-transparent bg-surface hover:border-ink/30')}>
                  <m.icon size={16} aria-hidden /><span className="mt-1 font-semibold">{m.label}</span><span className="text-sm text-muted">{m.hint}</span>
                </button>
              ))}
            </div>
            {sound && (amb || ambientPlaying()) && <button className="btn btn-sm mt-3 w-full" onClick={() => { stopAmbient(); setAmb(false) }}>Stop ambient</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
