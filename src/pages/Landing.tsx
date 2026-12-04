import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, Compass, Sparkles, Swords, Eye, Footprints, Sprout, Shuffle, Mail, Check } from 'lucide-react'
import Instagram from '../components/InstagramIcon'
import { Page, ArrowLink, cx } from '../components/ui'
import { getLenis } from '../components/Layout'
import { useStore } from '../lib/store'

const FutureOrb = lazy(() => import('../components/FutureOrb'))
gsap.registerPlugin(ScrollTrigger)

const ENTRIES = [
  { to: '/discover', icon: Sparkles, kicker: 'About 10 minutes', title: 'Find what fits you', body: 'Answer playful, real-life scenarios. Get a profile of your strengths and careers worth exploring.', cta: 'Start discovering', tone: 'bg-primary text-on-primary' },
  { to: '/careers', icon: Compass, kicker: '192 careers · 16 fields', title: 'Wander the career map', body: 'Browse by what you enjoy. See real days, real pay and the different ways in.', cta: 'Explore careers', tone: 'bg-surface' },
  { to: '/try', icon: Swords, kicker: '48 missions', title: 'Try a job for ten minutes', body: 'Argue a case, debug a game, plan a flight. Find out how it feels before you decide anything.', cta: 'Pick a mission', tone: 'bg-accent text-on-accent' },
]

const STORY = [
  { icon: Eye, n: '01', title: 'Notice', body: 'What you enjoy, what you’re good at, what matters to you — and what the people around you hope for.' },
  { icon: Compass, n: '02', title: 'Explore', body: 'Careers you’ve heard of and dozens you haven’t. What the days are really like, not just the title.' },
  { icon: Swords, n: '03', title: 'Try', body: 'Small missions that let you feel the work. Loved it? Hated it? Both are useful answers.' },
  { icon: Footprints, n: '04', title: 'Take a step', body: 'A roadmap for your country, from where you are now. One small thing today, not a ten-year plan.' },
  { icon: Sprout, n: '05', title: 'Grow & change', body: 'Reflect, track what you’ve learned, update the picture. Your future self is allowed to change.' },
]

function useCanRender3D() {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const canvas = document.createElement('canvas')
    const gl = !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (!reduce && gl && !saveData && matchMedia('(min-width: 768px)').matches) {
      const id = window.setTimeout(() => setOk(true), 250)
      return () => window.clearTimeout(id)
    }
  }, [])
  return ok
}

