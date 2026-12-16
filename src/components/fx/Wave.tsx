import { motion, useReducedMotion } from 'motion/react'
import { cx } from '../ui'

const A = 'M0,64 C180,104 360,24 540,52 C720,80 900,118 1080,86 C1260,54 1350,40 1440,48 L1440,120 L0,120 Z'
const B = 'M0,48 C200,20 380,92 560,76 C740,60 900,30 1100,58 C1260,80 1360,96 1440,72 L1440,120 L0,120 Z'

/** Haikei-style wave divider that slowly morphs. `fill` is the colour of the section BELOW. */
export default function Wave({ fill = 'var(--bg)', flip, className }: { fill?: string; flip?: boolean; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className={cx('pointer-events-none block h-[55px] w-full sm:h-[89px]', flip && 'rotate-180', className)}>
      <motion.path d={A} fill={fill} animate={reduce ? undefined : { d: [A, B, A] }} transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }} />
    </svg>
  )
}
