import type { ReactNode } from 'react'
import { SplitReveal } from './fx'
import Sky from './Sky'
import { toneVars, type ToneName } from '../lib/tones'
import { cx } from './ui'

/** The panel that opens a page. It sits under the floating nav: a sky, or one full colour. */
export function Panel({ tone, children, className, bank }: { tone?: ToneName; children: ReactNode; className?: string; bank?: string }) {
  const c = cx('mx-2 -mt-[68px] rounded-[32px] pt-[68px]', className)
  return tone ? <div className={cx('relative isolate overflow-clip', c)} style={toneVars(tone)}>{children}</div> : <Sky className={c} bank={bank ?? 'h-[70px] sm:h-[110px]'} sunClass="right-[6%] top-24 hidden xl:grid">{children}</Sky>
}

export default function PageHead({ title, lead, children, aside, className, small, tone }: { title: string; lead?: ReactNode; children?: ReactNode; aside?: ReactNode; className?: string; small?: boolean; tone?: ToneName }) {
  return (
    <section className={cx('relative', className)}>
      <Panel tone={tone}>
        <div className={cx('mx-auto grid max-w-[1400px] items-center gap-x-g4 px-5 pt-g4 sm:px-9', tone ? 'pb-g5' : 'pb-[110px] sm:pb-[150px]', aside && 'lg:min-h-[600px] lg:grid-cols-[1.3fr_1fr]')}>
          <div className="relative z-[3] min-w-0">
            <SplitReveal as="h1" text={title} className={cx('display max-w-4xl', small ? 'text-5xl sm:text-7xl' : 'text-[clamp(3rem,13vw,4.2rem)] sm:text-[clamp(4.5rem,7.2vw,6.8rem)]')} />
            {lead && <p className="mt-g3 max-w-xl text-lg text-muted">{lead}</p>}
            {children}
          </div>
          {aside}
        </div>
      </Panel>
    </section>
  )
}
