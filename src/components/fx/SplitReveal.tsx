import { motion, useAnimationControls, useReducedMotion } from 'motion/react'
import { EASE } from './motion'
import { cx } from '../ui'

function Hop({ children }: { children: string }) {
  const go = useAnimationControls()
  return <motion.span className="inline-block" animate={go} onPointerEnter={(e) => { if (e.pointerType === 'mouse') void go.start({ y: ['0em', '-.2em', '0em'], rotate: [0, e.movementX >= 0 ? 9 : -9, 0], scaleY: [1, 1.12, 1], transition: { duration: 0.75, times: [0, 0.3, 1], ease: ['easeOut', [0.3, 1.9, 0.5, 1]] } }) }}>{children}</motion.span>
}

/**
 * Heading that rises in word by word behind a mask.
 * Words in *asterisks* or _underscores_ turn into script.
 */
export default function SplitReveal({ text, as: Tag = 'h2', className, delay = 0, once = true, wordClass, lively }: {
  text: string; as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string; delay?: number; once?: boolean; wordClass?: string; /** Letters hop when the pointer runs over them. */ lively?: boolean
}) {
  const reduce = useReducedMotion()
  const lines = text.split('\n')
  let i = 0, hl = false
  const label = text.replace(/[*_]/g, '').replace(/\n/g, ' ')
  return (
    <Tag className={className} aria-label={label}>
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {line.split(' ').filter(Boolean).map((raw) => {
            const starts = /^[*_]/.test(raw), ends = /[*_][.,!?]?$/.test(raw)
            if (starts) hl = true
            const script = hl
            if (ends) hl = false
            const word = raw.replace(/[*_]/g, '')
            const n = i++
            return (
              <motion.span key={n} initial={reduce ? false : 'down'} whileInView="up" viewport={{ once }} className="inline-block [clip-path:inset(-.35em_-.3em_-.02em)] pb-[.1em]">
                <motion.span
                  className={cx('inline-block', script && 'hl', wordClass)}
                  variants={{ down: { y: '118%', rotate: 7, opacity: 0 }, up: { y: '0%', rotate: 0, opacity: 1, transition: { duration: 0.9, delay: delay + n * 0.07, ease: EASE } } }}
                >
                  {lively && !script && !reduce ? [...word].map((c, k) => <Hop key={k}>{c}</Hop>) : word}
                </motion.span>
                {' '}
              </motion.span>
            )
          })}
        </span>
      ))}
    </Tag>
  )
}
