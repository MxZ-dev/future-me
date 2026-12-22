import { motion, useScroll, useSpring } from 'motion/react'

/** Reading bar pinned under the nav. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  return <motion.div aria-hidden className="fixed inset-x-0 top-16 z-[45] h-1 origin-left" style={{ scaleX, background: 'var(--lc, var(--color-sign))' }} />
}
