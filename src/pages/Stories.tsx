import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, CornerDownRight, Info, MapPin, Shuffle, X } from 'lucide-react'
import { Page, cx } from '../components/ui'
import { Starfield, Wave } from '../components/fx'
import { actions } from '../lib/store'

type Step = { at: string; text: string; turn?: boolean }
type Story = { id: string; name: string; now: string; slug: string; country: string; tilt: number; color: string; steps: Step[]; lesson: string; related: string[] }

/** Illustrative journeys built from common real paths. Not real people. */
const STORIES: Story[] = [
  { id: 'meera', name: 'Meera', now: 'UX designer', slug: 'ux-designer', country: 'India', tilt: -2, color: '#ebe5ff', lesson: 'A “wrong” first choice taught the skill that mattered most later: understanding people.',
    related: ['ux-researcher', 'graphic-designer'],
    steps: [
      { at: 'Grade 9', text: 'Loved drawing and redesigning her school club’s posters. Also good at biology.' },
      { at: 'Grade 11', text: 'Chose the science stream because everyone expected medicine.' },
      { at: 'Age 17', text: 'Realised she enjoyed explaining things more than memorising them. Talked to her parents about a design entrance exam.', turn: true },
      { at: 'Age 18–22', text: 'Studied design. Her biology helped on a project redesigning a hospital appointment app.' },
      { at: 'Now', text: 'Designs health apps — the overlap of the two things she liked.' },
    ] },
  { id: 'tom', name: 'Tom', now: 'Electrician, now running a small business', slug: 'electrician', country: 'UK', tilt: 1.5, color: '#ffdcc8', lesson: 'University isn’t the only serious route. An apprenticeship paid him while he learned.',
    related: ['solar-technician', 'entrepreneur'],
    steps: [
      { at: 'Year 10', text: 'Bored in most lessons, but the one who fixed everyone’s bikes and plugs.' },
      { at: 'Age 16', text: 'GCSEs went okay, not great. Started a Level 3 electrical apprenticeship.', turn: true },
      { at: 'Age 20', text: 'Qualified. Learned to install solar panels because customers kept asking.' },
      { at: 'Age 25', text: 'Took a short business course at night and hired his first apprentice.', turn: true },
      { at: 'Now', text: 'Runs a team fitting solar and EV chargers.' },
    ] },
  { id: 'aisha', name: 'Aisha', now: 'Data analyst for a football club', slug: 'sports-data-analyst', country: 'UAE', tilt: -1, color: '#e9fbc0', lesson: 'Two “unrelated” interests — sport and maths — turned out to be one career.',
    related: ['data-analyst', 'sports-manager'],
    steps: [
      { at: 'Grade 8', text: 'Played football every day and kept spreadsheets of her team’s results for fun.' },
      { at: 'Grade 12', text: 'Took maths and computer science. Didn’t know data jobs in sport existed.' },
      { at: 'University', text: 'Studied statistics. Volunteered to analyse matches for the university team.', turn: true },
      { at: 'Age 22', text: 'Shared her match analyses online; a club analyst noticed.' },
      { at: 'Now', text: 'Turns player-tracking data into training advice.' },
    ] },
  { id: 'rohan', name: 'Rohan', now: 'Lawyer who switched to policy', slug: 'policy-analyst', country: 'India', tilt: 2, color: '#ebe5ff', lesson: 'Changing direction at 28 wasn’t starting over. Every legal skill came with him.',
    related: ['lawyer', 'human-rights-advocate'],
    steps: [
      { at: 'Grade 10', text: 'Won debates; teachers said “you should be a lawyer”.' },
      { at: 'Age 18', text: 'Cleared CLAT and studied a five-year law degree.' },
      { at: 'Age 23–27', text: 'Worked at a law firm. Good at it, but wanted to fix problems before they reached court.' },
      { at: 'Age 28', text: 'Moved to a think tank writing education policy.', turn: true },
      { at: 'Now', text: 'Helps write the rules instead of arguing about them.' },
    ] },
  { id: 'jess', name: 'Jess', now: 'Paramedic', slug: 'paramedic', country: 'US', tilt: -1.5, color: '#ffdcc8', lesson: 'Trying a job first (as a volunteer) answered questions no quiz could.',
    related: ['nurse', 'doctor'],
    steps: [
      { at: 'Grade 9', text: 'Wanted to be a doctor, mostly from watching TV.' },
      { at: 'Grade 11', text: 'Volunteered with a first-aid squad at weekends.' },
      { at: 'Age 18', text: 'Loved the fast decisions and being on the move — not long years in a lab.', turn: true },
      { at: 'Age 19–21', text: 'Trained as an EMT, then a paramedic programme at community college.' },
      { at: 'Now', text: 'Works on an ambulance; thinking about nursing school later.' },
    ] },
  { id: 'kabir', name: 'Kabir', now: 'Game developer', slug: 'game-developer', country: 'UK', tilt: 1, color: '#e9fbc0', lesson: 'Small projects you finish beat big plans you don’t. His portfolio got him in.',
    related: ['software-engineer', 'animator'],
    steps: [
      { at: 'Year 8', text: 'Made tiny games in Scratch, then free game engines.' },
      { at: 'Year 12', text: 'A-levels in maths, computing and art. Entered a weekend game jam.', turn: true },
      { at: 'University', text: 'Computer science degree; made one small game every term.' },
      { at: 'Age 22', text: 'Joined an indie studio after they played his game-jam project.' },
      { at: 'Now', text: 'Builds gameplay systems — and still does game jams.' },
    ] },
  { id: 'leila', name: 'Leila', now: 'Marine biologist', slug: 'marine-biologist', country: 'UAE', tilt: -2.5, color: '#ebe5ff', lesson: 'Curiosity first, title later. She didn’t hear the words “marine biologist” until age 15.',
    related: ['oceanographer', 'conservation-scientist'],
    steps: [
      { at: 'Grade 7', text: 'Spent every beach trip looking under rocks.' },
      { at: 'Grade 10', text: 'Did a school project on coral bleaching in the Gulf.', turn: true },
      { at: 'University', text: 'Biology degree, summer volunteering on a turtle-rescue project.' },
      { at: 'Age 23', text: 'Master’s degree in marine science; learned diving and data analysis.' },
      { at: 'Now', text: 'Monitors reef health — half in the water, half at a laptop.' },
    ] },
  { id: 'sam', name: 'Sam', now: 'Teacher, then instructional designer', slug: 'instructional-designer', country: 'US', tilt: 2, color: '#ffdcc8', lesson: 'A skill you love can move between jobs. Explaining things clearly was his thread.',
    related: ['teacher', 'ux-designer'],
    steps: [
      { at: 'Grade 10', text: 'The friend everyone asked for help before tests.' },
      { at: 'Age 18–22', text: 'History degree, then a teaching certificate.' },
      { at: 'Age 22–29', text: 'Taught middle school. Started making short videos for his class.' },
      { at: 'Age 30', text: 'Moved into designing online courses for a museum.', turn: true },
      { at: 'Now', text: 'Builds learning experiences for thousands of students at once.' },
    ] },
]

