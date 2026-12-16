import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, Check, KeyRound, Loader2, Mail, ShieldCheck, Sparkles } from 'lucide-react'
import { Page, cx, toast } from '../components/ui'
import { Starfield } from '../components/fx'
import { actions, useAuth, useStore, type AgeBand } from '../lib/store'

type Mode = 'signin' | 'signup' | 'reset' | 'update'
const AGES: { id: AgeBand; label: string }[] = [
  { id: '10-12', label: 'Under 13' }, { id: '13-15', label: '13–15' }, { id: '16-18', label: '16–18' }, { id: '18+', label: '18+' },
]
const TITLES: Record<Mode, [string, string]> = {
  signin: ['Welcome', 'back.'],
  signup: ['Save your', 'journey.'],
  reset: ['Forgot your', 'password?'],
  update: ['Choose a new', 'password.'],
}

const friendly = (msg: string) => {
  const m = msg.toLowerCase()
  if (m.includes('invalid login')) return 'That email and password don’t match. Check for typos, or reset your password.'
  if (m.includes('already registered') || m.includes('already been registered')) return 'There’s already an account with that email. Try signing in instead.'
  if (m.includes('email not confirmed')) return 'Please confirm your email first — check your inbox for our link.'
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many tries. Please wait a few minutes and try again.'
  if (m.includes('password')) return 'Please choose a stronger password: at least 8 characters with letters and numbers.'
  if (m.includes('fetch') || m.includes('network')) return 'Can’t reach the server. Check your connection and try again.'
  return 'Something went wrong. Please try again.'
}

