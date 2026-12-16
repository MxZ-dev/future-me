import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowRight, Compass, Sparkles, Swords, Eye, Footprints, Sprout, Mail, Check, Shuffle, Code2, Stethoscope, Palette, Scale,
  Plane, Microscope, Rocket, Music, Leaf, Calculator, Flame, MapPinned, Columns3, Radar, Hammer, HeartHandshake, Lightbulb,
} from 'lucide-react'
import Instagram from '../components/InstagramIcon'
import { Page, cx } from '../components/ui'
import { getLenis } from '../components/Layout'
import { useStore } from '../lib/store'
import { Magnetic, Marquee, NumberTicker, Orbit, Reveal, SplitReveal, SpotlightCard, Stagger, StaggerItem, Starfield, TiltCard, Wave, EASE } from '../components/fx'

const FutureOrb = lazy(() => import('../components/FutureOrb'))
gsap.registerPlugin(ScrollTrigger)

const FUTURES = ['pilot', 'vet', 'game dev', 'lawyer', 'designer', 'scientist', 'chef', 'founder', 'doctor', 'teacher']

const CAREER_RIBBON: [string, string][] = [
  ['software-engineer', 'Software Engineer'], ['doctor', 'Doctor'], ['lawyer', 'Lawyer'], ['chef', 'Chef'], ['actor', 'Actor'],
  ['wildlife-biologist', 'Wildlife Biologist'], ['entrepreneur', 'Founder'], ['interior-designer', 'Interior Designer'], ['diplomat', 'Diplomat'],
  ['composer', 'Composer'], ['statistician', 'Statistician'], ['teacher', 'Teacher'], ['forensic-psychologist', 'Forensic Psychologist'],
  ['chemical-engineer', 'Chemical Engineer'], ['social-media-manager', 'Social Media Manager'], ['occupational-therapist', 'Occupational Therapist'],
  ['financial-planner', 'Financial Planner'], ['campaign-strategist', 'Campaign Strategist'], ['materials-scientist', 'Materials Scientist'], ['it-support', 'IT Support'],
]

const QUIZ = [
  { label: 'Build or fix something', icon: Hammer, type: 'a Maker', hint: 'Makers often love engineering, trades, architecture and game dev.' },
  { label: 'Fall down a rabbit hole of facts', icon: Lightbulb, type: 'a Thinker', hint: 'Thinkers often love science, data, medicine and research.' },
  { label: 'Make art, music or a video', icon: Palette, type: 'a Creator', hint: 'Creators often love design, media, writing and performance.' },
  { label: 'Help a friend with a problem', icon: HeartHandshake, type: 'a Helper', hint: 'Helpers often love teaching, health, psychology and social work.' },
]

const MISSION_LINES = ['argue_a_case --court', 'debug_the_game --level 3', 'triage_the_er --patients 6', 'preflight_check --a320', 'pitch_your_startup --investors', 'design_the_poster --festival']

const STORY = [
  { icon: Eye, n: '01', title: 'Notice', body: 'What you enjoy, what you’re good at, what matters.' },
  { icon: Compass, n: '02', title: 'Explore', body: 'Real days, real pay, careers you’ve never heard of.' },
  { icon: Swords, n: '03', title: 'Try', body: 'Ten-minute missions. Loved it or hated it — both help.' },
  { icon: Footprints, n: '04', title: 'Step', body: 'One small thing today. Not a ten-year plan.' },
  { icon: Sprout, n: '05', title: 'Grow', body: 'Reflect, update the picture. You’re allowed to change.' },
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

function useCycle(n: number, ms: number) {
  const [i, setI] = useState(0)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => setI((x) => (x + 1) % n), ms)
    return () => clearInterval(id)
  }, [n, ms, reduce])
  return i
}