export default function Stories() {
  const [open, setOpen] = useState<Story | null>(null)
  const show = (s: Story) => { setOpen(s); actions.log('story', s.id) }

  return (
    <Page title="Career journeys" description="Illustrative career journeys based on common real paths — showing how careers twist, turn and combine.">
      <section className="dark-band sky-gradient relative z-10 -mt-[76px] pt-[76px]">
        <div className="absolute inset-0 overflow-hidden" aria-hidden><Starfield /></div>
        <svg aria-hidden viewBox="0 0 600 200" className="pointer-events-none absolute right-0 top-28 hidden w-[46%] opacity-70 md:block" fill="none"><path d="M10 170 C 120 170, 90 40, 210 60 S 300 180, 380 120 S 470 20, 590 40" stroke="url(#sg)" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 12" className="animate-[dash_14s_linear_infinite]" /><defs><linearGradient id="sg"><stop stopColor="#9a83ff" /><stop offset="1" stopColor="#ff7a3d" /></linearGradient></defs><circle cx="590" cy="40" r="8" fill="#c8f560" /></svg>
        <div className="relative mx-auto max-w-7xl px-5 pb-g4 pt-g5 sm:px-6">
        <p className="eyebrow">Real paths</p>
        <h1 className="mt-g2 leading-[.95]">
          <span className="block text-2xl font-medium text-ink/80 sm:text-3xl">Nobody’s path is</span>
          <span className="display block text-5xl sm:text-8xl">a straight <span className="font-display font-[400] normal-case italic tracking-[-.02em] gradient-text">line.</span></span>
        </h1>
        <p role="note" className="mt-g4 flex max-w-2xl items-start gap-2 rounded-2xl border-2 border-dashed border-ink/40 bg-white/80 p-4 text-sm">
          <Info size={18} className="mt-0.5 shrink-0" aria-hidden />
          <span><strong>Illustrative journeys based on common real paths.</strong> These people are made up — but each route, exam and turn is a real way people get into these careers.</span>
        </p>
        </div>
        <Wave fill="var(--color-cream)" className="relative" />
      </section>

      <section className="tex-cardboard ripped-top ripped-bottom py-14" aria-label="Journeys">
        <ul className="mx-auto grid max-w-7xl gap-8 px-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {STORIES.map((s, i) => (
            <motion.li key={s.id} initial={{ opacity: 0, y: 30, rotate: 0 }} whileInView={{ opacity: 1, y: 0, rotate: s.tilt }} viewport={{ once: true }} transition={{ delay: (i % 4) * 0.06, type: 'spring', stiffness: 120, damping: 16 }}>
              <button onClick={() => show(s)} className="group relative block w-full text-left" aria-haspopup="dialog">
                <span className="tape -top-3 left-1/2 z-10 -translate-x-1/2 rotate-[-3deg]" aria-hidden />
                <div className="rounded-sm bg-[#fffdf7] p-3 pb-5 shadow-[0_10px_24px_-8px_rgb(0_0_0/.35)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-0">
                  <div className="relative grid aspect-[4/3] place-items-center overflow-hidden" style={{ background: s.color }}>
                    <span className="font-display text-7xl font-[900] italic text-ink/80">{s.name[0]}</span>
                    <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-ink"><MapPin size={11} aria-hidden />{s.country}</span>
                  </div>
                  <p className="mt-3 font-display text-2xl font-[800] italic text-ink">{s.name}</p>
                  <p className="text-sm text-[#55553f]">{s.now}</p>
                  <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-ink"><Shuffle size={13} aria-hidden /> {(() => { const n = s.steps.filter((x) => x.turn).length; return `${n} ${n === 1 ? 'turn' : 'turns'}` })()} · read the path <ArrowRight size={13} className="arrow-nudge" aria-hidden /></p>
                </div>
              </button>
            </motion.li>
          ))}
        </ul>
      </section>

      <section className="mx-auto mt-16 max-w-3xl px-5 text-center sm:px-6">
        <p className="font-display text-3xl font-[300] leading-snug sm:text-4xl">Every one of them changed their mind at least once. <span className="font-[800] italic">That’s normal.</span></p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/discover" className="btn btn-primary">Find what fits you <ArrowRight size={18} aria-hidden /></Link>
          <Link to="/try" className="btn">Try a career</Link>
        </div>
      </section>

      <AnimatePresence>
        {open && <StoryDialog s={open} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </Page>
  )
}

