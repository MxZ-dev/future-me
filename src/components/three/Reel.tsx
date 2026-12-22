import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { CATEGORIES } from '../../data/categories'
import LineBadge from '../wayfinding/LineBadge'
import { cx } from '../ui'
import FieldObject from './FieldObject'

/** Flicks through the fields, one spinning model at a time. */
export default function Reel({ className, start = 6 }: { className?: string; start?: number }) {
  const reduce = useReducedMotion()
  const [i, setI] = useState(start)
  const [hold, setHold] = useState(false)
  useEffect(() => {
    if (reduce || hold) return
    const id = setInterval(() => { if (!document.hidden) setI((x) => (x + 5) % CATEGORIES.length) }, 3000)
    return () => clearInterval(id)
  }, [reduce, hold])
  const c = CATEGORIES[i]!
  return (
    <div className={cx('relative', className)} onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} aria-hidden>
      <FieldObject category={c.id} className="h-full w-full" />
      <div className="absolute inset-x-0 bottom-0 flex justify-center"><LineBadge category={c.id} name className="text-lg" /></div>
    </div>
  )
}
