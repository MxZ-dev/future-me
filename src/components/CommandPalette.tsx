import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { BookOpen, Columns3, Compass, CornerDownLeft, Home, Map as MapIcon, Search, Sparkles, Swords, UserRound, type LucideIcon } from 'lucide-react'
import { searchCareers } from '../data/careers'
import { categoryById } from '../data/categories'
import { MISSIONS } from '../missions'
import { cx } from './ui'

type Item = { id: string; label: string; hint: string; to: string; icon: LucideIcon; group: string }

const PAGES: Item[] = [
  { id: 'p-home', label: 'Home', hint: 'Start page', to: '/', icon: Home, group: 'Go to' },
  { id: 'p-discover', label: 'Discover yourself', hint: 'Take the quiz', to: '/discover', icon: Sparkles, group: 'Go to' },
  { id: 'p-careers', label: 'Career explorer', hint: 'Browse every career', to: '/careers', icon: Compass, group: 'Go to' },
  { id: 'p-try', label: 'Try a career', hint: '10-minute missions', to: '/try', icon: Swords, group: 'Go to' },
  { id: 'p-compare', label: 'Compare careers', hint: 'Side by side', to: '/compare', icon: Columns3, group: 'Go to' },
  { id: 'p-stories', label: 'Real journeys', hint: 'How people got there', to: '/stories', icon: BookOpen, group: 'Go to' },
  { id: 'p-journey', label: 'My Journey', hint: 'Dashboard, goals, streak', to: '/journey', icon: MapIcon, group: 'Go to' },
  { id: 'p-about', label: 'About & contact', hint: 'Zayan and Yuvaan', to: '/about', icon: UserRound, group: 'Go to' },
]

/** ⌘K / "/" palette: jump to any page, career or mission. Lazy-loaded on first open. */
export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const items = useMemo<Item[]>(() => {
    const t = q.trim().toLowerCase()
    const pages = PAGES.filter((p) => !t || p.label.toLowerCase().includes(t) || p.hint.toLowerCase().includes(t))
    if (!t) return pages
    const careers = searchCareers(t, 6).map<Item>((c) => ({ id: `c-${c.slug}`, label: c.name, hint: categoryById(c.category)?.short ?? 'Career', to: `/careers/${c.slug}`, icon: Compass, group: 'Careers' }))
    const missions = MISSIONS.filter((m) => m.title.toLowerCase().includes(t)).slice(0, 4).map<Item>((m) => ({ id: `m-${m.id}`, label: m.title, hint: 'Mission', to: `/try/${m.id}`, icon: Swords, group: 'Missions' }))
    return [...careers, ...missions, ...pages]
  }, [q])

  useEffect(() => { input.current?.focus() }, [])
  useEffect(() => { setActive(0) }, [q])
  useEffect(() => { listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }) }, [active])

  const go = (it?: Item) => { if (!it) return; onClose(); navigate(it.to) }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, items.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); go(items[active]) }
    else if (e.key === 'Escape') { e.preventDefault(); onClose() }
  }

  let lastGroup = ''
  return (
    <motion.div className="fixed inset-0 z-[70] flex items-start justify-center bg-night/55 px-4 pt-[12vh] backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
      <motion.div
        role="dialog" aria-modal="true" aria-label="Search Future Me"
        className="w-full max-w-xl overflow-hidden rounded-[21px] border-2 border-ink bg-surface shadow-[8px_8px_0_var(--shadow-c)]"
        initial={{ y: -21, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: -13, scale: 0.98 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b-2 border-ink px-4">
          <Search size={20} aria-hidden className="text-muted" />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey}
            role="combobox" aria-expanded aria-controls="cmdk-list" aria-activedescendant={items[active] ? `cmdk-${items[active].id}` : undefined}
            aria-label="Search careers, missions and pages" placeholder="Search careers, missions, pages…"
            className="h-16 w-full bg-transparent text-lg outline-none placeholder:text-muted/70" />
          <kbd className="hidden rounded-md border border-ink/30 px-1.5 py-0.5 font-mono text-[11px] text-muted sm:block">esc</kbd>
        </div>
        <ul id="cmdk-list" ref={listRef} role="listbox" className="max-h-[52vh] overflow-y-auto p-2" data-lenis-prevent>
          {items.length === 0 && <li className="px-3 py-6 text-center text-muted">Nothing yet. Try “animals”, “code” or “law”.</li>}
          {items.map((it, i) => {
            const head = it.group !== lastGroup ? (lastGroup = it.group) : null
            return (
              <li key={it.id} role="presentation">
                {head && <p className="eyebrow px-3 pb-1 pt-3 text-[10px]">{head}</p>}
                <div id={`cmdk-${it.id}`} role="option" aria-selected={i === active}
                  onMouseEnter={() => setActive(i)} onClick={() => go(it)}
                  className={cx('flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors', i === active ? 'bg-ink text-bg' : 'hover:bg-soft')}>
                  <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-lg', i === active ? 'bg-primary text-on-primary' : 'bg-tint')}><it.icon size={17} aria-hidden /></span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{it.label}</span>
                  <span className={cx('shrink-0 text-xs', i === active ? 'opacity-80' : 'text-muted')}>{it.hint}</span>
                  {i === active && <CornerDownLeft size={15} aria-hidden />}
                </div>
              </li>
            )
          })}
        </ul>
      </motion.div>
    </motion.div>
  )
}
