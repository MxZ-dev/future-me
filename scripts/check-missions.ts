import { MISSIONS } from '../src/missions/index.ts'
import { careerBySlug } from '../src/data/careers/index.ts'
import { prepare } from '../src/missions/engine.ts'
import * as icons from '/home/user/future-me/node_modules/lucide-react/dist/esm/lucide-react.mjs'
console.log('missions', MISSIONS.length)
const per: Record<string, number> = {}
for (const m of MISSIONS) {
  per[m.category] = (per[m.category] ?? 0) + 1
  if (!careerBySlug(m.career)) console.log('bad career', m.id, m.career)
  if (!(m.icon in icons)) console.log('bad icon', m.id, m.icon)
  for (let s = 0; s < 5; s++) { const c = prepare(m, s); if (/\{[A-Z]+\}/.test(JSON.stringify(c))) console.log('unfilled', m.id) }
  for (const c of m.cases) for (const st of c.steps) if (st.type === 'eliminate' && !st.suspects.some((x) => x.id === st.answer)) console.log('bad answer', m.id)
}
console.log(per)
const ids = MISSIONS.map((m) => m.id); console.log('dupe ids', ids.filter((x, i) => ids.indexOf(x) !== i))
for (const n of ['User','FileText','MessageSquare','ScrollText','Image','Clock','Terminal','AtSign','Landmark','EyeOff','Newspaper','BarChart3','StickyNote','UserRound','Map','AudioLines','Mail','GripVertical','Lightbulb','Star','Search']) if (!(n in icons)) console.log('no icon', n)
