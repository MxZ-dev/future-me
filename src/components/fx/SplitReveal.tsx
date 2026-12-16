import { motion, useReducedMotion } from 'motion/react'
import { EASE } from './motion'
import { cx } from '../ui'

/**
 * Heading that rises in word by word behind a mask.
 * Wrap a word in *asterisks* to render it as the serif-italic "feeling" word,
 * or in _underscores_ for the violet→sunrise gradient.
 */
export default function SplitReveal({ text, as: Tag = 'h2', className, delay = 0, once = true, wordClass }: {
  text: string; as?: 'h1' | 'h2' | 'h3' | 'p'; className?: string; delay?: number; once?: boolean; wordClass?: string
}) {
  const reduce = useReducedMotion()
  const lines = text.split('\n')
  let i = 0
  const label = text.replace(/[*_]/g, '').replace(/\n/g, ' ')
  return (
    <Tag className={className} aria-label={label}>
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {line.split(' ').filter(Boolean).map((raw) => {
            const italic = /^\*.*\*[.,!?]?$/.test(raw)
            const grad = /^_.*_[.,!?]?$/.test(raw)
            const word = raw.replace(/[*_]/g, '')
            const n = i++
            return (
              <span key={n} className="inline-block overflow-hidden pb-[.08em] align-bottom">
                <motion.span
                  className={cx('inline-block', italic && 'font-display font-[500] normal-case italic tracking-[-.01em]', grad && 'gradient-text', wordClass)}
                  initial={reduce ? false : { y: '110%', rotate: 4 }}
                  whileInView={{ y: '0%', rotate: 0 }}
                  viewport={{ once }}
                  transition={{ duration: 0.8, delay: delay + n * 0.06, ease: EASE }}
                >
                  {word}
                </motion.span>
                {' '}
              </span>
            )
          })}
        </span>
      ))}
    </Tag>
  )
}