function StoryDialog({ s, onClose }: { s: Story; onClose: () => void }) {
  return (
    <motion.div className="fixed inset-0 z-[70] grid place-items-center bg-ink/50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby={`st-${s.id}`} onClick={(e) => e.stopPropagation()}
        initial={{ y: 40, rotate: -1, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className="tex-grain relative max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-[24px] border-2 border-ink bg-surface p-6 sm:p-8" data-lenis-prevent>
        <button autoFocus onClick={onClose} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-xl hover:bg-soft" aria-label="Close"><X /></button>
        <p className="eyebrow">Illustrative journey · {s.country}</p>
        <h2 id={`st-${s.id}`} className="mt-2 font-display text-4xl font-[800] italic">{s.name}</h2>
        <p className="text-muted">{s.now}</p>
        <ol className="relative mt-6 space-y-5 border-l-2 border-dashed border-ink/40 pl-6">
          {s.steps.map((st, i) => (
            <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.07 }} className="relative">
              <span className={cx('absolute -left-[33px] top-1 h-4 w-4 rounded-full border-2 border-ink', st.turn ? 'bg-accent' : 'bg-surface')} aria-hidden />
              <p className="text-xs font-bold uppercase tracking-widest text-muted">{st.at}{st.turn && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[10px] text-on-accent">turn</span>}</p>
              <p className="mt-1">{st.text}</p>
            </motion.li>
          ))}
        </ol>
        <p className="stripe mt-6 font-display text-lg italic">{s.lesson}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link to={`/careers/${s.slug}`} className="btn btn-primary btn-sm">Explore this career <ArrowRight size={16} aria-hidden /></Link>
          {s.related.map((r) => <Link key={r} to={`/careers/${r}`} className="chip"><CornerDownRight size={13} aria-hidden /> {r.replace(/-/g, ' ')}</Link>)}
        </div>
      </motion.div>
    </motion.div>
  )
}
