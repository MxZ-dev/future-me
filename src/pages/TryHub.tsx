import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Check, Heart, Shuffle } from 'lucide-react'
import { Page, cx } from '../components/ui'
import Reel from '../components/three/Reel'
import PageHead from '../components/PageHead'
import FieldBadge from '../components/FieldBadge'
import { Stagger, StaggerItem } from '../components/fx'
import { fx } from '../lib/sound'
import { TONES, toneOf } from '../lib/tones'
import { MISSIONS } from '../missions'
import { CATEGORIES } from '../data/categories'
import { lowerName } from '../lib/words'
import { useStore } from '../lib/store'

export default function TryHub() {
  const [params, setParams] = useSearchParams()
  const cat = params.get('c') ?? 'all'
  const navigate = useNavigate()
  const results = useStore((s) => s.missions)
  const done = useMemo(() => new Map(results.map((r) => [r.missionId, r.feeling])), [results])
  const fields = cat === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.id === cat)
  const surprise = () => {
    const fresh = MISSIONS.filter((m) => !done.has(m.id))
    const pool = fresh.length ? fresh : MISSIONS
    navigate(`/try/${pool[Math.floor(Math.random() * pool.length)]!.id}`)
  }
  return (
    <Page title="Try It Yourself — career missions" description="Short, game-like missions where you actually do a tiny piece of a career: investigate a case, debug a website, design a building and more." palette="mission">
      <PageHead title="Don’t read about it. *Do it.*" aside={<Reel className="hidden h-[430px] lg:block" start={4} />} lead={`${MISSIONS.length} short missions across ${CATEGORIES.length} fields. Three to seven minutes each, no score, and one question at the end: how did that feel?`}>
        <div className="mt-g3 flex flex-wrap items-center gap-g3">
          <button className="btn btn-lg btn-primary" onClick={surprise}><Shuffle size={20} aria-hidden /> Surprise me</button>
          <p className="text-lg"><span className="font-semibold tabular">{done.size} of {MISSIONS.length}</span> <span className="text-muted">tried</span></p>
        </div>
      </PageHead>

      <div className="sticky top-[76px] z-20 mx-auto max-w-[1424px] rounded-full bg-bg shadow-[0_10px_24px_-18px_rgb(6_19_31/.5)]">
        <div className="mx-auto flex max-w-[1440px] gap-1.5 overflow-x-auto px-2 py-1.5 [scrollbar-width:none]" role="tablist" aria-label="Filter by field">
          <button role="tab" aria-selected={cat === 'all'} onClick={() => setParams({})} className={cx('min-h-11 shrink-0 rounded-full px-4 font-bold', cat === 'all' ? 'bg-primary text-on-primary' : 'text-muted hover:text-ink')}>All fields</button>
          {CATEGORIES.map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} onClick={() => setParams({ c: c.id })} className={cx('flex min-h-11 shrink-0 items-center gap-2 rounded-full pl-2 pr-4 font-bold', cat === c.id ? 'bg-primary text-on-primary' : 'text-muted hover:text-ink')}>
              <FieldBadge category={c.id} className="!h-7 !w-7 !border-0 !text-current" /><span >{c.short}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] space-y-g5 px-5 py-g5 sm:px-10">
        {fields.map((c) => {
          const t = TONES[toneOf(c.id)]
          return (
            <section key={c.id} aria-labelledby={`f-${c.id}`}>
              <h2 id={`f-${c.id}`} className="text-2xl font-semibold tracking-[-.045em] sm:text-3xl">{c.name}</h2>
              <Stagger as="ul" className="mt-g2 grid gap-2 md:grid-cols-3">
                {MISSIONS.filter((m) => m.category === c.id).map((m) => {
                  const tried = done.has(m.id), loved = done.get(m.id) === 'loved'
                  return (
                    <StaggerItem as="li" key={m.id}>
                      <Link to={`/try/${m.id}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') fx('tick') }} className="tile group relative isolate flex min-h-[168px] flex-col md:min-h-[210px] justify-between overflow-clip rounded-[28px] bg-surface p-g3" style={{ ['--t' as string]: t.bg, ['--tf' as string]: t.fg }}>
                        <span className="relative max-w-[72%] text-[1.7rem] font-semibold leading-[1.04] tracking-[-.045em]">{m.title}</span>
                        <span className="relative flex items-end justify-between gap-2"><span className="max-w-[62%] leading-snug">You’re the {lowerName(m.role)}<span className="block font-semibold">{m.minutes} min{tried && <span className="ml-2 inline-flex items-center gap-1 align-bottom">{loved ? <Heart size={15} className="fill-current" aria-hidden /> : <Check size={16} aria-hidden />}{loved ? 'Loved it' : 'Tried'}</span>}</span></span></span>
                        <img src={`/objects/${c.id}.webp`} alt="" loading="lazy" className="tile-obj tile-late absolute bottom-[-10%] right-[-7%] h-[72%]" />
                      </Link>
                    </StaggerItem>
                  )
                })}
              </Stagger>
            </section>
          )
        })}
      </div>
    </Page>
  )
}
