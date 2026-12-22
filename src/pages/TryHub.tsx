import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Check, Heart, Shuffle } from 'lucide-react'
import { Page, cx } from '../components/ui'
import PageHead from '../components/wayfinding/PageHead'
import LineBadge from '../components/wayfinding/LineBadge'
import FieldObject from '../components/three/FieldObject'
import { MISSIONS } from '../missions'
import { CATEGORIES } from '../data/categories'
import { lineVars } from '../lib/lines'
import { lowerName } from '../lib/words'
import { useStore } from '../lib/store'

export default function TryHub() {
  const [params, setParams] = useSearchParams()
  const cat = params.get('c') ?? 'all'
  const navigate = useNavigate()
  const results = useStore((s) => s.missions)
  const done = useMemo(() => new Map(results.map((r) => [r.missionId, r.feeling])), [results])
  const fields = cat === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.id === cat)
  const [near, setNear] = useState(fields[0]?.id ?? 'law')
  const wrap = useRef<HTMLDivElement>(null)
  // the model beside the list follows whichever field is mid-screen
  useEffect(() => {
    const els = [...(wrap.current?.querySelectorAll<HTMLElement>('[data-field]') ?? [])]
    if (els[0]) setNear(els[0].dataset.field!)
    const io = new IntersectionObserver((es) => { const e = es.find((x) => x.isIntersecting); if (e) setNear((e.target as HTMLElement).dataset.field!) }, { rootMargin: '-45% 0px -45% 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [cat])
  const surprise = () => {
    const fresh = MISSIONS.filter((m) => !done.has(m.id))
    const pool = fresh.length ? fresh : MISSIONS
    navigate(`/try/${pool[Math.floor(Math.random() * pool.length)]!.id}`)
  }
  return (
    <Page title="Try It Yourself — career missions" description="Short, game-like missions where you actually do a tiny piece of a career: investigate a case, debug a website, design a building and more." palette="mission">
      <PageHead title="Don’t read about it. *Do it.*" lead={`${MISSIONS.length} short missions across ${CATEGORIES.length} fields. Three to seven minutes each, no score, and one question at the end: how did that feel?`}>
        <div className="mt-g3 flex flex-wrap items-center gap-g3">
          <button className="btn btn-lg btn-primary" onClick={surprise}><Shuffle size={20} aria-hidden /> Surprise me</button>
          <p className="text-lg"><span className="font-extrabold tabular">{done.size} of {MISSIONS.length}</span> <span className="text-muted">tried</span></p>
        </div>
      </PageHead>

      <div className="sticky top-16 z-20 border-y border-line bg-bg">
        <div className="mx-auto flex max-w-[1440px] gap-1.5 overflow-x-auto px-5 py-2 [scrollbar-width:none] sm:px-10" role="tablist" aria-label="Filter by field">
          <button role="tab" aria-selected={cat === 'all'} onClick={() => setParams({})} className={cx('min-h-11 shrink-0 rounded px-4 pt-0.5 font-bold', cat === 'all' ? 'bg-white text-night' : 'text-muted hover:text-ink')}>All fields</button>
          {CATEGORIES.map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} onClick={() => setParams({ c: c.id })} className={cx('flex min-h-11 shrink-0 items-center gap-2 rounded pl-2 pr-3 font-bold', cat === c.id ? 'bg-white text-night' : 'text-muted hover:text-ink')}>
              <LineBadge category={c.id} size="sm" /><span className="pt-0.5">{c.short}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-[1440px] gap-g5 px-5 py-g5 sm:px-10 lg:grid-cols-[1fr_1.35fr]">
        <div className="hidden lg:block"><div className="sticky top-36"><FieldObject category={near} className="h-[min(520px,65vh)]" /></div></div>
        <div ref={wrap} className="space-y-g5">
          {fields.map((c) => (
            <section key={c.id} data-field={c.id} className="ln relative" style={lineVars(c.id)} aria-labelledby={`f-${c.id}`}>
              <div className="flex items-center gap-g2 pb-g2">
                <LineBadge category={c.id} />
                <h2 id={`f-${c.id}`} className="pt-1 text-xl font-extrabold">{c.name}</h2>
              </div>
              <ul className="relative">
                <span aria-hidden className="absolute bottom-10 left-4 top-[-14px] w-2 bg-lc" />
                {MISSIONS.filter((m) => m.category === c.id).map((m) => {
                  const tried = done.has(m.id), loved = done.get(m.id) === 'loved'
                  return (
                    <li key={m.id}>
                      <Link to={`/try/${m.id}`} className="group relative flex min-h-[84px] items-center gap-g2 rounded-md py-2 pl-14 pr-g2 transition-colors hover:bg-surface">
                        <span aria-hidden className={cx('absolute left-[9px] top-1/2 grid h-[22px] w-[22px] -translate-y-1/2 place-items-center rounded-full border-[5px] border-lc transition-transform group-hover:scale-[1.4]', tried ? 'bg-lc text-on-lc' : 'bg-bg')}>{tried && <Check size={14} strokeWidth={4} className="shrink-0" />}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-2xl font-extrabold leading-tight tracking-[-.025em] sm:text-3xl">{m.title}</span>
                          <span className="mt-0.5 block text-muted">You’re the {lowerName(m.role)}, {m.minutes} min</span>
                        </span>
                        {tried && <span className="inline-flex items-center gap-1.5 text-sm font-bold">{loved && <Heart size={15} className="fill-current" aria-hidden />}{loved ? 'Loved it' : 'Tried'}</span>}
                        <ArrowRight size={24} aria-hidden className="arrow-nudge shrink-0 text-lc" />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </Page>
  )
}
