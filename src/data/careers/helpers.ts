/** Rupees from lakhs (1 lakh = 100,000). */
export const L = (lakhs: number) => Math.round(lakhs * 100_000)
/** Thousands. */
export const K = (k: number) => Math.round(k * 1000)
/** Trait levels 1–5: writing, research, people, creativity, numbers, hands-on. */
export const t = (writing: number, research: number, people: number, creativity: number, numbers: number, handsOn: number) =>
  ({ writing, research, people, creativity, numbers, handsOn })
