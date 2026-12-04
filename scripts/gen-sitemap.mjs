// Builds public/sitemap.xml and robots.txt from the content files. Run: node scripts/gen-sitemap.mjs [https://your-domain]
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
const root = new URL('..', import.meta.url).pathname
const site = (process.argv[2] ?? process.env.SITE_URL ?? 'https://future-me.vercel.app').replace(/\/$/, '')
const read = (d) => readdirSync(root + d).filter((f) => f.endsWith('.ts') && f !== 'index.ts' && f !== 'helpers.ts').map((f) => readFileSync(root + d + f, 'utf8')).join('\n')
const uniq = (a) => [...new Set(a)]
const careers = uniq([...read('src/data/careers/').matchAll(/slug: '([^']+)'/g)].map((m) => m[1]))
const cats = uniq([...readFileSync(root + 'src/data/categories.ts', 'utf8').matchAll(/\{ id: '([^']+)'/g)].map((m) => m[1]))
const missions = uniq([...read('src/missions/content/').matchAll(/id: '([^']+)', category:/g)].map((m) => m[1]))
const pages = ['/', '/discover', '/careers', '/try', '/compare', '/stories', '/about', '/privacy', '/terms']
const urls = [...pages, ...cats.map((c) => `/careers/c/${c}`), ...careers.map((c) => `/careers/${c}`), ...missions.map((m) => `/try/${m}`)]
const today = new Date().toISOString().slice(0, 10)
writeFileSync(root + 'public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`)
writeFileSync(root + 'public/robots.txt', `User-agent: *\nAllow: /\nDisallow: /journey/\nDisallow: /profile\nDisallow: /signin\nDisallow: /signup\nDisallow: /reset\nDisallow: /update-password\n\nSitemap: ${site}/sitemap.xml\n`)
console.log(`sitemap: ${urls.length} urls (${careers.length} careers, ${cats.length} categories, ${missions.length} missions)`)
