import { COUNTRY_CURRENCY, CURRENCY_SYMBOL, FX_PER_USD } from '../data/sources'
import type { CountryCode, Currency } from './store'

/** Converts a salary from the country's own currency into the chosen display currency. */
export function convert(amount: number, country: CountryCode, to: Currency) {
  const from = COUNTRY_CURRENCY[country]
  if (from === to) return amount
  return (amount / FX_PER_USD[from]) * FX_PER_USD[to]
}

/** Short, friendly money: ₹6.5 L, ₹1.2 Cr, $65k, £32k, AED 180k. */
export function money(amount: number, currency: Currency) {
  const sym = CURRENCY_SYMBOL[currency]
  if (currency === 'INR') {
    if (amount >= 1e7) return `${sym}${trim(amount / 1e7)} Cr`
    if (amount >= 1e5) return `${sym}${trim(amount / 1e5)} L`
    return `${sym}${Math.round(amount / 1000)}k`
  }
  if (amount >= 1e6) return `${sym}${trim(amount / 1e6)}M`
  return `${sym}${Math.round(amount / 1000)}k`
}
const trim = (n: number) => (n >= 10 ? Math.round(n).toString() : n.toFixed(1).replace(/\.0$/, ''))

export const salaryText = (amount: number, country: CountryCode, currency: Currency) => money(convert(amount, country, currency), currency)
