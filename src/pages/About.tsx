import { Link } from 'react-router-dom'
import { Compass, HeartHandshake, Mail, ShieldCheck, Shuffle } from 'lucide-react'
import Instagram from '../components/InstagramIcon'
import { Page, cx } from '../components/ui'
import { Reveal } from '../components/fx'
import PageHead from '../components/wayfinding/PageHead'
import Reel from '../components/three/Reel'
import FeedbackButton from '../components/Feedback'

const FOUNDERS = [
  { name: 'Zayan', role: 'Co-founder', line: 'Wants every student to see more than five careers before choosing one.' },
  { name: 'Yuvaan', role: 'Co-founder', line: 'Believes you learn more from ten minutes of trying than an hour of reading.' },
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
      <PageHead title="Built by two students who got asked *“so, what do you want to be?”* one too many times." small aside={<Reel className="hidden h-[400px] lg:block" start={11} />} />

      <section className="mx-auto grid max-w-[1440px] gap-3 px-5 pt-g5 sm:px-10 md:grid-cols-2">
        {FOUNDERS.map((f, i) => (
          <Reveal key={f.name} delay={i * 0.08} className={cx('flex min-h-[280px] flex-col rounded-lg p-g3 sm:p-g4', i ? 'bg-soft' : 'bg-sign text-night')}>
            <h2 className="display text-6xl sm:text-8xl">{f.name}</h2>
            <p className="mt-1 text-lg font-semibold">{f.role}</p>
            <p className="mt-auto max-w-md pt-g3 text-xl leading-snug">{f.line}</p>
          </Reveal>
        ))}
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-g6 sm:px-10">
        <h2 className="display text-4xl sm:text-6xl">What we believe</h2>
        <ul className="mt-g3 grid gap-x-g4 sm:grid-cols-2">
          {PRINCIPLES.map((p) => <li key={p.title} className="flex gap-g2 border-t border-line py-g3"><p.icon size={30} aria-hidden className="mt-1 shrink-0" /><div><h3 className="text-2xl font-extrabold tracking-[-.02em]">{p.title}</h3><p className="text-muted">{p.body}</p></div></li>)}
        </ul>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 sm:px-10" aria-labelledby="contact-h">
        <div className="dark-band grid gap-8 rounded-lg p-g3 sm:p-g5 md:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 id="contact-h" className="display text-5xl sm:text-7xl">Say hello</h2>
            <p className="mt-3 text-muted">Questions, ideas, a career you want us to add, or a mistake you spotted — we read everything.</p>
            <div className="mt-6"><FeedbackButton label="Send feedback or report a problem" /></div>
          </div>
          <ul className="space-y-3">
            <li><a className="btn w-full justify-start" href="https://instagram.com/x.Future_Me.x" target="_blank" rel="noopener noreferrer"><Instagram size={18} aria-hidden /> @x.Future_Me.x</a></li>
            <li><a className="btn w-full justify-start break-all" href="mailto:y.future.x.me.y@gmail.com"><Mail size={18} aria-hidden /> y.future.x.me.y@gmail.com</a></li>
            <li className="pt-2 text-sm text-muted">Please don’t send personal details like your address or phone number. Read our <Link to="/privacy" className="underline">privacy page</Link>.</li>
          </ul>
        </div>
      </section>
    </Page>
  )
}