export default function Landing() {
  const show3D = useCanRender3D()
  const started = useStore((s) => s.attempts.length + s.saved.length + s.missions.length > 0)
  const name = useStore((s) => s.settings.name)
  const storyRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const manifestoRef = useRef<HTMLElement>(null)
  const futureIdx = useCycle(FUTURES.length, 1900)

  useLayoutEffect(() => {
    const lenis = getLenis()
    const onScroll = () => ScrollTrigger.update()
    lenis?.on('scroll', onScroll)
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const track = trackRef.current!
        const distance = () => track.scrollWidth - window.innerWidth + 96
        const tween = gsap.to(track, {
          x: () => -distance(), ease: 'none',
          scrollTrigger: { trigger: storyRef.current, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
        })
        gsap.to('.story-progress', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: storyRef.current, start: 'top top', end: () => `+=${distance()}`, scrub: 0.6 } })
        gsap.utils.toArray<HTMLElement>('.story-card').forEach((card) => {
          gsap.from(card.querySelector('.story-icon'), { scale: 0.4, rotate: -30, opacity: 0, ease: 'back.out(2)', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 85%', toggleActions: 'play none none reverse' } })
          gsap.from(card, { yPercent: 12, rotate: 3, opacity: 0.2, ease: 'power3.out', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 95%', end: 'left 60%', scrub: true } })
        })
      })
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.manifesto-line', { yPercent: 110, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: manifestoRef.current, start: 'top 75%' } })
        gsap.to('.manifesto-strike', { scaleX: 1, duration: 0.7, ease: 'power2.inOut', stagger: 0.2, scrollTrigger: { trigger: manifestoRef.current, start: 'top 45%' } })
        gsap.to('.hero-parallax', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
      })
    })
    return () => { ctx.revert(); mm.revert(); lenis?.off('scroll', onScroll) }
  }, [])

  return (
    <Page title="Future Me" description="Explore careers, try real tasks and build a path that fits you. A free career-discovery space for students.">
      {/* HERO — the night sky you're heading into */}
      <section className="hero dark-band sky-gradient relative -mt-[76px] overflow-hidden pt-[76px]">
        <Starfield />
        <div className="relative mx-auto grid max-w-7xl items-center gap-g4 px-5 pb-g5 pt-g5 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pb-g6 lg:pt-g6">
          <div className="hero-parallax relative z-10">
            <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
              className="inline-flex items-center gap-2 rounded-full border border-ink/25 bg-ink/5 px-3 py-1.5 text-sm font-semibold backdrop-blur">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-lime" /></span>
              {started ? `Welcome back${name ? `, ${name.split(' ')[0]}` : ''}` : 'Free career discovery for students'}
            </motion.p>
            <h1 className="mt-g3" aria-label="Meet the person you're becoming.">
              <motion.span aria-hidden initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.7, ease: EASE }} className="block font-wide text-xl font-[600] uppercase tracking-[-.02em] text-ink/85 sm:text-3xl">
                Meet the person
              </motion.span>
              <span aria-hidden className="mt-1 block overflow-hidden pb-2">
                <motion.span initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ delay: 0.18, duration: 0.9, ease: EASE }} className="block font-display text-[3.4rem] font-[300] italic leading-[.95] tracking-[-.04em] sm:text-[6rem] lg:text-[7rem]">
                  you’re <span className="gradient-text font-[600]">becoming.</span>
                </motion.span>
              </span>
            </h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-g3 flex flex-wrap items-baseline gap-x-2 text-xl text-ink/85 sm:text-2xl">
              Maybe a future
              <span className="relative inline-flex h-[1.35em] min-w-[8ch] overflow-hidden align-bottom font-wide font-[800] uppercase text-accent">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={FUTURES[futureIdx]} initial={{ y: '100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-100%', opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="block whitespace-nowrap">
                    {FUTURES[futureIdx]}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span>Maybe all of them.</span>
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mt-g4 flex flex-wrap gap-g2">
              <Magnetic>
                <Link to={started ? '/journey' : '/discover'} className="btn btn-lg btn-accent shine-border group rounded-full">
                  {started ? 'Continue my journey' : 'Start discovering'} <ArrowRight size={20} className="arrow-nudge" aria-hidden />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link to="/careers" className="btn btn-lg rounded-full">Browse 192 careers</Link>
              </Magnetic>
            </motion.div>
            <ul className="mt-g4 flex flex-wrap gap-x-g3 gap-y-2 text-sm font-medium text-ink/85">
              {['Free forever', 'No sign-up needed', 'Made for ages 12+'].map((t) => <li key={t} className="flex items-center gap-1.5"><Check size={15} className="text-lime" aria-hidden />{t}</li>)}
            </ul>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[540px] text-ink">
            <div className="orb inset-[18%] bg-violet/50" aria-hidden />
            <div className="orb bottom-[12%] right-[14%] h-1/3 w-1/3 bg-sunrise/40" aria-hidden />
            <Orbit icons={[Code2, Stethoscope, Palette, Scale, Plane]} radius={225} duration={46} className="hidden sm:block" />
            <Orbit icons={[Microscope, Rocket, Music, Leaf, Calculator]} radius={150} duration={34} reverse size={38} className="hidden sm:block" />
            <div className="absolute inset-[22%]">
              {show3D ? <Suspense fallback={<StaticOrb />}><FutureOrb /></Suspense> : <StaticOrb />}
            </div>
            <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, rotate: -6 }} transition={{ delay: 0.9, type: 'spring' }}
              className="light-band absolute bottom-[8%] left-[4%] rounded-xl border-2 border-night bg-cream px-3 py-1.5 text-sm font-bold shadow-[3px_3px_0_var(--color-violet)]">future you ✦</motion.span>
            <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, rotate: 5 }} transition={{ delay: 1.05, type: 'spring' }}
              className="absolute right-[2%] top-[10%] rounded-xl border-2 border-night bg-sunrise px-3 py-1.5 text-sm font-bold text-night shadow-[3px_3px_0_var(--color-cream)]">many paths</motion.span>
          </div>
        </div>
        <Wave fill="var(--color-cream)" />
      </section>

      {/* CAREER RIBBON */}
      <section aria-label="Some of the careers inside" className="-mt-2 space-y-g2 py-g3">
        <Marquee duration={60}>
          {CAREER_RIBBON.slice(0, 10).map(([slug, label]) => <RibbonChip key={slug} slug={slug} label={label} />)}
        </Marquee>
        <Marquee duration={70} reverse>
          {CAREER_RIBBON.slice(10).map(([slug, label]) => <RibbonChip key={slug} slug={slug} label={label} />)}
        </Marquee>
      </section>

      {/* THREE WAYS TO BEGIN — playable tiles */}
      <section className="mx-auto max-w-7xl px-5 py-g5 sm:px-6" aria-labelledby="start-h">
        <div className="flex flex-wrap items-end justify-between gap-g3">
          <SplitReveal as="h2" text={'Three ways\nto _begin._'} className="display text-[2.6rem] sm:text-6xl" />
          <p className="max-w-sm text-muted">No right order. Pick whichever sounds fun — you can do the others later.</p>
        </div>
        <div className="mt-g4 grid gap-g3 lg:grid-cols-3">
          <QuizTile />
          <ExploreTile />
          <TryTile />
        </div>
      </section>

      {/* SCROLL STORY */}
      <section ref={storyRef} className="dark-band relative overflow-hidden py-g5 lg:flex lg:h-dvh lg:items-center lg:py-0" aria-labelledby="how-h">
        <Starfield density={0.0001} />
        <div className="pointer-events-none absolute inset-x-0 bottom-10 hidden px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] lg:block" aria-hidden>
          <div className="h-[3px] w-full rounded-full bg-ink/10"><div className="story-progress h-full origin-left scale-x-0 rounded-full" style={{ background: 'linear-gradient(90deg, var(--color-violet), var(--color-sunrise), var(--color-lime))' }} /></div>
        </div>
        <div ref={trackRef} className="relative flex flex-col gap-g3 px-5 sm:px-6 lg:w-max lg:flex-row lg:items-stretch lg:gap-g4 lg:pl-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
          <div className="lg:w-[440px] lg:shrink-0 lg:self-center">
            <p className="eyebrow">How it works</p>
            <h2 id="how-h" className="mt-g2 display text-5xl sm:text-7xl">
              A loop,<br /><span className="font-display font-[300] normal-case italic tracking-[-.02em] text-accent">not a ladder.</span>
            </h2>
            <p className="mt-g3 max-w-sm text-muted">Nobody finds their thing in one go. Notice, try, adjust — again and again.</p>
          </div>
          {STORY.map((s, i) => (
            <article key={s.n} className="story-card group relative flex flex-col overflow-hidden rounded-[34px] border-2 border-ink/20 bg-surface/70 p-g4 backdrop-blur lg:h-[62vh] lg:w-[360px] lg:shrink-0">
              <span aria-hidden className="pointer-events-none absolute -right-6 -top-10 font-wide text-[11rem] font-[900] leading-none text-ink/[.06]">{s.n}</span>
              <div aria-hidden className="story-icon relative grid h-g6 w-g6 place-items-center rounded-[28px] border-2 border-ink" style={{ background: i % 2 ? 'var(--color-sunrise)' : 'var(--color-violet)', color: i % 2 ? 'var(--color-night)' : 'white' }}>
                <s.icon size={38} strokeWidth={2.2} />
              </div>
              <h3 className="relative mt-auto pt-g5 display text-5xl">{s.title}</h3>
              <p className="relative mt-g2 text-lg text-muted">{s.body}</p>
            </article>
          ))}
          <div className="flex items-center lg:w-[320px] lg:shrink-0 lg:pr-24">
            <Magnetic><Link to="/discover" className="btn btn-lg btn-accent rounded-full">Start the loop <ArrowRight size={20} aria-hidden /></Link></Magnetic>
          </div>
        </div>
      </section>

      {/* NUMBERS */}
      <section className="mx-auto max-w-7xl px-5 py-g5 sm:px-6" aria-label="Future Me in numbers">
        <Stagger className="grid grid-cols-2 gap-g2 md:grid-cols-4">
          {[[192, 'careers to explore', Compass], [48, 'missions to try', Swords], [16, 'career fields', Radar], [4, 'country roadmaps', MapPinned]].map(([n, label, Icon]) => {
            const I = Icon as typeof Compass
            return (
              <StaggerItem key={label as string} className="card card-hover flex flex-col gap-1 p-g3">
                <I size={22} className="text-primary" aria-hidden />
                <NumberTicker value={n as number} className="mt-g1 display text-5xl sm:text-6xl" />
                <span className="font-semibold text-muted">{label as string}</span>
              </StaggerItem>
            )
          })}
        </Stagger>
      </section>

      {/* MANIFESTO */}
      <section ref={manifestoRef} className="relative mx-auto max-w-7xl px-5 py-g5 sm:px-6 lg:py-g6" aria-labelledby="choose-h">
        <p className="eyebrow">Our philosophy</p>
        <h2 id="choose-h" className="mt-g2 display text-[15vw] sm:text-[8rem]">
          <span className="block overflow-hidden"><span className="manifesto-line block">You don’t</span></span>
          <span className="block overflow-hidden pb-2"><span className="manifesto-line block">have to <span className="font-display font-[300] normal-case italic tracking-[-.03em] gradient-text">choose.</span></span></span>
        </h2>
        <Stagger className="mt-g5 grid gap-g3 md:grid-cols-3">
          {[
            ['Your first career', 'doesn’t have to be your last.', 'Most adults change direction more than once. Each turn adds skills to the next.'],
            ['Liking two things', 'isn’t a problem to fix.', 'Science and art. Sport and data. Lots of careers live where interests overlap.'],
            ['Not knowing yet', 'is a great place to start.', 'You don’t need a ten-year plan. You need something interesting to try this week.'],
          ].map(([a, b, c], i) => (
            <StaggerItem key={a} className={cx('card relative overflow-hidden p-g4', i === 1 && 'md:translate-y-g4')}>
              <p className="text-xl font-bold leading-snug">
                <span className="relative inline-block text-muted">{a}<span className="manifesto-strike absolute left-0 top-1/2 h-[4px] w-full origin-left scale-x-0 rounded-full bg-accent" aria-hidden /></span>{' '}
                <span className="font-display text-2xl font-[600] italic">{b}</span>
              </p>
              <p className="mt-g2 text-muted">{c}</p>
            </StaggerItem>
          ))}
        </Stagger>
        <div className="mt-g6 flex flex-wrap items-center gap-g3">
          <Link to="/careers?alt=1" className="btn rounded-full">Careers you can enter without university <ArrowRight size={18} aria-hidden className="arrow-nudge" /></Link>
          <Link to="/stories" className="inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline"><Shuffle size={17} aria-hidden /> See how real paths wander</Link>
        </div>
      </section>

      {/* BENTO */}
      <section className="mx-auto max-w-7xl px-5 sm:px-6" aria-labelledby="inside-h">
        <SplitReveal as="h2" text="Inside *Future* Me" className="display text-5xl sm:text-6xl" />
        <Stagger className="mt-g4 grid auto-rows-[minmax(180px,auto)] gap-g3 md:grid-cols-4">
          <StaggerItem className="md:col-span-2 md:row-span-2"><BentoProfile /></StaggerItem>
          <StaggerItem><BentoCard to="/compare" icon={Columns3} title="Compare" body="2–3 careers side by side." visual={<CompareBars />} /></StaggerItem>
          <StaggerItem><BentoCard to="/journey/roadmap" icon={MapPinned} title="Roadmaps" body="India, US, UK & UAE." visual={<Pins />} accent /></StaggerItem>
          <StaggerItem className="md:col-span-2"><BentoCard to="/journey" icon={Flame} title="My Journey" body="Goals, reflections, a streak and a thoughtful AI companion." visual={<StreakDots />} wide /></StaggerItem>
        </Stagger>
      </section>

      {/* ABOUT TEASER */}
      <section className="mx-auto mt-g6 max-w-7xl px-5 sm:px-6">
        <Reveal>
          <div className="dark-band sky-gradient relative overflow-hidden rounded-[34px] border-2 border-ink p-g4 sm:p-g5">
            <Starfield density={0.0003} />
            <p className="eyebrow relative">Made by students, for students</p>
            <p className="relative mt-g3 max-w-3xl font-display text-3xl font-[300] leading-snug sm:text-5xl">
              We’re <span className="font-[600] italic text-accent">Zayan</span> and <span className="font-[600] italic text-accent">Yuvaan</span>. “What do you want to be?” deserves a better answer than a guess.
            </p>
            <div className="relative mt-g4 flex flex-wrap gap-g2">
              <Link to="/about" className="btn btn-accent rounded-full">About us <ArrowRight size={18} aria-hidden /></Link>
              <a className="btn rounded-full" href="https://instagram.com/x.Future_Me.x" target="_blank" rel="noopener noreferrer"><Instagram size={17} aria-hidden /> @x.Future_Me.x</a>
              <a className="btn btn-ghost rounded-full" href="mailto:y.future.x.me.y@gmail.com"><Mail size={17} aria-hidden /> Email us</a>
            </div>
          </div>
        </Reveal>
      </section>
    </Page>
  )
}

