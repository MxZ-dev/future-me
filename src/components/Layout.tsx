import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Compass, Home, Map as MapIcon, Menu, Sparkles, Swords, UserRound, X, Columns3, BookOpen, Search } from 'lucide-react'
import Lenis from 'lenis'
import { useAuth, useStore } from '../lib/store'
import SoundToggle from './SoundToggle'
import CountryPicker from './CountryPicker'
import FeedbackButton from './Feedback'
import { Toaster, cx } from './ui'
import Companion from './Companion'
import { Marquee, Starfield } from './fx'

const CommandPalette = lazy(() => import('./CommandPalette'))

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="13" cy="20" r="8" fill="var(--primary)" />
      <circle cx="27" cy="20" r="10.5" fill="none" stroke="var(--ink)" strokeWidth="3" />
      <circle cx="27" cy="20" r="3.5" fill="var(--accent)" />
    </svg>
  )
}

const LINKS = [
  { to: '/discover', label: 'Discover', icon: Sparkles },
  { to: '/careers', label: 'Careers', icon: Compass },
  { to: '/try', label: 'Try it', icon: Swords },
  { to: '/compare', label: 'Compare', icon: Columns3 },
  { to: '/stories', label: 'Stories', icon: BookOpen },
]

let lenis: Lenis | null = null
export const getLenis = () => lenis

export default function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const [cmdk, setCmdk] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user } = useAuth()
  const name = useStore((s) => s.settings.name)
  const mission = pathname.startsWith('/try/')
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    lenis = new Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 0.95 })
    let raf = 0
    const loop = (t: number) => { lenis?.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); lenis = null }
  }, [])
  useEffect(() => { setMenu(false); setCmdk(false); lenis?.scrollTo(0, { immediate: true }) }, [pathname])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 21)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); setCmdk((v) => !v) }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])
  useEffect(() => { if (cmdk || menu) lenis?.stop(); else lenis?.start() }, [cmdk, menu])

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="skip-link">Skip to content</a>
      <RouteBar key={pathname} />
      {!mission && (
        <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
          <nav
            aria-label="Main"
            className={cx('mx-auto flex items-center gap-2 rounded-full border-2 border-ink bg-bg/85 pl-3 pr-2 backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)]',
              scrolled ? 'h-14 max-w-6xl shadow-[4px_4px_0_var(--shadow-c)]' : 'h-16 max-w-7xl shadow-none')}
          >
            <Link to="/" className="mr-1 flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full pr-2" aria-label="Future Me home">
              <motion.span whileHover={{ rotate: 180 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }} className="block"><Logo className="h-9 w-9" /></motion.span>
              <span className="font-wide text-[15px] font-[900] tracking-tight">FUTURE<span className="font-display text-[19px] font-[300] italic tracking-normal"> me</span></span>
            </Link>
            <ul className="hidden items-center lg:flex">
              {LINKS.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} className={({ isActive }) => cx('relative block whitespace-nowrap rounded-full px-3.5 py-2 text-[15px] font-semibold transition-colors', isActive ? 'text-bg' : 'hover:bg-soft')}>
                    {({ isActive }) => (<>
                      {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                      <span className="relative">{l.label}</span>
                    </>)}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="ml-auto flex items-center gap-1.5">
              <button onClick={() => setCmdk(true)} className="hidden h-10 items-center gap-2 rounded-full border-2 border-ink/15 px-3.5 text-sm text-muted transition-colors hover:border-ink hover:text-ink md:flex" aria-label="Search (Control K)">
                <Search size={16} aria-hidden /> <span className="hidden xl:inline">Search</span> <kbd className="rounded-md bg-soft px-1.5 font-mono text-[11px]">⌘K</kbd>
              </button>
              <button onClick={() => setCmdk(true)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-soft md:hidden" aria-label="Search"><Search size={19} /></button>
              <div className="hidden sm:block"><CountryPicker compact /></div>
              <SoundToggle />
              <Link to="/journey" className="btn btn-sm btn-primary hidden whitespace-nowrap rounded-full md:inline-flex">
                <UserRound size={16} aria-hidden /> {user ? (name ? name.split(' ')[0] : 'My Journey') : 'My Journey'}
              </Link>
              <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-soft lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu}>
                <Menu size={22} />
              </button>
            </div>
          </nav>
        </header>
      )}

      <AnimatePresence>
        {cmdk && (
          <Suspense fallback={null}>
            <CommandPalette onClose={() => setCmdk(false)} />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-50 bg-night/50 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)}>
            <motion.aside
              role="dialog" aria-modal="true" aria-label="Menu"
              className="dark-band absolute right-0 top-0 flex h-full w-[min(88vw,360px)] flex-col gap-1 overflow-hidden border-l-2 border-ink p-5"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Starfield density={0.0004} shooting={false} />
              <div className="relative mb-3 flex items-center justify-between">
                <span className="font-wide font-[900]">Menu</span>
                <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-soft" onClick={() => setMenu(false)} aria-label="Close menu"><X /></button>
              </div>
              {[{ to: '/', label: 'Home', icon: Home }, ...LINKS, { to: '/journey', label: 'My Journey', icon: MapIcon }, { to: '/about', label: 'About', icon: UserRound }].map((l, i) => (
                <motion.div key={l.to} className="relative" initial={{ opacity: 0, x: 34 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04, ease: [0.16, 1, 0.3, 1], duration: 0.5 }}>
                  <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => cx('flex items-center gap-3 rounded-2xl px-4 py-3 font-wide text-lg font-[800] uppercase tracking-tight', isActive ? 'bg-primary text-on-primary' : 'hover:bg-soft')}>
                    <l.icon size={20} aria-hidden /> {l.label}
                  </NavLink>
                </motion.div>
              ))}
              <div className="relative mt-auto"><CountryPicker /></div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="main" ref={mainRef} className={cx('flex-1', !mission && 'pb-24 lg:pb-0')}>{children}</main>

      {!mission && <Footer />}

      {!mission && (
        <nav className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(10px,env(safe-area-inset-bottom))] lg:hidden" aria-label="Quick">
          <ul className="mx-auto grid max-w-md grid-cols-5 rounded-full border-2 border-ink bg-bg/90 p-1 shadow-[4px_4px_0_var(--shadow-c)] backdrop-blur-xl">
            {DOCK.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => cx('relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-full text-[10.5px] font-bold', isActive ? 'text-bg' : 'text-muted')}>
                  {({ isActive }) => (<>
                    {isActive && <motion.span layoutId="dock-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                    <l.icon size={20} strokeWidth={isActive ? 2.6 : 2} aria-hidden className="relative" />
                    <span className="relative">{l.label}</span>
                  </>)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <Companion />
      <Toaster />
    </div>
  )
}

const DOCK = [{ to: '/', label: 'Home', icon: Home }, { to: '/discover', label: 'Discover', icon: Sparkles }, { to: '/careers', label: 'Careers', icon: Compass }, { to: '/try', label: 'Try it', icon: Swords }, { to: '/journey', label: 'Journey', icon: MapIcon }]

/** Gradient bar that sweeps across the top on every route change. */
function RouteBar() {
  return (
    <motion.div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px] origin-left"
      style={{ background: 'linear-gradient(90deg, var(--color-violet), var(--color-sunrise), var(--color-lime))' }}
      initial={{ scaleX: 0, opacity: 1 }} animate={{ scaleX: 1, opacity: [1, 1, 0] }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], times: [0, 0.7, 1] }} />
  )
}

