import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, Mail, Hammer, HeartHandshake, Lightbulb, Palette } from 'lucide-react'
import Instagram from '../components/InstagramIcon'
import { Page, cx } from '../components/ui'
import { useStore } from '../lib/store'
import { Reveal } from '../components/fx'
import Ride, { type RideStop } from '../components/three/Ride'
import LineMap from '../components/wayfinding/LineMap'
import LineBadge from '../components/wayfinding/LineBadge'

const Board = lazy(() => import('../components/wayfinding/Board'))

const QUIZ = [
  { label: 'Build or fix something', icon: Hammer, type: 'a Maker', hint: 'Makers often love', lines: ['engineering', 'technology', 'environment'] },
  { label: 'Fall down a rabbit hole of facts', icon: Lightbulb, type: 'a Thinker', hint: 'Thinkers often love', lines: ['science', 'data', 'healthcare'] },
  { label: 'Make art, music or a video', icon: Palette, type: 'a Creator', hint: 'Creators often love', lines: ['design', 'media', 'performing'] },
  { label: 'Help a friend with a problem', icon: HeartHandshake, type: 'a Helper', hint: 'Helpers often love', lines: ['education', 'healthcare', 'psychology'] },
]

const STOPS: RideStop[] = [
  { mission: 'trav-preflight', title: 'Pre-flight Check', category: 'travel', line: 'You’re the first officer. Five minutes to departure.' },
  { mission: 'sci-experiment', title: 'Run an Experiment', category: 'science', line: 'You’re the research scientist. Six minutes, one answer.' },
  { mission: 'law-argue', title: 'Build an Argument', category: 'law', line: 'You’re the debate counsel. Five minutes to win the room.' },
  { mission: 'biz-startup', title: 'Launch a Startup', category: 'business', line: 'You’re the founder. Six minutes, a lot of decisions.' },
  { mission: 'env-river', title: 'Who’s Polluting the River?', category: 'environment', line: 'You’re the environmental scientist. Five minutes of evidence.' },
  { mission: 'des-poster', title: 'Design a Poster', category: 'design', line: 'You’re the graphic designer. Five minutes, one deadline.' },
]

const LOOP = [
  { title: 'Notice', body: 'What you enjoy, what you’re good at, what matters.' },
  { title: 'Explore', body: 'Real days, real pay, careers you’ve never heard of.' },
  { title: 'Try', body: 'Ten-minute missions. Loved it or hated it, both help.' },
  { title: 'Step', body: 'One small thing today. Not a ten-year plan.' },
  { title: 'Grow', body: 'Reflect, update the picture. You’re allowed to change.' },
]

