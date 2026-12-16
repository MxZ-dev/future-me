import type { LucideIcon } from 'lucide-react'
import { cx } from '../ui'

/** Icons riding a circular track. Pure CSS: the ring spins, each icon counter-spins to stay upright. */
export default function Orbit({ icons, radius, duration = 30, reverse, className, size = 44 }: {
  icons: LucideIcon[]; radius: number; duration?: number; reverse?: boolean; className?: string; size?: number
}) {
  const dir = reverse ? 'reverse' : 'normal'
  return (
    <div aria-hidden className={cx('pointer-events-none absolute left-1/2 top-1/2', className)} style={{ width: radius * 2, height: radius * 2, marginLeft: -radius, marginTop: -radius }}>
      <div className="absolute inset-0 rounded-full border border-dashed border-current opacity-25" />
      <div className="animate-spin-slow absolute inset-0" style={{ animationDuration: `${duration}s`, animationDirection: dir }}>
        {icons.map((Icon, i) => {
          const a = (i / icons.length) * Math.PI * 2
          return (
            <div key={i} className="absolute" style={{ left: radius + Math.cos(a) * radius - size / 2, top: radius + Math.sin(a) * radius - size / 2, width: size, height: size }}>
              <div className="animate-spin-slow grid h-full w-full place-items-center rounded-2xl border-2 border-ink bg-surface text-ink shadow-[3px_3px_0_var(--shadow-c)]" style={{ animationDuration: `${duration}s`, animationDirection: reverse ? 'normal' : 'reverse' }}>
                <Icon size={size * 0.45} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
