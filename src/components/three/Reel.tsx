import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import FieldObject from './FieldObject'

const ORDER = ['travel', 'science', 'business', 'design', 'law', 'media', 'engineering', 'environment']
/** One object after another, each spinning in as the next. */
export default function Reel({ className, start = 0 }: { className?: string; start?: number }) {
  const reduce = useReducedMotion(), [n, setN] = useState(start)
  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => { if (!document.hidden) setN((x) => x + 1) }, 3600)
    return () => clearInterval(id)
  }, [reduce])
  return <FieldObject field={ORDER[n % ORDER.length]!} className={className} />
}
