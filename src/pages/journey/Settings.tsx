import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CloudOff, Cloud, Download, LogIn, LogOut, RefreshCw, ShieldCheck, Trash2, UserRound, Volume2 } from 'lucide-react'
import { Page, cx, toast } from '../../components/ui'
import CountryPicker from '../../components/CountryPicker'
import { MOODS } from '../../components/SoundToggle'
import { actions, getState, retrySync, useAuth, useStore, type AgeBand } from '../../lib/store'
import { play, stopAmbient } from '../../lib/sound'
import { SectionTitle } from './shared'

const AGES: { id: AgeBand; label: string }[] = [
  { id: '10-12', label: '10–12' },
  { id: '13-15', label: '13–15' },
  { id: '16-18', label: '16–18' },
  { id: '18+', label: '18+' },
]
const SYNC_TEXT = {
  guest: 'Saved on this device only. Make a free account (13+) to keep it across devices.',
  syncing: 'Syncing your journey…',
  synced: 'Everything is saved to your account.',
  offline: 'You’re offline. Changes are kept on this device and will sync later.',
  error: 'Something didn’t sync. Your changes are still safe on this device.',
} as const

export default function Settings() {
  const settings = useStore((s) => s.settings)
  const { user, sync } = useAuth()
  const nav = useNavigate()
  const [name, setName] = useState(settings.name ?? '')
  const [confirm, setConfirm] = useState<'' | 'reset' | 'delete'>('')
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => setName(settings.name ?? ''), [settings.name])

  const saveName = () => { actions.setSettings({ name: name.trim().slice(0, 60) || undefined }); toast('Name saved') }
  const setAge = (a: AgeBand) => {
    actions.setSettings({ ageBand: a })
    if (a === '10-12' && user) toast('Accounts are for 13+. You can keep using Future Me as a guest.')
  }
  const toggleSound = () => {
    const next = !settings.sound
    actions.setSettings({ sound: next })
    if (next) play('on', true); else stopAmbient()
  }

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...getState() }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `future-me-${new Date().toLocaleDateString('en-CA')}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  const signOut = async () => {
    setBusy(true)
    const { supabase } = await import('../../lib/supabase')
    await supabase.auth.signOut()
    setBusy(false)
    toast('Signed out')
    nav('/journey')
  }

  const reset = () => {
    actions.resetLocal(); stopAmbient(); setConfirm(''); toast('This device has been cleared')
  }

  const deleteAccount = async () => {
    setBusy(true)
    try {
      const { supabase } = await import('../../lib/supabase')
      const { error } = await supabase.rpc('delete_my_account')
      if (error) throw error
      await supabase.auth.signOut()
      actions.resetLocal()
      toast('Your account and data have been deleted')
      nav('/')
    } catch {
      toast('Couldn’t delete right now. Please check your connection and try again.')
    } finally {
      setBusy(false); setConfirm(''); setTyped('')
    }
  }

  return (
    <Page title="Settings" description="Your Future Me settings, data and privacy." palette="pumpkin">
      <div className="space-y-8 px-5 py-8 lg:px-0 lg:py-10">
        <header>
          <p className="eyebrow">Settings</p>
          <h1 className="mt-2 font-display text-5xl font-[200] tracking-[-.02em] sm:text-6xl">Make it <span className="font-[900] italic">yours</span>.</h1>
        </header>

        <section className="card p-6 sm:p-8" aria-labelledby="s-you">
          <SectionTitle kicker="About you"><span id="s-you">You</span></SectionTitle>
          <div className="mt-5 grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="nm" className="label">What should we call you? <span className="text-muted">(a first name or nickname)</span></label>
              <div className="flex gap-2">
                <input id="nm" className="field" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
                <button className="btn btn-sm" onClick={saveName} disabled={name.trim() === (settings.name ?? '')}>Save</button>
              </div>
            </div>
            <fieldset>
              <legend className="label">Age</legend>
              <div className="flex flex-wrap gap-2">
                {AGES.map((a) => (
                  <button key={a.id} type="button" aria-pressed={settings.ageBand === a.id} onClick={() => setAge(a.id)} className={cx('chip h-11 px-4', settings.ageBand === a.id && 'chip-on')}>{a.label}</button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">We only keep an age range, never your birthday.</p>
            </fieldset>
            <div className="md:col-span-2"><CountryPicker /><p className="mt-2 text-xs text-muted">Changes salaries, exams and roadmaps to match where you live.</p></div>
          </div>
        </section>

        <section className="card p-6 sm:p-8" aria-labelledby="s-sound">
          <SectionTitle kicker="Sound"><span id="s-sound">Sound & mood</span></SectionTitle>
          <div className="mt-5 flex items-center justify-between gap-4">
            <p className="flex items-center gap-2"><Volume2 size={18} aria-hidden /> Sounds <span className="text-sm text-muted">— off by default; only when you save or finish something</span></p>
            <button role="switch" aria-checked={settings.sound} aria-label="Sound" onClick={toggleSound} className={cx('relative h-8 w-14 shrink-0 rounded-full border-2 border-ink transition-colors', settings.sound ? 'bg-primary' : 'bg-soft')}>
              <span className={cx('absolute top-0.5 h-6 w-6 rounded-full border-2 border-ink bg-surface transition-all', settings.sound ? 'right-0.5' : 'left-0.5')} />
            </button>
          </div>
          <p className="label mt-6">Ambient mood for Vision & Reflections</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MOODS.map((m) => (
              <button key={m.id} type="button" aria-pressed={settings.mood === m.id} onClick={() => actions.setSettings({ mood: m.id })}
                className={cx('flex flex-col items-start rounded-2xl border-2 p-3 text-left transition-colors', settings.mood === m.id ? 'border-ink bg-tint' : 'border-transparent bg-soft hover:border-ink/30')}>
                <m.icon size={18} aria-hidden /><span className="mt-1 font-semibold">{m.label}</span><span className="text-xs text-muted">{m.hint}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="card p-6 sm:p-8" aria-labelledby="s-acc">
          <SectionTitle kicker="Account"><span id="s-acc">Account & sync</span></SectionTitle>
          <div className="mt-5 flex items-start gap-3 rounded-2xl bg-soft p-4" role="status">
            {sync === 'offline' || sync === 'error' ? <CloudOff size={20} aria-hidden className="mt-0.5 shrink-0" /> : user ? <Cloud size={20} aria-hidden className="mt-0.5 shrink-0" /> : <UserRound size={20} aria-hidden className="mt-0.5 shrink-0" />}
            <div className="flex-1">
              <p>{SYNC_TEXT[sync]}</p>
              {user && <p className="mt-1 text-xs text-muted">Signed in{user.email ? ` as ${user.email}` : ''}</p>}
            </div>
            {user && (sync === 'error' || sync === 'offline') && <button className="btn btn-sm" onClick={retrySync}><RefreshCw size={15} aria-hidden /> Retry</button>}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {user ? (
              <button className="btn" onClick={signOut} disabled={busy}><LogOut size={17} aria-hidden /> Sign out</button>
            ) : settings.ageBand === '10-12' ? (
              <p className="text-sm text-muted">Accounts are for ages 13 and up. Everything still works as a guest — it just stays on this device.</p>
            ) : (
              <>
                <Link to="/signup" className="btn btn-primary"><UserRound size={17} aria-hidden /> Create a free account</Link>
                <Link to="/signin" className="btn"><LogIn size={17} aria-hidden /> Sign in</Link>
              </>
            )}
          </div>
        </section>

        <section className="card p-6 sm:p-8" aria-labelledby="s-data">
          <SectionTitle kicker="Privacy"><span id="s-data">Your data</span></SectionTitle>
          <p className="mt-3 flex items-start gap-2 text-sm text-muted"><ShieldCheck size={18} aria-hidden className="mt-0.5 shrink-0" /> Your journey is private. There are no public profiles and no one else can message you. <Link to="/privacy" className="underline">Read the privacy page</Link></p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className="btn" onClick={exportData}><Download size={17} aria-hidden /> Download my data</button>
            <button className="btn" onClick={() => setConfirm('reset')}><RefreshCw size={17} aria-hidden /> Clear this device</button>
            {user && <button className="btn border-accent text-accent" onClick={() => setConfirm('delete')}><Trash2 size={17} aria-hidden /> Delete account</button>}
          </div>

          {confirm === 'reset' && (
            <div className="mt-5 rounded-2xl border-2 border-ink p-4" role="alertdialog" aria-labelledby="cr-t">
              <p id="cr-t" className="font-semibold">Clear everything saved on this device?</p>
              <p className="mt-1 text-sm text-muted">{user ? 'Your account keeps a copy; it will sync back next time you sign in.' : 'As a guest, this can’t be undone. Download your data first if you want to keep it.'}</p>
              <div className="mt-3 flex gap-2"><button className="btn btn-sm btn-primary" onClick={reset}>Yes, clear it</button><button className="btn btn-sm" onClick={() => setConfirm('')}>Cancel</button></div>
            </div>
          )}
          {confirm === 'delete' && (
            <div className="mt-5 rounded-2xl border-2 border-accent p-4" role="alertdialog" aria-labelledby="cd-t">
              <p id="cd-t" className="font-semibold">Delete your account and everything in it?</p>
              <p className="mt-1 text-sm text-muted">Your profile, quiz results, goals, reflections and chats are removed for good. Type <strong>DELETE</strong> to confirm.</p>
              <label className="sr-only" htmlFor="del">Type DELETE to confirm</label>
              <input id="del" className="field mt-3 max-w-xs" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
              <div className="mt-3 flex gap-2">
                <button className="btn btn-sm btn-accent" disabled={typed !== 'DELETE' || busy} onClick={deleteAccount}>{busy ? 'Deleting…' : 'Delete forever'}</button>
                <button className="btn btn-sm" onClick={() => { setConfirm(''); setTyped('') }}>Cancel</button>
              </div>
            </div>
          )}
        </section>
      </div>
    </Page>
  )
}
