import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Page } from '../components/ui'
import { SplitReveal } from '../components/fx'
import FieldObject from '../components/three/FieldObject'
import LineBadge from '../components/wayfinding/LineBadge'
import { lineVars } from '../lib/lines'
import { categoryById, CATEGORIES } from '../data/categories'
import { careersInCategory } from '../data/careers'
import { RIGHT_NOW } from '../data/pathways'
import { RIASEC_INFO } from '../data/scoring'
import type { Riasec } from '../data/types'
import { missionsFor } from '../missions'
import { an } from '../lib/words'
import { useStore } from '../lib/store'
import { useFilters, applyFilters, sortCareers, FilterPanel, Results, Toolbar } from './Explorer'
import NotFound from './NotFound'

export default function Category() {
  const { category = '' } = useParams()
  const cat = categoryById(category)
  const { f, update, sort, setSort } = useFilters()
  const [open, setOpen] = useState(false)
  const country = useStore((s) => s.settings.country)
  const all = useMemo(() => careersInCategory(category), [category])
  const list = sortCareers(applyFilters(all, f), sort, country)
  if (!cat) return <NotFound />
  const missions = missionsFor(cat.id)
  const now = RIGHT_NOW[cat.id]
  const others = CATEGORIES.filter((c) => c.id !== cat.id)

  return (
    <Page title={`${cat.name} careers`} description={`${cat.blurb} Explore ${all.length} careers in ${cat.name}, try a mission and see how to get there.`}>
      <section className="ln flood relative overflow-hidden" style={lineVars(cat.id)}>
        <div className="mx-auto grid max-w-[1440px] items-center px-5 sm:px-10 lg:grid-cols-[1.3fr_1fr]">
          <div className="py-g4 lg:py-g5">
            <Link to="/careers" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline"><ArrowLeft size={18} aria-hidden /> All fields</Link>
            <SplitReveal as="h1" text={cat.name} className="display mt-g2 text-5xl sm:text-7xl" />
            <p className="mt-g3 max-w-xl text-lg">{cat.blurb}</p>
            <p className="mt-g2 text-lg font-bold">{all.length} careers. Often suits {cat.riasec.split('').slice(0, 2).map((l) => an(RIASEC_INFO[l as Riasec].name.toLowerCase())).join(' or ')}.</p>
          </div>
          <FieldObject category={cat.id} className="-mt-g3 h-[300px] lg:mt-0 lg:h-[440px]" />
        </div>
      </section>

      <div className="mx-auto grid max-w-[1440px] gap-g5 px-5 pb-g5 pt-g4 sm:px-10 lg:grid-cols-[1fr_340px]">
        <section aria-labelledby="list">
          <h2 id="list" className="sr-only">Careers in {cat.name}</h2>
          <Toolbar count={list.length} sort={sort} setSort={setSort} f={f} update={update} open={open} setOpen={setOpen} />
          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="card mb-g4 p-g3"><FilterPanel f={f} update={update} /></div>
              </motion.div>
            )}
          </AnimatePresence>
          <Results key={sort} list={list} badge={false} />
        </section>

        <aside className="space-y-g3 lg:sticky lg:top-[100px] lg:self-start">
          {missions.length > 0 && (
            <div className="ln flood rounded-lg p-g3" style={lineVars(cat.id)}>
              <h2 className="text-2xl font-extrabold leading-tight tracking-[-.02em]">Try it yourself</h2>
              <ul className="mt-g1 divide-y divide-line">
                {missions.map((m) => (
                  <li key={m.id}><Link to={`/try/${m.id}`} className="group flex min-h-16 items-center gap-3 py-2 font-bold leading-snug"><span className="flex-1 group-hover:underline">{m.title}<span className="block font-medium">{m.minutes} min</span></span><ArrowRight size={20} className="arrow-nudge" aria-hidden /></Link></li>
                ))}
              </ul>
            </div>
          )}
          {now && (
            <div>
              <h2 className="text-2xl font-extrabold tracking-[-.02em]">Do it right now</h2>
              <dl className="mt-g1 divide-y divide-line">
                {([['Today', now.today], ['This week', now.week], ['This month', now.month]] as const).map(([k, v]) => <div key={k} className="py-3"><dt className="font-bold">{k}</dt><dd className="text-muted">{v}</dd></div>)}
              </dl>
            </div>
          )}
          <div>
            <h2 className="text-2xl font-extrabold tracking-[-.02em]">Change here for</h2>
            <div className="mt-g2 flex flex-wrap gap-2">
              {others.map((o) => <Link key={o.id} to={`/careers/c/${o.id}`} aria-label={o.short} title={o.short} className="rounded transition-transform hover:-translate-y-0.5"><LineBadge category={o.id} className="h-11 w-[3.2rem] text-lg" /></Link>)}
            </div>
          </div>
        </aside>
      </div>
    </Page>
  )
}