function RibbonChip({ slug, label }: { slug: string; label: string }) {
  return (
    <Link to={`/careers/${slug}`} className="mx-1.5 inline-flex items-center gap-2 whitespace-nowrap rounded-full border-2 border-ink bg-surface px-4 py-2 text-sm font-bold transition-colors hover:bg-ink hover:text-bg">
      <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />{label}
    </Link>
  )
}

function StaticOrb() {
  return (
    <div className="absolute inset-[6%] animate-float rounded-full border-2 border-night" aria-hidden
      style={{ background: 'radial-gradient(circle at 32% 28%, #ffffff 0%, #c9bcff 20%, #7b5cff 55%, #3a24b8 100%)', boxShadow: 'inset -18px -24px 40px rgb(14 11 43 / .35), 0 30px 80px -20px rgb(108 75 255 / .8)' }}>
      <span className="absolute -right-3 top-1/4 h-8 w-8 rounded-full border-2 border-night bg-sunrise" />
      <span className="absolute bottom-2 left-6 h-5 w-5 rounded-full border-2 border-night bg-lime" />
    </div>
  )
}

/* ---------- Entry tiles ---------- */

function TileShell({ children, className, label }: { children: React.ReactNode; className?: string; label: string }) {
  return (
    <TiltCard max={5} className="h-full">
      <SpotlightCard aria-label={label} role="group" className={cx('card flex h-full flex-col p-g4', className)}>{children}</SpotlightCard>
    </TiltCard>
  )
}

