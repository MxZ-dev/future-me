import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ChartPie, Bookmark, Swords, Map as MapIcon, Sparkles, Heart, ThumbsUp, Meh, ThumbsDown, ArrowRight } from 'lucide-react'
import { Page, EmptyState, Meter, cx } from '../../components/ui'
import { SaveButtons } from '../../components/CareerCard'
import { AskButton } from '../../components/Companion'
import { useStore } from '../../lib/store'
import { careerBySlug } from '../../data/careers'
import { categoryById } from '../../data/categories'
import { STAGE_ORDER, STAGE_LABEL } from '../../data/pathways'
import { MISSIONS } from '../../missions'
import { SectionTitle } from './shared'

const FEEL = { loved: ['Loved it', Heart], liked: ['Liked it', ThumbsUp], okay: ['It was okay', Meh], notforme: ['Not for me', ThumbsDown] } as const
const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export default function Progress() {
  const saved = useStore((s) => s.saved)
  const missions = useStore((s) => s.missions)
  const roadmaps = useStore((s) => s.roadmaps.filter((r) => r.done.length > 0))
  const attempts = useStore((s) => s.attempts.filter((a) => a.finished && a.result))
  const latest = attempts[0]?.result
  const fit = new Map(latest?.matches.map((m) => [m.slug, m.fit]) ?? [])
  const chart = saved.filter((s) => s.inChart).map((s) => ({ s, c: careerBySlug(s.slug) })).filter((x) => x.c)
  const skillCount: Record<string, number> = {}
  for (const m of missions) for (const k of m.skills) skillCount[k] = (skillCount[k] ?? 0) + 1
  const skills = Object.entries(skillCount).sort((a, b) => b[1] - a[1])
  const maxSkill = Math.max(1, ...skills.map(([, n]) => n))

  return (
    <Page title="Progress" description="Your profile chart, saved careers, missions and roadmaps." palette="marine">
      <div className="space-y-12 px-5 py-8 lg:px-0 lg:py-10">
        <header>
          <p className="eyebrow">Progress</p>
          <h1 className="mt-2 font-display text-5xl font-[900] leading-[.95] tracking-[-.03em] sm:text-6xl">How far you’ve <em className="font-[400]">wandered.</em></h1>
          <div className="mt-4"><AskButton prompt="Help me understand my progress so far." topic="progress">Help me understand my progress</AskButton></div>
        </header>

        {/* Profile chart */}
        <section aria-labelledby="chart-h">
          <SectionTitle kicker="Your profile chart" action={latest && <Link to="/profile" className="text-sm font-semibold text-primary">Full profile</Link>}><span id="chart-h">Careers you’re considering</span></SectionTitle>
          {chart.length === 0 ? (
            <EmptyState icon={ChartPie} title="Nothing in your chart yet" body="On any career, press the chart button to add it here as an option for your future." action={<Link to="/careers" className="btn btn-primary btn-sm">Explore careers</Link>} />
          ) : (
            <div className="card p-6">
              <ul className="space-y-4">
                {chart.map(({ s, c }, i) => {
                  const f = fit.get(s.slug)
                  return (
                    <motion.li key={s.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                      <div className="flex items-center justify-between gap-3">
                        <Link to={`/careers/${c!.slug}`} className="font-grotesk font-bold hover:underline">{c!.name}</Link>
                        <span className="font-mono text-sm tabular">{f != null ? `${f}% fit` : latest ? 'not in top matches' : 'take Discover for fit %'}</span>
                      </div>
                      <Meter value={f ?? 8} label={`${c!.name} fit`} className="mt-1.5 h-3" color={f != null ? 'var(--primary)' : 'var(--line)'} />
                    </motion.li>
                  )
                })}
              </ul>
              {chart.length >= 2 && <Link to={`/compare?c=${chart.slice(0, 3).map((x) => x.s.slug).join(',')}`} className="btn btn-ghost btn-sm mt-6">Compare these <ArrowRight size={16} aria-hidden /></Link>}
            </div>
          )}
        </section>

        {/* Saved */}
        <section aria-labelledby="saved-h">
          <SectionTitle kicker="Bookmarks"><span id="saved-h">Saved careers ({saved.length})</span></SectionTitle>
          {saved.length === 0 ? <EmptyState icon={Bookmark} title="No saved careers yet" body="Bookmark careers while you explore — they collect here." /> : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {saved.map((s) => { const c = careerBySlug(s.slug); if (!c) return null; return (
                <li key={s.id} className="card flex items-center gap-3 p-4">
                  <Link to={`/careers/${c.slug}`} className="min-w-0 flex-1"><span className="block truncate font-semibold">{c.name}</span><span className="text-xs text-muted">{categoryById(c.category)?.short} · saved {fmt(s.createdAt)}</span></Link>
                  <SaveButtons slug={c.slug} name={c.name} />
                </li>
              ) })}
            </ul>
          )}
        </section>

        {/* Missions */}
        <section aria-labelledby="mis-h">
          <SectionTitle kicker="Missions" action={<Link to="/try" className="text-sm font-semibold text-primary">All missions</Link>}><span id="mis-h">Careers you’ve tried ({missions.length})</span></SectionTitle>
          {missions.length === 0 ? <EmptyState icon={Swords} title="No missions yet" body="Missions take 3–7 minutes and show you what a job actually feels like." action={<Link to="/try" className="btn btn-primary btn-sm">Try one</Link>} /> : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {missions.map((r) => { const m = MISSIONS.find((x) => x.id === r.missionId); const F = r.feeling ? FEEL[r.feeling] : null; const Icon = F?.[1]; return (
                <li key={r.id}><Link to={`/try/${r.missionId}`} className="card card-hover block p-4">
                  <span className="text-xs text-muted">{categoryById(r.category)?.short} · {fmt(r.createdAt)}</span>
                  <span className="mt-0.5 block font-semibold">{m?.title ?? r.missionId}</span>
                  <span className={cx('mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', F ? 'bg-tint' : 'bg-soft text-muted')}>{Icon && <Icon size={13} aria-hidden />}{F ? F[0] : 'No rating yet'}</span>
                </Link></li>
              ) })}
            </ul>
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Roadmaps */}
          <section aria-labelledby="road-h" className="card p-6">
            <SectionTitle kicker="Roadmaps"><span id="road-h">Roads you’ve started</span></SectionTitle>
            {roadmaps.length === 0 ? <p className="text-muted">Open any career’s “How do I get there?” and tick a step — it shows up here.</p> : (
              <ul className="space-y-5">
                {roadmaps.map((r) => { const c = careerBySlug(r.slug); if (!c) return null; return (
                  <li key={r.id}>
                    <Link to={`/careers/${c.slug}#roadmap`} className="font-semibold hover:underline">{c.name}</Link>
                    <ol className="mt-2 flex gap-1" aria-label={`${c.name} roadmap progress`}>
                      {STAGE_ORDER.map((st) => <li key={st} title={STAGE_LABEL[st]} className={cx('h-2.5 flex-1 rounded-full', r.done.includes(`stage:${st}`) ? 'bg-primary' : 'bg-soft')}><span className="sr-only">{STAGE_LABEL[st]}: {r.done.includes(`stage:${st}`) ? 'done' : 'not yet'}</span></li>)}
                    </ol>
                    <p className="mt-1 text-xs text-muted">{r.done.filter((d) => d.startsWith('stage:')).length}/5 stages · {r.done.filter((d) => d.startsWith('now:')).length}/3 “right now” tasks</p>
                  </li>
                ) })}
              </ul>
            )}
          </section>

          {/* Skills */}
          <section aria-labelledby="sk-h" className="card p-6">
            <SectionTitle kicker="Skill discovery"><span id="sk-h">Skills you’ve used</span></SectionTitle>
            {skills.length === 0 ? <p className="text-muted">Each mission uses real skills. Play one and they’ll appear here.</p> : (
              <ul className="space-y-3">{skills.slice(0, 8).map(([k, n]) => <li key={k}><div className="flex justify-between text-sm"><span className="font-semibold">{k}</span><span className="text-muted">{n} mission{n > 1 ? 's' : ''}</span></div><Meter value={(n / maxSkill) * 100} label={k} className="mt-1" color="var(--accent)" /></li>)}</ul>
            )}
          </section>
        </div>

        {/* Discover history */}
        <section aria-labelledby="disc-h">
          <SectionTitle kicker="Discover"><span id="disc-h">Your profiles</span></SectionTitle>
          {attempts.length === 0 ? <EmptyState icon={Sparkles} title="No profile yet" body="Take Discover to see your interests, strengths and careers worth exploring." action={<Link to="/discover" className="btn btn-primary btn-sm">Start Discover</Link>} /> : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {attempts.map((a) => <li key={a.id}><Link to={`/profile/${a.id}`} className="card card-hover block p-4"><span className="text-xs text-muted">{fmt(a.createdAt)}</span><span className="block font-grotesk font-bold">{a.result!.archetype.name}</span><span className="text-sm text-muted">Top: {careerBySlug(a.result!.matches[0]?.slug)?.name}</span></Link></li>)}
            </ul>
          )}
        </section>
        <p className="flex items-center gap-2 text-sm text-muted"><MapIcon size={16} aria-hidden /> Progress here is about exploring — there’s no score to beat.</p>
      </div>
    </Page>
  )
}
