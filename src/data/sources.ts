import type { CountryCode } from '../lib/store'

export const CONTENT_UPDATED = '2026-12-03'

export type Source = { label: string; url: string; note: string }

/** Where salary figures come from, per country. Figures are rounded and shown as ranges. */
export const SALARY_SOURCES: Record<CountryCode, Source[]> = {
  US: [
    { label: 'U.S. Bureau of Labor Statistics — Occupational Outlook Handbook', url: 'https://www.bls.gov/ooh/', note: 'Median pay from OEWS May 2024 data; early-career ≈ lowest 10%, experienced ≈ top 10%. BLS has since published May 2025 figures, which run a few percent higher for many jobs.' },
    { label: 'BLS Employment Projections 2024–34', url: 'https://data.bls.gov/projections/occupationProj', note: 'Used for job-demand outlook.' },
  ],
  GB: [
    { label: 'National Careers Service job profiles', url: 'https://nationalcareers.service.gov.uk/explore-careers', note: 'Starter and experienced salary ranges for England.' },
    { label: 'ONS Annual Survey of Hours and Earnings', url: 'https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours', note: 'Used to cross-check typical (median) pay.' },
  ],
  IN: [
    { label: 'AmbitionBox and Naukri salary data', url: 'https://www.ambitionbox.com/salaries', note: 'Self-reported salaries; treat as estimates. Pay varies widely between cities, employers and public vs private sector.' },
    { label: '7th Central Pay Commission pay matrix', url: 'https://doe.gov.in/', note: 'Used for government and public-sector roles.' },
  ],
  AE: [
    { label: 'Hays GCC Salary Guide', url: 'https://www.hays.ae/salary-guide', note: 'Salary guide for the UAE and Gulf; estimates, usually tax-free and often excluding housing allowances.' },
    { label: 'Cooper Fitch UAE Salary Guide', url: 'https://www.cooperfitch.ae/salary-guide/', note: 'Cross-check for professional roles; figures are estimates.' },
  ],
}

export const CURRENCY_SYMBOL = { INR: '₹', USD: '$', GBP: '£', AED: 'AED ' } as const

/** Approximate FX (Dec 2026, rounded) — only used when a user chooses a currency different from their country. */
export const FX_PER_USD = { USD: 1, INR: 88, GBP: 0.76, AED: 3.67 } as const
export const COUNTRY_CURRENCY = { IN: 'INR', US: 'USD', GB: 'GBP', AE: 'AED' } as const
