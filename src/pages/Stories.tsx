import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, X } from 'lucide-react'
import { Page, cx } from '../components/ui'
import Reel from '../components/three/Reel'
import FieldObject from '../components/three/FieldObject'
import PageHead from '../components/PageHead'
import { careerBySlug } from '../data/careers'
import { actions } from '../lib/store'

type Step = { at: string; text: string; turn?: boolean }
type Story = { id: string; name: string; now: string; slug: string; country: string; steps: Step[]; lesson: string; related: string[] }

/** Illustrative journeys built from common real paths. Not real people. */
const STORIES: Story[] = [
  { id: 'meera', name: 'Meera', now: 'UX designer', slug: 'ux-designer', country: 'India', lesson: 'A “wrong” first choice taught the skill that mattered most later: understanding people.',
    related: ['ux-researcher', 'graphic-designer'],
    steps: [
      { at: 'Grade 9', text: 'Loved drawing and redesigning her school club’s posters. Also good at biology.' },
      { at: 'Grade 11', text: 'Chose the science stream because everyone expected medicine.' },
      { at: 'Age 17', text: 'Realised she enjoyed explaining things more than memorising them. Talked to her parents about a design entrance exam.', turn: true },
      { at: 'Age 18–22', text: 'Studied design. Her biology helped on a project redesigning a hospital appointment app.' },
      { at: 'Now', text: 'Designs health apps — the overlap of the two things she liked.' },
    ] },
  { id: 'tom', name: 'Tom', now: 'Electrician, now running a small business', slug: 'electrician', country: 'UK', lesson: 'University isn’t the only serious route. An apprenticeship paid him while he learned.',
    related: ['solar-technician', 'entrepreneur'],
    steps: [
      { at: 'Year 10', text: 'Bored in most lessons, but the one who fixed everyone’s bikes and plugs.' },
      { at: 'Age 16', text: 'GCSEs went okay, not great. Started a Level 3 electrical apprenticeship.', turn: true },
      { at: 'Age 20', text: 'Qualified. Learned to install solar panels because customers kept asking.' },
      { at: 'Age 25', text: 'Took a short business course at night and hired his first apprentice.', turn: true },
      { at: 'Now', text: 'Runs a team fitting solar and EV chargers.' },
    ] },
  { id: 'aisha', name: 'Aisha', now: 'Data analyst for a football club', slug: 'sports-data-analyst', country: 'UAE', lesson: 'Two “unrelated” interests — sport and maths — turned out to be one career.',
    related: ['data-analyst', 'sports-manager'],
    steps: [
      { at: 'Grade 8', text: 'Played football every day and kept spreadsheets of her team’s results for fun.' },
      { at: 'Grade 12', text: 'Took maths and computer science. Didn’t know data jobs in sport existed.' },
      { at: 'University', text: 'Studied statistics. Volunteered to analyse matches for the university team.', turn: true },
      { at: 'Age 22', text: 'Shared her match analyses online; a club analyst noticed.' },
      { at: 'Now', text: 'Turns player-tracking data into training advice.' },
    ] },
  { id: 'rohan', name: 'Rohan', now: 'Lawyer who switched to policy', slug: 'policy-analyst', country: 'India', lesson: 'Changing direction at 28 wasn’t starting over. Every legal skill came with him.',
    related: ['lawyer', 'human-rights-advocate'],
    steps: [
      { at: 'Grade 10', text: 'Won debates; teachers said “you should be a lawyer”.' },
      { at: 'Age 18', text: 'Cleared CLAT and studied a five-year law degree.' },
      { at: 'Age 23–27', text: 'Worked at a law firm. Good at it, but wanted to fix problems before they reached court.' },
      { at: 'Age 28', text: 'Moved to a think tank writing education policy.', turn: true },
      { at: 'Now', text: 'Helps write the rules instead of arguing about them.' },
    ] },
  { id: 'jess', name: 'Jess', now: 'Paramedic', slug: 'paramedic', country: 'US', lesson: 'Trying a job first (as a volunteer) answered questions no quiz could.',
    related: ['nurse', 'doctor'],
    steps: [
      { at: 'Grade 9', text: 'Wanted to be a doctor, mostly from watching TV.' },
      { at: 'Grade 11', text: 'Volunteered with a first-aid squad at weekends.' },
      { at: 'Age 18', text: 'Loved the fast decisions and being on the move — not long years in a lab.', turn: true },
      { at: 'Age 19–21', text: 'Trained as an EMT, then a paramedic programme at community college.' },
      { at: 'Now', text: 'Works on an ambulance; thinking about nursing school later.' },
    ] },
  { id: 'kabir', name: 'Kabir', now: 'Game developer', slug: 'game-developer', country: 'UK', lesson: 'Small projects you finish beat big plans you don’t. His portfolio got him in.',
    related: ['software-engineer', 'animator'],
    steps: [
      { at: 'Year 8', text: 'Made tiny games in Scratch, then free game engines.' },
      { at: 'Year 12', text: 'A-levels in maths, computing and art. Entered a weekend game jam.', turn: true },
      { at: 'University', text: 'Computer science degree; made one small game every term.' },
      { at: 'Age 22', text: 'Joined an indie studio after they played his game-jam project.' },
      { at: 'Now', text: 'Builds gameplay systems — and still does game jams.' },
    ] },
  { id: 'leila', name: 'Leila', now: 'Marine biologist', slug: 'marine-biologist', country: 'UAE', lesson: 'Curiosity first, title later. She didn’t hear the words “marine biologist” until age 15.',
    related: ['oceanographer', 'conservation-scientist'],
    steps: [
      { at: 'Grade 7', text: 'Spent every beach trip looking under rocks.' },
      { at: 'Grade 10', text: 'Did a school project on coral bleaching in the Gulf.', turn: true },
      { at: 'University', text: 'Biology degree, summer volunteering on a turtle-rescue project.' },
      { at: 'Age 23', text: 'Master’s degree in marine science; learned diving and data analysis.' },
      { at: 'Now', text: 'Monitors reef health — half in the water, half at a laptop.' },
    ] },
  { id: 'sam', name: 'Sam', now: 'Teacher, then instructional designer', slug: 'instructional-designer', country: 'US', lesson: 'A skill you love can move between jobs. Explaining things clearly was his thread.',
    related: ['teacher', 'ux-designer'],
    steps: [
      { at: 'Grade 10', text: 'The friend everyone asked for help before tests.' },
      { at: 'Age 18–22', text: 'History degree, then a teaching certificate.' },
      { at: 'Age 22–29', text: 'Taught middle school. Started making short videos for his class.' },
      { at: 'Age 30', text: 'Moved into designing online courses for a museum.', turn: true },
      { at: 'Now', text: 'Builds learning experiences for thousands of students at once.' },
    ] },
]

