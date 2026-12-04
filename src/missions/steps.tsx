import { useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useSprings, animated } from '@react-spring/web'
import { useDrag } from '@use-gesture/react'
import {
  User, FileText, MessageSquare, ScrollText, Image, Clock, Terminal, AtSign, Landmark, EyeOff, Newspaper,
  BarChart3, StickyNote, UserRound, Map as MapIcon, AudioLines, Mail, Check, ArrowUp, ArrowDown, GripVertical,
  X, Lightbulb, Star, ArrowRight, Search, type LucideIcon,
} from 'lucide-react'
import { cx } from '../components/ui'
import { play } from '../lib/sound'
import type { ItemKind, Step } from './types'
import { seeded, shuffle } from '../lib/rng'

export const KIND_ICON: Record<ItemKind, LucideIcon> = {
  witness: User, document: FileText, message: MessageSquare, contract: ScrollText, photo: Image, timeline: Clock,
  log: Terminal, post: AtSign, official: Landmark, anon: EyeOff, article: Newspaper, data: BarChart3, note: StickyNote,
  person: UserRound, map: MapIcon, sound: AudioLines, email: Mail,
}
export const KIND_LABEL: Record<ItemKind, string> = {
  witness: 'Witness', document: 'Document', message: 'Message', contract: 'Contract', photo: 'Photo', timeline: 'Timeline',
  log: 'Log', post: 'Social post', official: 'Official', anon: 'Anonymous', article: 'Article', data: 'Data', note: 'Note',
  person: 'Person', map: 'Map', sound: 'Recording', email: 'Email',
}

export type StepDone = (tags: string[], summary: string) => void

/* ---------- shared bits ---------- */

function Feedback({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'good' | 'think' }) {
  const Icon = tone === 'good' ? Check : Lightbulb
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      className="mt-4 flex gap-3 rounded-2xl border-2 border-ink bg-tint p-4 text-[15px]" role="status"
    >
      <Icon size={20} className={cx('mt-0.5 shrink-0', tone === 'good' ? 'text-primary' : 'text-accent')} aria-hidden />
      <div className="space-y-1.5">{children}</div>
    </motion.div>
  )
}

function Next({ onClick, disabled, label = 'Continue' }: { onClick: () => void; disabled?: boolean; label?: string }) {
  return (
    <div className="mt-6 flex justify-end">
      <button className="btn btn-primary group" onClick={onClick} disabled={disabled}>
        {label} <ArrowRight size={18} className="arrow-nudge" aria-hidden />
      </button>
    </div>
  )
}

function Head({ title, prompt }: { title: string; prompt: string }) {
  return (
    <header className="mb-5">
      <h2 className="font-pixel text-sm uppercase tracking-wider text-accent">{title}</h2>
      <p className="mt-2 font-grotesk text-xl font-semibold leading-snug sm:text-2xl">{prompt}</p>
    </header>
  )
}

/* ---------- INSPECT: open evidence, mark what matters ---------- */

