import { LAW, PSYCHOLOGY } from '/home/user/future-me/src/data/careers/law-psych.ts'
import { TECHNOLOGY, DATA } from '/home/user/future-me/src/data/careers/tech-data.ts'
import { SCIENCE, ENGINEERING } from '/home/user/future-me/src/data/careers/sci-eng.ts'
import { HEALTHCARE, DESIGN } from '/home/user/future-me/src/data/careers/health-design.ts'
import { PERFORMING, MEDIA } from '/home/user/future-me/src/data/careers/perform-media.ts'
import { BUSINESS, FINANCE } from '/home/user/future-me/src/data/careers/biz-fin.ts'
import { POLICY, ENVIRONMENT } from '/home/user/future-me/src/data/careers/policy-env.ts'
import { EDUCATION, TRAVEL } from '/home/user/future-me/src/data/careers/edu-travel.ts'
import * as icons from '/home/user/future-me/node_modules/lucide-react/dist/esm/lucide-react.mjs'
const all = [LAW, PSYCHOLOGY, TECHNOLOGY, DATA, SCIENCE, ENGINEERING, HEALTHCARE, DESIGN, PERFORMING, MEDIA, BUSINESS, FINANCE, POLICY, ENVIRONMENT, EDUCATION, TRAVEL].flat()
const slugs = new Map<string, number>()
for (const c of all) slugs.set(c.slug, (slugs.get(c.slug) ?? 0) + 1)
console.log('total', all.length, 'unique', slugs.size)
console.log('dupes', [...slugs].filter(([, n]) => n > 1))
const missing = new Set<string>()
for (const c of all) for (const r of c.related) if (!slugs.has(r)) missing.add(`${c.slug}->${r}`)
console.log('missing related', [...missing])
const cats: Record<string, number> = {}
for (const c of all) cats[c.category] = (cats[c.category] ?? 0) + 1
console.log(cats)
for (const n of ['Scale','Brain','Code2','ChartNetwork','FlaskConical','DraftingCompass','Stethoscope','PenTool','Clapperboard','Newspaper','Rocket','Landmark','Globe2','Leaf','GraduationCap','Plane']) if (!(n in icons)) console.log('no icon', n)
