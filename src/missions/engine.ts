import { seeded, shuffle, pick } from '../lib/rng'
import type { Mission, MissionCase, Step, Ending } from './types'

const NAMES = ['Aisha', 'Rohan', 'Maya', 'Leo', 'Zara', 'Omar', 'Priya', 'Sam', 'Noor', 'Ethan', 'Isla', 'Arjun', 'Lina', 'Kai', 'Sofia', 'Dev', 'Amara', 'Yusuf', 'Hana', 'Theo']
const SURNAMES = ['Patel', 'Khan', 'Okafor', 'Silva', 'Chen', 'Morgan', 'Haddad', 'Reyes', 'Iyer', 'Novak', 'Mensah', 'Clarke']
const TOWNS = ['Riverside', 'Pine Hill', 'Lakeview', 'Brookfield', 'Sunvale', 'Old Harbour', 'Greenford', 'Marlow Bay']
const COMPANIES = ['BrightBox', 'Nimbus Foods', 'Tidewater Ltd', 'Sparrow Tech', 'Copperleaf', 'Halo Prints']

/** Fill {A}…{D} (first names), {S} (surname), {TOWN}, {CO} so each play feels like a new case. */
function fill<T>(obj: T, rand: () => number): T {
  const names = shuffle(NAMES, rand)
  const map: Record<string, string> = {
    A: names[0]!, B: names[1]!, C: names[2]!, D: names[3]!,
    S: pick(SURNAMES, rand), TOWN: pick(TOWNS, rand), CO: pick(COMPANIES, rand),
  }
  return JSON.parse(JSON.stringify(obj).replace(/\{(A|B|C|D|S|TOWN|CO)\}/g, (_, k: string) => map[k]!)) as T
}

function mixStep(s: Step, rand: () => number): Step {
  switch (s.type) {
    case 'inspect': return { ...s, items: shuffle(s.items, rand) }
    case 'choose': return { ...s, options: shuffle(s.options, rand) }
    case 'rank': return { ...s, items: shuffle(s.items, rand) }
    case 'sort': return { ...s, items: shuffle(s.items, rand) }
    case 'eliminate': return { ...s, clues: shuffle(s.clues, rand) }
    case 'connect': return { ...s }
    default: return s
  }
}

/** Picks a case (different from the last one when possible), fills names and shuffles order. */
export function prepare(mission: Mission, seed: number, lastCase?: string): MissionCase {
  const rand = seeded(seed)
  const pool = mission.cases.length > 1 ? mission.cases.filter((c) => c.name !== lastCase) : mission.cases
  const base = pick(pool, rand)
  const filled = fill(base, rand)
  return { ...filled, steps: filled.steps.map((s) => mixStep(s, rand)) }
}

/** Ending from the most common tag the student's choices produced. */
export function ending(c: MissionCase, tags: string[]): Ending {
  const count: Record<string, number> = {}
  for (const t of tags) if (c.endings[t]) count[t] = (count[t] ?? 0) + 1
  const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0]
  return best ? c.endings[best[0]]! : c.fallback
}
