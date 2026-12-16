import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Compass, HeartHandshake, Mail, ShieldCheck, Shuffle } from 'lucide-react'
import Instagram from '../components/InstagramIcon'
import { Page } from '../components/ui'
import { Starfield, Wave } from '../components/fx'
import FeedbackButton from '../components/Feedback'

const FOUNDERS = [
  { name: 'Zayan', role: 'Co-founder', line: 'Wants every student to see more than five careers before choosing one.', color: 'bg-primary text-on-primary', tilt: -3 },
  { name: 'Yuvaan', role: 'Co-founder', line: 'Believes you learn more from ten minutes of trying than an hour of reading.', color: 'bg-accent text-on-accent', tilt: 3 },
]
const PRINCIPLES = [
  { icon: Compass, title: 'Explore, don’t predict', body: 'We suggest careers worth exploring. We never tell you who you have to be.' },
  { icon: Shuffle, title: 'Change is normal', body: 'Your interests will grow. The site is built for updating your picture, not locking it in.' },
  { icon: HeartHandshake, title: 'Honest about trade-offs', body: 'Every career page includes the hard parts, not just the exciting ones.' },
  { icon: ShieldCheck, title: 'Safe by design', body: 'No public profiles, no messaging between users, no ads. Under-13s use it as guests.' },
]

export default function About() {
  return (
    <Page title="About & contact" description="Future Me was made by students Zayan and Yuvaan. Contact us on Instagram or by email.">
      <section className="dark-band sky-gradient relative z-10 -mt-[76px] pt-[76px]">
        <div className="absolute inset-0 overflow-hidden" aria-hidden><Starfield /></div>
        <div className="relative mx-auto max-w-7xl px-5 pb-g4 pt-g5 sm:px-6">
        <p className="eyebrow">About Future Me</p>
        <h1 className="mt-g2 max-w-5xl font-display text-4xl font-[300] leading-[1] tracking-[-.03em] sm:text-7xl">
          Built by two students who were asked <span className="font-wide font-[900] not-italic uppercase tracking-[-.03em] gradient-text">“so, what do you want to be?”</span> one too many times.
        </h1>
        </div>
        <Wave fill="var(--color-cream)" className="relative" />
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-8 sm:px-6 md:grid-cols-2">
        {FOUNDERS.map((f, i) => (
          <motion.article key={f.name} initial={{ opacity: 0, y: 30, rotate: 0 }} whileInView={{ opacity: 1, y: 0, rotate: f.tilt / 3 }} viewport={{ once: true }} transition={{ delay: i * 0.1, type: 'spring', stiffness: 140, damping: 18 }}
            className="card flex items-center gap-5 p-6 sm:p-8">
            <span className={`grid h-24 w-24 shrink-0 place-items-center rounded-[28px] border-2 border-ink font-display text-5xl font-[900] italic ${f.color}`} style={{ rotate: `${f.tilt}deg` }} aria-hidden>{f.name[0]}</span>
            <div>
              <p className="eyebrow text-xs">{f.role}</p>
              <h2 className="font-display text-4xl font-[800]">{f.name}</h2>
              <p className="mt-2 text-muted">{f.line}</p>
            </div>
          </motion.article>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-6">
        <h2 className="display text-4xl sm:text-6xl">What we believe</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="card-soft p-6">
              <p.icon size={22} aria-hidden className="text-primary" />
              <h3 className="mt-4 font-wide text-lg font-[800]">{p.title}</h3>
              <p className="mt-2 text-sm text-muted">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 sm:px-6" aria-labelledby="contact-h">
        <div className="card grid gap-8 p-8 sm:p-12 md:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 id="contact-h" className="font-display text-4xl font-[300]">Say <span className="font-[900] italic">hello</span></h2>
            <p className="mt-3 text-muted">Questions, ideas, a career you want us to add, or a mistake you spotted — we read everything.</p>
            <div className="mt-6"><FeedbackButton label="Send feedback or report a problem" /></div>
          </div>
          <ul className="space-y-3">
            <li><a className="btn w-full justify-start" href="https://instagram.com/x.Future_Me.x" target="_blank" rel="noopener noreferrer"><Instagram size={18} aria-hidden /> @x.Future_Me.x</a></li>
            <li><a className="btn w-full justify-start break-all" href="mailto:y.future.x.me.y@gmail.com"><Mail size={18} aria-hidden /> y.future.x.me.y@gmail.com</a></li>
            <li className="pt-2 text-xs text-muted">Please don’t send personal details like your address or phone number. Read our <Link to="/privacy" className="underline">privacy page</Link>.</li>
          </ul>
        </div>
      </section>
    </Page>
  )
}
