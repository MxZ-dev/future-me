/** "UX Researcher" -> "UX researcher": lower-case, but leave initialisms alone. */
export const lowerName = (s: string) => s.split(' ').map((w) => (/^[A-Z&/]{2,}$/.test(w) ? w : w.toLowerCase())).join(' ')
export const an = (s: string) => `${/^[aeiou]/i.test(s) && !/^(uni|ux)/i.test(s) ? 'an' : 'a'} ${s}`