function QuizTile() {
  const [pick, setPick] = useState<number | null>(null)
  const chosen = pick === null ? null : QUIZ[pick]
  return (
    <TileShell label="Discover yourself" className="bg-primary text-on-primary">
      <div className="flex items-center justify-between">
        <span className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-current"><Sparkles size={22} aria-hidden /></span>
        <span className="rounded-full bg-night/35 px-3 py-1 text-xs font-bold uppercase tracking-wider">Try one question</span>
      </div>
      <h3 className="mt-g3 display text-3xl">Find what fits</h3>
      <p className="mt-g2 font-semibold">It’s a free Saturday. You’d rather…</p>
      <div className="mt-g2 grid gap-2">
        {QUIZ.map((q, i) => (
          <button key={q.label} onClick={() => setPick(i)} aria-pressed={pick === i}
            className={cx('flex items-center gap-3 rounded-xl border-2 px-3 py-2 text-left text-sm font-semibold transition-all',
              pick === i ? 'border-night bg-cream text-night shadow-[3px_3px_0_var(--color-night)]' : 'border-white/40 hover:border-white hover:bg-white/10')}>
            <q.icon size={17} aria-hidden className="shrink-0" />{q.label}
          </button>
        ))}
      </div>
      <div className="mt-auto pt-g3" aria-live="polite">
        <AnimatePresence mode="wait">
          {chosen ? (
            <motion.div key={chosen.type} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <p className="text-sm">Sounds like <b>{chosen.type}</b>. {chosen.hint}</p>
              <Link to="/discover" className="mt-g2 inline-flex items-center gap-2 font-bold underline underline-offset-4">Take the full 10-minute quiz <ArrowRight size={18} aria-hidden /></Link>
            </motion.div>
          ) : (
            <motion.div key="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Link to="/discover" className="inline-flex items-center gap-2 font-bold">Or jump into the quiz <ArrowRight size={18} className="arrow-nudge" aria-hidden /></Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </TileShell>
  )
}

function ExploreTile() {
  return (
    <TileShell label="Explore careers">
      <div className="flex items-center justify-between">
        <span className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-ink bg-tint"><Compass size={22} aria-hidden /></span>
        <span className="text-xs font-bold uppercase tracking-wider text-muted">16 fields</span>
      </div>
      <p className="mt-g3 display text-6xl"><NumberTicker value={192} /></p>
      <h3 className="mt-1 font-display text-3xl font-[600] italic">careers to wander</h3>
      <div className="relative mt-g3 h-[150px] overflow-hidden rounded-xl border-2 border-ink/15 bg-soft [mask-image:linear-gradient(transparent,#000_20%,#000_80%,transparent)]" aria-hidden>
        <div className="flex flex-col gap-2 p-3" style={{ animation: 'marquee-y 18s linear infinite' }}>
          {[...CAREER_RIBBON, ...CAREER_RIBBON].map(([slug, label], i) => (
            <div key={i + slug} className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 text-sm font-semibold shadow-sm">
              {label}<span className="text-xs text-muted">{60 + ((i * 37) % 39)}% fit</span>
            </div>
          ))}
        </div>
      </div>
      <Link to="/careers" className="mt-auto inline-flex items-center gap-2 pt-g3 font-bold">Explore careers <ArrowRight size={18} className="arrow-nudge" aria-hidden /></Link>
    </TileShell>
  )
}

function TryTile() {
  const line = useCycle(MISSION_LINES.length, 2600)
  return (
    <TileShell label="Try a career" className="dark-band">
      <div className="flex items-center justify-between">
        <span className="grid h-12 w-12 place-items-center rounded-2xl border-2 border-lime text-lime"><Swords size={22} aria-hidden /></span>
        <span className="font-pixel text-xs uppercase text-lime">48 missions</span>
      </div>
      <h3 className="mt-g3 display text-3xl">Try a job for <span className="text-accent">10 min</span></h3>
      <div className="mt-g3 rounded-xl border-2 border-ink/20 bg-black/40 p-g2 font-mono text-[13px]" aria-hidden>
        <div className="mb-2 flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sunrise" /><span className="h-2.5 w-2.5 rounded-full bg-[#f2c14e]" /><span className="h-2.5 w-2.5 rounded-full bg-lime" /></div>
        <p className="text-muted">$ future-me play</p>
        <AnimatePresence mode="wait">
          <motion.p key={line} className="text-lime" initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: 'linear' }}>
            &gt; {MISSION_LINES[line]}
          </motion.p>
        </AnimatePresence>
        <p className="mt-1 text-muted">loading mission<span className="animate-pulse">_</span></p>
      </div>
      <p className="mt-g3 text-muted">Argue a case, debug a game, plan a flight. Feel the work before you decide anything.</p>
      <Link to="/try" className="btn btn-sm mt-auto w-fit rounded-full border-lime bg-lime text-night">Pick a mission <ArrowRight size={16} aria-hidden /></Link>
    </TileShell>
  )
}

