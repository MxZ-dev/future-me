import type { CSSProperties } from 'react'

/** Every career field is a transit line: a code for its badge and a colour for light (deep) and dark (bright) signs. */
export type Line = { code: string; deep: string; bright: string }
export const LINES: Record<string, Line> = {
  law: { code: 'LW', deep: '#b4232a', bright: '#ff6468' },
  psychology: { code: 'PS', deep: '#7a3fb8', bright: '#bd93ff' },
  technology: { code: 'TC', deep: '#0b57c9', bright: '#62a6ff' },
  data: { code: 'DA', deep: '#0a6f82', bright: '#35d0e6' },
  science: { code: 'SC', deep: '#00735c', bright: '#2bd4a8' },
  engineering: { code: 'EN', deep: '#a24a00', bright: '#ff9a3d' },
  healthcare: { code: 'HC', deep: '#c2185b', bright: '#ff74a9' },
  design: { code: 'DS', deep: '#a3219b', bright: '#f07ae8' },
  performing: { code: 'PA', deep: '#5a35d6', bright: '#9d86ff' },
  media: { code: 'ME', deep: '#555a63', bright: '#b3bac5' },
  business: { code: 'BU', deep: '#855600', bright: '#e5ae43' },
  finance: { code: 'FI', deep: '#3a6b12', bright: '#9bd14a' },
  policy: { code: 'GP', deep: '#34418f', bright: '#94a2ff' },
  environment: { code: 'EV', deep: '#1f7a35', bright: '#57d672' },
  education: { code: 'ED', deep: '#b43d12', bright: '#ff865a' },
  travel: { code: 'AV', deep: '#00699e', bright: '#46c2ff' },
}
export const lineOf = (category: string): Line => LINES[category] ?? { code: 'FM', deep: '#14171c', bright: '#ffce00' }

/** Spread with className="ln": sets --lc / --on-lc for the sign it sits on. */
export const lineVars = (category: string) => {
  const l = lineOf(category)
  return { '--lc-d': l.deep, '--lc-b': l.bright } as CSSProperties
}
