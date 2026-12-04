import { Link } from 'react-router-dom'
import { Compass, Home, Sparkles } from 'lucide-react'
import { Page } from '../components/ui'
import SearchBox from '../components/SearchBox'
import { useState } from 'react'

export default function NotFound() {
  const [q, setQ] = useState('')
  return (
    <Page title="Page not found" description="This page doesn’t exist." palette="sky">
      <section className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-6">
        <p className="font-pixel text-sm uppercase tracking-widest text-muted">Error 404</p>
        <h1 className="mt-4 leading-[.9]">
          <span className="block font-condensed text-8xl uppercase sm:text-9xl">Wrong turn.</span>
          <span className="mt-2 block font-display text-3xl font-[300] italic">Happens on every good journey.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-md text-muted">We couldn’t find that page. Try searching for a career, or head somewhere new.</p>
        <div className="mx-auto mt-8 max-w-md text-left">
          <SearchBox value={q} onChange={setQ} label="Search careers" placeholder="e.g. pilot, designer, lawyer" />
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn btn-primary"><Home size={17} aria-hidden /> Home</Link>
          <Link to="/careers" className="btn"><Compass size={17} aria-hidden /> Careers</Link>
          <Link to="/discover" className="btn"><Sparkles size={17} aria-hidden /> Discover</Link>
        </div>
      </section>
    </Page>
  )
}
