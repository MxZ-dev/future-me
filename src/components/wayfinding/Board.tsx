import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'motion/react'
import { Pause, Play } from 'lucide-react'
import { CAREERS } from '../../data/careers'
import { CATEGORIES } from '../../data/categories'
import { salaryText } from '../../lib/format'
import { useStore } from '../../lib/store'
import { DEMAND_LABEL } from '../CareerCard'
import { COUNTRIES } from '../CountryPicker'
import { cx } from '../ui'
import LineBadge from './LineBadge'

const ROWS = 8
/** One career per field, a different one each page, so every line gets its turn. */
const page = (n: number) => Array.from({ length: ROWS }, (_, i) => {
  const cat = CATEGORIES[(n * ROWS + i) % CATEGORIES.length]!
  const list = CAREERS.filter((c) => c.category === cat.id)
  return list[(Math.floor((n * ROWS + i) / CATEGORIES.length) * 5 + i) % list.length]!
}).sort((a, b) => a.name.localeCompare(b.name))

function Flap({ text, row, still }: { text: string; row: number; still: boolean }) {
  return <span key={text} aria-hidden>{still ? text : [...text].map((ch, i) => <span key={i} className="flap whitespace-pre" style={{ animationDelay: `${row * 90 + i * 22}ms` }}>{ch}</span>)}</span>
}

/** Split-flap departures board, filled from the real career data. */
export default function Board() {
  const reduce = !!useReducedMotion()
  const [n, setN] = useState(0)
  const [paused, setPaused] = useState(false)
  const hold = useRef(false)
  const country = useStore((s) => s.settings.country)
  const currency = useStore((s) => s.settings.currency)
  useEffect(() => {
    if (reduce || paused) return
    const id = setInterval(() => { if (!hold.current && !document.hidden) setN((x) => x + 1) }, 6500)
    return () => clearInterval(id)
  }, [reduce, paused])
  const cols = 'grid grid-cols-[2.5rem_1fr_auto] gap-x-3 sm:grid-cols-[3rem_1fr_7.5rem_9.5rem] sm:gap-x-6'
  return (
    <div className="dark-band rounded-lg" onPointerEnter={() => { hold.current = true }} onPointerLeave={() => { hold.current = false }} onFocus={() => { hold.current = true }} onBlur={() => { hold.current = false }}>
      <div className={cx(cols, 'px-4 pb-2 pt-5 text-[15px] font-semibold text-accent sm:px-7')}>
        <span>Line</span><span>Career</span><span className="text-right sm:text-left">Typical pay</span><span className="hidden sm:block">Job market</span>
      </div>
      <ul>
        {page(n).map((c, i) => (
          <li key={i} className="border-t border-line">
            <Link to={`/careers/${c.slug}`} aria-label={c.name} className={cx(cols, 'min-h-[58px] items-center px-4 font-mono text-[15px] font-semibold hover:bg-soft sm:px-7 sm:text-xl')}>
              <LineBadge category={c.category} size="sm" className="font-sans" />
              <span className="truncate"><Flap text={c.name} row={i} still={reduce} /></span>
              <span className="text-right text-accent tabular sm:text-left"><Flap text={salaryText(c.salary[country][1], country, currency)} row={i} still={reduce} /></span>
              <span className="hidden text-base text-muted sm:block"><Flap text={DEMAND_LABEL[c.demand]} row={i} still={reduce} /></span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[15px] text-muted sm:px-7">
        <span>Yearly pay in {COUNTRIES.find((c) => c.code === country)?.name}, before tax. Estimates.</span>
        <span className="flex items-center gap-4">
          {!reduce && <button type="button" onClick={() => setPaused(!paused)} className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink">{paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}{paused ? 'Play' : 'Pause'}</button>}
          {reduce && <button type="button" onClick={() => setN(n + 1)} className="min-h-11 font-semibold text-ink">Show others</button>}
        </span>
      </div>
    </div>
  )
}
