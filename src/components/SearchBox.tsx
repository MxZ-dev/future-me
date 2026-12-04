import { useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { searchCareers } from '../data/careers'
import { categoryById } from '../data/categories'
import { cx } from './ui'

/** Accessible combobox: type to get suggestions, arrows to move, Enter to open. */
export default function SearchBox({ value, onChange, className, autoFocus, onPick, exclude = [], label = 'Search careers', placeholder = 'Try “animals”, “coding”, “helping people”, “pilot”…' }: {
  value: string; onChange: (v: string) => void; className?: string; autoFocus?: boolean
  onPick?: (slug: string) => void; exclude?: string[]; label?: string; placeholder?: string
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const navigate = useNavigate()
  const listId = useId()
  const input = useRef<HTMLInputElement>(null)
  const suggestions = useMemo(() => searchCareers(value, 7 + exclude.length).filter((c) => !exclude.includes(c.slug)).slice(0, 7), [value, exclude.join()]) // eslint-disable-line react-hooks/exhaustive-deps
  const show = open && value.trim().length > 0

  const go = (slug: string) => { setOpen(false); setActive(-1); if (onPick) onPick(slug); else navigate(`/careers/${slug}`) }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, suggestions.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)) }
    else if (e.key === 'Enter' && active >= 0 && suggestions[active]) { e.preventDefault(); go(suggestions[active].slug) }
    else if (e.key === 'Escape') { setOpen(false); setActive(-1) }
  }

  return (
    <div className={cx('relative', className)}>
      <label htmlFor={`${listId}-in`} className="sr-only">{label}</label>
      <div className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-surface px-4 shadow-[4px_4px_0_var(--ink)] focus-within:ring-4 focus-within:ring-accent/30">
        <Search size={20} aria-hidden className="shrink-0 text-muted" />
        <input
          ref={input} id={`${listId}-in`} type="search" autoComplete="off" autoFocus={autoFocus}
          role="combobox" aria-expanded={show} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          placeholder={placeholder}
          value={value}
          onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(-1) }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKey}
          className="h-14 w-full bg-transparent text-lg outline-none placeholder:text-muted/70"
        />
        {value && <button type="button" aria-label="Clear search" onClick={() => { onChange(''); input.current?.focus() }} className="rounded-lg p-1.5 hover:bg-soft"><X size={18} aria-hidden /></button>}
      </div>
      {show && (
        <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border-2 border-ink bg-surface shadow-[6px_6px_0_var(--ink)]">
          {suggestions.length === 0 && <li className="px-4 py-3 text-sm text-muted">No careers match yet — try a broader word like “science” or “people”.</li>}
          {suggestions.map((c, i) => (
            <li key={c.slug} id={`${listId}-${i}`} role="option" aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); go(c.slug) }} onMouseEnter={() => setActive(i)}
              className={cx('flex cursor-pointer items-baseline justify-between gap-3 px-4 py-2.5', i === active && 'bg-tint')}>
              <span className="font-semibold">{c.name}</span>
              <span className="shrink-0 text-xs text-muted">{categoryById(c.category)?.short}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
