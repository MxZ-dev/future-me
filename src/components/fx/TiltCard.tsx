import { motion, useMotionValue, useSpring, useTransform, type HTMLMotionProps } from 'motion/react'
import { finePointer, prefersReducedMotion } from './motion'

/** 3D tilt toward the cursor (mouse only). */
export default function TiltCard({ children, className, max = 8, ...rest }: HTMLMotionProps<'div'> & { max?: number }) {
  const x = useMotionValue(0.5)
  const y = useMotionValue(0.5)
  const rx = useSpring(useTransform(y, [0, 1], [max, -max]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(x, [0, 1], [-max, max]), { stiffness: 200, damping: 20 })
  return (
    <motion.div
      className={className}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || !finePointer() || prefersReducedMotion()) return
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left) / r.width); y.set((e.clientY - r.top) / r.height)
      }}
      onPointerLeave={() => { x.set(0.5); y.set(0.5) }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
