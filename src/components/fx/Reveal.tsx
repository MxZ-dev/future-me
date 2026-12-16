import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react'
import type { ReactNode } from 'react'
import { EASE } from './motion'

/** Fade-and-rise when scrolled into view. */
export function Reveal({ children, delay = 0, y = 21, className, ...rest }: { children: ReactNode; delay?: number; y?: number; className?: string } & Omit<HTMLMotionProps<'div'>, 'children'>) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

/** Container that staggers its <StaggerItem> children into view. */
export function Stagger({ children, className, gap = 0.07, as = 'div' }: { children: ReactNode; className?: string; gap?: number; as?: 'div' | 'ul' | 'ol' }) {
  const reduce = useReducedMotion()
  const C = as === 'ul' ? motion.ul : as === 'ol' ? motion.ol : motion.div
  return (
    <C
      className={className}
      initial={reduce ? false : 'hidden'}
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -6% 0px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </C>
  )
}

export function StaggerItem({ children, className, as = 'div', ...rest }: { children: ReactNode; className?: string; as?: 'div' | 'li' } & Omit<HTMLMotionProps<'div'>, 'children'>) {
  const C = as === 'li' ? motion.li : motion.div
  return (
    <C
      className={className}
      variants={{ hidden: { opacity: 0, y: 24, scale: 0.97 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease: EASE } } }}
      {...(rest as object)}
    >
      {children}
    </C>
  )
}