function Inspect({ step, onDone }: { step: Extract<Step, { type: 'inspect' }>; onDone: StepDone }) {
  const [open, setOpen] = useState<string | null>(null)
  const [seen, setSeen] = useState<Set<string>>(new Set())
  const [marked, setMarked] = useState<string[]>([])
  const [confirmed, setConfirmed] = useState(false)
  const needSeen = Math.min(3, step.items.length)
  const current = step.items.find((i) => i.id === open)

  const toggle = (id: string) => {
    play('select')
    setMarked((m) => (m.includes(id) ? m.filter((x) => x !== id) : m.length >= step.pick ? [...m.slice(1), id] : [...m, id]))
  }
  const chosen = step.items.filter((i) => marked.includes(i.id))
  const keys = step.items.filter((i) => i.key)
  const hits = chosen.filter((i) => i.key).length

  return (
    <div>
      <Head title={step.title} prompt={step.prompt} />
      <p className="mb-3 text-sm text-muted">
        Open at least {needSeen} items. Star up to {step.pick} that matter most. <span className="tabular font-semibold text-ink">Opened {seen.size}/{step.items.length}</span>
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {step.items.map((it, i) => {
          const Icon = KIND_ICON[it.kind]
          const isMarked = marked.includes(it.id)
          return (
            <motion.button
              key={it.id} type="button" disabled={confirmed}
              initial={{ opacity: 0, y: 14, rotate: i % 2 ? 0.6 : -0.6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: i * 0.05 }}
              whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }}
              onClick={() => { setOpen(it.id); setSeen((s) => new Set(s).add(it.id)) }}
              className={cx('relative flex items-start gap-3 rounded-2xl border-2 border-ink bg-surface p-4 text-left shadow-[3px_3px_0_0_var(--ink)]', isMarked && 'bg-tint', open === it.id && 'ring-4 ring-accent/30')}
              aria-pressed={open === it.id}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-soft"><Icon size={18} aria-hidden /></span>
              <span>
                <span className="block font-mono text-[11px] uppercase tracking-wider text-muted">{KIND_LABEL[it.kind]}</span>
                <span className="block font-semibold leading-snug">{it.title}</span>
              </span>
              {seen.has(it.id) && !isMarked && <span className="absolute right-3 top-3 text-muted" aria-label="opened"><Search size={14} /></span>}
              {isMarked && <Star size={16} className="absolute right-3 top-3 fill-accent text-accent" aria-label="starred" />}
            </motion.button>
          )
        })}
      </div>

      <AnimatePresence mode="wait">
        {current && !confirmed && (
          <motion.article
            key={current.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            className="mt-4 rounded-2xl border-2 border-ink bg-surface p-5 tex-grain" aria-live="polite"
          >
            <p className="font-mono text-xs uppercase tracking-wider text-muted">{KIND_LABEL[current.kind]}</p>
            <h3 className="mt-1 font-grotesk text-lg font-bold">{current.title}</h3>
            <p className="mt-2 whitespace-pre-line leading-relaxed">{current.body}</p>
            <button className={cx('btn btn-sm mt-4', marked.includes(current.id) ? 'btn-accent' : '')} onClick={() => toggle(current.id)}>
              <Star size={16} className={marked.includes(current.id) ? 'fill-current' : ''} aria-hidden />
              {marked.includes(current.id) ? 'Starred as important' : 'Star as important'}
            </button>
          </motion.article>
        )}
      </AnimatePresence>

      {confirmed && (
        <Feedback tone={hits >= Math.min(step.pick, keys.length) ? 'good' : 'think'}>
          {chosen.map((c) => <p key={c.id}><b>{c.title}:</b> {c.note}</p>)}
          {hits < Math.min(step.pick, keys.length) && keys.filter((k) => !marked.includes(k.id)).slice(0, 1).map((k) => (
            <p key={k.id} className="text-muted">Worth a second look: <b>{k.title}</b>. {k.note}</p>
          ))}
        </Feedback>
      )}
      {!confirmed
        ? <Next label="Lock in my picks" disabled={seen.size < needSeen || marked.length === 0} onClick={() => { play('select'); setConfirmed(true) }} />
        : <Next onClick={() => onDone(chosen.map((c) => c.tag ?? (c.key ? 'careful' : 'curious')), `Starred ${chosen.map((c) => c.title).join(', ')}`)} />}
    </div>
  )
}

/* ---------- CHOOSE: one decision, with optional chart / code / diagram ---------- */

