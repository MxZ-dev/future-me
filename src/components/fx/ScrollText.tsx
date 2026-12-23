import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'

/** A sentence that lights up word by word as you scroll through it. */
export default function ScrollText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null), reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = text.split(' ')
  return <p ref={ref} className={className}>{words.map((w, i) => reduce ? `${w} ` : <Word key={i} p={scrollYProgress} a={i / words.length} b={(i + 1.5) / words.length}>{w}</Word>)}</p>
}
function Word({ p, a, b, children }: { p: MotionValue<number>; a: number; b: number; children: string }) {
  const opacity = useTransform(p, [a, Math.min(1, b)], [0.42, 1])
  return <><motion.span style={{ opacity }}>{children}</motion.span>{' '}</>
}
