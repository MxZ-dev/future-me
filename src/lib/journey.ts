import type { State, StreakEvent } from './store'
import { careerBySlug } from '../data/careers'
import { categoryById } from '../data/categories'
import { MISSIONS } from '../missions'
import { RIGHT_NOW } from '../data/pathways'

const dayStr = (d: Date) => d.toLocaleDateString('en-CA')
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }

export const EVENT_LABEL: Record<StreakEvent['kind'], string> = {
  explore: 'Explored a career', mission: 'Tried a mission', quiz: 'Took Discover', roadmap: 'Ticked a roadmap step',
  reflect: 'Wrote a reflection', compare: 'Compared careers', story: 'Read a career story', goal: 'Moved a goal forward',
}

/** Consecutive days (ending today, or yesterday if nothing yet today) with at least one exploring action. */
export function streak(events: StreakEvent[]) {
  const days = new Set(events.map((e) => e.day))
  let cursor = new Date()
  if (!days.has(dayStr(cursor))) cursor = addDays(cursor, -1)
  let n = 0
  while (days.has(dayStr(cursor))) { n++; cursor = addDays(cursor, -1) }
  return { count: n, today: days.has(dayStr(new Date())) }
}

/** The last 7 days with what (if anything) was done each day. */
export function week(events: StreakEvent[]) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(new Date(), i - 6)
    const key = dayStr(d)
    const list = events.filter((e) => e.day === key)
    return { key, label: d.toLocaleDateString('en-GB', { weekday: 'short' }), list, first: list[list.length - 1] }
  })
}

export type NextStep = { title: string; why: string; goal?: string; to?: string; action: string; goalId?: string; stepId?: string }

/** One meaningful next step, in priority order. */
export function nextStep(s: State): NextStep {
  const goal = s.goals.find((g) => !g.archived && g.steps.some((st) => !st.done))
  if (goal) {
    const st = goal.steps.find((x) => !x.done)!
    return { title: st.text, goal: goal.title, why: goal.why ? `Because: ${goal.why}` : 'It’s the next unfinished step in your goal.', action: 'Mark done', goalId: goal.id, stepId: st.id }
  }
  if (!s.attempts.some((a) => a.finished)) return { title: 'Take Discover', why: 'A few minutes of scenarios gives you a map of careers worth exploring.', to: '/discover', action: 'Start' }
  const latest = s.attempts.find((a) => a.finished && a.result)
  const top = latest?.result?.matches[0]
  const topCareer = top ? careerBySlug(top.slug) : undefined
  if (!s.missions.length && topCareer) {
    const m = MISSIONS.find((x) => x.category === topCareer.category)
    if (m) return { title: `Try “${m.title}”`, why: `${topCareer.name} is one of your strongest matches — a 5-minute mission shows what the work feels like.`, to: `/try/${m.id}`, action: 'Play' }
  }
  if (!s.saved.length && topCareer) return { title: `Read about ${topCareer.name}`, why: 'Save a few careers you’re curious about so you can compare them later.', to: `/careers/${topCareer.slug}`, action: 'Open' }
  if (!s.goals.length) return { title: 'Turn your curiosity into a first goal', why: 'A small goal with 2–3 steps makes exploring feel real.', to: '/journey/goals', action: 'Create a goal' }
  const cat = topCareer?.category ?? s.missions[0]?.category ?? 'science'
  const now = RIGHT_NOW[cat]
  return { title: now?.today ?? 'Explore one new career today', why: `A tiny real-world step in ${categoryById(cat)?.short.toLowerCase() ?? 'something new'}.`, to: '/careers', action: 'Explore' }
}

/** Compact, non-identifying context for the AI companion. */
export function aiContext(s: State) {
  const latest = s.attempts.find((a) => a.finished && a.result)?.result
  return {
    ageBand: s.settings.ageBand, country: s.settings.country,
    vision: s.settings.vision?.slice(0, 600), visionWords: s.settings.visionWords,
    stage: s.settings.stage,
    profile: latest ? {
      type: latest.archetype.name,
      strengths: latest.skills.slice(0, 4).map((k) => k.name),
      topMatches: latest.matches.slice(0, 5).map((m) => `${careerBySlug(m.slug)?.name} (${m.fit}%)`),
    } : undefined,
    goals: s.goals.filter((g) => !g.archived).slice(0, 5).map((g) => ({
      title: g.title, why: g.why, done: g.steps.filter((x) => x.done).length, total: g.steps.length,
      next: g.steps.find((x) => !x.done)?.text,
    })),
    missions: s.missions.slice(0, 6).map((m) => `${MISSIONS.find((x) => x.id === m.missionId)?.title ?? m.missionId}: ${m.feeling ?? 'no rating'}`),
    saved: s.saved.slice(0, 6).map((x) => careerBySlug(x.slug)?.name).filter(Boolean),
    recentReflections: s.reflections.slice(0, 2).map((r) => r.text.slice(0, 300)),
    streakDays: streak(s.events).count,
  }
}