export default function Auth({ mode }: { mode: Mode }) {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const { user } = useAuth()
  const ageBand = useStore((s) => s.settings.ageBand)
  const [age, setAge] = useState<AgeBand | undefined>(ageBand)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [agree, setAgree] = useState(false)
  const [guardian, setGuardian] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState<'' | 'confirm' | 'magic' | 'reset'>('')
  const [magic, setMagic] = useState(false)

  useEffect(() => { setError(''); setSent('') }, [mode])
  useEffect(() => { if (user && (mode === 'signin' || mode === 'signup')) nav(params.get('next') ?? '/journey', { replace: true }) }, [user, mode, nav, params])

  const under13 = mode === 'signup' && age === '10-12'
  const origin = window.location.origin

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (mode === 'signup' && (!age || under13)) return
    if (mode === 'signup' && !agree) return setError('Please agree to the privacy page and terms to continue.')
    if (mode === 'signup' && age === '13-15' && !guardian) return setError('Please check with a parent or guardian before making an account.')
    if ((mode === 'signup' || mode === 'update') && (password.length < 8 || !/[a-z]/i.test(password) || !/\d/.test(password))) return setError('Use at least 8 characters, with letters and numbers.')
    setBusy(true)
    try {
      const { supabase } = await import('../lib/supabase')
      if (mode === 'signin') {
        if (magic) {
          const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: `${origin}/journey` } })
          if (error) throw error
          setSent('magic')
        } else {
          const { error } = await supabase.auth.signInWithPassword({ email, password })
          if (error) throw error
          toast('Signed in')
        }
      } else if (mode === 'signup') {
        actions.setSettings({ ageBand: age })
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${origin}/journey` } })
        if (error) throw error
        if (!data.session) setSent('confirm')
        else toast('Account created — your journey is saved')
      } else if (mode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/update-password` })
        if (error) throw error
        setSent('reset')
      } else {
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
        toast('Password updated')
        nav('/journey')
      }
    } catch (err) {
      setError(friendly(err instanceof Error ? err.message : String(err)))
    } finally {
      setBusy(false)
    }
  }

  const [small, big] = TITLES[mode]
  return (
    <Page title={mode === 'signup' ? 'Create an account' : mode === 'signin' ? 'Sign in' : mode === 'reset' ? 'Reset password' : 'New password'} description="Sign in to save your Future Me journey across devices.">
      <section className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-12 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:py-20">
        <div className="dark-band sky-gradient relative overflow-hidden rounded-[34px] border-2 border-ink p-g4 shadow-[6px_6px_0_var(--color-violet)] sm:p-g5 lg:sticky lg:top-28">
          <div className="absolute inset-0" aria-hidden><Starfield /></div>
          <div className="relative">
          <h1 className="leading-[.95]">
            <span className="block text-2xl font-medium text-ink/80 sm:text-3xl">{small}</span>
            <span className="display block text-5xl gradient-text sm:text-7xl">{big}</span>
          </h1>
          <ul className="mt-8 space-y-3 text-ink/85">
            {['Keep your profile, goals and reflections on any device', 'Talk things through with the AI companion', 'Your journey stays private — no public profile, ever'].map((t) => (
              <li key={t} className="flex items-start gap-2"><Check size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />{t}</li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-ink/70">An account is optional. Everything works as a guest — it just stays on this device.</p>
          </div>
        </div>

        <motion.div layout className="card p-6 sm:p-8">
          {sent ? (
            <div role="status" className="py-4">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-tint"><Mail size={26} aria-hidden /></span>
              <h2 className="mt-5 font-display text-3xl font-[800]">Check your inbox</h2>
              <p className="mt-2 text-muted">
                {sent === 'confirm' && 'We sent a link to confirm your email. Open it on this device and your journey will sync.'}
                {sent === 'magic' && 'We sent a sign-in link. Open it on this device to sign in.'}
                {sent === 'reset' && 'If there’s an account with that email, we sent a link to choose a new password.'}
              </p>
              <p className="mt-4 text-sm text-muted">Nothing there? Check spam, or wait a minute and try again.</p>
              <button className="btn btn-sm mt-6" onClick={() => setSent('')}><ArrowLeft size={16} aria-hidden /> Back</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="space-y-5">
              {mode === 'signup' && (
                <fieldset>
                  <legend className="label">How old are you?</legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {AGES.map((a) => (
                      <button key={a.id} type="button" aria-pressed={age === a.id} onClick={() => { setAge(a.id); if (a.id === '10-12') actions.setSettings({ ageBand: a.id }) }} className={cx('chip h-12 justify-center text-sm', age === a.id && 'chip-on')}>{a.label}</button>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-muted">We only keep an age range — never your birthday.</p>
                </fieldset>
              )}

              {mode === 'update' && !user && (
                <p role="status" className="rounded-xl bg-soft p-3 text-sm">Open the reset link from your email on this device first. If it has expired, <Link to="/reset" className="underline">ask for a new one</Link>.</p>
              )}
              {under13 ? (
                <div className="rounded-2xl border-2 border-ink bg-tint/60 p-5" role="status">
                  <p className="flex items-center gap-2 font-bold"><ShieldCheck size={18} aria-hidden /> You can use everything as a guest</p>
                  <p className="mt-2 text-sm">Accounts are for ages 13 and up, to keep things safe. As a guest you can take the quiz, try missions, build goals and track your journey — it’s all saved on this device.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link to="/discover" className="btn btn-primary btn-sm"><Sparkles size={16} aria-hidden /> Start discovering</Link>
                    <Link to="/journey" className="btn btn-sm">Go to My Journey</Link>
                  </div>
                </div>
              ) : (mode !== 'signup' || age) && (
                <>
                  {mode !== 'update' && (
                    <div>
                      <label className="label" htmlFor="em">Email</label>
                      <input id="em" type="email" className="field" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value.trim())} />
                    </div>
                  )}
                  {(mode === 'signup' || mode === 'update' || (mode === 'signin' && !magic)) && (
                    <div>
                      <div className="flex items-baseline justify-between">
                        <label className="label" htmlFor="pw">{mode === 'update' ? 'New password' : 'Password'}</label>
                        {mode === 'signin' && <Link to="/reset" className="text-sm underline">Forgot it?</Link>}
                      </div>
                      <input id="pw" type="password" className="field" required minLength={8} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby={mode !== 'signin' ? 'pw-hint' : undefined} />
                      {mode !== 'signin' && <p id="pw-hint" className="mt-1 text-xs text-muted">At least 8 characters, with letters and numbers.</p>}
                    </div>
                  )}
                  {mode === 'signup' && (
                    <div className="space-y-3">
                      {age === '13-15' && (
                        <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--primary)]" checked={guardian} onChange={(e) => setGuardian(e.target.checked)} /> A parent or guardian knows I’m making a Future Me account.</label>
                      )}
                      <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--primary)]" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> <span>I’ve read the <Link to="/privacy" className="underline" target="_blank">privacy page</Link> and <Link to="/terms" className="underline" target="_blank">terms</Link>.</span></label>
                    </div>
                  )}
                  {error && <p role="alert" className="rounded-xl border-2 border-accent bg-accent/10 p-3 text-sm font-medium">{error}</p>}
                  <button type="submit" className="btn btn-primary w-full" disabled={busy || (mode !== 'update' && !email)}>
                    {busy ? <Loader2 size={18} className="animate-spin" aria-hidden /> : mode === 'reset' ? <Mail size={18} aria-hidden /> : <KeyRound size={18} aria-hidden />}
                    {mode === 'signin' ? (magic ? 'Email me a sign-in link' : 'Sign in') : mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Save new password'}
                  </button>
                  {mode === 'signin' && (
                    <button type="button" className="btn btn-ghost btn-sm w-full" onClick={() => setMagic((m) => !m)}>{magic ? 'Use a password instead' : 'Sign in with an email link instead'}</button>
                  )}
                </>
              )}

              <p className="border-t-2 border-ink/10 pt-4 text-center text-sm text-muted">
                {mode === 'signin' && <>New here? <Link to="/signup" className="font-semibold text-ink underline">Create a free account</Link></>}
                {mode === 'signup' && <>Already have one? <Link to="/signin" className="font-semibold text-ink underline">Sign in</Link></>}
                {(mode === 'reset' || mode === 'update') && <Link to="/signin" className="font-semibold text-ink underline">Back to sign in</Link>}
              </p>
            </form>
          )}
        </motion.div>
      </section>
    </Page>
  )
}
