import { actions, CURRENCY_OF, useStore, type CountryCode, type Currency } from '../lib/store'
import { Globe2 } from 'lucide-react'

export const COUNTRIES: { code: CountryCode; name: string; short: string }[] = [
  { code: 'IN', name: 'India', short: 'IN' },
  { code: 'US', name: 'United States', short: 'US' },
  { code: 'GB', name: 'United Kingdom', short: 'UK' },
  { code: 'AE', name: 'UAE / Gulf', short: 'UAE' },
]
export const CURRENCIES: Currency[] = ['INR', 'USD', 'GBP', 'AED']

export default function CountryPicker({ compact }: { compact?: boolean }) {
  const country = useStore((s) => s.settings.country)
  const currency = useStore((s) => s.settings.currency)
  if (compact) {
    return (
      <label className="flex items-center gap-1 rounded-xl px-2 hover:bg-soft">
        <Globe2 size={16} aria-hidden />
        <span className="sr-only">Your country</span>
        <select value={country} onChange={(e) => { const c = e.target.value as CountryCode; actions.setSettings({ country: c, currency: CURRENCY_OF[c] }) }}
          className="h-10 bg-transparent font-grotesk text-sm font-semibold outline-none">
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.short}</option>)}
        </select>
      </label>
    )
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="block">
        <span className="label">Country</span>
        <select className="field" value={country} onChange={(e) => { const c = e.target.value as CountryCode; actions.setSettings({ country: c, currency: CURRENCY_OF[c] }) }}>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="label">Currency</span>
        <select className="field" value={currency} onChange={(e) => actions.setSettings({ currency: e.target.value as Currency })}>
          {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
    </div>
  )
}