function Chart({ chart }: { chart: NonNullable<Extract<Step, { type: 'choose' }>['chart']> }) {
  const max = Math.max(...chart.series.flatMap((s) => s.values))
  const colors = ['var(--primary)', 'var(--accent)', 'var(--muted)']
  return (
    <figure className="mb-5 rounded-2xl border-2 border-ink bg-surface p-4">
      <div className="flex h-44 items-end gap-4" role="img" aria-label={chart.caption}>
        {chart.labels.map((lab, li) => (
          <div key={lab} className="flex h-full flex-1 flex-col justify-end">
            <div className="flex h-full items-end gap-1">
              {chart.series.map((s, si) => (
                <motion.div key={s.label} className="flex-1 rounded-t-md" style={{ background: colors[si % 3] }}
                  initial={{ height: 0 }} animate={{ height: `${(s.values[li]! / max) * 100}%` }} transition={{ delay: li * 0.08 + si * 0.04, duration: 0.6 }}
                  title={`${s.label}: ${s.values[li]}${chart.unit ?? ''}`} />
              ))}
            </div>
            <span className="mt-2 text-center text-xs font-semibold">{lab}</span>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
        {chart.caption}
        {chart.series.map((s, si) => <span key={s.label} className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: colors[si % 3] }} />{s.label}</span>)}
      </figcaption>
      <table className="sr-only"><thead><tr><th>Group</th>{chart.series.map((s) => <th key={s.label}>{s.label}</th>)}</tr></thead>
        <tbody>{chart.labels.map((l, i) => <tr key={l}><td>{l}</td>{chart.series.map((s) => <td key={s.label}>{s.values[i]}{chart.unit}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}

function Choose({ step, onDone }: { step: Extract<Step, { type: 'choose' }>; onDone: StepDone }) {
  const [sel, setSel] = useState<number | null>(null)
  const opt = sel != null ? step.options[sel] : undefined
  return (
    <div>
      <Head title={step.title} prompt={step.prompt} />
      {step.quote && <blockquote className="mb-5 border-l-4 border-accent pl-4 font-display text-lg italic">“{step.quote.text}” <span className="block not-italic font-sans text-sm text-muted">— {step.quote.by}</span></blockquote>}
      {step.diagram && (
        <div className="mb-5 flex flex-col items-center gap-1" aria-label="System diagram">
          {step.diagram.map((d, i) => (
            <div key={d} className="flex flex-col items-center">
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.12 }} className="rounded-xl border-2 border-ink bg-surface px-6 py-2 font-mono text-sm font-semibold">{d}</motion.div>
              {i < step.diagram!.length - 1 && <ArrowDown size={18} className="my-1 text-muted" aria-hidden />}
            </div>
          ))}
        </div>
      )}
      {step.code && (
        <pre className="mb-5 overflow-x-auto rounded-2xl border-2 border-ink bg-[#0f241b] p-4 font-mono text-[13px] leading-relaxed text-[#cdeedd]">
          <div className="mb-2 flex gap-1.5" aria-hidden><span className="h-2.5 w-2.5 rounded-full bg-[#d7263d]" /><span className="h-2.5 w-2.5 rounded-full bg-[#f2c14e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#4fbf7a]" /></div>
          {step.code.map((l, i) => <div key={i}><span className="mr-3 select-none text-[#5f8a74]">{String(i + 1).padStart(2, ' ')}</span>{l}</div>)}
        </pre>
      )}
      {step.chart && <Chart chart={step.chart} />}
      <div className="grid gap-3">
        {step.options.map((o, i) => (
          <motion.button
            key={o.label} type="button" disabled={sel != null}
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: sel != null && sel !== i ? 0.45 : 1, x: 0 }} transition={{ delay: i * 0.05 }}
            whileHover={sel == null ? { x: 4 } : undefined}
            onClick={() => { play('select'); setSel(i) }}
            className={cx('rounded-2xl border-2 border-ink bg-surface p-4 text-left font-semibold', sel === i && 'bg-primary text-on-primary shadow-[4px_4px_0_0_var(--ink)]')}
          >
            {o.label}
            {o.detail && <span className={cx('mt-1 block text-sm font-normal', sel === i ? 'opacity-90' : 'text-muted')}>{o.detail}</span>}
          </motion.button>
        ))}
      </div>
      <AnimatePresence>{opt && <Feedback>{opt.note}</Feedback>}</AnimatePresence>
      {opt && <Next onClick={() => onDone(opt.tag ? [opt.tag] : [], opt.label)} />}
    </div>
  )
}

/* ---------- RANK: drag (react-spring + use-gesture) or arrow keys ---------- */

const ROW = 78
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))
const move = (arr: number[], from: number, to: number) => { const a = [...arr]; const [x] = a.splice(from, 1); a.splice(to, 0, x!); return a }

