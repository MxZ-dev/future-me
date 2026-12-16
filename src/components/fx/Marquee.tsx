import type { ReactNode } from 'react'
import { cx } from '../ui'

/** Infinite horizontal ticker. The copy is duplicated once and hidden from assistive tech. */
export default function Marquee({ children, className, duration = 40, reverse }: { children: ReactNode; className?: string; duration?: number; reverse?: boolean }) {
  return (
    <div className={cx('marquee relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]', className)}>
      <div className="marquee-track" style={{ ['--marquee-dur' as string]: `${duration}s`, animationDirection: reverse ? 'reverse' : undefined }}>
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden inert>{children}</div>
      </div>
    </div>
  )
}
