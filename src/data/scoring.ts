import type { Career, Riasec, Skill, Value } from './types'
import { SKILLS, VALUES } from './types'
import { QUESTION_BY_ID, QUESTIONS, DRAW, SKILL_CODE, SUBJECTS, TEXT_HINTS, type Group, type Question } from './questions'
import { CAREERS } from './careers'
import { CATEGORIES } from './categories'
import { seeded, shuffle } from '../lib/rng'
import type { CountryCode, Feeling, MissionResult } from '../lib/store'

export const LETTERS: Riasec[] = ['R', 'I', 'A', 'S', 'E', 'C']

export const RIASEC_INFO: Record<Riasec, { name: string; short: string; blurb: string }> = {
  R: { name: 'Builder', short: 'Realistic', blurb: 'You like hands-on, practical work — making, fixing and doing.' },
  I: { name: 'Investigator', short: 'Investigative', blurb: 'You like figuring out how things work and why.' },
  A: { name: 'Creator', short: 'Artistic', blurb: 'You like imagining, expressing and making things that are new.' },
  S: { name: 'Helper', short: 'Social', blurb: 'You like understanding, supporting and teaching people.' },
  E: { name: 'Persuader', short: 'Enterprising', blurb: 'You like leading, convincing and making things happen.' },
  C: { name: 'Organiser', short: 'Conventional', blurb: 'You like order, accuracy and systems that work smoothly.' },
}

export const VALUE_LABEL: Record<Value, string> = {
  impact: 'Making a difference', money: 'Good income', stability: 'Security', creativity: 'Creating',
  freedom: 'Freedom', recognition: 'Recognition', people: 'People & teamwork', adventure: 'Adventure',
}

export type Context = {
  ageBand?: string
  country?: CountryCode
  values?: Value[]
  parentsWeight?: number // 0–100
  parentsField?: string // category id, 'none' or 'unsure'
  subjects?: string[]
  skills?: Skill[]
  income?: number // 0–100
  studyLength?: 'long' | 'medium' | 'short' | 'unsure'
  life?: string
}

export type Match = { slug: string; fit: number; reasons: string[] }

export type ProfileResult = {
  riasec: Record<Riasec, number> // 0–100
  values: Record<Value, number> // 0–100
  skills: { name: Skill; score: number }[] // top first, 0–100
  style: { team: number; outdoors: number } // -100..100
  top: Riasec[]
  archetype: { name: string; blurb: string }
  summary: string[]
  matches: Match[]
  categories: { id: string; fit: number }[]
  computedAt: string
}

/* ---------- Drawing a question set ---------- */

/** Draws a balanced set of questions, avoiding those already seen where possible. */
export function drawQuestions(seed: number, seen: Set<string> = new Set()): string[] {
  const rand = seeded(seed)
  const out: string[] = []
  for (const group of Object.keys(DRAW) as Group[]) {
    const pool = QUESTIONS.filter((q) => q.group === group)
    const fresh = shuffle(pool.filter((q) => !seen.has(q.id)), rand)
    const old = shuffle(pool.filter((q) => seen.has(q.id)), rand)
    // at most one free-text question per attempt
    const ordered = [...fresh, ...old]
    const chosen: Question[] = []
    let texts = 0
    for (const q of ordered) {
      if (chosen.length >= DRAW[group]) break
      if (q.type === 'text') { if (texts > 0 || out.some((id) => QUESTION_BY_ID.get(id)?.type === 'text')) continue; texts++ }
      chosen.push(q)
    }
    out.push(...chosen.map((q) => q.id))
  }
  // interleave groups so it doesn't feel like sections
  return shuffle(out, rand)
}

/* ---------- Scoring ---------- */

type Acc = {
  r: Record<Riasec, number>
  v: Record<Value, number>
  k: Record<Skill, number>
  team: number
  out: number
  cats: Record<string, number>
}