function Footer() {
  return (
    <footer className="dark-band relative mt-g6 overflow-hidden border-t-2 border-ink">
      <Starfield density={0.0002} />
      <Marquee className="relative border-b border-ink/15 py-4" duration={50}>
        {['Explore', 'Try things', 'Change your mind', 'Ask questions', 'Start small', 'Keep going'].map((w) => (
          <span key={w} className="mx-g3 inline-flex items-center gap-g3 font-wide text-2xl font-[900] uppercase tracking-tight sm:text-4xl">{w}<Sparkles size={22} className="text-accent" aria-hidden /></span>
        ))}
      </Marquee>
      <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-g5 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <p className="max-w-xs text-sm text-muted">Your first career choice doesn't have to be your final one. Explore. Try things. Change your mind.</p>
          <div className="mt-5"><FeedbackButton dark /></div>
        </div>
        <FooterCol title="Explore" links={[['/discover', 'Discover yourself'], ['/careers', 'Career explorer'], ['/try', 'Try a career'], ['/compare', 'Compare careers'], ['/stories', 'Career journeys']]} />
        <FooterCol title="You" links={[['/journey', 'My Journey'], ['/profile', 'My profile'], ['/journey/roadmap', 'My roadmaps'], ['/signin', 'Sign in']]} />
        <FooterCol title="Future Me" links={[['/about', 'About & contact'], ['/privacy', 'Privacy'], ['/terms', 'Terms'], ['/sitemap.xml', 'Sitemap']]} />
      </div>
      <p aria-hidden className="relative select-none px-4 text-center font-wide text-[19vw] font-[900] uppercase leading-[.8] tracking-[-.06em] text-transparent [-webkit-text-stroke:1.5px_rgb(251_247_238/.22)]">
        Future<span className="font-display font-[300] normal-case italic tracking-normal">me</span>
      </p>
      <div className="relative border-t border-ink/15">
        <p className="mx-auto max-w-7xl px-6 py-5 text-xs text-muted">© {new Date().getFullYear()} Future Me — made by Zayan & Yuvaan. Career information is for exploration, not professional advice. Sounds from Mixkit.</p>
      </div>
    </footer>
  )
}
function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="eyebrow text-[11px]">{title}</p>
      <ul className="mt-3 space-y-2">
        {links.map(([to, label]) => (
          <li key={to}>{to.endsWith('.xml') ? <a href={to} className="text-sm transition-colors hover:text-accent">{label}</a> : <Link to={to} className="text-sm transition-colors hover:text-accent">{label}</Link>}</li>
        ))}
      </ul>
    </div>
  )
}
