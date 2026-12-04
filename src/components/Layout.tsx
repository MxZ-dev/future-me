import { useEffect, useRef, useState, type ReactNode } from 'react'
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
  useEffect(() => { setMenu(false); lenis?.scrollTo(0, { immediate: true }) }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="skip-link">Skip to content</a>
      {!mission && (
        <header className="sticky top-0 z-40 border-b-2 border-ink/90 bg-bg/85 backdrop-blur-md transition-colors">
          <nav className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6" aria-label="Main">
            <Link to="/" className="mr-2 flex items-center gap-2 rounded-xl" aria-label="Future Me home">
              <Logo className="h-9 w-9" />
              <span className="font-wide text-[15px] font-[900] tracking-tight">FUTURE<span className="font-display text-[19px] font-[300] italic tracking-normal"> me</span></span>
            </Link>
            <ul className="hidden items-center gap-1 lg:flex">
              {LINKS.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} className={({ isActive }) => cx('relative rounded-xl px-3 py-2 font-grotesk text-[15px] font-semibold transition-colors hover:bg-soft', isActive && 'text-primary')}>
                    {({ isActive }) => (<>{l.label}{isActive && <motion.span layoutId="nav-dot" className="absolute inset-x-3 -bottom-[3px] h-[3px] rounded-full bg-accent" />}</>)}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="ml-auto flex items-center gap-1.5">
              <Link to="/careers?focus=search" className="grid h-10 w-10 place-items-center rounded-xl hover:bg-soft lg:hidden" aria-label="Search careers"><Search size={19} /></Link>
              <div className="hidden sm:block"><CountryPicker compact /></div>
              <SoundToggle />
              <Link to="/journey" className="btn btn-sm btn-primary hidden md:inline-flex">
                <UserRound size={16} aria-hidden /> {user ? (name ? name.split(' ')[0] : 'My Journey') : 'My Journey'}
              </Link>
              <button className="grid h-10 w-10 place-items-center rounded-xl hover:bg-soft lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu}>
                <Menu size={22} />
              </button>
            </div>
          </nav>
        </header>
      )}

      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-50 bg-ink/40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)}>
            <motion.aside
              role="dialog" aria-modal="true" aria-label="Menu"
              className="absolute right-0 top-0 flex h-full w-[min(88vw,360px)] flex-col gap-2 border-l-2 border-ink bg-bg p-5"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="font-wide font-[900]">Menu</span>
                <button className="grid h-10 w-10 place-items-center rounded-xl hover:bg-soft" onClick={() => setMenu(false)} aria-label="Close menu"><X /></button>
              </div>
              {[{ to: '/', label: 'Home', icon: Home }, ...LINKS, { to: '/journey', label: 'My Journey', icon: MapIcon }, { to: '/about', label: 'About', icon: UserRound }].map((l) => (
                <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => cx('flex items-center gap-3 rounded-2xl px-4 py-3 font-grotesk text-lg font-semibold', isActive ? 'bg-ink text-bg' : 'hover:bg-soft')}>
                  <l.icon size={20} aria-hidden /> {l.label}
                </NavLink>
              ))}
              <div className="mt-auto"><CountryPicker /></div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="main" ref={mainRef} className={cx('flex-1', !mission && 'pb-20 lg:pb-0')}>{children}</main>

      {!mission && <Footer />}

      {!mission && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Quick">
          <ul className="mx-auto grid max-w-lg grid-cols-5">
            {[{ to: '/', label: 'Home', icon: Home }, { to: '/discover', label: 'Discover', icon: Sparkles }, { to: '/careers', label: 'Careers', icon: Compass }, { to: '/try', label: 'Try it', icon: Swords }, { to: '/journey', label: 'Journey', icon: MapIcon }].map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => cx('flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold', isActive ? 'text-primary' : 'text-muted')}>
                  {({ isActive }) => (<><l.icon size={21} strokeWidth={isActive ? 2.6 : 2} aria-hidden />{l.label}</>)}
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

function Footer() {
  return (
    <footer className="mt-24 border-t-2 border-ink bg-ink text-bg">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <p className="font-wide text-2xl font-[900] leading-none">FUTURE<span className="font-display font-[300] italic"> me</span></p>
          <p className="mt-4 max-w-xs text-sm opacity-80">Your first career choice doesn't have to be your final one. Explore. Try things. Change your mind.</p>
          <div className="mt-5"><FeedbackButton dark /></div>
        </div>
        <FooterCol title="Explore" links={[['/discover', 'Discover yourself'], ['/careers', 'Career explorer'], ['/try', 'Try a career'], ['/compare', 'Compare careers'], ['/stories', 'Career journeys']]} />
        <FooterCol title="You" links={[['/journey', 'My Journey'], ['/profile', 'My profile'], ['/journey/roadmap', 'My roadmaps'], ['/signin', 'Sign in']]} />
        <FooterCol title="Future Me" links={[['/about', 'About & contact'], ['/privacy', 'Privacy'], ['/terms', 'Terms'], ['/sitemap.xml', 'Sitemap']]} />
      </div>
      <div className="border-t border-bg/15">
        <p className="mx-auto max-w-7xl px-6 py-5 text-xs opacity-70">© {new Date().getFullYear()} Future Me — made by Zayan & Yuvaan. Career information is for exploration, not professional advice. Sounds from Mixkit.</p>
      </div>
    </footer>
  )
}
function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="font-pixel text-xs uppercase tracking-widest opacity-60">{title}</p>
      <ul className="mt-3 space-y-2">
        {links.map(([to, label]) => (
          <li key={to}>{to.endsWith('.xml') ? <a href={to} className="text-sm opacity-90 hover:underline">{label}</a> : <Link to={to} className="text-sm opacity-90 hover:underline">{label}</Link>}</li>
        ))}
      </ul>
    </div>
  )
}