function Rank({ step, onDone }: { step: Extract<Step, { type: 'rank' }>; onDone: StepDone }) {
  const n = step.items.length
  const order = useRef(step.items.map((_, i) => i))
  const [, force] = useState(0)
  const [done, setDone] = useState(false)
  const layout = (ord: number[], active = false, orig = 0, cur = 0, y = 0) => (index: number) =>
    active && index === orig
      ? { y: cur * ROW + y, scale: 1.03, zIndex: 2, immediate: (k: string) => k === 'y' || k === 'zIndex' }
      : { y: ord.indexOf(index) * ROW, scale: 1, zIndex: 0, immediate: false }
  const [springs, api] = useSprings(n, layout(order.current))
  const bind = useDrag(({ args: [orig], active, movement: [, y] }) => {
    const o = orig as number
    const cur = order.current.indexOf(o)
    const row = clamp(Math.round((cur * ROW + y) / ROW), 0, n - 1)
    const next = move(order.current, cur, row)
    void api.start(layout(next, active, o, cur, y))
    if (!active) { order.current = next; force((x) => x + 1); play('select') }
  }, { filterTaps: true })
  const shift = (orig: number, dir: -1 | 1) => {
    const cur = order.current.indexOf(orig)
    const to = clamp(cur + dir, 0, n - 1)
    order.current = move(order.current, cur, to)
    void api.start(layout(order.current))
    force((x) => x + 1)
  }
  const top = step.items[order.current[0]!]!
  return (
    <div>
      <Head title={step.title} prompt={step.prompt} />
      <p className="mb-3 text-sm text-muted">Drag the handle, or use the arrow buttons. Top = first.</p>
      <div className="relative" style={{ height: n * ROW }}>
        {springs.map(({ y, scale, zIndex }, i) => {
          const it = step.items[i]!
          const pos = order.current.indexOf(i)
          return (
            <animated.div key={it.id} style={{ y, scale, zIndex, position: 'absolute', left: 0, right: 0, height: ROW - 10 }}
              className="flex items-center gap-2 rounded-2xl border-2 border-ink bg-surface px-3 shadow-[3px_3px_0_0_var(--ink)]">
              <button {...bind(i)} disabled={done} className="grid h-11 w-9 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-muted active:cursor-grabbing" aria-label={`Drag ${it.label}`}>
                <GripVertical size={18} aria-hidden />
              </button>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink font-mono text-xs font-bold text-bg tabular">{pos + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 font-semibold">{it.label}</span>
                {it.detail && <span className="line-clamp-1 text-sm text-muted">{it.detail}</span>}
              </span>
              <span className="flex shrink-0 flex-col">
                <button disabled={done || pos === 0} onClick={() => shift(i, -1)} className="rounded p-0.5 hover:bg-soft disabled:opacity-30" aria-label={`Move ${it.label} up`}><ArrowUp size={16} /></button>
                <button disabled={done || pos === n - 1} onClick={() => shift(i, 1)} className="rounded p-0.5 hover:bg-soft disabled:opacity-30" aria-label={`Move ${it.label} down`}><ArrowDown size={16} /></button>
              </span>
            </animated.div>
          )
        })}
      </div>
      <AnimatePresence>{done && <Feedback>You put <b>{top.label}</b> first. {top.note}</Feedback>}</AnimatePresence>
      {!done
        ? <Next label="Lock in my order" onClick={() => { play('select'); setDone(true) }} />
        : <Next onClick={() => onDone(top.tag ? [top.tag] : [], `Ranked first: ${top.label}`)} />}
    </div>
  )
}

/* ---------- SORT: place each item into a bucket ---------- */

