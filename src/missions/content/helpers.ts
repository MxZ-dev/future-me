import type { Ending, Mission, MissionCase } from '../types'

/** Endings every mission understands, used when a case doesn't define its own. */
export const GENERIC: Record<string, Ending> = {
  careful: { title: 'Careful and thorough', text: 'You checked the details before deciding. In real jobs, that habit prevents expensive mistakes — and people learn to trust your judgement.' },
  curious: { title: 'Curious explorer', text: 'You took a few detours and tried different angles. That\'s how professionals learn too: not by getting it right first time, but by noticing what surprised them.' },
  efficient: { title: 'Fast and focused', text: 'You went straight to the most useful information. Knowing what to look at first is a skill that usually takes years to build.' },
  creative: { title: 'Your own approach', text: 'You put things in your own words and made your own calls. There wasn\'t a single right answer here — what matters is that you can explain why.' },
}

export function mission(m: Omit<Mission, 'cases'> & { cases: (Omit<MissionCase, 'endings' | 'fallback'> & { endings?: Record<string, Ending>; fallback?: Ending })[] }): Mission {
  return {
    ...m,
    cases: m.cases.map((c) => ({
      ...c,
      endings: { ...GENERIC, ...(c.endings ?? {}) },
      fallback: c.fallback ?? GENERIC.curious!,
    })),
  }
}
