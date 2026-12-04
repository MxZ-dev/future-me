import type { Career } from '../types'
import { LAW, PSYCHOLOGY } from './law-psych'
import { TECHNOLOGY, DATA } from './tech-data'
import { SCIENCE, ENGINEERING } from './sci-eng'
import { HEALTHCARE, DESIGN } from './health-design'
import { PERFORMING, MEDIA } from './perform-media'
import { BUSINESS, FINANCE } from './biz-fin'
import { POLICY, ENVIRONMENT } from './policy-env'
import { EDUCATION, TRAVEL } from './edu-travel'
import { CATEGORIES, categoryById } from '../categories'

const RAW: Career[] = [
  ...LAW, ...PSYCHOLOGY, ...TECHNOLOGY, ...DATA, ...SCIENCE, ...ENGINEERING, ...HEALTHCARE, ...DESIGN,
  ...PERFORMING, ...MEDIA, ...BUSINESS, ...FINANCE, ...POLICY, ...ENVIRONMENT, ...EDUCATION, ...TRAVEL,
]

const seen = new Set<string>()
const unique = RAW.filter((c) => (seen.has(c.slug) ? false : (seen.add(c.slug), true)))

/** Every career, with `related` limited to careers that actually exist. */
export const CAREERS: Career[] = unique.map((c) => ({
  ...c,
  related: c.related.filter((s) => s !== c.slug && seen.has(s)),
}))

const BY_SLUG = new Map(CAREERS.map((c) => [c.slug, c]))

export const careerBySlug = (slug: string | undefined) => (slug ? BY_SLUG.get(slug) : undefined)

export const careersInCategory = (categoryId: string) => CAREERS.filter((c) => c.category === categoryId)

export const categoryCounts: Record<string, number> = Object.fromEntries(
  CATEGORIES.map((cat) => [cat.id, careersInCategory(cat.id).length]),
)

/** Lower-cased text used for search, built once. */
const HAYSTACK = new Map(
  CAREERS.map((c) => [
    c.slug,
    [c.name, c.tagline, categoryById(c.category)?.name ?? '', c.skills.join(' '), c.specialisations.join(' '), c.workplaces.join(' '), c.subjects.join(' ')]
      .join(' ')
      .toLowerCase(),
  ]),
)

/** Ranked search: name prefix > name contains > anything else contains. */
export function searchCareers(query: string, limit = 50): Career[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const words = q.split(/\s+/)
  const scored: [Career, number][] = []
  for (const c of CAREERS) {
    const name = c.name.toLowerCase()
    const hay = HAYSTACK.get(c.slug) ?? ''
    if (!words.every((w) => hay.includes(w))) continue
    let score = 1
    if (name.startsWith(q)) score = 4
    else if (name.split(/[\s/]+/).some((w) => w.startsWith(q))) score = 3
    else if (name.includes(q)) score = 2
    scored.push([c, score])
  }
  return scored
    .sort((a, b) => b[1] - a[1] || a[0].name.localeCompare(b[0].name))
    .slice(0, limit)
    .map(([c]) => c)
}

/** Careers that share a category or interest code with `c`, but aren't already in `related`. */
export function similarCareers(c: Career, limit = 4): Career[] {
  return CAREERS.filter((o) => o.slug !== c.slug && !c.related.includes(o.slug))
    .map((o) => {
      let s = 0
      if (o.riasec[0] === c.riasec[0]) s += 2
      if (o.riasec.slice(0, 2) === c.riasec.slice(0, 2)) s += 2
      s += o.skills.filter((k) => c.skills.includes(k)).length
      if (o.category !== c.category) s += 0.5 // gently favour other categories, for wider exploring
      return [o, s] as const
    })
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([o]) => o)
}
