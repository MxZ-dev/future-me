import type { CSSProperties, ReactNode } from 'react'
import { SplitReveal } from '../fx'
import { cx } from '../ui'

/** Black sign that opens every page: a title, one line of help, and something to look at. */
export default function PageHead({ title, lead, children, aside, className, style, small }: { title: string; lead?: ReactNode; children?: ReactNode; aside?: ReactNode; className?: string; style?: CSSProperties; small?: boolean }) {
  return (
    <section className={cx('dark-band relative', className)} style={style}>
      <div className={cx('mx-auto grid max-w-[1440px] items-center gap-g4 px-5 py-g5 sm:px-10', aside && 'lg:min-h-[480px] lg:grid-cols-[1.25fr_1fr]')}>
        <div className="min-w-0">
          <SplitReveal as="h1" text={title} className={cx('display max-w-4xl', small ? 'text-4xl sm:text-6xl' : 'text-5xl sm:text-7xl')} />
          {lead && <p className="mt-g3 max-w-xl text-lg text-muted">{lead}</p>}
          {children}
        </div>
        {aside}
      </div>
    </section>
  )
}
