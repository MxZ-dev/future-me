import { useState } from 'react'
import { Link } from 'react-router-dom'
import Sky from '../components/Sky'
import { Page } from '../components/ui'
import SearchBox from '../components/SearchBox'
import { SplitReveal } from '../components/fx'

export default function NotFound() {
  const [q, setQ] = useState('')
  return (
    <Page title="Page not found" description="This page doesn’t exist.">
      <Sky className="mx-2 -mt-[68px] min-h-[calc(100svh-16px)] rounded-[32px] pt-[68px]" bank="h-[34%]" sunClass="right-[10%] top-28">
        <div className="relative z-[3] mx-auto max-w-[1440px] px-5 pt-g6 sm:px-10">
          <SplitReveal as="h1" text="Lost in the *clouds.*" className="display text-6xl sm:text-[8.5rem]" />
        </div>
        <div className="relative z-[3] mx-auto max-w-[1440px] px-5 pt-g3 sm:px-10">
          <p className="max-w-md text-lg text-muted">There’s no page at this address. Search for a career, or start somewhere new.</p>
          <div className="mt-g3 max-w-md rounded-md bg-transparent"><SearchBox value={q} onChange={setQ} label="Search careers" placeholder="Pilot, designer, lawyer…" /></div>
          <div className="mt-g3 flex flex-wrap gap-2">
            <Link to="/" className="btn btn-primary">Home</Link>
            <Link to="/careers" className="btn">Careers</Link>
            <Link to="/discover" className="btn">Discover</Link>
          </div>
        </div>
      </Sky>
    </Page>
  )
}