function Sort({ step, onDone }: { step: Extract<Step, { type: 'sort' }>; onDone: StepDone }) {
  const [place, setPlace] = useState<Record<string, number>>({})
  const [active, setActive] = useState<string | null>(step.items[0]?.id ?? null)
  const [checked, setChecked] = useState(false)
  const left = step.items.filter((i) => place[i.id] == null)
  const put = (b: number) => {
    if (!active) return
    play('select')
    const next = { ...place, [active]: b }
    setPlace(next)
    setActive(step.items.find((i) => next[i.id] == null)?.id ?? null)
  }
  const scored = step.items.filter((i) => i.best != null)
  const matched = scored.filter((i) => place[i.id] === i.best)
  const differ = scored.filter((i) => place[i.id] !== i.best)
  return (
    <div>
      <Head title={step.title} prompt={step.prompt} />
      <div className="mb-4 flex min-h-12 flex-wrap gap-2" aria-label="Items to sort">
        <AnimatePresence>
          {left.map((i) => (
            <motion.button layout key={i.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
              onClick={() => setActive(i.id)} aria-pressed={active === i.id}
              className={cx('rounded-xl border-2 border-ink px-3 py-2 text-left text-sm font-semibold', active === i.id ? 'bg-ink text-bg' : 'bg-surface')}>
              {i.label}
            </motion.button>
          ))}
        </AnimatePresence>
        {left.length === 0 && <p className="text-sm text-muted">All sorted. You can tap an item below to move it.</p>}
      </div>
      {active && <p className="mb-2 text-sm">Where does <b>“{step.items.find((i) => i.id === active)?.label}”</b> go? Tap a box.</p>}
      <div className={cx('grid gap-3', step.buckets.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3')}>
        {step.buckets.map((b, bi) => (
          <motion.div key={b} whileHover={active ? { y: -2 } : undefined}
            className={cx('min-h-32 rounded-2xl border-2 border-dashed border-ink bg-soft p-3', active && 'cursor-pointer border-solid')}
            onClick={() => !checked && put(bi)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!checked) put(bi) } }}
            aria-label={`Put in ${b}`}>
            <p className="mb-2 font-grotesk text-sm font-bold uppercase tracking-wide">{b}</p>
            <div className="flex flex-col gap-1.5">
              {step.items.filter((i) => place[i.id] === bi).map((i) => (
                <motion.button layout key={i.id} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} disabled={checked}
                  onClick={(e) => { e.stopPropagation(); setActive(i.id) }}
                  aria-pressed={active === i.id}
                  className={cx('rounded-lg border border-ink/30 bg-surface px-2 py-1.5 text-left text-sm', active === i.id && !checked && 'border-2 border-ink ring-2 ring-accent/50', checked && i.best != null && (i.best === bi ? 'border-primary' : 'border-accent'))}>
                  {i.label}
                </motion.button>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
      <AnimatePresence>
        {checked && (
          <Feedback tone={differ.length === 0 ? 'good' : 'think'}>
            {scored.length > 0 && <p>{matched.length} of {scored.length} match how a professional would probably sort them.</p>}
            {differ.slice(0, 2).map((i) => <p key={i.id}><b>{i.label}</b> — {i.note}</p>)}
            {differ.length === 0 && step.items[0] && <p>{step.items.find((i) => i.note)?.note}</p>}
          </Feedback>
        )}
      </AnimatePresence>
      {!checked
        ? <Next label="Check my sorting" disabled={left.length > 0} onClick={() => { play('select'); setChecked(true) }} />
        : <Next onClick={() => onDone(differ.length === 0 ? ['careful'] : ['curious'], `Sorted ${step.items.length} items`)} />}
    </div>
  )
}

/* ---------- DECIDE: several choices with live meters ---------- */

function Decide({ step, onDone }: { step: Extract<Step, { type: 'decide' }>; onDone: StepDone }) {
  const [sel, setSel] = useState<(number | null)[]>(step.decisions.map(() => null))
  const [shown, setShown] = useState(false)
  const values = useMemo(() => {
    const v: Record<string, number> = Object.fromEntries(step.meters.map((m) => [m.id, m.start]))
    sel.forEach((s, di) => { if (s != null) for (const [k, d] of Object.entries(step.decisions[di]!.options[s]!.fx)) v[k] = (v[k] ?? 0) + d })
    return v
  }, [sel, step])
  const all = sel.every((s) => s != null)
  const over = step.meters.filter((m) => m.good === 'low' ? values[m.id]! > m.max : values[m.id]! < 0)
  const chosen = sel.map((s, di) => (s != null ? step.decisions[di]!.options[s]! : null)).filter(Boolean) as (typeof step.decisions)[number]['options']
  return (
    <div>
      <Head title={step.title} prompt={step.prompt} />
      <div className="sticky top-2 z-10 mb-5 grid gap-2 rounded-2xl border-2 border-ink bg-surface/95 p-3 backdrop-blur sm:grid-cols-2" aria-live="polite">
        {step.meters.map((m) => {
          const v = values[m.id]!
          const pct = clamp((v / m.max) * 100, 0, 100)
          const bad = m.good === 'low' ? v > m.max : v < 0
          return (
            <div key={m.id}>
              <div className="flex justify-between text-xs font-semibold"><span>{m.label}</span><span className={cx('tabular', bad && 'text-accent')}>{Math.round(v)} / {m.max}</span></div>
              <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-soft"><motion.div className="h-full rounded-full" animate={{ width: `${Math.max(3, pct)}%`, background: bad ? 'var(--accent)' : 'var(--primary)' }} /></div>
            </div>
          )
        })}
      </div>
      <div className="space-y-5">
        {step.decisions.map((d, di) => (
          <fieldset key={d.label} disabled={shown}>
            <legend className="mb-2 font-grotesk font-bold">{di + 1}. {d.label}</legend>
            <div className="flex flex-wrap gap-2">
              {d.options.map((o, oi) => (
                <button key={o.label} type="button" onClick={() => { play('select'); setSel((s) => s.map((x, i) => (i === di ? oi : x))) }}
                  aria-pressed={sel[di] === oi}
                  className={cx('rounded-xl border-2 border-ink px-3 py-2 text-left text-sm font-semibold transition-transform hover:-translate-y-0.5', sel[di] === oi ? 'bg-ink text-bg' : 'bg-surface')}>
                  {o.label}
                  {o.detail && <span className="block text-xs font-normal opacity-75">{o.detail}</span>}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <AnimatePresence>
        {shown && (
          <Feedback tone={over.length ? 'think' : 'good'}>
            {over.map((m) => <p key={m.id}><b>{m.label}</b> went past its limit — in real life that means going back to rethink.</p>)}
            {chosen.map((o) => <p key={o.label}>{o.note}</p>)}
          </Feedback>
        )}
      </AnimatePresence>
      {!shown
        ? <Next label="See what happens" disabled={!all} onClick={() => { play('select'); setShown(true) }} />
        : <Next onClick={() => onDone(chosen.flatMap((o) => (o.tag ? [o.tag] : [])), chosen.map((o) => o.label).join(' · '))} />}
    </div>
  )
}

/* ---------- ALLOCATE: split a limited budget ---------- */

function Allocate({ step, onDone }: { step: Extract<Step, { type: 'allocate' }>; onDone: StepDone }) {
  const [vals, setVals] = useState<Record<string, number>>(Object.fromEntries(step.items.map((i) => [i.id, 0])))
  const [shown, setShown] = useState(false)
  const used = Object.values(vals).reduce((a, b) => a + b, 0)
  const left = step.budget - used
  const sorted = [...step.items].sort((a, b) => vals[b.id]! - vals[a.id]!)
  const top = sorted[0]!
  const zeros = step.items.filter((i) => vals[i.id] === 0)
  return (
    <div>
      <Head title={step.title} prompt={step.prompt} />
      <p className="mb-4 font-mono text-sm" aria-live="polite">Left to spend: <b className={cx('tabular text-lg', left === 0 ? 'text-primary' : 'text-accent')}>{left}</b> {step.unit}</p>
      <div className="space-y-4">
        {step.items.map((it) => (
          <label key={it.id} className="block">
            <span className="flex justify-between text-sm font-semibold"><span>{it.label}</span><span className="tabular">{vals[it.id]} {step.unit}</span></span>
            <input type="range" min={0} max={step.budget} step={step.budget / 20} value={vals[it.id]} disabled={shown}
              onChange={(e) => {
                const want = Number(e.target.value)
                const others = used - vals[it.id]!
                setVals((v) => ({ ...v, [it.id]: Math.min(want, step.budget - others) }))
              }}
              className="mt-1 w-full accent-[var(--primary)]" />
          </label>
        ))}
      </div>
      <AnimatePresence>
        {shown && (
          <Feedback>
            <p>Most of your budget went to <b>{top.label}</b>. {top.high}</p>
            {zeros.slice(0, 2).map((z) => <p key={z.id}>Nothing on <b>{z.label}</b>: {z.low}</p>)}
          </Feedback>
        )}
      </AnimatePresence>
      {!shown
        ? <Next label="Lock in budget" disabled={left > step.budget * 0.15} onClick={() => { play('select'); setShown(true) }} />
        : <Next onClick={() => onDone(top.tag ? [top.tag] : [], `Spent most on ${top.label}`)} />}
    </div>
  )
}

/* ---------- WRITE: short answer with gentle checks ---------- */

function Write({ step, onDone }: { step: Extract<Step, { type: 'write' }>; onDone: StepDone }) {
  const [text, setText] = useState('')
  const [shown, setShown] = useState(false)
  const low = text.toLowerCase()
  const found = (step.look ?? []).filter((l) => l.words.some((w) => low.includes(w)))
  const missing = (step.look ?? []).filter((l) => !found.includes(l))
  return (
    <div>
      <Head title={step.title} prompt={step.prompt} />
      {step.examples && (
        <div className="mb-3 flex flex-wrap gap-2">
          <span className="text-sm text-muted">Stuck? Start from:</span>
          {step.examples.map((e) => <button key={e} type="button" disabled={shown} className="chip text-sm" onClick={() => setText(e)}>{e}</button>)}
        </div>
      )}
      <label className="sr-only" htmlFor="mission-write">{step.prompt}</label>
      <textarea id="mission-write" className="field min-h-32" value={text} maxLength={400} disabled={shown}
        onChange={(e) => setText(e.target.value)} placeholder={step.placeholder} />
      <p className="mt-1 text-right font-mono text-xs text-muted tabular">{text.length}/400</p>
      <AnimatePresence>
        {shown && (
          <Feedback tone={missing.length === 0 ? 'good' : 'think'}>
            {found.map((f) => <p key={f.note}><Check size={14} className="mr-1 inline text-primary" />{f.note}</p>)}
            {missing.slice(0, 2).map((m) => <p key={m.note} className="text-muted">Could you add: {m.note.charAt(0).toLowerCase() + m.note.slice(1)}</p>)}
            {!step.look?.length && <p>Nice — putting it into words is a big part of this job.</p>}
          </Feedback>
        )}
      </AnimatePresence>
      {!shown
        ? <Next label="Submit" disabled={text.trim().length < step.min} onClick={() => { play('select'); setShown(true) }} />
        : <Next onClick={() => onDone(found.length >= 2 ? ['careful'] : ['creative'], `Wrote: “${text.trim().slice(0, 80)}”`)} />}
    </div>
  )
}

/* ---------- CONNECT: match pairs ---------- */

function Connect({ step, onDone }: { step: Extract<Step, { type: 'connect' }>; onDone: StepDone }) {
  const rights = useMemo(() => shuffle(step.pairs.map((p, i) => ({ text: p.right, i })), seeded(step.pairs.length * 7 + step.title.length)), [step])
  const [left, setLeft] = useState<number | null>(null)
  const [done, setDone] = useState<Set<number>>(new Set())
  const [miss, setMiss] = useState<number | null>(null)
  const [tries, setTries] = useState(0)
  const tryMatch = (ri: number) => {
    if (left == null) return
    setTries((t) => t + 1)
    if (ri === left) { play('select'); setDone((d) => new Set(d).add(ri)); setLeft(null) }
    else { setMiss(ri); setTimeout(() => setMiss(null), 450) }
  }
  const complete = done.size === step.pairs.length
  return (
    <div>
      <Head title={step.title} prompt={step.prompt} />
      <p className="mb-3 text-sm text-muted">Tap one on the left, then its match on the right.</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {step.pairs.map((p, i) => (
            <button key={p.left} disabled={done.has(i)} onClick={() => setLeft(i)} aria-pressed={left === i}
              className={cx('w-full rounded-xl border-2 border-ink p-3 text-left text-sm font-semibold', done.has(i) ? 'bg-tint opacity-70' : left === i ? 'bg-ink text-bg' : 'bg-surface')}>
              {done.has(i) && <Check size={14} className="mr-1 inline" aria-hidden />}{p.left}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {rights.map((r) => (
            <motion.button key={r.text} disabled={done.has(r.i)} onClick={() => tryMatch(r.i)}
              animate={miss === r.i ? { x: [0, -6, 6, -4, 0] } : { x: 0 }}
              className={cx('w-full rounded-xl border-2 border-ink p-3 text-left text-sm', done.has(r.i) ? 'bg-tint opacity-70' : 'bg-surface')}>
              {r.text}
            </motion.button>
          ))}
        </div>
      </div>
      <AnimatePresence>{complete && <Feedback tone="good">{step.note}</Feedback>}</AnimatePresence>
      {complete && <Next onClick={() => onDone([tries <= step.pairs.length + 1 ? 'careful' : 'curious'], `Matched ${step.pairs.length} pairs`)} />}
    </div>
  )
}

/* ---------- ELIMINATE: open clues to rule out suspects ---------- */

function Eliminate({ step, onDone }: { step: Extract<Step, { type: 'eliminate' }>; onDone: StepDone }) {
  const [opened, setOpened] = useState<string[]>([])
  const [answer, setAnswer] = useState<string | null>(null)
  const out = new Set(step.clues.filter((c) => opened.includes(c.id)).flatMap((c) => c.rulesOut))
  const current = step.clues.find((c) => c.id === opened[opened.length - 1])
  const order = (id: string) => step.clues.findIndex((c) => opened.includes(c.id) && c.rulesOut.includes(id))
  return (
    <div>
      <Head title={step.title} prompt={step.prompt} />
      <div className="grid gap-5 md:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">Possible causes</p>
          <ul className="space-y-2">
            {step.suspects.map((s) => {
              const ruled = out.has(s.id)
              return (
                <li key={s.id}>
                  <button disabled={ruled || answer != null} onClick={() => { play('select'); setAnswer(s.id) }}
                    className={cx('relative w-full rounded-xl border-2 border-ink p-3 text-left text-sm font-semibold', ruled ? 'bg-soft text-muted' : answer === s.id ? 'bg-primary text-on-primary' : 'bg-surface hover:-translate-y-0.5 transition-transform')}>
                    {ruled && <X size={14} className="mr-1 inline text-accent" aria-hidden />}
                    <span className="relative">
                      {s.label}
                      {ruled && <motion.span className="absolute left-0 top-1/2 h-0.5 bg-accent" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ delay: order(s.id) >= 0 ? 0.1 : 0 }} />}
                    </span>
                    {ruled && <span className="sr-only"> (ruled out)</span>}
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="mt-2 text-xs text-muted">Open clues to rule causes out. Pick the cause when you&apos;re ready.</p>
        </div>
        <div>
          <p className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">Clues</p>
          <div className="flex flex-wrap gap-2">
            {step.clues.map((c) => {
              const Icon = KIND_ICON[c.kind]
              return (
                <button key={c.id} disabled={opened.includes(c.id) || answer != null} onClick={() => { play('select'); setOpened((o) => [...o, c.id]) }}
                  className={cx('inline-flex items-center gap-2 rounded-xl border-2 border-ink px-3 py-2 text-sm font-semibold', opened.includes(c.id) ? 'bg-tint' : 'bg-surface')}>
                  <Icon size={15} aria-hidden />{c.title}
                </button>
              )
            })}
          </div>
          <AnimatePresence mode="wait">
            {current && (
              <motion.pre key={current.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="mt-3 whitespace-pre-wrap rounded-2xl border-2 border-ink bg-[#0f241b] p-4 font-mono text-[13px] leading-relaxed text-[#cdeedd]" aria-live="polite">
                <span className="text-[#f2c14e]">$ {current.title.toLowerCase()}</span>{'\n'}{current.body}
              </motion.pre>
            )}
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence>
        {answer && <Feedback tone={answer === step.answer ? 'good' : 'think'}>{answer === step.answer ? step.right : step.wrong}</Feedback>}
      </AnimatePresence>
      {answer && <Next onClick={() => onDone([answer === step.answer ? (opened.length <= 3 ? 'efficient' : 'careful') : 'curious'], `Opened ${opened.length} clues`)} />}
    </div>
  )
}

export function StepView({ step, onDone }: { step: Step; onDone: StepDone }) {
  switch (step.type) {
    case 'inspect': return <Inspect step={step} onDone={onDone} />
    case 'choose': return <Choose step={step} onDone={onDone} />
    case 'rank': return <Rank step={step} onDone={onDone} />
    case 'sort': return <Sort step={step} onDone={onDone} />
    case 'decide': return <Decide step={step} onDone={onDone} />
    case 'allocate': return <Allocate step={step} onDone={onDone} />
    case 'write': return <Write step={step} onDone={onDone} />
    case 'connect': return <Connect step={step} onDone={onDone} />
    case 'eliminate': return <Eliminate step={step} onDone={onDone} />
  }
}