const zero = <K extends string>(keys: readonly K[]) => Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>

function applyFx(acc: Acc, fx: string, w: number) {
  for (const tok of fx.split(/\s+/).filter(Boolean)) {
    if (tok.startsWith('v:')) { const v = tok.slice(2) as Value; if (v in acc.v) acc.v[v] += 2 * w }
    else if (tok.startsWith('k:')) { const s = SKILL_CODE[tok.slice(2)]; if (s) acc.k[s] += 2 * w }
    else if (tok === 'w:team') acc.team += w
    else if (tok === 'w:solo') acc.team -= w
    else if (tok.startsWith('o:')) acc.out += Number(tok.slice(2)) * w
    else if (/^[RIASEC]\d?$/.test(tok)) acc.r[tok[0] as Riasec] += Number(tok[1] ?? 1) * w
  }
}

function scoreAnswers(answers: Record<string, unknown>, acc: Acc) {
  for (const [id, a] of Object.entries(answers)) {
    const q = QUESTION_BY_ID.get(id)
    if (!q || a == null) continue
    switch (q.type) {
      case 'pick':
      case 'duo': {
        const opt = q.options.find((o) => o.id === a)
        if (opt) applyFx(acc, opt.fx, 1)
        break
      }
      case 'slider': {
        const v = typeof a === 'number' ? a : 50
        applyFx(acc, q.left.fx, (100 - v) / 50 - 0.2) // near the middle barely counts
        applyFx(acc, q.right.fx, v / 50 - 0.2)
        break
      }
      case 'rank': {
        const order = Array.isArray(a) ? (a as string[]) : []
        const weights = [1.3, 0.8, 0.3, -0.2]
        order.forEach((oid, i) => {
          const opt = q.options.find((o) => o.id === oid)
          if (opt) applyFx(acc, opt.fx, weights[i] ?? 0)
        })
        break
      }
      case 'text': {
        const t = String(a).toLowerCase()
        for (const [cat, words] of Object.entries(TEXT_HINTS)) if (words.some((w) => t.includes(w))) acc.cats[cat] = (acc.cats[cat] ?? 0) + 4
        break
      }
    }
  }
}

const norm = <K extends string>(rec: Record<K, number>): Record<K, number> => {
  const vals = Object.values(rec) as number[]
  const max = Math.max(1, ...vals)
  const min = Math.min(0, ...vals)
  return Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, Math.round(((v as number) - min) / (max - min) * 100)])) as Record<K, number>
}

/** Career interest code as a weighted vector (first letter counts most). */
const careerVector = (code: string) => {
  const v = zero(LETTERS)
  const w = [3, 2, 1]
  code.split('').forEach((l, i) => { if (l in v) v[l as Riasec] += w[i] ?? 0.5 })
  return v
}
const cosine = (a: Record<Riasec, number>, b: Record<Riasec, number>) => {
  let dot = 0, na = 0, nb = 0
  for (const l of LETTERS) { dot += a[l] * b[l]; na += a[l] ** 2; nb += b[l] ** 2 }
  return na && nb ? dot / Math.sqrt(na * nb) : 0
}

const FEELING_BOOST: Record<Feeling, number> = { loved: 8, liked: 4, okay: 0, notforme: -6 }

/** How well-paid a career is in a country, 0–1 relative to the whole library. */
function payRank(country: CountryCode) {
  const sorted = CAREERS.map((c) => c.salary[country][1]).sort((a, b) => a - b)
  return (c: Career) => {
    const v = c.salary[country][1]
    let i = 0
    while (i < sorted.length && sorted[i]! < v) i++
    return i / sorted.length
  }
}

