import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react'
import { CAREERS } from '../data/careers'
import { fx } from '../lib/sound'
import type { Career } from '../data/types'

function Row({ list, dir, onPoint }: { list: Career[]; dir: 1 | -1; onPoint: (c: Career | null) => void }) {
  const track = useRef<HTMLDivElement>(null), x = useMotionValue(0), hold = useRef(false), reduce = useReducedMotion()
  const { scrollY } = useScroll(), v = useSpring(useVelocity(scrollY), { stiffness: 260, damping: 50 }), skew = useTransform(v, [-2600, 2600], [9, -9], { clamp: true })
  useAnimationFrame((_, dt) => {
    if (reduce || !track.current) return
    const r = track.current.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) return
    const w = track.current.scrollWidth / 2, n = x.get() - dir * (hold.current ? 0 : 0.055 + Math.min(1.1, Math.abs(v.get()) / 1700)) * Math.min(dt, 50)
    x.set(((n % w) - w) % w)
  })
  const names = (copy: number) => list.map((c) => <Link key={c.slug + copy} to={`/careers/${c.slug}`} aria-hidden={copy ? true : undefined} tabIndex={copy ? -1 : undefined} onPointerEnter={(e) => { if (e.pointerType === 'mouse') { hold.current = true; onPoint(c); fx('tick') } }} onPointerLeave={() => { hold.current = false; onPoint(null) }} onFocus={() => { hold.current = true }} onBlur={() => { hold.current = false }} className="name-link px-[.22em]">{c.name}</Link>)
  return <motion.div ref={track} style={{ x, skewX: reduce ? 0 : skew }} className="flex w-max whitespace-nowrap">{names(0)}{names(1)}</motion.div>
}

/** Career names that race when you scroll. Point at one and a picture of it follows you. */
export default function Names() {
  const [c, setC] = useState<Career | null>(null), last = useRef<Career | null>(null)
  if (c) last.current = c
  const px = useMotionValue(0), py = useMotionValue(0), x = useSpring(px, { stiffness: 300, damping: 26 }), y = useSpring(py, { stiffness: 300, damping: 26 }), tilt = useTransform(useVelocity(x), [-1800, 1800], [-16, 16], { clamp: true })
  const rows = useMemo(() => { const a = [...CAREERS].filter((k) => k.name.length < 24).sort(() => Math.random() - 0.5); return [a.slice(0, 9), a.slice(9, 18), a.slice(18, 27)] }, [])
  const box = useRef<HTMLElement>(null)
  return (
    <section ref={box} aria-label="Some of the careers" className="relative [overflow-x:clip] py-g5" onPointerMove={(e) => { const r = box.current!.getBoundingClientRect(); px.set(e.clientX - r.left); py.set(e.clientY - r.top) }}>
      <div className="display text-[clamp(2.7rem,7.2vw,7rem)] !leading-[1.16]">{rows.map((l, i) => <Row key={i} list={l} dir={i % 2 ? -1 : 1} onPoint={setC} />)}</div>
      <motion.div aria-hidden className="pointer-events-none absolute left-0 top-0 z-[2]" style={{ x, y, rotate: tilt }}>
        <motion.div initial={false} animate={{ scale: c ? 1 : 0, opacity: c ? 1 : 0 }} transition={{ type: 'spring', stiffness: 340, damping: 24 }} className="-ml-[110px] -mt-[250px] w-[220px] rounded-[22px] bg-white p-2 text-night shadow-[0_26px_50px_-22px_rgb(6_19_31/.6)]">
          {last.current && <><img src={`/photos/${last.current.category}.webp`} alt="" className="h-[150px] w-full rounded-[16px] object-cover" /><p className="line-clamp-2 p-1.5 text-[15px] font-medium leading-snug">{last.current.tagline}</p></>}
        </motion.div>
      </motion.div>
    </section>
  )
}
