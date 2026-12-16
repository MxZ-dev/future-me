import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ScrollProgress } from '../components/fx'
import { Page } from '../components/ui'

type Section = { h: string; p: ReactNode[] }
const UPDATED = '4 December 2026'

const PRIVACY: Section[] = [
  { h: 'The short version', p: [
    'Future Me is free, has no ads, and we never sell your information. You can use the whole site without an account. If you do make one, you can download or delete everything at any time.',
  ] },
  { h: 'If you use Future Me as a guest', p: [
    'Your quiz answers, saved careers, goals, reflections and settings are stored only in your browser on this device. We can’t see them. Clearing your browser data, or using “Clear this device” in Settings, removes them.',
    'If you send feedback, we receive your message, the type of feedback and the page you were on. Please don’t include personal details in it.',
  ] },
  { h: 'If you make an account (ages 13 and up)', p: [
    'We store: your email address and password (the password is encrypted and we can’t read it), an age range (never your birthday), your country, an optional nickname, and your journey — quiz results, saved careers, mission feelings, roadmap ticks, goals, reflections and companion chats.',
    'This lets you see your journey on any device. It is stored with our database provider, Supabase, and protected so that only your account can read it.',
  ] },
  { h: 'The AI companion', p: [
    'When a signed-in user sends a message to the companion, that message and a short summary of your saved journey (like your vision, goals and top career matches) are sent to Anthropic, the company that makes the Claude AI model, to write a reply. They are not used to identify you, and we don’t send your email address.',
    'Guests and anyone under 13 get a simple on-device guide instead, and nothing is sent.',
    'The companion is not a therapist, doctor or adviser. If something is worrying you, please talk to a trusted adult.',
  ] },
  { h: 'Children under 13', p: [
    'Accounts are for ages 13 and up. Younger students can use every feature as a guest, where everything stays on their own device. If you believe a child under 13 has made an account, email us and we will delete it.',
  ] },
  { h: 'What we never do', p: [
    'No public profiles. No messaging between users. No advertising or ad tracking. No selling or sharing your data for marketing.',
  ] },
  { h: 'Your choices', p: [
    <>Download all your data, clear this device, or permanently delete your account from <Link to="/journey/settings" className="underline">My Journey → Settings</Link>. Deleting your account removes your journey from our database.</>,
    <>Questions? Email <a href="mailto:y.future.x.me.y@gmail.com" className="underline">y.future.x.me.y@gmail.com</a>.</>,
  ] },
]

const TERMS: Section[] = [
  { h: 'What Future Me is', p: [
    'Future Me is a free space for students to explore careers. Everything here — quiz results, fit percentages, missions, roadmaps and AI replies — is for exploration. None of it is a prediction, or professional, educational, medical, legal or financial advice.',
  ] },
  { h: 'Career information', p: [
    'We try hard to keep career details accurate and list our sources. Salaries are estimated ranges that vary a lot by employer, city and year. Exams, courses and requirements change, and differ by country — always check with the official body, your school or a careers adviser before making a decision.',
  ] },
  { h: 'Using the site kindly', p: [
    'Please don’t try to break, overload or misuse the site, and don’t use the feedback form or companion to share anything hurtful or anyone’s personal details.',
  ] },
  { h: 'Your account', p: [
    'Keep your password private. You can delete your account at any time. We may remove accounts that break these terms or belong to someone under 13.',
  ] },
  { h: 'The AI companion', p: [
    'The companion can make mistakes. Think about its suggestions and talk to people you trust. It has a daily message limit to keep it fair and free.',
  ] },
  { h: 'Changes', p: [
    'We may update the site and these terms. If we make a big change to how we handle data, we’ll say so on the site.',
    <>Questions? Email <a href="mailto:y.future.x.me.y@gmail.com" className="underline">y.future.x.me.y@gmail.com</a>.</>,
  ] },
]

export default function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  const privacy = kind === 'privacy'
  const sections = privacy ? PRIVACY : TERMS
  return (
    <Page title={privacy ? 'Privacy' : 'Terms'} description={privacy ? 'How Future Me handles your information, in plain language.' : 'The simple terms for using Future Me.'}>
      <ScrollProgress />
      <article className="mx-auto max-w-3xl px-5 py-12 sm:px-6 lg:py-16">
        <p className="eyebrow">Last updated {UPDATED}</p>
        <h1 className="mt-3 leading-[.92]">
          <span className="block text-2xl font-medium text-muted">{privacy ? 'Your information,' : 'The rules,'}</span>
          <span className="display block text-5xl gradient-text sm:text-7xl">{privacy ? 'plainly.' : 'simply.'}</span>
        </h1>
        <nav className="mt-6 flex gap-2" aria-label="Legal pages">
          <Link to="/privacy" className={privacy ? 'chip chip-on' : 'chip'} aria-current={privacy ? 'page' : undefined}>Privacy</Link>
          <Link to="/terms" className={!privacy ? 'chip chip-on' : 'chip'} aria-current={!privacy ? 'page' : undefined}>Terms</Link>
        </nav>
        <div className="mt-10 space-y-10">
          {sections.map((s) => (
            <section key={s.h} className="card p-g4">
              <h2 className="font-wide text-xl font-[800] tracking-[-.02em]">{s.h}</h2>
              {s.p.map((x, i) => <p key={i} className="mt-3 leading-relaxed text-muted">{x}</p>)}
            </section>
          ))}
        </div>
      </article>
    </Page>
  )
}
