import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIES } from '../../data/categories'
import { lineVars } from '../../lib/lines'
import { cx } from '../ui'
import LineBadge from './LineBadge'

const N = CATEGORIES.length
type Track = { id: string; d: string; y: number; stops: number[] }

/** Wide: a bundle leaves "you" and fans out at 45°. Every line peels off outside the one below it, so none cross. */
function fan(W: number, H: number, label: number) {
  const pitch = H / N, gap = 7, x0 = 26, yb = H * 0.86, end = W - label
  const tracks: Track[] = CATEGORIES.map((c, i) => {
    const b = yb + (i - (N - 1) / 2) * gap, y = pitch * (i + 0.5), dy = y - b, up = dy < 0
    const bend = x0 + 26 + (up ? i : N - 1 - i) * 3.2, flat = bend + Math.abs(dy), r = Math.min(14, Math.abs(dy) / 2), s = up ? -1 : 1
    const d = `M${x0},${b} H${bend - r} Q${bend},${b} ${bend + r * 0.7},${b + s * r * 0.7} L${flat - r * 0.7},${y - s * r * 0.7} Q${flat},${y} ${flat + r},${y} H${end}`
    const run = end - flat
    return { id: c.id, d, y, stops: run > 60 ? [0.22, 0.5, 0.78].map((k) => flat + run * (k + ((i * 7) % 5 - 2) * 0.035)) : [flat + run * 0.6] }
  })
  return { tracks, hub: { x: x0 - 13, y: yb - (N * gap) / 2 - 7, w: 26, h: N * gap + 14 }, lead: yb }
}

/** Narrow: the bundle runs down the left edge and each line turns off at its own row. */
function trunk(W: number, H: number, label: number) {
  const top = 46, pitch = (H - top) / N, gap = 6.5, end = W - label, x0 = 16
  const tracks: Track[] = CATEGORIES.map((c, i) => {
    const x = x0 + (N - 1 - i) * gap, y = top + pitch * (i + 0.5)
    return { id: c.id, d: `M${x},14 V${y - 10} Q${x},${y} ${x + 10},${y} H${end}`, y, stops: [end - Math.max(16, (end - x - 10) * 0.35)] }
  })
  return { tracks, hub: { x: x0 - 9, y: 2, w: (N - 1) * gap + 18, h: 24 }, lead: null }
}

/** The whole site as a line map: you are the interchange, the 16 career fields are the lines out. */
export default function LineMap({ className, counts }: { className?: string; counts?: Record<string, number> }) {
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [hot, setHot] = useState<string | null>(null)
  useLayoutEffect(() => {
    const el = box.current!
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    read()
    const ro = new ResizeObserver(read); ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const wide = !!size && size.w >= 680
  const label = wide ? 214 : Math.min(196, (size?.w ?? 0) * 0.56)
  const map = useMemo(() => (size ? (wide ? fan(size.w, size.h, label) : trunk(size.w, size.h, label)) : null), [size, wide, label])

  return (
    <div ref={box} className={cx('relative', className)}>
      {map && size && (
        <>
          <svg width={size.w} height={size.h} className="absolute inset-0 max-w-none overflow-visible" aria-hidden>
            {map.lead != null && <line x1={-2000} x2={16} y1={map.lead} y2={map.lead} stroke="var(--color-sign)" strokeWidth={14} />}
            {map.tracks.map((t, i) => (
              <g key={t.id} className="ln transition-opacity duration-200" style={{ ...lineVars(t.id), opacity: hot && hot !== t.id ? 0.18 : 1 }}>
                <path d={t.d} pathLength={1} className="track" style={{ animationDelay: `${150 + i * 45}ms` }} fill="none" stroke="var(--lc)" strokeWidth={hot === t.id ? 8 : 5} />
                {t.stops.map((x) => <circle key={x} cx={x} cy={t.y} r={4.5} fill="var(--bg)" stroke="var(--lc)" strokeWidth={2.5} />)}
              </g>
            ))}
            <rect x={map.hub.x} y={map.hub.y} width={map.hub.w} height={map.hub.h} rx={13} fill="#fff" stroke="#101216" strokeWidth={4} />
          </svg>
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {map.tracks.filter((_, i) => i % 3 === 1).map((t, i) => (
              <span key={t.id} className="train absolute left-0 top-0 h-[7px] w-[22px] rounded-full bg-white" style={{ offsetPath: `path("${t.d}")`, animationDelay: `${1.6 + i * 1.3}s` }} />
            ))}
          </div>
          <span className={cx('pointer-events-none absolute whitespace-nowrap rounded bg-sign px-2.5 pb-0.5 pt-1.5 text-[15px] font-extrabold leading-tight text-night')}
            style={wide ? { left: map.hub.x + 2, top: map.hub.y + map.hub.h + 8 } : { left: map.hub.x + map.hub.w + 10, top: map.hub.y - 1 }}>You are here</span>
          <ul aria-label="Career fields">
            {map.tracks.map((t, i) => (
              <li key={t.id} className="absolute right-0" style={{ top: t.y - 22, width: label }}>
                <Link to={`/careers/c/${t.id}`} onPointerEnter={() => setHot(t.id)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(t.id)} onBlur={() => setHot(null)}
                  className="flex h-11 items-center gap-2.5 font-bold leading-none underline-offset-4 hover:underline">
                  <LineBadge category={t.id} size="sm" />
                  <span className="truncate pt-1">{CATEGORIES[i]!.short}</span>
                  {counts && wide && <span className="ml-auto pt-1 text-sm font-medium text-muted tabular">{counts[t.id]}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
