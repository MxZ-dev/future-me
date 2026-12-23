import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Panel } from './PageHead'
import FieldObject from './three/FieldObject'
import { SplitReveal } from './fx'
import { TONES, toneOf } from '../lib/tones'

/** A field in its own colour: a giant word, and the field's object standing in front of it. */
export default function FieldHero({ field, word, title, back, children, foot }: { field: string; word: string; title: string; back: ReactNode; children: ReactNode; foot?: ReactNode }) {
  const tone = toneOf(field), reduce = useReducedMotion()
  return (
    <Panel tone={tone} className="lg:min-h-[640px]">
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[56%] items-center justify-center lg:flex" aria-hidden>
        <p className="absolute top-[13%] flex whitespace-nowrap font-semibold leading-none tracking-[-.07em]" style={{ color: TONES[tone].word, fontSize: `min(${Math.round(104 / Math.max(4, word.length))}vw, 21rem)` }}>
          {[...word].map((c, i) => <motion.span key={i} className="inline-block whitespace-pre" initial={reduce ? false : { y: '60%', rotate: 12, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 190, damping: 15, delay: 0.2 + i * 0.035 }}>{c}</motion.span>)}
        </p>
        <FieldObject field={field} className="pointer-events-auto absolute top-[18%] h-[min(500px,36vw)] w-[min(500px,36vw)]" />
      </div>
      <div className="relative z-[2] mx-auto max-w-[1400px] px-5 pb-g3 pt-g3 sm:px-9">
        {back}
        <img src={`/objects/${field}.webp`} alt="" className="bob mx-auto h-60 w-60 lg:hidden" />
        <div className="lg:max-w-[47%]">
          <SplitReveal as="h1" text={title} className="display mt-g2 text-[clamp(2.7rem,12vw,4rem)] lg:text-[clamp(3.4rem,5.4vw,5.4rem)]" />
          {children}
        </div>
        {foot}
      </div>
    </Panel>
  )
}