export default function Landing() {
  const show3D = useCanRender3D()
  const started = useStore((s) => s.attempts.length + s.saved.length + s.missions.length > 0)
  const name = useStore((s) => s.settings.name)
  const storyRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const manifestoRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const lenis = getLenis()
    const onScroll = () => ScrollTrigger.update()
    lenis?.on('scroll', onScroll)
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const track = trackRef.current!
        const distance = () => track.scrollWidth - window.innerWidth + 96
        gsap.to(track, {
          x: () => -distance(), ease: 'none',
          scrollTrigger: { trigger: storyRef.current, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
        })
        gsap.from('.story-card', { y: 60, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: storyRef.current, start: 'top 70%' } })
      })
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.manifesto-line', { yPercent: 110, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: manifestoRef.current, start: 'top 75%' } })
        gsap.to('.manifesto-strike', { scaleX: 1, duration: 0.7, ease: 'power2.inOut', stagger: 0.15, scrollTrigger: { trigger: manifestoRef.current, start: 'top 55%' } })
      })
    })
    return () => { ctx.revert(); mm.revert(); lenis?.off('scroll', onScroll) }
  }, [])

  return (
    <Page title="Future Me" description="Explore careers, try real tasks and build a path that fits you. A free career-discovery space for students." palette="sky">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="dot-grid absolute inset-0 opacity-60" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-5 pb-10 pt-12 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:pb-16 lg:pt-20">
          <div>
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="eyebrow">
              {started ? `Welcome back${name ? `, ${name.split(' ')[0]}` : ''}` : 'Career discovery for students'}
            </motion.p>
            <h1 className="mt-4 leading-[.9]">
              <motion.span initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="block font-grotesk text-3xl font-medium tracking-tight sm:text-5xl">
                Meet the person
              </motion.span>
              <motion.span initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="mt-1 block font-display text-[3.6rem] font-[300] italic tracking-[-.04em] sm:text-[6.5rem] lg:text-[7.4rem]">
                you’re <span className="font-[900] not-italic text-primary">becoming.</span>
              </motion.span>
            </h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="mt-6 max-w-lg text-lg text-muted">
              Not a test that tells you who to be. A place to notice what you love, try real work, and take one small step at a time.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="mt-8 flex flex-wrap gap-3">
              {started ? <ArrowLink to="/journey">Continue my journey</ArrowLink> : <ArrowLink to="/discover">Start discovering</ArrowLink>}
              <ArrowLink to="/careers" variant="plain">Browse careers</ArrowLink>
            </motion.div>
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              {['Free', 'No sign-up needed', 'Made for ages 12+'].map((t) => <li key={t} className="flex items-center gap-1.5"><Check size={15} className="text-primary" aria-hidden />{t}</li>)}
            </ul>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-[520px]">
            <div className="orb inset-[12%] bg-primary/40" aria-hidden />
            <div className="orb right-[8%] top-[10%] h-1/3 w-1/3 bg-accent/40" aria-hidden />
            {show3D ? (
              <Suspense fallback={<StaticOrb />}><FutureOrb /></Suspense>
            ) : <StaticOrb />}
            <span className="absolute bottom-[14%] left-0 rotate-[-4deg] rounded-xl border-2 border-ink bg-surface px-3 py-1.5 font-grotesk text-sm font-bold shadow-[var(--shadow-brut)]">future you</span>
            <span className="absolute right-0 top-[18%] rotate-[5deg] rounded-xl border-2 border-ink bg-accent px-3 py-1.5 font-grotesk text-sm font-bold text-on-accent shadow-[var(--shadow-brut)]">many paths</span>
          </div>
        </div>
      </section>

      {/* ENTRY CARDS */}
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-6" aria-labelledby="start-h">
        <h2 id="start-h" className="font-grotesk text-sm font-bold uppercase tracking-[.18em] text-muted">Three ways to begin</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {ENTRIES.map((e, i) => (
            <motion.div key={e.to} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ delay: i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
              <Link to={e.to} className={cx('card card-hover group flex h-full flex-col p-6', e.tone)}>
                <span className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-current"><e.icon size={22} aria-hidden /></span>
                <p className="mt-5 font-grotesk text-xs font-bold uppercase tracking-[.16em]">{e.kicker}</p>
                <h3 className="mt-1 font-display text-3xl font-[800] leading-tight tracking-tight">{e.title}</h3>
                <p className="mt-3 flex-1">{e.body}</p>
                <span className="mt-6 inline-flex items-center gap-2 font-grotesk font-bold">{e.cta}<ArrowRight size={18} className="arrow-nudge" aria-hidden /></span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SCROLL STORY */}
      <section ref={storyRef} className="relative overflow-hidden bg-ink py-16 text-bg lg:flex lg:h-dvh lg:items-center lg:py-0" aria-labelledby="how-h">
        <div className="pointer-events-none absolute inset-0 opacity-[.07] dot-grid" aria-hidden style={{ filter: 'invert(1)' }} />
        <div ref={trackRef} className="relative flex flex-col gap-5 px-5 sm:px-6 lg:w-max lg:flex-row lg:items-stretch lg:gap-6 lg:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          <div className="lg:w-[420px] lg:shrink-0 lg:self-center">
            <p className="font-pixel text-xs uppercase tracking-widest text-tint">How it works</p>
            <h2 id="how-h" className="mt-3 font-condensed text-6xl uppercase leading-[.9] sm:text-7xl">
              A loop,<br /><span className="font-display font-[300] normal-case italic">not a ladder.</span>
            </h2>
            <p className="mt-5 max-w-sm opacity-80">Most people don’t find their thing in one go. They notice, try, adjust — again and again. Future Me is built around that.</p>
          </div>
          {STORY.map((s) => (
            <article key={s.n} className="story-card flex flex-col rounded-[26px] border-2 border-bg/25 bg-bg/[.06] p-7 lg:h-[56vh] lg:w-[340px] lg:shrink-0">
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-bg text-ink"><s.icon size={22} aria-hidden /></span>
                <span className="font-condensed text-5xl text-bg/25">{s.n}</span>
              </div>
              <h3 className="mt-auto pt-10 font-display text-4xl font-[800] tracking-tight">{s.title}</h3>
              <p className="mt-3 opacity-80">{s.body}</p>
            </article>
          ))}
          <div className="flex items-center lg:w-[300px] lg:shrink-0 lg:pr-24">
            <Link to="/discover" className="btn btn-accent">Start the loop <ArrowRight size={18} aria-hidden /></Link>
          </div>
        </div>
      </section>

      {/* MANIFESTO */}
      <section ref={manifestoRef} className="mx-auto max-w-7xl px-5 py-20 sm:px-6 lg:py-28" aria-labelledby="choose-h">
        <p className="eyebrow">Our philosophy</p>
        <h2 id="choose-h" className="mt-4 font-condensed text-[17vw] uppercase leading-[.85] tracking-tight sm:text-[8.5rem]">
          <span className="block overflow-hidden"><span className="manifesto-line block">You don’t</span></span>
          <span className="block overflow-hidden"><span className="manifesto-line block">have to <span className="font-display font-[300] normal-case italic text-primary">choose.</span></span></span>
        </h2>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {[
            ['Your first career', 'doesn’t have to be your last.', 'Most adults change direction more than once. Each turn adds skills to the next one.'],
            ['Liking two things', 'isn’t a problem to fix.', 'Science and art. Sport and data. Plenty of careers live exactly where your interests overlap.'],
            ['Not knowing yet', 'is a perfectly good place to start.', 'You don’t need a ten-year plan. You need something interesting to try this week.'],
          ].map(([a, b, c]) => (
            <div key={a} className="stripe">
              <p className="font-grotesk text-xl font-bold"><span className="relative inline-block">{a}<span className="manifesto-strike absolute left-0 top-1/2 h-[3px] w-full origin-left scale-x-0 bg-accent" aria-hidden /></span> {b}</p>
              <p className="mt-2 text-muted">{c}</p>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-4">
          <ArrowLink to="/careers?alt=1" variant="plain">Careers with a way in besides university</ArrowLink>
          <Link to="/stories" className="inline-flex items-center gap-2 font-grotesk font-semibold underline-offset-4 hover:underline"><Shuffle size={17} aria-hidden /> See how real paths wander</Link>
        </div>
      </section>

      {/* WHAT YOU GET (bento) */}
      <section className="mx-auto max-w-7xl px-5 sm:px-6" aria-labelledby="inside-h">
        <h2 id="inside-h" className="font-display text-4xl font-[300] tracking-tight sm:text-5xl">Inside <span className="font-[900] italic">Future Me</span></h2>
        <div className="mt-8 grid auto-rows-[minmax(150px,auto)] gap-4 md:grid-cols-4">
          <BentoCard to="/discover" className="md:col-span-2 md:row-span-2 bg-tint" title="An analytic profile" body="Your interest mix, values and strengths as a radar — and why each career suggestion fits. Suggestions to explore, never predictions." big />
          <BentoCard to="/compare" title="Compare 2–3 careers" body="Side by side, framed as fit — not better or worse." />
          <BentoCard to="/journey/roadmap" title="Roadmaps for 4 countries" body="India, US, UK and UAE: exams, degrees and other ways in." className="bg-accent text-on-accent" />
          <BentoCard to="/journey" title="My Journey" body="Goals, reflections, an exploration streak and a thoughtful AI companion." className="md:col-span-2" />
        </div>
      </section>

      {/* ABOUT TEASER */}
      <section className="mx-auto mt-20 max-w-7xl px-5 sm:px-6">
        <div className="card relative overflow-hidden p-8 sm:p-12">
          <div className="orb -right-20 -top-20 h-72 w-72 bg-primary/30" aria-hidden />
          <p className="eyebrow relative">Made by students, for students</p>
          <p className="relative mt-4 max-w-3xl font-display text-3xl font-[300] leading-snug sm:text-4xl">
            We’re <span className="font-[800] italic">Zayan</span> and <span className="font-[800] italic">Yuvaan</span>. We built Future Me because “what do you want to be?” deserves a better answer than a guess.
          </p>
          <div className="relative mt-8 flex flex-wrap gap-3">
            <ArrowLink to="/about">About us</ArrowLink>
            <a className="btn" href="https://instagram.com/x.Future_Me.x" target="_blank" rel="noopener noreferrer"><Instagram size={17} aria-hidden /> @x.Future_Me.x</a>
            <a className="btn btn-ghost" href="mailto:y.future.x.me.y@gmail.com"><Mail size={17} aria-hidden /> Email us</a>
          </div>
        </div>
      </section>
    </Page>
  )
}

function StaticOrb() {
  return (
    <div className="absolute inset-[14%] animate-float rounded-full border-2 border-ink" aria-hidden
      style={{ background: 'radial-gradient(circle at 32% 28%, #ffffff 0%, #9fd0f5 22%, #5aa9e6 52%, #1f6fb2 100%)', boxShadow: 'inset -18px -24px 40px rgb(13 27 42 / .25), 0 30px 60px -20px rgb(31 111 178 / .5)' }}>
      <span className="absolute -right-3 top-1/4 h-8 w-8 rounded-full border-2 border-ink bg-accent" />
      <span className="absolute bottom-2 left-6 h-5 w-5 rounded-full border-2 border-ink bg-surface" />
    </div>
  )
}

function BentoCard({ to, title, body, className, big }: { to: string; title: string; body: string; className?: string; big?: boolean }) {
  return (
    <Link to={to} className={cx('card card-hover group flex flex-col justify-between p-6', className)}>
      <h3 className={cx('font-grotesk font-bold tracking-tight', big ? 'text-3xl sm:text-4xl' : 'text-xl')}>{title}</h3>
      <div>
        <p className={cx('mt-3', big && 'max-w-md text-lg')}>{body}</p>
        <ArrowRight size={20} className="arrow-nudge mt-4" aria-hidden />
      </div>
    </Link>
  )
}
