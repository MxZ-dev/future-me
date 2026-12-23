import { Link } from 'react-router-dom'
import { CATEGORIES } from '../data/categories'
import { careersInCategory } from '../data/careers'
import { fx } from '../lib/sound'
import { TONES, toneOf } from '../lib/tones'

/** All 16 fields as tiles. Point at one: its colour floods in and its object jumps out. */
export default function FieldIndex() {
  return (
    <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {CATEGORIES.map((c) => {
        const t = TONES[toneOf(c.id)]
        return (
          <li key={c.id}>
            <Link to={`/careers/c/${c.id}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') fx('tick') }} className="tile group relative isolate flex h-[210px] flex-col justify-end overflow-clip rounded-[28px] bg-surface p-4 sm:h-[270px] sm:p-g3" style={{ ['--t' as string]: t.bg, ['--tf' as string]: t.fg }}>
              <img src={`/objects/${c.id}.webp`} alt="" loading="lazy" className="tile-obj absolute left-1/2 top-[-4%] h-[78%] -translate-x-1/2" />
              <span className="relative text-xl font-semibold leading-tight tracking-[-.04em] sm:text-2xl">{c.short}</span>
              <span className="relative text-base opacity-80">{careersInCategory(c.id).length} careers</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