export default function Landing() {
  const started = useStore((s) => s.attempts.length + s.saved.length + s.missions.length > 0)
  const name = useStore((s) => s.settings.name)
  return (
    <Page title="Future Me" description="Explore careers, try real tasks and build a path that fits you. A free career-discovery space for students.">
      <section className="dark-band relative overflow-hidden">
        <div className="relative mx-auto max-w-[1440px] lg:h-[max(660px,min(calc(100svh-64px),800px))]">
          <LineMap className="hidden lg:absolute lg:bottom-6 lg:right-4 lg:top-7 lg:block lg:w-[73%]" />
          <div className="pointer-events-none relative z-10 px-5 pt-g5 sm:px-10 lg:pt-g5">
            <h1 className="display text-[clamp(2.9rem,12.5vw,4.4rem)] lg:max-w-[8.2em] lg:text-[clamp(3.6rem,5.3vw,5rem)]">Meet the person you’re becoming.</h1>
            <p className="mt-g3 max-w-[22rem] text-lg text-muted">{started ? `Welcome back${name ? `, ${name.split(' ')[0]}` : ''}. Pick up where you left off, or try a new line.` : 'Every line is a career field. Find the ones that fit you, and ride a few before you choose.'}</p>
            <div className="pointer-events-auto mt-g3 flex flex-col items-start gap-1.5">
              <Link to={started ? '/journey' : '/discover'} className="btn btn-lg btn-primary group">{started ? 'Continue my journey' : 'Start discovering'} <ArrowRight size={20} className="arrow-nudge" aria-hidden /></Link>
              <Link to="/careers" className="btn btn-ghost px-0">Browse 192 careers</Link>
            </div>
          </div>
          <LineMap className="mx-5 mb-g4 mt-g4 h-[720px] sm:mx-6 lg:hidden" />
        </div>
      </section>
      <p className="bg-sign px-5 pb-3 pt-4 text-center text-lg font-bold text-night">Free forever, no sign-up needed, made for ages 12 and up.</p>

      <section className="mx-auto max-w-[1440px] px-5 py-g6 sm:px-10" aria-labelledby="board-h">
        <h2 id="board-h" className="display text-4xl sm:text-6xl">Now leaving for</h2>
        <p className="mt-g2 max-w-xl text-lg text-muted">192 careers, with what they really pay and how the job market looks where you live.</p>
        <div className="mt-g4"><Suspense fallback={<div className="dark-band h-[590px] rounded-lg" />}><Board /></Suspense></div>
        <Link to="/careers" className="btn mt-g3 group">See all careers <ArrowRight size={18} className="arrow-nudge" aria-hidden /></Link>
      </section>

      <Question />

      <Ride stops={STOPS} heading="Try a job for ten minutes" body="48 short missions where you do a real piece of the work. Scroll to ride past a few." />
      <div className="bg-sign text-night">
        <Link to="/try" className="group mx-auto flex max-w-[1440px] items-center justify-between gap-g3 px-5 pb-6 pt-7 text-2xl font-extrabold tracking-[-.02em] sm:px-10 sm:text-4xl">See all 48 missions <ArrowRight size={36} className="arrow-nudge shrink-0" aria-hidden /></Link>
      </div>

      <Loop />

      <section className="mx-auto max-w-[1440px] px-5 pt-g6 sm:px-10" aria-labelledby="choose-h">
        <h2 id="choose-h" className="display text-[clamp(3rem,10vw,8rem)]">You don’t have to choose.</h2>
        <div className="mt-g4 grid gap-g4 md:grid-cols-3">
          {[
            ['Your first career doesn’t have to be your last.', 'Most adults change direction more than once. Each turn adds skills to the next.'],
            ['Liking two things isn’t a problem to fix.', 'Science and art. Sport and data. Lots of careers live where interests overlap.'],
            ['Not knowing yet is a great place to start.', 'You need something interesting to try this week, and that’s all.'],
          ].map(([a, b]) => <Reveal key={a}><h3 className="text-2xl font-extrabold leading-tight tracking-[-.02em]">{a}</h3><p className="mt-g1 text-muted">{b}</p></Reveal>)}
        </div>
        <div className="mt-g4 flex flex-wrap gap-g2">
          <Link to="/stories" className="btn">See how real paths wander</Link>
          <Link to="/careers?alt=1" className="btn btn-ghost">Careers without university</Link>
        </div>
      </section>

      <section className="mx-auto mt-g6 max-w-[1440px] px-5 sm:px-10">
        <div className="grid gap-g4 rounded-lg bg-sign p-g4 text-night sm:p-g5 lg:grid-cols-[1.6fr_1fr] lg:items-end">
          <p className="text-3xl font-extrabold leading-[1.1] tracking-[-.03em] sm:text-5xl">We’re Zayan and Yuvaan, two students. “What do you want to be?” deserves a better answer than a guess.</p>
          <div className="flex flex-col items-start gap-g1">
            <Link to="/about" className="btn border-night bg-night text-white">About us <ArrowRight size={18} aria-hidden /></Link>
            <a className="inline-flex min-h-11 items-center gap-2 font-bold hover:underline" href="https://instagram.com/x.Future_Me.x" target="_blank" rel="noopener noreferrer"><Instagram size={18} aria-hidden /> @x.Future_Me.x</a>
            <a className="inline-flex min-h-11 items-center gap-2 font-bold hover:underline" href="mailto:y.future.x.me.y@gmail.com"><Mail size={18} aria-hidden /> Email us</a>
          </div>
        </div>
      </section>
    </Page>
  )
}

