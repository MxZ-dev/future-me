import { useEffect } from 'react'

type Meta = { title: string; description?: string; image?: string; palette?: string }
const SITE = 'Future Me'

function setTag(selector: string, attr: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    const m = selector.match(/\[(name|property)="([^"]+)"\]/)
    if (m) el.setAttribute(m[1]!, m[2]!)
    document.head.appendChild(el)
  }
  el.setAttribute(attr, value)
}

/** Per-route title, description, social preview and page palette. */
export function useMeta({ title, description, image, palette }: Meta) {
  useEffect(() => {
    const full = title === SITE ? `${SITE} — Meet the person you're becoming` : `${title} · ${SITE}`
    document.title = full
    if (description) {
      setTag('meta[name="description"]', 'content', description)
      setTag('meta[property="og:description"]', 'content', description)
    }
    setTag('meta[property="og:title"]', 'content', full)
    setTag('meta[property="og:image"]', 'content', image ?? '/og/default.png')
    setTag('meta[property="og:url"]', 'content', location.href)
    if (palette) {
      document.documentElement.dataset.palette = palette
      const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
      setTag('meta[name="theme-color"]', 'content', bg || '#F4FAFF')
    }
  }, [title, description, image, palette])
}