export function computeProfile(answers: Record<string, unknown>, ctx: Context, missions: MissionResult[] = []): ProfileResult {
  const acc: Acc = { r: zero(LETTERS), v: zero(VALUES), k: zero(SKILLS), team: 0, out: 0, cats: {} }
  scoreAnswers(answers, acc)

  // context: values the student said matter (strong signal)
  for (const v of ctx.values ?? []) acc.v[v] += 6
  if (ctx.income != null) acc.v.money += (ctx.income - 50) / 10
  for (const s of ctx.skills ?? []) acc.k[s] += 4
  for (const sid of ctx.subjects ?? []) {
    const sub = SUBJECTS.find((x) => x.id === sid)
    sub?.cats.forEach((c) => (acc.cats[c] = (acc.cats[c] ?? 0) + 3))
  }
  for (const m of missions) if (m.feeling) acc.cats[m.category] = (acc.cats[m.category] ?? 0) + FEELING_BOOST[m.feeling]

  const riasec = norm(acc.r)
  const values = norm(acc.v)
  const skillScores = norm(acc.k)
  const top = [...LETTERS].sort((a, b) => acc.r[b] - acc.r[a]).slice(0, 3)
  const topValues = [...VALUES].sort((a, b) => acc.v[b] - acc.v[a]).slice(0, 3)
  const skills = [...SKILLS].map((name) => ({ name, score: skillScores[name] })).sort((a, b) => b.score - a.score)
  const topSkills = skills.slice(0, 4).map((s) => s.name)

  const country = ctx.country ?? 'IN'
  const pay = payRank(country)
  const parentCat = ctx.parentsField && !['none', 'unsure'].includes(ctx.parentsField) ? ctx.parentsField : null
  const parentW = (ctx.parentsWeight ?? 0) / 100

  const raw = CAREERS.map((c) => {
    const reasons: [number, string][] = []
    const interest = cosine(acc.r, careerVector(c.riasec)) // 0–1
    const lead = c.riasec[0] as Riasec
    if (top.slice(0, 2).includes(lead)) reasons.push([interest * 3, `You lean ${RIASEC_INFO[lead].short.toLowerCase()} — ${RIASEC_INFO[lead].blurb.toLowerCase().replace('you like ', 'liking ').replace(/\.$/, '')}.`])

    const valueFit = c.values.reduce((s, v) => s + values[v], 0) / (c.values.length * 100)
    const sharedValues = c.values.filter((v) => topValues.includes(v))
    if (sharedValues.length) reasons.push([valueFit * 2, `It offers what you said matters: ${sharedValues.map((v) => VALUE_LABEL[v].toLowerCase()).join(' and ')}.`])

    const skillFit = c.skills.reduce((s, k) => s + skillScores[k], 0) / (c.skills.length * 100)
    const sharedSkills = c.skills.filter((k) => topSkills.includes(k))
    if (sharedSkills.length) reasons.push([skillFit * 2, `It uses strengths you showed: ${sharedSkills.slice(0, 2).join(' and ').toLowerCase()}.`])

    let bonus = (acc.cats[c.category] ?? 0) / 40
    if ((acc.cats[c.category] ?? 0) >= 6) reasons.push([1, missions.some((m) => m.category === c.category && (m.feeling === 'loved' || m.feeling === 'liked')) ? 'You enjoyed a mission in this area.' : 'It connects to subjects and interests you mentioned.'])

    // work style & setting
    const teamPref = acc.team / 4
    if (c.style === 'team') bonus += teamPref * 0.02
    if (c.style === 'solo') bonus -= teamPref * 0.02
    if (c.outdoors) bonus += (acc.out / 4) * 0.03

    // life conditions: how long they want to study
    if (ctx.studyLength === 'short') {
      if (c.education === 'vocational' || c.alt) { bonus += 0.06; reasons.push([0.6, 'There are shorter, earn-while-you-learn routes in.']) }
      if (c.education === 'postgrad' || c.education === 'professional') bonus -= 0.06
    } else if (ctx.studyLength === 'medium' && c.education === 'postgrad') bonus -= 0.03

    // income importance
    const incomeW = ((ctx.income ?? 50) - 50) / 50 // -1..1
    bonus += incomeW * (pay(c) - 0.5) * 0.08
    if (incomeW > 0.3 && pay(c) > 0.75) reasons.push([0.7, 'It tends to pay well where you live.'])

    // family hopes: a gentle nudge, never the main driver
    if (parentCat && c.category === parentCat && parentW > 0.2) { bonus += parentW * 0.05; reasons.push([0.4, 'It\'s in the area your family hopes for.']) }

    const score = interest * 0.5 + valueFit * 0.2 + skillFit * 0.2 + bonus
    const reasonText = reasons.sort((a, b) => b[0] - a[0]).map(([, t]) => t)
    return { slug: c.slug, score, reasons: reasonText.slice(0, 3) }
  })

  // scale into a friendly 35–96% band so nothing looks like a verdict
  const scores = raw.map((x) => x.score)
  const hi = Math.max(...scores), lo = Math.min(...scores)
  const matches: Match[] = raw
    .map((x) => ({ slug: x.slug, fit: Math.round(35 + ((x.score - lo) / (hi - lo || 1)) * 61), reasons: x.reasons.length ? x.reasons : ['It mixes several of your interests.'] }))
    .sort((a, b) => b.fit - a.fit)

  const categories = CATEGORIES.map((cat) => {
    const list = matches.filter((m) => CAREERS.find((c) => c.slug === m.slug)?.category === cat.id).slice(0, 4)
    return { id: cat.id, fit: Math.round(list.reduce((s, m) => s + m.fit, 0) / (list.length || 1)) }
  }).sort((a, b) => b.fit - a.fit)

  const [a, b] = top as [Riasec, Riasec]
  const archetype = {
    name: `The ${RIASEC_INFO[a].name}–${RIASEC_INFO[b].name}`,
    blurb: `${RIASEC_INFO[a].blurb} ${RIASEC_INFO[b].blurb.replace('You like', 'You also enjoy')}`,
  }

  const team = Math.max(-100, Math.min(100, Math.round(acc.team * 20)))
  const outdoors = Math.max(-100, Math.min(100, Math.round(acc.out * 25)))
  const summary = [
    `Your answers lean most towards ${RIASEC_INFO[a].short} and ${RIASEC_INFO[b].short} work.`,
    `What seems to matter most to you: ${topValues.slice(0, 2).map((v) => VALUE_LABEL[v].toLowerCase()).join(' and ')}.`,
    `Strengths that showed up: ${topSkills.slice(0, 3).join(', ').toLowerCase()}.`,
    team > 25 ? 'You seem to get energy from working with others.' : team < -25 ? 'You seem to do your best thinking with some space to yourself.' : 'You seem comfortable both in a team and on your own.',
    outdoors > 30 ? 'Being outdoors or on the move appeals to you.' : outdoors < -30 ? 'You seem happiest in a comfortable indoor setting.' : '',
  ].filter(Boolean)

  return { riasec, values, skills, style: { team, outdoors }, top, archetype, summary, matches: matches.slice(0, 60), categories, computedAt: new Date().toISOString() }
}

/** Quick re-rank when a student hasn't done the quiz: missions + saved careers only. */
export function lightMatches(missions: MissionResult[], savedSlugs: string[]): string[] {
  const cats: Record<string, number> = {}
  for (const m of missions) if (m.feeling) cats[m.category] = (cats[m.category] ?? 0) + FEELING_BOOST[m.feeling]
  for (const s of savedSlugs) { const c = CAREERS.find((x) => x.slug === s); if (c) cats[c.category] = (cats[c.category] ?? 0) + 3 }
  return CAREERS.filter((c) => !savedSlugs.includes(c.slug))
    .sort((x, y) => (cats[y.category] ?? 0) - (cats[x.category] ?? 0))
    .slice(0, 8)
    .map((c) => c.slug)
}
