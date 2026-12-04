import { drawQuestions, computeProfile } from '../src/data/scoring.ts'
import { QUESTION_BY_ID } from '../src/data/questions.ts'
import { CAREERS } from '../src/data/careers/index.ts'
import { seeded } from '../src/lib/rng.ts'
const a = drawQuestions(1), b = drawQuestions(2, new Set(a))
console.log('set sizes', a.length, b.length, 'overlap', a.filter((x) => b.includes(x)).length)
for (const persona of ['I', 'S', 'A', 'R', 'E', 'C']) {
  const answers: Record<string, unknown> = {}
  const r = seeded(persona.charCodeAt(0))
  for (const id of [...drawQuestions(5), ...drawQuestions(6), ...drawQuestions(7)]) {
    const q = QUESTION_BY_ID.get(id)!
    if (q.type === 'pick' || q.type === 'duo') answers[id] = (q.options.find((o) => o.fx.includes(persona)) ?? q.options[Math.floor(r() * q.options.length)])!.id
    if (q.type === 'slider') answers[id] = q.right.fx.includes(persona) ? 90 : q.left.fx.includes(persona) ? 10 : 50
    if (q.type === 'rank') answers[id] = [...q.options].sort((x, y) => Number(y.fx.includes(persona)) - Number(x.fx.includes(persona))).map((o) => o.id)
  }
  const p = computeProfile(answers, { country: 'IN', values: ['impact'], studyLength: 'unsure' })
  console.log(persona, p.archetype.name, p.matches.slice(0, 5).map((m) => `${m.slug} ${m.fit}`).join(', '))
}
console.log(CAREERS.length)