/* ---------- Bento ---------- */

function BentoProfile() {
  const pts = [0.85, 0.55, 0.9, 0.7, 0.45, 0.6]
  const poly = pts.map((v, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return `${100 + Math.cos(a) * 80 * v},${100 + Math.sin(a) * 80 * v}` }).join(' ')
  return (
    <Link to="/discover" className="group block h-full">
      <SpotlightCard className="card card-hover flex h-full flex-col bg-tint p-g4">
        <span className="eyebrow inline-flex items-center gap-2"><Radar size={14} aria-hidden /> Your analytic profile</span>
        <div className="grid flex-1 items-center gap-g3 sm:grid-cols-[1fr_200px]">
          <div>
            <h3 className="mt-g2 display text-4xl sm:text-5xl">See your mix</h3>
            <p className="mt-g2 max-w-sm text-muted">Interests, values and strengths as a radar — and <b className="text-ink">why</b> each career might fit. Suggestions, never predictions.</p>
          </div>
          <svg viewBox="0 0 200 200" className="mx-auto w-[200px]" aria-hidden>
            {[1, 0.66, 0.33].map((k) => <polygon key={k} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="1.5" points={Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return `${100 + Math.cos(a) * 80 * k},${100 + Math.sin(a) * 80 * k}` }).join(' ')} />)}
            <motion.polygon points={poly} fill="var(--color-violet)" fillOpacity=".35" stroke="var(--color-violet)" strokeWidth="3" strokeLinejoin="round"
              initial={{ scale: 0, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE }} style={{ transformOrigin: '100px 100px' }} />
            {['R', 'I', 'A', 'S', 'E', 'C'].map((l, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return <text key={l} x={100 + Math.cos(a) * 94} y={104 + Math.sin(a) * 94} textAnchor="middle" fontSize="12" fontWeight="800" fill="currentColor">{l}</text> })}
          </svg>
        </div>
        <span className="mt-g2 inline-flex items-center gap-2 font-bold">Start the quiz <ArrowRight size={18} className="arrow-nudge" aria-hidden /></span>
      </SpotlightCard>
    </Link>
  )
}