const catOf = (s: Story) => careerBySlug(s.slug)?.category ?? 'media'

export default function Stories() {
  const [open, setOpen] = useState<Story | null>(null)
  const [at, setAt] = useState(STORIES[0]!)
  const show = (s: Story) => { setOpen(s); actions.log('story', s.id) }

  return (
    <Page title="Career journeys" description="Illustrative career journeys based on common real paths, showing how careers twist, turn and combine.">
      <PageHead title="Nobody’s path is a straight *line.*" aside={<Reel className="hidden h-[460px] lg:block" start={2} />}>
        <p role="note" className="mt-g3 max-w-xl text-lg text-muted"><strong className="text-ink">Illustrative journeys based on common real paths.</strong> These people are made up, but each route, exam and turn is a real way people get into these careers.</p>
      </PageHead>

      <section className="mx-auto grid max-w-[1440px] gap-g5 px-5 py-g5 sm:px-10 lg:grid-cols-[1.4fr_1fr]" aria-label="Journeys">
        <ul className="field-index">
          {STORIES.map((s) => {
            const n = s.steps.filter((x) => x.turn).length
            return (
              <li key={s.id}>
                <button onClick={() => show(s)} onPointerEnter={() => setAt(s)} onFocus={() => setAt(s)} className={cx('group flex w-full items-center gap-g3 border-b border-line py-g3 text-left', at.id === s.id && 'is-on')} aria-haspopup="dialog">
                  <span className="min-w-0 flex-1"><span className="kinetic block text-4xl leading-none sm:text-6xl">{s.name}</span><span className="mt-2 block text-lg text-muted">{s.now}</span></span>
                  <span className="hidden text-right text-muted sm:block">{s.country}<br />{n} {n === 1 ? 'turn' : 'turns'}</span>
                  <ArrowRight size={26} className="arrow-nudge shrink-0 text-accent" aria-hidden />
                </button>
              </li>
            )
          })}
        </ul>
        <div className="hidden lg:block"><FieldObject field={catOf(at)} className="sticky top-24 h-[min(620px,75vh)]" /></div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <p className="display max-w-4xl text-4xl sm:text-6xl">Every one of them changed their mind at least once. That’s normal.</p>
        <div className="mt-g4 flex flex-wrap gap-2">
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
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', on)
    return () => { removeEventListener('keydown', on); back?.focus() }
  }, [onClose])
  return (
    <motion.div className="fixed inset-0 z-[70] grid place-items-center bg-night/70 p-3 sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby={`st-${s.id}`} onClick={(e) => e.stopPropagation()}
        initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-lg bg-surface" data-lenis-prevent>
        <div className="border-b border-line p-g3 pr-16 sm:p-g4 sm:pr-16">
          <button autoFocus onClick={onClose} className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-md hover:bg-soft" aria-label="Close"><X /></button>
          <h2 id={`st-${s.id}`} className="text-4xl font-semibold leading-none tracking-[-.03em]">{s.name}</h2>
          <p className="mt-1 text-lg font-semibold">{s.now}, {s.country}</p>
        </div>
        <div className="p-g3 sm:p-g4">
          <ol className="relative">
            <span aria-hidden className="absolute bottom-4 left-[10px] top-2 w-px bg-edge" />
            {s.steps.map((st, i) => (
              <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.07 }} className="relative pb-g2 pl-11">
                <span className="absolute left-0 top-1 h-[22px] w-[22px] scale-[.6] rounded-full" style={{ background: st.turn ? 'var(--accent)' : 'var(--ink)' }} aria-hidden />
                <p className="font-semibold">{st.at}{st.turn && <span className="ml-2 text-accent">Changed track</span>}</p>
                <p>{st.text}</p>
              </motion.li>
            ))}
          </ol>
          <p className="mt-g1 text-2xl font-semibold leading-snug tracking-[-.045em]">{s.lesson}</p>
          <div className="mt-g3 flex flex-wrap items-center gap-2">
            <Link to={`/careers/${s.slug}`} className="btn btn-primary">Explore this career <ArrowRight size={16} aria-hidden /></Link>
            {s.related.map((r) => <Link key={r} to={`/careers/${r}`} className="btn">{careerBySlug(r)?.name ?? r}</Link>)}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
