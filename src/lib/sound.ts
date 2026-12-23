import { getState, type Mood } from './store'

/** Quiet effects that answer what you do. Nothing plays until you touch something, and the header button mutes it all. */
type Cue = 'select' | 'save' | 'complete' | 'milestone' | 'on'
const VOLUME: Record<Cue, number> = { select: 0.18, save: 0.25, complete: 0.3, milestone: 0.3, on: 0.2 }
const cache = new Map<Cue, HTMLAudioElement>()
let ambient: HTMLAudioElement | null = null
let ambientMood: Mood | null = null

let lastCue = 0
export const cueJustPlayed = () => performance.now() - lastCue < 60

export function play(cue: Cue, force = false) {
  lastCue = performance.now()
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

/* ---------- Synthesised effects: no downloads, and each one lands at a slightly different pitch ---------- */
export type Fx = 'tap' | 'tick' | 'pop' | 'whoosh' | 'chime' | 'night' | 'pull' | 'drop'
let ctx: AudioContext | null = null, bus: GainNode | null = null, noise: AudioBuffer | null = null, lastTick = 0
function audio() {
  if (!ctx) {
    ctx = new AudioContext(); bus = ctx.createGain(); bus.gain.value = 0.5; bus.connect(ctx.destination)
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}
function tone(from: number, to: number, len: number, vol: number, at = 0, type: OscillatorType = 'sine') {
  const c = audio(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len * 0.7)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g).connect(bus!); o.start(t); o.stop(t + len + 0.02)
}
function air(from: number, to: number, len: number, vol: number, q = 0.9) {
  const c = audio(), t = c.currentTime, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
  n.buffer = noise; n.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len)
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * 0.4); g.gain.linearRampToValueAtTime(0.0001, t + len)
  n.connect(f).connect(g).connect(bus!); n.start(t); n.stop(t + len + 0.02)
}
const FX: Record<Fx, (r: number) => void> = {
  tap: (r) => { tone(520 * r, 300 * r, 0.07, 0.16); tone(1900 * r, 1200 * r, 0.025, 0.05) },
  tick: (r) => tone(1500 * r, 900 * r, 0.03, 0.07, 0, 'triangle'),
  pop: (r) => { tone(260 * r, 880 * r, 0.12, 0.26); tone(1300 * r, 1700 * r, 0.05, 0.05, 0.05) },
  whoosh: () => air(260, 1500, 0.75, 0.24, 0.7),
  chime: (r) => [659, 831, 988, 1319].forEach((f, i) => tone(f * r, f * r, 0.7, 0.1, i * 0.075)),
  night: () => [988, 784, 659, 494].forEach((f, i) => tone(f, f, 0.9, 0.09, i * 0.11)),
  pull: (r) => { air(700, 3200, 0.24, 0.17, 1.4); tone(300 * r, 640 * r, 0.16, 0.17, 0.12) },
  drop: (r) => { tone(190 * r, 90 * r, 0.14, 0.3); air(900, 300, 0.09, 0.08, 1) },
}
export function fx(name: Fx) {
  if (!getState().settings.sound || !navigator.userActivation?.hasBeenActive) return
  if (name !== 'tap') lastCue = performance.now()
  if (name === 'tick') { const n = performance.now(); if (n - lastTick < 45) return; lastTick = n }
  try { FX[name](0.94 + Math.random() * 0.12) } catch { /* no audio here */ }
}
