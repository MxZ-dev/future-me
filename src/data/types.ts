import type { CountryCode } from '../lib/store'

export type Riasec = 'R' | 'I' | 'A' | 'S' | 'E' | 'C'
export const SKILLS = [
  'Communication', 'Writing', 'Research', 'Critical thinking', 'Problem solving', 'Creativity', 'Empathy',
  'Leadership', 'Numeracy', 'Data analysis', 'Technical skill', 'Teamwork', 'Attention to detail',
  'Organisation', 'Persuasion', 'Hands-on skill', 'Visual thinking', 'Resilience', 'Curiosity', 'Planning',
] as const
export type Skill = (typeof SKILLS)[number]

export const VALUES = ['impact', 'money', 'stability', 'creativity', 'freedom', 'recognition', 'people', 'adventure'] as const
export type Value = (typeof VALUES)[number]

export type Education = 'vocational' | 'degree' | 'postgrad' | 'professional'
export type WorkStyle = 'team' | 'solo' | 'mixed'
export type Demand = 'high' | 'growing' | 'steady' | 'competitive'
export type RouteKey =
  | 'law' | 'medicine' | 'nursing' | 'allied-health' | 'dentistry' | 'pharmacy' | 'vet' | 'psychology'
  | 'engineering' | 'architecture' | 'tech' | 'science' | 'data' | 'accounting' | 'business' | 'economics'
  | 'teaching' | 'design' | 'performing' | 'media' | 'policy' | 'environment' | 'pilot' | 'hospitality'
  | 'sport' | 'trades' | 'social'

/** Annual salary [early-career, typical, experienced] in local currency. */
export type SalaryBand = [number, number, number]

export type Career = {
  slug: string
  name: string
  category: string
  tagline: string
  summary: string
  worksWith: string
  day: [string, string][]
  tasks: string[]
  skills: Skill[]
  build: string[]
  subjects: string[]
  degrees: string[]
  specialisations: string[]
  workplaces: string[]
  riasec: string
  values: Value[]
  traits: { writing: number; research: number; people: number; creativity: number; numbers: number; handsOn: number }
  setting: string
  style: WorkStyle
  outdoors?: boolean
  education: Education
  route: RouteKey
  salary: Record<CountryCode, SalaryBand>
  demand: Demand
  demandNote: string
  why: string[]
  realities: string[]
  related: string[]
  alt?: boolean // realistic non-university routes exist
}

export type Category = {
  id: string
  name: string
  short: string
  blurb: string
  icon: string
  palette: string
  riasec: string
}