const CRISIS = /(kill myself|suicid|self[- ]?harm|hurt myself|cutting myself|want to die|end my life|abus|being hit|unsafe at home|not eating|starving myself)/i
export const isCrisis = (t: string) => CRISIS.test(t)
export const CRISIS_REPLY = 'I’m really glad you said something. This matters more than any career plan, and you shouldn’t have to carry it alone. Please talk to a trusted adult today — a parent, teacher or school counsellor. If you’re in danger right now, contact local emergency services or a helpline in your country straight away.'

/** On-device guide: used for guests and whenever the AI service isn't available. */
export function offlineGuide(prompt: string, s: State): string {
  const p = prompt.toLowerCase()
  if (isCrisis(prompt)) return CRISIS_REPLY
  const step = nextStep(s)
  const goal = s.goals.find((g) => !g.archived)
  const latest = s.attempts.find((a) => a.finished && a.result)?.result
  if (/next step|what should i do|next/.test(p)) {
    return `Here’s one step that fits where you are: ${step.title}.\n\nWhy: ${step.why}\n\nIf that doesn’t feel right today, an easier option is to explore one career you haven’t looked at yet and save it if it sparks something.`
  }
  if (/break|plan|goal/.test(p)) {
    if (!goal) return 'You don’t have a goal yet. Try writing one that starts with “I want to find out…” — for example, “I want to find out if I’d enjoy design.” Then give it three small steps: read one career page, try one mission, and talk to one person who does that work.'
    const left = goal.steps.filter((x) => !x.done)
    return `For “${goal.title}”, ${left.length ? `you have ${left.length} step${left.length > 1 ? 's' : ''} left. The next is: ${left[0]!.text}.` : 'every step is done — nice.'}\n\nA way to break it down further: make the next step something you can finish in under 30 minutes. If a step keeps getting skipped, it’s usually too big or not interesting enough — it’s fine to change it.`
  }
  if (/reflect/.test(p)) {
    const m = s.missions.find((x) => x.feeling)
    return m ? `You tried a mission and said it felt “${({ loved: 'loved it', liked: 'liked it', okay: 'okay', notforme: 'not for me' } as const)[m.feeling!]}”. What part of it — the thinking, the people, the making — gave you that feeling? Writing one sentence about it is a good reflection.` : 'A good reflection question for today: what’s one thing you did recently where time seemed to fly? What were you actually doing in that moment?'
  }
  if (/progress|review/.test(p)) {
    const st = streak(s.events)
    return `So far you’ve explored ${new Set(s.events.filter((e) => e.kind === 'explore').map((e) => e.label)).size} careers, tried ${s.missions.length} mission${s.missions.length === 1 ? '' : 's'} and saved ${s.saved.length}. ${st.count ? `You’re on a ${st.count}-day exploring streak.` : ''}\n\nWhat matters more than numbers: ${latest ? `your strongest pattern is ${latest.archetype.name.replace('The ', '')}. Are the careers you’ve saved a fit for that, or are you curious about something different? Both are fine.` : 'taking Discover would help connect what you’ve explored to what you enjoy.'}`
  }
  if (/vision|future|become/.test(p)) {
    return s.settings.vision ? `Your vision: “${s.settings.vision.slice(0, 160)}”. To turn it into a plan, pick the one part of it that excites you most and make it a goal with three small steps. You can change it any time — the vision is allowed to grow with you.` : 'Try finishing this sentence on the Vision page: “In a few years, I’d love to be someone who…”. It doesn’t need to name a job — it can be about how you spend your days, who you help or what you make.'
  }
  return `I can help with your next step, planning a goal, reflecting, reviewing progress or shaping your vision. ${step.title ? `If you’re not sure where to start: ${step.title}.` : ''}`
}