function BentoCard({ to, icon: Icon, title, body, visual, accent, wide }: { to: string; icon: typeof Compass; title: string; body: string; visual: React.ReactNode; accent?: boolean; wide?: boolean }) {
  return (
    <Link to={to} className="group block h-full">
      <SpotlightCard className={cx('card card-hover flex h-full gap-g3 p-g3', wide ? 'flex-col sm:flex-row sm:items-center' : 'flex-col', accent && 'bg-accent text-on-accent')}>
        <div className={cx(wide && 'sm:flex-1')}>
          <Icon size={22} aria-hidden />
          <h3 className="mt-g2 display text-2xl">{title}</h3>
          <p className="mt-1 text-sm opacity-80">{body}</p>
        </div>
        <div className={cx('mt-auto', wide && 'sm:mt-0 sm:w-[46%]')}>{visual}</div>
      </SpotlightCard>
    </Link>
  )
}

function CompareBars() {
  return (
    <div className="space-y-1.5" aria-hidden>
      {[[78, 52], [40, 88], [66, 60]].map(([a, b], i) => (
        <div key={i} className="flex gap-1">
          <motion.div className="h-2.5 rounded-full bg-primary" initial={{ width: 0 }} whileInView={{ width: `${a / 2}%` }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.8, ease: EASE }} />
          <motion.div className="h-2.5 rounded-full bg-accent" initial={{ width: 0 }} whileInView={{ width: `${b / 2}%` }} viewport={{ once: true }} transition={{ delay: 0.15 + i * 0.1, duration: 0.8, ease: EASE }} />
        </div>
      ))}
    </div>
  )
}

function Pins() {
  return (
    <div className="flex gap-1.5" aria-hidden>
      {['IN', 'US', 'UK', 'AE'].map((c, i) => (
        <motion.span key={c} initial={{ y: -12, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.08, type: 'spring', stiffness: 400, damping: 14 }}
          className="grid h-9 flex-1 place-items-center rounded-lg border-2 border-night bg-cream font-wide text-xs font-[800] text-night">{c}</motion.span>
      ))}
    </div>
  )
}

function StreakDots() {
  return (
    <div className="flex items-end gap-1.5" aria-hidden>
      {[3, 5, 2, 6, 4, 7, 5].map((h, i) => (
        <motion.span key={i} className={cx('flex-1 rounded-md border-2 border-ink', i === 5 ? 'bg-accent' : 'bg-lime')} initial={{ height: 0 }} whileInView={{ height: h * 8 }} viewport={{ once: true }} transition={{ delay: i * 0.06, duration: 0.6, ease: EASE }} />
      ))}
      <Flame size={26} className="ml-1 text-accent" />
    </div>
  )
}
