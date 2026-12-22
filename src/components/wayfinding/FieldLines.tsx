import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { CATEGORIES } from '../../data/categories'
import { careersInCategory } from '../../data/careers'
import { lineVars } from '../../lib/lines'
import LineBadge from './LineBadge'

/** All 192 careers on one map: a line per field, a stop per career. Point at a stop to read it. */
export default function FieldLines() {
  const [at, setAt] = useState<string | null>(null)
  return (
    <ul>
      {CATEGORIES.map((c, i) => {
        const list = careersInCategory(c.id)
        return (
          <li key={c.id} className="ln group/row relative" style={lineVars(c.id)}>
            <Link to={`/careers/c/${c.id}`} className="flex min-h-[60px] items-center gap-3 rounded-md font-extrabold tracking-[-.015em] sm:gap-4 md:w-72 lg:w-[22rem]">
              <LineBadge category={c.id} />
              <span className="pt-1 text-lg leading-tight underline-offset-4 group-hover/row:underline sm:text-xl">{c.name}</span>
              <span className="ml-auto pt-1 text-base font-medium text-muted md:hidden">{list.length}</span>
            </Link>
            <div className="absolute inset-y-0 left-72 right-0 hidden items-center md:flex lg:left-[22rem]" aria-hidden>
              <motion.span className="absolute inset-x-0 h-2 origin-left bg-lc transition-[height] duration-200 group-hover/row:h-3.5" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, delay: (i % 6) * 0.06, ease: [0.16, 1, 0.3, 1] }} />
              <span className="relative flex w-full justify-around">
                {list.map((x) => (
                  <Link key={x.slug} to={`/careers/${x.slug}`} tabIndex={-1} onPointerEnter={() => setAt(x.slug)} onPointerLeave={() => setAt(null)} className="group/stop relative grid h-11 w-9 place-items-center lg:w-11">
                    <span className="h-[18px] w-[18px] rounded-full border-[4px] border-lc bg-bg transition-transform duration-150 group-hover/stop:scale-[1.6]" />
                    {at === x.slug && <span className="dark-band pointer-events-none absolute bottom-[calc(100%-2px)] left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded px-3 pb-1.5 pt-2.5 text-base font-bold leading-none">{x.name}</span>}
                  </Link>
                ))}
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
