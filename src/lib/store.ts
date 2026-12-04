import { useRef, useSyncExternalStore } from 'react'
import type { User } from '@supabase/supabase-js'
import { uid } from './rng'

/* ============ Types ============ */
export type CountryCode = 'IN' | 'US' | 'GB' | 'AE'
export type Currency = 'INR' | 'USD' | 'GBP' | 'AED'
export type AgeBand = '10-12' | '13-15' | '16-18' | '18+'
export type Feeling = 'loved' | 'liked' | 'okay' | 'notforme'
export type Mood = 'calm' | 'focus' | 'dreamy' | 'motivated'

export type Settings = {
  name?: string
  ageBand?: AgeBand
  grade?: string
  country: CountryCode
  currency: Currency
  sound: boolean
  mood: Mood
  vision?: string
  visionWords?: string[]
  stage?: string // roadmap "you are here"
}

type Base = { id: string; createdAt: string; updatedAt: string }
export type QuizAttempt = Base & {
  seed: number
  questionIds: string[]
  answers: Record<string, unknown>
  context: Record<string, unknown>
  result?: import('../data/scoring').ProfileResult
  finished: boolean
}
export type SavedCareer = Base & { slug: string; inChart: boolean; note?: string }
export type MissionResult = Base & { missionId: string; careerSlug: string; category: string; feeling?: Feeling; skills: string[]; summary: string[] }
export type RoadmapProgress = Base & { slug: string; done: string[] }
export type GoalStep = { id: string; text: string; done: boolean }
export type Goal = Base & { title: string; why?: string; careerSlug?: string; steps: GoalStep[]; archived?: boolean }
export type Reflection = Base & { prompt: string; text: string }
export type StreakEvent = Base & { kind: 'explore' | 'mission' | 'quiz' | 'roadmap' | 'reflect' | 'compare' | 'story' | 'goal'; label: string; day: string }
export type AiMessage = Base & { role: 'user' | 'assistant'; content: string; topic?: string }

export type Collections = {
  attempts: QuizAttempt[]
  saved: SavedCareer[]
  missions: MissionResult[]
  roadmaps: RoadmapProgress[]
  goals: Goal[]
  reflections: Reflection[]
  events: StreakEvent[]
  ai: AiMessage[]
}
export type CollectionKey = keyof Collections
export type State = Collections & { settings: Settings }
export type SyncState = 'guest' | 'syncing' | 'synced' | 'offline' | 'error'

const TABLES: Record<CollectionKey, string> = {
  attempts: 'quiz_attempts', saved: 'saved_careers', missions: 'mission_results', roadmaps: 'roadmap_progress',
  goals: 'goals', reflections: 'reflections', events: 'streak_events', ai: 'ai_messages',
}
const KEY = 'futureme:v1'

const guessCountry = (): CountryCode => {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
  if (tz.startsWith('Asia/Kolkata') || tz.startsWith('Asia/Calcutta')) return 'IN'
  if (tz.startsWith('Asia/Dubai') || tz.startsWith('Asia/Muscat')) return 'AE'
  if (tz.startsWith('Europe/London')) return 'GB'
  if (tz.startsWith('America/')) return 'US'
  return 'IN'
}
export const CURRENCY_OF: Record<CountryCode, Currency> = { IN: 'INR', US: 'USD', GB: 'GBP', AE: 'AED' }

const empty = (): State => {
  const country = guessCountry()
  return {
    settings: { country, currency: CURRENCY_OF[country], sound: false, mood: 'calm' },
    attempts: [], saved: [], missions: [], roadmaps: [], goals: [], reflections: [], events: [], ai: [],
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty()
    const parsed = JSON.parse(raw) as Partial<State>
    const base = empty()
    return { ...base, ...parsed, settings: { ...base.settings, ...parsed.settings } }
  } catch {
    return empty()
  }
}

/* ============ Store ============ */
let state: State = typeof window === 'undefined' ? empty() : load()
let user: User | null = null
let sync: SyncState = 'guest'
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
let saveTimer: number | undefined
const persist = () => {
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* storage full or blocked */ }
  }, 120)
}
const set = (next: State) => { state = next; persist(); emit() }

