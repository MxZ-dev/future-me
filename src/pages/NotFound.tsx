import { Link } from 'react-router-dom'
import { Compass, Home, Sparkles } from 'lucide-react'
import { Page } from '../components/ui'
import SearchBox from '../components/SearchBox'
import { useState } from 'react'
import { motion } from 'motion/react'
import { Starfield } from '../components/fx'

export default function NotFound() {
  const [q, setQ] = useState('')
  return (
    <Page title="Page not found" description="This page doesn’t exist.">
      <section className="dark-band sky-gradient relative -mt-[76px] min-h-[100svh] overflow-hidden pt-[76px]">
      <div className="absolute inset-0" aria-hidden><Starfield /></div>
      <div className="relative mx-auto max-w-3xl px-5 py-g5 text-center sm:px-6">
        <motion.p initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }} className="font-pixel text-sm uppercase tracking-widest text-lime">Error 404 · lost in space</motion.p>
        <h1 className="mt-4 leading-[.95]">
          <motion.span initial={{ y: 40, opacity: 0, rotate: -4 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 14 }} className="display block text-6xl sm:text-8xl">Wrong turn.</motion.span>
          <span className="mt-2 block font-display text-3xl font-[300] italic gradient-text">Happens on every good journey.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-md text-ink/80">We couldn’t find that page. Try searching for a career, or head somewhere new.</p>
        <div className="light-band mx-auto mt-8 max-w-md rounded-2xl text-left">
          <SearchBox value={q} onChange={setQ} label="Search careers" placeholder="e.g. pilot, designer, lawyer" />
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn btn-primary"><Home size={17} aria-hidden /> Home</Link>
          <Link to="/careers" className="btn"><Compass size={17} aria-hidden /> Careers</Link>
          <Link to="/discover" className="btn"><Sparkles size={17} aria-hidden /> Discover</Link>
        </div>
      </div>
      </section>
    </Page>
  )
}
