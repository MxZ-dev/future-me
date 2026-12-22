import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Page } from '../components/ui'
import SearchBox from '../components/SearchBox'
import { SplitReveal } from '../components/fx'

export default function NotFound() {
  const [q, setQ] = useState('')
  return (
    <Page title="Page not found" description="This page doesn’t exist.">
      <section className="dark-band relative -mb-g6 overflow-hidden pb-g6">
        <div className="mx-auto max-w-[1440px] px-5 pt-g6 sm:px-10">
          <SplitReveal as="h1" text="End of the line." className="display text-6xl sm:text-[8.5rem]" />
        </div>
        <div className="relative mt-g4 h-16" aria-hidden>
          <motion.span className="absolute left-0 top-6 h-4 w-[72%] origin-left bg-accent" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }} />
          <motion.span className="absolute left-[72%] top-0 h-16 w-4 bg-accent" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.8, type: 'spring', stiffness: 400, damping: 16 }} />
          <motion.span className="absolute top-[18px] h-7 w-20 rounded-full bg-white" initial={{ left: '-10%' }} animate={{ left: ['-10%', 'calc(72% - 84px)', 'calc(72% - 100px)', 'calc(72% - 90px)'] }} transition={{ delay: 0.7, duration: 1.5, times: [0, 0.7, 0.85, 1], ease: 'easeOut' }} />
        </div>
        <div className="mx-auto max-w-[1440px] px-5 pt-g3 sm:px-10">
          <p className="max-w-md text-lg text-muted">There’s no page at this address. Search for a career, or change here for somewhere new.</p>
          <div className="light-band mt-g3 max-w-md rounded-md bg-transparent"><SearchBox value={q} onChange={setQ} label="Search careers" placeholder="Pilot, designer, lawyer…" /></div>
          <div className="mt-g3 flex flex-wrap gap-2">
            <Link to="/" className="btn btn-primary">Home</Link>
            <Link to="/careers" className="btn">Careers</Link>
            <Link to="/discover" className="btn">Discover</Link>
          </div>
        </div>
      </section>
    </Page>
  )
}