export const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l) }
export const getState = () => state
const shallowEqual = (a: unknown, b: unknown) => {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false
  const ka = Object.keys(a), kb = Object.keys(b)
  return ka.length === kb.length && ka.every((k) => Object.is((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
}
/** Selectors may return new arrays/objects: results are kept stable while shallowly equal. */
export function useStore<T>(selector: (s: State) => T): T {
  const cache = useRef<{ v: T } | null>(null)
  const get = () => {
    const v = selector(state)
    if (cache.current && shallowEqual(cache.current.v, v)) return cache.current.v
    cache.current = { v }
    return v
  }
  return useSyncExternalStore(subscribe, get, get)
}
let authSnap: { user: User | null; sync: SyncState } = { user, sync }
export const useAuth = () => useSyncExternalStore(subscribe, () => authSnap, () => authSnap)
const setAuth = (u: User | null, s: SyncState) => { user = u; sync = s; authSnap = { user, sync }; emit() }

const now = () => new Date().toISOString()
export const today = () => new Date().toLocaleDateString('en-CA')

/* ============ Remote helpers (lazy-loaded supabase) ============ */
const sb = () => import('./supabase').then((m) => m.supabase)
async function remoteUpsert(key: CollectionKey, item: Base) {
  if (!user) return
  const { id, createdAt, updatedAt, ...payload } = item as Base & Record<string, unknown>
  try {
    const client = await sb()
    const { error } = await client.from(TABLES[key]).upsert({ id, user_id: user.id, payload, created_at: createdAt, updated_at: updatedAt })
    if (error) throw error
    if (sync !== 'synced') setAuth(user, 'synced')
  } catch {
    setAuth(user, navigator.onLine ? 'error' : 'offline')
  }
}
async function remoteDelete(key: CollectionKey, id: string) {
  if (!user) return
  try {
    const client = await sb()
    await client.from(TABLES[key]).delete().eq('id', id)
  } catch { setAuth(user, 'error') }
}
let settingsTimer: number | undefined
function remoteSettings() {
  if (!user) return
  window.clearTimeout(settingsTimer)
  settingsTimer = window.setTimeout(async () => {
    const s = state.settings
    try {
      const client = await sb()
      await client.from('profiles').upsert({
        id: user!.id, display_name: s.name?.slice(0, 60) ?? null,
        age_band: s.ageBand && s.ageBand !== '10-12' ? s.ageBand : null,
        grade: s.grade?.slice(0, 20) ?? null, country: s.country,
        settings: { currency: s.currency, sound: s.sound, mood: s.mood, vision: s.vision, visionWords: s.visionWords, stage: s.stage },
        updated_at: now(),
      })
    } catch { setAuth(user, 'error') }
  }, 600)
}

/* ============ Actions ============ */
export const actions = {
  setSettings(patch: Partial<Settings>) {
    set({ ...state, settings: { ...state.settings, ...patch } })
    remoteSettings()
  },
  upsert<K extends CollectionKey>(key: K, item: Omit<Collections[K][number], 'id' | 'createdAt' | 'updatedAt'> & Partial<Base>): Collections[K][number] {
    const list = state[key] as Base[]
    const existing = item.id ? list.find((x) => x.id === item.id) : undefined
    const full = { ...existing, ...item, id: item.id ?? uid(), createdAt: existing?.createdAt ?? item.createdAt ?? now(), updatedAt: now() } as Collections[K][number]
    const next = existing ? list.map((x) => (x.id === full.id ? full : x)) : [full, ...list]
    set({ ...state, [key]: next })
    void remoteUpsert(key, full)
    return full
  },
  remove(key: CollectionKey, id: string) {
    set({ ...state, [key]: (state[key] as Base[]).filter((x) => x.id !== id) })
    void remoteDelete(key, id)
  },
  /** Exploration streak: at most one event of each kind+label per day. */
  log(kind: StreakEvent['kind'], label: string) {
    const day = today()
    if (state.events.some((e) => e.day === day && e.kind === kind && e.label === label)) return
    actions.upsert('events', { kind, label, day })
  },
  toggleSaved(slug: string, field: 'saved' | 'chart') {
    const ex = state.saved.find((s) => s.slug === slug)
    if (field === 'saved') {
      if (ex) actions.remove('saved', ex.id)
      else { actions.upsert('saved', { slug, inChart: false }); actions.log('explore', `Saved ${slug}`) }
    } else {
      if (ex) actions.upsert('saved', { ...ex, inChart: !ex.inChart })
      else actions.upsert('saved', { slug, inChart: true })
    }
  },
  resetLocal() { const s = empty(); s.settings.country = state.settings.country; s.settings.currency = state.settings.currency; set(s) },
}

/* ============ Auth + sync ============ */
async function pullAndMerge(u: User) {
  setAuth(u, 'syncing')
  const client = await sb()
  try {
    const keys = Object.keys(TABLES) as CollectionKey[]
    const results = await Promise.all(keys.map((k) => client.from(TABLES[k]).select('id,payload,created_at,updated_at').order('created_at', { ascending: false }).limit(500)))
    const merged = { ...state } as State
    for (const [i, k] of keys.entries()) {
      const res = results[i]!
      if (res.error) throw res.error
      const remote = (res.data ?? []).map((r) => ({ ...(r.payload as object), id: r.id as string, createdAt: r.created_at as string, updatedAt: r.updated_at as string })) as Base[]
      const local = state[k] as Base[]
      const byId = new Map<string, Base>()
      for (const r of remote) byId.set(r.id, r)
      const toPush: Base[] = []
      for (const l of local) {
        const r = byId.get(l.id)
        if (!r || l.updatedAt > r.updatedAt) { byId.set(l.id, l); toPush.push(l) }
      }
      ;(merged as Record<string, unknown>)[k] = [...byId.values()].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      for (const item of toPush) void remoteUpsert(k, item)
    }
    const { data: prof } = await client.from('profiles').select('*').eq('id', u.id).maybeSingle()
    if (prof) {
      const ps = (prof.settings ?? {}) as Partial<Settings>
      merged.settings = {
        ...state.settings, ...ps,
        name: prof.display_name ?? state.settings.name,
        ageBand: prof.age_band ?? state.settings.ageBand,
        grade: prof.grade ?? state.settings.grade,
        country: prof.country ?? state.settings.country,
      }
    }
    set(merged)
    if (!prof) remoteSettings()
    setAuth(u, 'synced')
  } catch {
    setAuth(u, navigator.onLine ? 'error' : 'offline')
  }
}

let started = false
export async function startAuth() {
  if (started) return
  started = true
  const client = await sb()
  const { data } = await client.auth.getSession()
  if (data.session?.user) void pullAndMerge(data.session.user)
  client.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session?.user && session.user.id !== user?.id) void pullAndMerge(session.user)
    if (event === 'SIGNED_OUT') { setAuth(null, 'guest'); actions.resetLocal() }
  })
}
export const retrySync = () => { if (user) void pullAndMerge(user) }
