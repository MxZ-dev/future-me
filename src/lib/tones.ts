import type { CSSProperties } from 'react'

/** Five full-colour grounds. `word` is the giant lettering behind the object, `obj` the object itself. */
type Tone = { bg: string; fg: string; muted: string; line: string; word: string; obj: string; dark?: boolean }
export const TONES = {
  blue: { bg: '#0f55d6', fg: '#ffffff', muted: '#dbe8ff', line: 'rgb(255 255 255 / .28)', word: '#4d8dff', obj: '#ff6420', dark: true },
  orange: { bg: '#ff6d1f', fg: '#170800', muted: '#401900', line: 'rgb(23 8 0 / .22)', word: '#ff9c63', obj: '#ff5200' },
  pink: { bg: '#fb6cad', fg: '#1f0512', muted: '#4a0f2d', line: 'rgb(31 5 18 / .2)', word: '#ffa7cf', obj: '#e3267c' },
  lime: { bg: '#c6fb3f', fg: '#0f1700', muted: '#334300', line: 'rgb(15 23 0 / .18)', word: '#a3db12', obj: '#1766f0' },
  sky: { bg: '#8ed2ff', fg: '#04192b', muted: '#12405f', line: 'rgb(4 25 43 / .18)', word: '#c3e8ff', obj: '#0f55d6' },
} satisfies Record<string, Tone>
export type ToneName = keyof typeof TONES

const FIELD_TONE: Record<string, ToneName> = {
  law: 'orange', psychology: 'pink', technology: 'blue', data: 'lime', science: 'sky', engineering: 'orange', healthcare: 'pink', design: 'lime',
  performing: 'blue', media: 'orange', business: 'pink', finance: 'lime', policy: 'sky', environment: 'lime', education: 'orange', travel: 'blue',
}
export const toneOf = (field: string): ToneName => FIELD_TONE[field] ?? 'blue'
export const objectColor = (field: string) => TONES[toneOf(field)].obj

/** Re-points the semantic colours, so buttons, chips and text inside a panel all follow it. */
export function toneVars(name: ToneName): CSSProperties {
  const t: Tone = TONES[name]
  return {
    '--bg': t.bg, '--surface': t.dark ? 'rgb(255 255 255 / .14)' : 'rgb(255 255 255 / .34)', '--soft': t.dark ? 'rgb(255 255 255 / .2)' : 'rgb(255 255 255 / .5)',
    '--ink': t.fg, '--muted': t.muted, '--line': t.line, '--edge': t.dark ? 'rgb(255 255 255 / .7)' : t.muted, '--primary': t.fg, '--on-primary': t.dark ? '#04192b' : '#ffffff',
    '--accent-text': t.fg, '--lc': t.fg, '--on-lc': t.bg, '--focus': t.fg, '--word': t.word, background: t.bg, color: t.fg,
  } as CSSProperties
}
