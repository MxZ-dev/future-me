import type { Skill } from '../data/types'

/** Feedback-bearing option. `tag` feeds the ending; `note` is the short feedback shown after choosing. */
export type MOpt = { label: string; note: string; tag?: string; detail?: string }

/** A clickable piece of evidence / information. */
export type MItem = {
  id: string
  kind: ItemKind
  title: string
  body: string
  /** Feedback when the student marks it as important. */
  note: string
  /** Genuinely important? Used for gentle feedback only. */
  key?: boolean
  tag?: string
}
export type ItemKind =
  | 'witness' | 'document' | 'message' | 'contract' | 'photo' | 'timeline' | 'log' | 'post'
  | 'official' | 'anon' | 'article' | 'data' | 'note' | 'person' | 'map' | 'sound' | 'email'

export type Meter = { id: string; label: string; start: number; max: number; good: 'high' | 'low' }

export type Step =
  | { type: 'inspect'; title: string; prompt: string; items: MItem[]; pick: number }
  | {
      type: 'choose'; title: string; prompt: string; options: MOpt[]
      chart?: { caption: string; unit?: string; series: { label: string; values: number[] }[]; labels: string[] }
      code?: string[]
      diagram?: string[]
      quote?: { text: string; by: string }
    }
  | { type: 'rank'; title: string; prompt: string; items: { id: string; label: string; detail?: string; note: string; tag?: string }[] }
  | { type: 'sort'; title: string; prompt: string; buckets: string[]; items: { id: string; label: string; best?: number; note: string }[] }
  | { type: 'decide'; title: string; prompt: string; meters: Meter[]; decisions: { label: string; options: (MOpt & { fx: Record<string, number> })[] }[] }
  | { type: 'allocate'; title: string; prompt: string; budget: number; unit: string; items: { id: string; label: string; high: string; low: string; tag?: string }[] }
  | { type: 'write'; title: string; prompt: string; placeholder: string; min: number; examples?: string[]; look?: { words: string[]; note: string }[] }
  | { type: 'connect'; title: string; prompt: string; pairs: { left: string; right: string }[]; note: string }
  | {
      type: 'eliminate'; title: string; prompt: string
      suspects: { id: string; label: string }[]
      clues: { id: string; kind: ItemKind; title: string; body: string; rulesOut: string[] }[]
      answer: string
      right: string
      wrong: string
    }

export type Ending = { title: string; text: string }

export type MissionCase = {
  name: string
  brief: string
  objective: string
  steps: Step[]
  endings: Record<string, Ending>
  fallback: Ending
}

export type Mission = {
  id: string
  category: string
  career: string // career slug this mission belongs to
  title: string
  role: string // "Junior lawyer"
  icon: string // lucide icon name
  minutes: number
  start: string // button text
  skills: Skill[]
  did: string[]
  experienced: string
  cases: MissionCase[]
}
