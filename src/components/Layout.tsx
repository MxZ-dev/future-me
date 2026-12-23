import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Compass, Home, Map as MapIcon, Menu, Sparkles, Swords, UserRound, X, Columns3, BookOpen, Search } from 'lucide-react'
import Lenis from 'lenis'
import { useAuth, useStore } from '../lib/store'
import SoundToggle from './SoundToggle'
import CountryPicker from './CountryPicker'
import FeedbackButton from './Feedback'
import { Toaster, cx } from './ui'
import Companion from './Companion'
import { Wordmark } from './fx'
import Sparks from './fx/Sparks'
import { finePointer, prefersReducedMotion } from './fx/motion'
import { fx, cueJustPlayed } from '../lib/sound'

const CommandPalette = lazy(() => import('./CommandPalette'))

/** You, and the you that is still forming. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="12" cy="20" r="8" fill="currentColor" />
      <circle cx="27" cy="20" r="10.5" fill="#c6fb3f" stroke="currentColor" strokeWidth="3" />
      <circle cx="27" cy="20" r="3.6" fill="currentColor" />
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

export default function Layout({ children, pathname }: { children: ReactNode; pathname: string }) {
  const [menu, setMenu] = useState(false)
  const [cmdk, setCmdk] = useState(false)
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
    const on = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); setCmdk((v) => !v) }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])
  // Anything you press answers with a soft tap, unless it already made a sound of its own
  useEffect(() => {
    const on = (e: MouseEvent) => { if (e.target instanceof Element && e.target.closest('a, button, summary, [role=switch], select')) setTimeout(() => { if (!cueJustPlayed()) fx('tap') }) }
    addEventListener('click', on, true)
    return () => removeEventListener('click', on, true)
  }, [])
  // Tiles lean under the pointer
  useEffect(() => {
    if (prefersReducedMotion() || !finePointer()) return
    let was: HTMLElement | null = null
    const on = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>('.tile') : null
      if (was && was !== el) { was.style.removeProperty('--rx'); was.style.removeProperty('--ry') }
      was = el; if (!el) return
      const r = el.getBoundingClientRect(); el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 15).toFixed(1)}deg`); el.style.setProperty('--rx', `${((0.5 - (e.clientY - r.top) / r.height) * 13).toFixed(1)}deg`)
    }
    addEventListener('pointermove', on, { passive: true })
    return () => removeEventListener('pointermove', on)
  }, [])
  useEffect(() => { if (cmdk || menu) lenis?.stop(); else lenis?.start() }, [cmdk, menu])

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="skip-link">Skip to content</a>
      <Sparks />
      {!mission && (
        <header className="sticky top-2 z-40 mx-auto mt-2 h-[60px] w-[calc(100%-32px)] max-w-[1180px] rounded-full bg-bg shadow-[0_1px_0_rgb(6_19_31/.08),0_14px_34px_-18px_rgb(6_19_31/.45)]">
          <nav aria-label="Main" className="flex h-full items-stretch gap-1 pl-4 pr-2">
            <Link to="/" className="mr-5 flex shrink-0 items-center gap-2.5 whitespace-nowrap" aria-label="Future Me home">
              <Logo className="h-9 w-9" />
              <span className="text-xl font-semibold tracking-[-.05em]">Future Me</span>
            </Link>
            <ul className="hidden items-stretch lg:flex">
              {LINKS.map((l) => (
                <li key={l.to} className="flex">
                  <NavLink to={l.to} className={({ isActive }) => cx('relative isolate flex items-center whitespace-nowrap px-3.5 text-base font-semibold transition-colors', isActive ? 'text-ink' : 'text-muted hover:text-ink')}>
                    {({ isActive }) => (<>
                      {l.label}
                      {isActive && <motion.span layoutId="nav-mark" className="absolute inset-x-0.5 inset-y-2.5 -z-10 rounded-full bg-soft" transition={{ type: 'spring', stiffness: 420, damping: 38 }} />}
                    </>)}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="ml-auto flex items-center gap-1">
              <button onClick={() => setCmdk(true)} className="hidden h-11 items-center gap-2 rounded-md px-3 text-base font-semibold text-muted transition-colors hover:bg-soft hover:text-ink md:flex" aria-label="Search (Control K)">
                <Search size={19} aria-hidden /> <span className="hidden xl:inline">Search</span>
              </button>
              <button onClick={() => setCmdk(true)} className="grid h-11 w-11 place-items-center rounded-md hover:bg-soft md:hidden" aria-label="Search"><Search size={21} /></button>
              <div className="hidden sm:block"><CountryPicker compact /></div>
              <SoundToggle />
              <Link to="/journey" className="btn btn-primary !min-h-11 !rounded-full ml-1 hidden whitespace-nowrap md:inline-flex">
                {user && name ? name.split(' ')[0] : 'My Journey'}
              </Link>
              <button className="grid h-11 w-11 place-items-center rounded-md hover:bg-soft lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu}>
                <Menu size={24} />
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
          <motion.div className="fixed inset-0 z-50 bg-night/70 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)}>
            <motion.aside
              role="dialog" aria-modal="true" aria-label="Menu"
              className="absolute right-0 top-0 flex h-full w-[min(88vw,360px)] flex-col gap-1 overflow-hidden bg-bg p-5"
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 340, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative mb-3 flex items-center justify-between">
                <span className="pt-1 text-xl font-extrabold">Menu</span>
                <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-soft" onClick={() => setMenu(false)} aria-label="Close menu"><X /></button>
              </div>
              {[{ to: '/', label: 'Home', icon: Home }, ...LINKS, { to: '/journey', label: 'My Journey', icon: MapIcon }, { to: '/about', label: 'About', icon: UserRound }].map((l, i) => (
                <motion.div key={l.to} className="relative" initial={{ opacity: 0, x: 34 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04, ease: [0.16, 1, 0.3, 1], duration: 0.5 }}>
                  <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => cx('flex items-center gap-3 rounded-md px-4 py-3 text-lg font-extrabold ', isActive ? 'bg-primary text-on-primary' : 'hover:bg-soft')}>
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
        <nav className="fixed inset-x-3 bottom-[max(10px,env(safe-area-inset-bottom))] z-40 rounded-full bg-bg shadow-[0_0_0_1px_rgb(6_19_31/.08),0_16px_34px_-14px_rgb(6_19_31/.5)] lg:hidden" aria-label="Quick">
          <ul className="mx-auto grid max-w-lg grid-cols-5">
            {DOCK.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} end={l.to === '/'} className={({ isActive }) => cx('relative isolate flex min-h-[60px] flex-col items-center justify-center gap-1 text-[13px] font-semibold', isActive ? 'text-ink' : 'text-muted')}>
                  {({ isActive }) => (<>
                    {isActive && <motion.span layoutId="dock-mark" className="absolute inset-x-1 inset-y-1.5 -z-10 rounded-full bg-lime" transition={{ type: 'spring', stiffness: 420, damping: 38 }} />}
                    <l.icon size={21} aria-hidden />
                    {l.label}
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

function Footer() {
  return (
    <footer className="mt-g6 overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-5 pb-g3 pt-g5 sm:px-10">
        <Wordmark text="Future Me" />
        <div className="mt-g5 grid gap-10 sm:grid-cols-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="sm:col-span-3 lg:col-span-1">
            <p className="max-w-xs text-muted">Your first career choice doesn't have to be your final one.</p>
            <div className="mt-5"><FeedbackButton /></div>
          </div>
          <FooterCol title="Explore" links={[['/discover', 'Discover yourself'], ['/careers', 'Career explorer'], ['/try', 'Try a career'], ['/compare', 'Compare careers'], ['/stories', 'Career journeys']]} />
          <FooterCol title="You" links={[['/journey', 'My Journey'], ['/profile', 'My profile'], ['/journey/roadmap', 'My roadmaps'], ['/signin', 'Sign in']]} />
          <FooterCol title="Future Me" links={[['/about', 'About & contact'], ['/privacy', 'Privacy'], ['/terms', 'Terms'], ['/sitemap.xml', 'Sitemap']]} />
        </div>
        <p className="mt-g5 border-t border-line pt-5 text-sm text-muted">© {new Date().getFullYear()} Future Me, made by Zayan and Yuvaan. Career information is for exploration, not professional advice. Sounds from Mixkit.</p>
      </div>
    </footer>
  )
}
function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="font-bold">{title}</p>
      <ul className="mt-2">
        {links.map(([to, label]) => (
          <li key={to}>{to.endsWith('.xml') ? <a href={to} className="inline-flex min-h-9 items-center text-muted hover:text-ink hover:underline">{label}</a> : <Link to={to} className="inline-flex min-h-9 items-center text-muted hover:text-ink hover:underline">{label}</Link>}</li>
        ))}
      </ul>
    </div>
  )
}
