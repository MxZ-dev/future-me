import { useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { ArrowRight, ArrowUpRight, Mail } from 'lucide-react'
import Instagram from '../components/InstagramIcon'
import { Page, cx } from '../components/ui'
import { useStore, type CountryCode } from '../lib/store'
import { NumberTicker, Reveal, SplitReveal } from '../components/fx'
import FieldBadge from '../components/FieldBadge'
import FieldObject from '../components/three/FieldObject'
import Flight from '../components/Flight'
import Globe from '../components/Globe'
import Names from '../components/Names'
import Pit from '../components/Pit'
import Ring from '../components/Ring'
import Sky from '../components/Sky'
import { CAREERS, careerBySlug } from '../data/careers'
import { COUNTRY_CURRENCY } from '../data/sources'
import { money, salaryText } from '../lib/format'
import { fx } from '../lib/sound'
import { TONES, toneVars, type ToneName } from '../lib/tones'

export default function Landing() {
  return (
    <Page title="Future Me" description="Explore careers, try real tasks and build a path that fits you. A free career-discovery space for students.">
      <Hero />
      <Statement />
      <Become />
      <Flight />
      <Pocket />
      <Question />
      <Names />
      <Inside />
      <Choose />
      <Close />
    </Page>
  )
}

/** The main button leans towards your pointer. */
function Go({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  const x = useSpring(0, { stiffness: 220, damping: 14 }), y = useSpring(0, { stiffness: 220, damping: 14 }), reduce = useReducedMotion()
  return <motion.span className="inline-block" style={{ x, y }} onPointerMove={(e) => { if (reduce || e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.22); y.set((e.clientY - r.top - r.height / 2) * 0.32) }} onPointerLeave={() => { x.set(0); y.set(0) }}><Link to={to} className={cx('btn btn-lg btn-go', className)}>{children} <i aria-hidden><ArrowUpRight size={20} /></i></Link></motion.span>
}

function Hero() {
  const started = useStore((s) => s.attempts.length + s.saved.length + s.missions.length > 0)
  const name = useStore((s) => s.settings.name)
  return (
    <section>
      <Sky living className="mx-2 -mt-[68px] flex min-h-[calc(100svh-16px)] flex-col rounded-[32px] pt-[68px]" bank="h-[17%]" sunClass="right-[-8px] top-[404px] max-sm:scale-[.62] sm:right-[8%] sm:top-28">
        <div className="relative z-[3] mx-auto max-w-5xl px-5 pt-[clamp(1.4rem,4svh,3.5rem)] text-center">
          <SplitReveal as="h1" text="Your future is *wide open.*" lively className="display text-[clamp(3.3rem,15.5vw,5rem)] sm:text-[min(9.4vw,13.6svh)]" />
          <p className="mx-auto mt-g2 max-w-lg text-lg sm:text-xl">{started ? `Welcome back${name ? `, ${name.split(' ')[0]}` : ''}. Pick up where you left off.` : 'Find out what fits you, then try the job for ten minutes. Free, no sign-up, ages 12 and up.'}</p>
          <div className="mt-g3 flex flex-wrap items-center justify-center gap-2">
            <Go to={started ? '/journey' : '/discover'}>{started ? 'Continue my journey' : 'Start discovering'}</Go>
            <Link to="/careers" className="btn btn-lg !border-transparent !bg-white !text-night">Browse 192 careers</Link>
          </div>
        </div>
        <Ring className="z-[4] mt-auto pb-3 pt-1" />
      </Sky>
    </section>
  )
}

/* ---------- A sentence that lights up as you read it ---------- */
const Chip = ({ src, tone }: { src: string; tone?: ToneName }) => <span aria-hidden className="mx-[.12em] inline-block h-[.86em] w-[1.5em] overflow-hidden rounded-full align-[-.1em]" style={{ background: tone && TONES[tone].bg }}><img src={src} alt="" className={cx('h-full w-full', tone ? 'scale-125 object-contain' : 'object-cover')} /></span>
const SAY: ReactNode[] = [...'There are 192 careers'.split(' '), <Chip key="a" src="/photos/science.webp" />, ...'in here and 48 real tasks'.split(' '), <Chip key="b" src="/objects/business.webp" tone="pink" />, ...'to try. You don’t have to decide'.split(' '), <Chip key="c" src="/photos/sky-woman.webp" />, ...'today. You just have to'.split(' '), <span key="d" className="hl">start.</span>]
function Lit({ at, i, children }: { at: MotionValue<number>; i: number; children: ReactNode }) {
  const o = useTransform(at, [i / SAY.length, (i + 2) / SAY.length], [0.2, 1])
  return <><motion.span style={{ opacity: o }}>{children}</motion.span>{' '}</>
}
function Statement() {
  const ref = useRef<HTMLParagraphElement>(null), reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.88', 'end 0.5'] })
  return (
    <section className="mx-auto max-w-[1180px] px-5 py-g6 text-center">
      <p ref={ref} className="display text-[clamp(2.3rem,6vw,5.4rem)] !leading-[1.08]">{SAY.map((w, i) => reduce ? <span key={i}>{w} </span> : <Lit key={i} at={scrollYProgress} i={i}>{w}</Lit>)}</p>
    </section>
  )
}

/* ---------- Five colours, five people you could be ---------- */
const BECOME: { word: string; field: string; tone: ToneName; to: string; cta: string; note: string }[] = [
  { word: 'Pilot', field: 'travel', tone: 'blue', to: '/try/trav-preflight', cta: 'Fly the pre-flight check', note: 'Five minutes to departure.' },
  { word: 'Lawyer', field: 'law', tone: 'orange', to: '/try/law-argue', cta: 'Build an argument', note: 'Five minutes to win the room.' },
  { word: 'Scientist', field: 'science', tone: 'sky', to: '/try/sci-experiment', cta: 'Run an experiment', note: 'Six minutes, one answer.' },
  { word: 'Founder', field: 'business', tone: 'pink', to: '/try/biz-startup', cta: 'Launch a startup', note: 'Six minutes, a lot of decisions.' },
  { word: 'Designer', field: 'design', tone: 'lime', to: '/try/des-poster', cta: 'Design a poster', note: 'Five minutes, one deadline.' },
]
function Become() {
  const ref = useRef<HTMLElement>(null), [at, setAt] = useState(0), last = useRef(0), reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', (v) => { const n = Math.min(BECOME.length - 1, Math.floor(v * BECOME.length)); if (n !== last.current) { last.current = n; setAt(n); fx('pop') } })
  const b = BECOME[at]!, size = `min(${Math.round(186 / b.word.length)}vw, 46svh)`
  const jump = (i: number) => { const el = ref.current!, top = el.getBoundingClientRect().top + scrollY; scrollTo({ top: top + ((i + 0.5) / BECOME.length) * (el.offsetHeight - innerHeight), behavior: reduce ? 'auto' : 'smooth' }) }
  return (
    <section ref={ref} className="relative" style={{ height: `${BECOME.length * 80 + 60}svh` }} aria-label="Who you could become">
      <div className="sticky top-2 mx-2 h-[calc(100svh-16px)] overflow-clip rounded-[32px]" style={{ background: TONES[b.tone].bg }}>
        <AnimatePresence initial={false}>
          <motion.div key={at} className="absolute inset-0" style={toneVars(b.tone)} initial={reduce ? { opacity: 0 } : { clipPath: 'circle(0% at 50% 58%)' }} animate={reduce ? { opacity: 1 } : { clipPath: 'circle(120% at 50% 58%)' }} exit={{ opacity: 1, transition: { duration: 0.8 } }} transition={{ duration: 0.8, ease: [0.6, 0, 0.1, 1] }}>
            <p aria-hidden className="absolute inset-x-0 top-[calc(41%-.62em)] flex justify-center whitespace-nowrap font-semibold leading-none tracking-[-.07em]" style={{ color: TONES[b.tone].word, fontSize: size }}>
              {[...b.word].map((c, i) => <motion.span key={i} className="inline-block" initial={reduce ? false : { y: '70%', rotate: 14 }} animate={{ y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 210, damping: 15, delay: 0.12 + i * 0.04 }}>{c}</motion.span>)}
            </p>
          </motion.div>
        </AnimatePresence>
        <FieldObject field={b.field} className="absolute left-1/2 top-[53%] h-[min(62svh,92vw)] w-[min(62svh,92vw)] -translate-x-1/2 -translate-y-1/2" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 grid items-end gap-g2 p-5 pb-[86px] sm:p-9 lg:grid-cols-[1fr_auto_1fr]" style={{ ...toneVars(b.tone), background: 'none' }}>
          <h2 className="text-[1.7rem] font-semibold leading-[1.02] tracking-[-.045em] sm:text-4xl">Maybe you’re a future <span className="lowercase">{b.word}.</span></h2>
          <div className="pointer-events-auto hidden gap-1 lg:flex">{BECOME.map((x, i) => <button key={x.word} type="button" aria-label={x.word} aria-current={i === at} onClick={() => jump(i)} className="grid h-11 w-9 place-items-center"><span className="h-2.5 rounded-full bg-current transition-all duration-500" style={{ width: i === at ? 34 : 10, opacity: i === at ? 1 : 0.5 }} /></button>)}</div>
          <div className="pointer-events-auto flex flex-wrap items-center gap-x-g3 gap-y-2 lg:mr-[76px] lg:justify-self-end"><p className="font-medium">{b.note}</p><Link to={b.to} className="btn btn-primary group">{b.cta} <ArrowRight size={18} className="arrow-nudge" aria-hidden /></Link></div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Pull a career out of a pocket ---------- */
const PEEK = [{ x: -112, r: -9, y: 26 }, { x: 104, r: 8, y: 14 }, { x: -6, r: -2, y: -8 }]
function Pocket() {
  const country = useStore((s) => s.settings.country), currency = useStore((s) => s.settings.currency), reduce = useReducedMotion()
  const deck = useMemo(() => [...CAREERS].sort(() => Math.random() - 0.5), [])
  const [n, setN] = useState(0), [out, setOut] = useState(false)
  const top = deck[n % deck.length]!
  const pull = () => { if (!out) { setOut(true); fx('pull') } }
  const back = () => { setOut(false); fx('drop'); setTimeout(() => setN((x) => x + 1), 260) }
  return (
    <section className="mx-2 mt-2 overflow-clip rounded-[32px]" style={toneVars('sky')} aria-labelledby="pocket-h">
      <div className="mx-auto max-w-[1400px] px-5 pt-g5 text-center sm:px-9">
        <h2 id="pocket-h" className="display text-5xl sm:text-8xl">Pull one out.</h2>
        <p className="mx-auto mt-g2 max-w-md text-lg">Every job in here is real. Grab a card and see what you get.</p>
        <div className="relative mx-auto mt-g4 h-[640px] max-w-[560px] sm:h-[690px]">
          {[2, 1, 0].map((d) => {
            const c = deck[(n + d) % deck.length]!, isTop = d === 0, p = PEEK[2 - d]!
            return (
              <motion.div key={`${n + d}`} className={cx('absolute inset-x-0 bottom-[150px] mx-auto w-[min(300px,74vw)]', isTop && 'touch-pan-x')} style={{ zIndex: isTop && out ? 6 : 3 - d }} drag={isTop && !out && !reduce ? 'y' : false} dragConstraints={{ top: -240, bottom: 0 }} dragElastic={0.12} dragSnapToOrigin
                onDragEnd={(_, i) => { if (i.offset.y < -70) pull() }} onClick={isTop ? pull : undefined} whileHover={isTop && !out && !reduce ? { y: -44 } : undefined}
                initial={{ y: 220, x: 0, rotate: 0 }} animate={isTop && out ? { y: -122, x: 0, rotate: [p.r, 5, 0], scale: 1.12 } : { y: p.y, x: p.x, rotate: p.r, scale: 1 }} transition={{ type: 'spring', stiffness: 230, damping: 21 }}>
                <div className={cx('h-[340px] overflow-hidden rounded-[22px] bg-white p-2 text-left text-night shadow-[0_26px_50px_-22px_rgb(6_19_31/.6)]', isTop && !out && 'cursor-grab')} aria-hidden={!(isTop && out)}>
                  <img src={`/photos/${c.category}.webp`} alt="" draggable={false} className="h-[176px] w-full rounded-[16px] object-cover" />
                  <div className="p-2.5"><p className="text-2xl font-semibold leading-none tracking-[-.045em]">{c.name}</p><p className="mt-2 line-clamp-3 text-[15px] leading-snug text-[#4d5b68]">{c.tagline}</p><p className="mt-2 text-[15px] font-semibold">{salaryText(c.salary[country][1], country, currency)} a year, typical</p></div>
                </div>
              </motion.div>
            )
          })}
          <div className="pocket absolute inset-x-0 bottom-[-46px] z-[5] h-[262px]" aria-hidden />
          <div className="absolute inset-x-0 bottom-9 z-[7] flex flex-wrap justify-center gap-2" aria-live="polite">
            {out ? <><Link to={`/careers/${top.slug}`} className="btn !border-transparent !bg-night !text-white">See this career</Link><button type="button" className="btn !border-night !text-night" onClick={back}>Put it back</button></> : <button type="button" className="btn btn-lg btn-go" onClick={pull}>Pull a card <i aria-hidden><ArrowUpRight size={20} /></i></button>}
          </div>
          <p className="hand absolute inset-x-0 bottom-[116px] z-[5] text-center text-[#2a4c65]" aria-hidden>{out ? 'ooh, good one' : 'drag it up, or tap'}</p>
        </div>
      </div>
    </section>
  )
}

const QUIZ = [
  { label: 'Build or fix something', photo: 'engineering', type: 'Maker', tone: 'orange', r: -4, fields: ['engineering', 'technology', 'environment'] },
  { label: 'Fall down a rabbit hole', photo: 'lab', type: 'Thinker', tone: 'sky', r: 3, fields: ['science', 'data', 'healthcare'] },
  { label: 'Make art, music or a video', photo: 'guitar', type: 'Creator', tone: 'pink', r: -2, fields: ['design', 'media', 'performing'] },
  { label: 'Help a friend out', photo: 'team', type: 'Helper', tone: 'lime', r: 5, fields: ['education', 'healthcare', 'psychology'] },
] as const

/** One real quiz question. The answer floods the section from wherever you pressed. */
function Question() {
  const [pick, setPick] = useState<number | null>(null)
  const [from, setFrom] = useState({ x: 0, y: 0 })
  const box = useRef<HTMLElement>(null), result = useRef<HTMLDivElement>(null)
  const choose = (i: number) => (e: MouseEvent<HTMLButtonElement>) => {
    const r = box.current!.getBoundingClientRect(), b = e.currentTarget.getBoundingClientRect()
    setFrom({ x: (e.clientX || b.left + b.width / 2) - r.left, y: (e.clientY || b.top + b.height / 2) - r.top }); setPick(i); fx('pop')
    setTimeout(() => result.current?.focus({ preventScroll: true }), 60)
  }
  const q = pick === null ? null : QUIZ[pick]!
  return (
    <section ref={box} className="relative mx-2 overflow-clip rounded-[32px]" aria-labelledby="q-h">
      <div className="mx-auto max-w-[1440px] px-5 py-g6 text-center sm:px-9" inert={q !== null}>
        <SplitReveal text="It’s a free Saturday. You’d rather…" className="display mx-auto max-w-4xl text-5xl sm:text-8xl" />
        <span id="q-h" className="sr-only">One question from the quiz</span>
        <div className="mt-g5 grid grid-cols-2 gap-x-g2 gap-y-g4 lg:grid-cols-4 lg:gap-g3">
          {QUIZ.map((o, i) => (
            <motion.button key={o.label} type="button" onClick={choose(i)} initial={{ rotate: o.r * 3, y: 90, opacity: 0 }} whileInView={{ rotate: o.r, y: 0, opacity: 1 }} viewport={{ once: true, margin: '-80px' }} whileHover={{ rotate: 0, y: -14, scale: 1.04 }} whileTap={{ scale: 0.96 }} transition={{ type: 'spring', stiffness: 240, damping: 17 }} className="taped text-center">
              <img src={`/photos/${o.photo}.webp`} alt="" className="aspect-[4/4.4] w-full object-cover" />
              <span className="hand grid min-h-[68px] place-items-center px-1 py-2 sm:text-[1.8rem]">{o.label}</span>
            </motion.button>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {q && (
          <motion.div ref={result} tabIndex={-1} key={q.type} className="absolute inset-0 flex items-center overflow-y-auto outline-none" style={{ ...toneVars(q.tone), ['--x' as string]: `${from.x}px`, ['--y' as string]: `${from.y}px` }}
            initial={{ clipPath: `circle(0px at ${from.x}px ${from.y}px)` }} animate={{ clipPath: `circle(2400px at ${from.x}px ${from.y}px)` }} exit={{ clipPath: `circle(0px at ${from.x}px ${from.y}px)` }} transition={{ duration: 0.9, ease: [0.5, 0, 0.1, 1] }}>
            <div className="mx-auto w-full max-w-[1440px] px-5 py-g4 sm:px-9" aria-live="polite">
              <p className="text-xl font-semibold text-muted sm:text-2xl">Sounds like you’re a</p>
              <BigWord text={q.type} />
              <p className="mt-g2 text-lg">{q.type}s often love</p>
              <div className="mt-1 flex flex-wrap gap-x-g3">{q.fields.map((l) => <Link key={l} to={`/careers/c/${l}`} className="flex min-h-11 items-center text-lg hover:underline"><FieldBadge category={l} name /></Link>)}</div>
              <div className="mt-g3 flex flex-wrap gap-2">
                <Link to="/discover" className="btn btn-primary">Take the full quiz, 10 minutes</Link>
                <button type="button" className="btn" onClick={() => setPick(null)}>Pick another</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

/** Letters fly in from the sides. */
function BigWord({ text }: { text: string }) {
  const reduce = useReducedMotion(), mid = (text.length - 1) / 2
  return (
    <h2 className="display text-[clamp(4rem,16.5vw,16rem)] !leading-[.9]" aria-label={text}>
      {[...text].map((c, i) => <motion.span key={i} aria-hidden className="inline-block" initial={reduce ? false : { opacity: 0, x: `${(i - mid) * 0.5}em`, rotate: (i - mid) * 9 }} animate={{ opacity: 1, x: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 16, delay: 0.16 + Math.abs(i - mid) * 0.03 }}>{c}</motion.span>)}
    </h2>
  )
}

const PLACES: { id: CountryCode; name: string }[] = [{ id: 'IN', name: 'India' }, { id: 'US', name: 'United States' }, { id: 'GB', name: 'United Kingdom' }, { id: 'AE', name: 'UAE' }]
const PAIR = ['pilot', 'doctor'] as const
const TRAITS = [['people', 'People'], ['numbers', 'Numbers'], ['handsOn', 'Hands-on'], ['creativity', 'Creativity']] as const

/** Three working pieces of the product, on real data. */
function Inside() {
  const [place, setPlace] = useState<CountryCode>('IN')
  const [who, setWho] = useState<(typeof PAIR)[number]>('pilot')
  const pilot = careerBySlug('pilot')!, c = careerBySlug(who)!, cur = COUNTRY_CURRENCY[place]
  return (
    <section className="mx-auto max-w-[1480px] px-2 py-g6" aria-labelledby="in-h">
      <h2 id="in-h" className="sr-only">What’s inside</h2>
      <div className="grid gap-2 lg:grid-cols-[1.45fr_1fr]">
        <Reveal className="relative isolate flex flex-col overflow-hidden rounded-[32px] p-g3 sm:p-g4 lg:row-span-2" style={toneVars('blue')}>
          <h3 className="text-2xl font-bold tracking-[-.03em] sm:text-3xl">See what it really pays, where you live</h3>
          <div className="mt-g3 flex flex-wrap gap-1.5" role="group" aria-label="Country">
            {PLACES.map((p) => <button key={p.id} type="button" aria-pressed={place === p.id} onClick={() => setPlace(p.id)} className={cx('chip', place === p.id && 'chip-on')}>{p.name}</button>)}
          </div>
          <Globe place={place} className="mx-auto mt-g2 w-[min(100%,340px)] lg:absolute lg:right-[-90px] lg:top-[84px] lg:-z-[1] lg:mt-0 lg:w-[460px]" />
          <div className="mt-auto pt-g3">
            <p className="text-muted">A typical airline pilot earns about</p>
            <NumberTicker key={place} value={pilot.salary[place][1]} duration={1.1} format={(n) => money(n, cur)} className="display block text-[clamp(3.8rem,11vw,10rem)]" />
            <p className="max-w-xs text-muted">a year before tax. It’s an estimate, and every career page shows its sources.</p>
          </div>
        </Reveal>
        <Reveal delay={0.08} className="card p-g3 sm:p-g4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-2xl font-bold tracking-[-.03em]">Compare the actual work</h3>
            <div className="flex gap-1.5" role="group" aria-label="Career">{PAIR.map((s) => <button key={s} type="button" aria-pressed={who === s} onClick={() => setWho(s)} className={cx('chip', who === s && 'chip-on')}>{s === 'pilot' ? 'Pilot' : 'Doctor'}</button>)}</div>
          </div>
          <ul className="mt-g3 space-y-g2">
            {TRAITS.map(([k, label]) => (
              <li key={k} className="grid grid-cols-[6.4rem_1fr] items-center gap-g2"><span>{label}</span>
                <span className="relative h-1.5 rounded-full bg-line" role="img" aria-label={`${c.traits[k]} out of 5`}><motion.span className="absolute inset-y-0 left-0 rounded-full bg-lc" initial={false} animate={{ width: `${c.traits[k] * 20}%` }} transition={{ type: 'spring', stiffness: 170, damping: 22 }} /><motion.span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink" initial={false} animate={{ left: `${c.traits[k] * 20}%` }} transition={{ type: 'spring', stiffness: 170, damping: 22 }} /></span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.16} className="card p-g3 sm:p-g4">
          <h3 className="text-2xl font-bold tracking-[-.03em]">More than one way in</h3>
          <svg viewBox="0 0 420 170" className="mt-g2 w-full" role="img" aria-label="Several routes lead from you to the same career">
            {['M34,85 C130,85 110,22 210,22 S290,85 386,85', 'M34,85 H386', 'M34,85 C130,85 110,148 210,148 S290,85 386,85'].map((d, i) => (
              <g key={d} fill="none"><path d={d} stroke="var(--line)" strokeWidth={2} /><path d={d} pathLength={1} className="beam" style={{ animationDelay: `${i * -1.1}s` }} stroke="var(--lc)" strokeWidth={4} strokeLinecap="round" /></g>
            ))}
            {([[210, 22, 'University'], [210, 85, 'Apprenticeship'], [210, 148, 'Change of career']] as const).map(([x, y, t]) => <g key={t}><rect x={x - 66} y={y - 16} width={132} height={32} rx={16} fill="var(--soft)" /><text x={x} y={y + 5} textAnchor="middle" fill="var(--ink)" fontSize={14} fontWeight={600}>{t}</text></g>)}
            <circle cx={24} cy={85} r={13} fill="var(--ink)" /><circle cx={396} cy={85} r={14} fill="none" stroke="var(--ink)" strokeWidth={4} /><circle cx={396} cy={85} r={5} fill="var(--lc)" />
          </svg>
        </Reveal>
        <div className="grid gap-2 sm:grid-cols-2 lg:col-span-2">
          <div className="relative isolate h-[560px] overflow-hidden rounded-[32px] sm:col-span-2 sm:h-[640px]" style={toneVars('lime')}>
            <p aria-hidden className="display absolute inset-x-0 top-[22%] -z-[1] text-center sm:top-[4%] text-[clamp(10rem,33vw,31rem)] !leading-[.86]" style={{ color: 'var(--word)' }}>192</p>
            <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] flex flex-wrap items-start justify-between gap-2 p-g3 sm:p-g4"><h3 className="text-2xl font-semibold leading-[1.05] tracking-[-.045em] sm:text-4xl">192 careers in 16 fields.<br />Throw them around.</h3><Link to="/careers" className="btn btn-primary pointer-events-auto">See them all <ArrowUpRight size={18} aria-hidden /></Link></div>
            <Pit className="absolute inset-0" />
          </div>
          <Reveal delay={0.06} className="group relative min-h-[300px] overflow-hidden rounded-[32px]"><Link to="/stories" className="absolute inset-0"><img src="/photos/peak.webp" alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-110" /><span className="absolute inset-x-3 bottom-3 rounded-[20px] bg-white p-3 text-lg font-semibold text-night">Read how real careers changed direction</span></Link></Reveal>
          <Reveal delay={0.12} className="flex min-h-[300px] flex-col justify-between rounded-[32px] bg-night p-g3 text-white sm:p-g4"><span className="display text-6xl">Free <span className="hl">forever</span></span><span className="text-lg">No ads, no sign-up, no paywall later.</span></Reveal>
        </div>
      </div>
    </section>
  )
}

const PRINTS = [
  { src: 'peak', x: '3%', y: '6%', w: 230, d: 0.9, r: -7 }, { src: 'gig', x: '27%', y: '-3%', w: 150, d: 0.35, r: 4 }, { src: 'sketch', x: '74%', y: '1%', w: 250, d: 1, r: 6 },
  { src: 'healthcare', x: '86%', y: '52%', w: 170, d: 0.5, r: -5 }, { src: 'court', x: '64%', y: '72%', w: 240, d: 0.85, r: -4 }, { src: 'lab', x: '9%', y: '66%', w: 200, d: 0.7, r: 7 }, { src: 'media', x: '37%', y: '80%', w: 150, d: 0.4, r: -3 },
]
function Print({ p, at, mx, my, room }: { p: (typeof PRINTS)[number]; at: MotionValue<number>; mx: MotionValue<number>; my: MotionValue<number>; room: React.RefObject<HTMLElement | null> }) {
  const y = useTransform([at, my], ([a, m]: number[]) => (0.5 - a!) * 300 * p.d + m! * 50 * p.d), x = useTransform(mx, (m) => m * 70 * p.d)
  return (
    <motion.div className="absolute" style={{ left: p.x, top: p.y, x, y, zIndex: Math.round(p.d * 10), width: `calc(${p.w}px * var(--k))` }}>
      <motion.div drag dragConstraints={room} dragElastic={0.3} dragTransition={{ power: 0.18, timeConstant: 180 }} whileHover={{ scale: 1.05 }} whileDrag={{ scale: 1.12, rotate: 0, cursor: 'grabbing' }} onDragStart={() => fx('pull')} onDragEnd={() => fx('drop')} initial={{ rotate: p.r, scale: 0.4, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 190, damping: 18 }} className="cursor-grab touch-pan-y">
        <img src={`/photos/${p.src}.webp`} alt="" draggable={false} loading="lazy" className="aspect-[4/3] w-full rounded-[20px] object-cover shadow-[0_26px_50px_-24px_rgb(6_19_31/.6)]" />
      </motion.div>
    </motion.div>
  )
}
/** Photos hanging at different depths. Throw them around. */
function Choose() {
  const ref = useRef<HTMLElement>(null), reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 16 }), my = useSpring(useMotionValue(0), { stiffness: 60, damping: 16 }), rest = useMotionValue(0.5)
  return (
    <section ref={ref} onPointerMove={(e) => { if (e.pointerType === 'mouse' && !reduce) { mx.set(0.5 - e.clientX / innerWidth); my.set(0.5 - e.clientY / innerHeight) } }} className="relative overflow-clip py-[230px] [--k:.58] sm:py-[290px] sm:[--k:.8] lg:[--k:1.12]" aria-labelledby="choose-h">
      {PRINTS.map((p) => <Print key={p.src} p={p} at={reduce ? rest : scrollYProgress} mx={mx} my={my} room={ref} />)}
      <div className="pointer-events-none relative z-[20] mx-auto max-w-4xl px-5 text-center">
        <h2 id="choose-h" className="display text-[clamp(3.2rem,9vw,8.4rem)]">You don’t have to <span className="hl">choose.</span></h2>
        <p className="mx-auto mt-g3 max-w-md text-lg">Most people change direction more than once. Liking two things isn’t a problem to fix.</p>
        <div className="pointer-events-auto mx-auto mt-g3 flex w-fit flex-wrap justify-center gap-2"><Link to="/stories" className="btn btn-primary">See how paths wander</Link><Link to="/careers?alt=1" className="btn bg-bg">Careers without university</Link></div>
      </div>
    </section>
  )
}

function Close() {
  return (
    <section aria-labelledby="who-h">
      <Sky living className="mx-2 rounded-[32px]" bank="h-[130px] sm:h-[210px]" sunClass="right-[9%] top-14 hidden lg:grid">
        <div className="relative z-[3] mx-auto max-w-5xl px-5 pb-[210px] pt-g6 text-center sm:pb-[300px]">
          <h2 id="who-h" className="display text-[clamp(2.6rem,6.4vw,6rem)]">“What do you want to be?” deserves better than a <span className="hl">guess.</span></h2>
          <p className="mx-auto mt-g3 max-w-md text-lg">We’re Zayan and Yuvaan, two students who built the thing we wanted when people asked us.</p>
          <div className="mt-g3 flex flex-wrap items-center justify-center gap-2"><Go to="/discover">Start discovering</Go><Link to="/about" className="btn btn-lg !border-transparent !bg-white !text-night">About us</Link></div>
          <div className="mt-g2 flex flex-wrap justify-center gap-x-g3 font-medium">
            <a className="inline-flex min-h-11 items-center gap-2 hover:underline" href="https://instagram.com/x.Future_Me.x" target="_blank" rel="noopener noreferrer"><Instagram size={18} aria-hidden /> @x.Future_Me.x</a>
            <a className="inline-flex min-h-11 items-center gap-2 hover:underline" href="mailto:y.future.x.me.y@gmail.com"><Mail size={18} aria-hidden /> Email us</a>
          </div>
        </div>
      </Sky>
    </section>
  )
}
