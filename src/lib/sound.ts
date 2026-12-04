import { getState, type Mood } from './store'

/** Silent by default. UI sounds play only for meaningful actions and only when the user turns sound on. */
type Cue = 'select' | 'save' | 'complete' | 'milestone' | 'on'
const VOLUME: Record<Cue, number> = { select: 0.18, save: 0.25, complete: 0.3, milestone: 0.3, on: 0.2 }
const cache = new Map<Cue, HTMLAudioElement>()
let ambient: HTMLAudioElement | null = null
let ambientMood: Mood | null = null

export function play(cue: Cue, force = false) {
  if (!force && !getState().settings.sound) return
  let a = cache.get(cue)
  if (!a) { a = new Audio(`/sounds/${cue}.mp3`); a.preload = 'auto'; cache.set(cue, a) }
  a.volume = VOLUME[cue]
  a.currentTime = 0
  void a.play().catch(() => {})
}

function fade(el: HTMLAudioElement, to: number, ms = 900, done?: () => void) {
  const from = el.volume
  const start = performance.now()
  const step = (t: number) => {
    const k = Math.min(1, (t - start) / ms)
    el.volume = from + (to - from) * k
    if (k < 1) requestAnimationFrame(step)
    else done?.()
  }
  requestAnimationFrame(step)
}

/** Ambient soundscapes for reflective sections only. Never autoplays: requires sound on. */
export function startAmbient(mood: Mood) {
  if (!getState().settings.sound) return
  if (ambient && ambientMood === mood) { if (ambient.paused) void ambient.play().catch(() => {}); return }
  stopAmbient()
  const el = new Audio(`/sounds/${mood}.mp3`)
  el.loop = true
  el.volume = 0
  el.preload = 'none'
  ambient = el
  ambientMood = mood
  void el.play().then(() => fade(el, 0.16)).catch(() => {})
}
export function stopAmbient() {
  const el = ambient
  if (!el) return
  ambient = null
  ambientMood = null
  fade(el, 0, 600, () => el.pause())
}
export const ambientPlaying = () => !!ambient && !ambient.paused