/** One real quiz question, answerable right here. */
function Question() {
  const [pick, setPick] = useState<number | null>(null)
  const q = pick === null ? null : QUIZ[pick]!
  return (
    <section className="bg-soft" aria-labelledby="q-h">
      <div className="mx-auto grid max-w-[1440px] gap-g4 px-5 py-g6 sm:px-10 lg:grid-cols-2 lg:gap-g5">
        <div>
          <h2 id="q-h" className="display text-4xl sm:text-6xl">It’s a free Saturday. You’d rather…</h2>
          <div className="mt-g4 min-h-52" aria-live="polite">
            <AnimatePresence mode="wait">
              {q ? (
                <motion.div key={q.type} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <p className="text-2xl font-extrabold tracking-[-.02em]">Sounds like {q.type}.</p>
                  <p className="mt-1 text-lg text-muted">{q.hint}:</p>
                  <div className="mt-g2 flex flex-wrap gap-x-g3 gap-y-1">{q.lines.map((l) => <Link key={l} to={`/careers/c/${l}`} className="flex min-h-11 items-center hover:underline"><LineBadge category={l} name /></Link>)}</div>
                  <Link to="/discover" className="btn btn-primary mt-g3">Take the full quiz, 10 minutes</Link>
                </motion.div>
              ) : <motion.p key="none" exit={{ opacity: 0 }} className="max-w-md text-lg text-muted">One question from the quiz. The full one has about 30, different every time, and maps your answers to careers worth a look.</motion.p>}
            </AnimatePresence>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {QUIZ.map((o, i) => (
            <button key={o.label} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}
              className={cx('flex min-h-[84px] flex-1 items-center gap-g3 rounded-md px-g3 text-left text-xl font-bold transition-colors', pick === i ? 'bg-sign text-night' : 'bg-night text-white hover:bg-[#2b2f37]')}>
              <o.icon size={28} aria-hidden className="shrink-0" /><span className="pt-1">{o.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

/** The method as a circle line: no last stop. */
function Loop() {
  const reduce = useReducedMotion()
  const [at, setAt] = useState(0)
  const [hold, setHold] = useState(false)
  useEffect(() => {
    if (reduce || hold) return
    const id = setInterval(() => setAt((x) => (x + 1) % LOOP.length), 3200)
    return () => clearInterval(id)
  }, [reduce, hold])
  const pos = (i: number) => { const a = (i / LOOP.length) * Math.PI * 2 - Math.PI / 2; return { left: `${50 + Math.cos(a) * 42}%`, top: `${50 + Math.sin(a) * 42}%` } }
  const C = 2 * Math.PI * 42
  return (
    <section className="dark-band" aria-labelledby="how-h">
      <div className="mx-auto grid max-w-[1440px] items-center gap-g5 px-5 py-g6 sm:px-10 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 id="how-h" className="display text-5xl sm:text-7xl">A loop, not a ladder.</h2>
          <p className="mt-g3 max-w-md text-lg text-muted">Nobody finds their thing in one go. You go round: notice, try, adjust, and go again.</p>
          <Link to="/discover" className="btn btn-primary mt-g4 group">Start the loop <ArrowRight size={18} className="arrow-nudge" aria-hidden /></Link>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[520px]" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r="42" fill="none" stroke="var(--line)" strokeWidth="3" />
            <motion.circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-sign)" strokeWidth="3" strokeDasharray={C} initial={false} animate={{ strokeDashoffset: C * (1 - at / LOOP.length) }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} />
          </svg>
          {LOOP.map((s, i) => (
            <button key={s.title} type="button" aria-pressed={at === i} onClick={() => setAt(i)} style={pos(i)}
              className={cx('absolute min-h-11 -translate-x-1/2 -translate-y-1/2 rounded-md px-4 pb-2 pt-3 text-lg font-extrabold leading-none transition-colors sm:text-2xl', at === i ? 'bg-sign text-night' : 'bg-white text-night hover:bg-[#dfe2e6]')}>{s.title}</button>
          ))}
          <p className="absolute inset-0 m-auto flex h-fit w-[54%] items-center justify-center text-center text-lg font-semibold leading-snug sm:text-2xl">{LOOP[at]!.body}</p>
        </div>
      </div>
    </section>
  )
}
