# Future Me

A free career-discovery site for school students: a scenario-based quiz, 192 careers, 48 hands-on "Try it" missions, country-aware roadmaps (India, US, UK, UAE), and a personal journey dashboard with an AI companion.

Made by Zayan and Yuvaan · Instagram [@x.Future_Me.x](https://instagram.com/x.Future_Me.x) · y.future.x.me.y@gmail.com

## Run locally

```bash
npm install
npm run dev
```

## Deploy (Vercel)

Import this repository in Vercel. It detects Vite (build `npm run build`, output `dist`). `vercel.json` already rewrites every route to the app, so pages work when opened directly or refreshed.

No environment variables are required: the app falls back to the project's public Supabase URL and publishable key. To point at another Supabase project, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` (see `.env.example`).

After the first deploy:

1. **Supabase → Authentication → URL Configuration:** set the Site URL to your domain and add `https://your-domain/**` as a Redirect URL (needed for sign-up confirmation and password-reset emails).
2. **Supabase → Edge Functions → Secrets:** add `ANTHROPIC_API_KEY` to turn on the AI companion. Optionally add `ALLOWED_ORIGINS=https://your-domain`.
3. Regenerate the sitemap with your domain and push: `node scripts/gen-sitemap.mjs https://your-domain`

## Project layout

- `src/pages` — routes (Landing, Discover, Profile, Explorer, Career, Compare, Try it, Journey, Stories, About, Auth, Legal)
- `src/data` — careers, categories, roadmaps, quiz questions and scoring, salary sources
- `src/missions` — mission engine and the 48 missions
- `supabase/functions/companion` — the AI companion Edge Function
- `scripts` — data checks and sitemap generator

## Notes

- Under-13s use the site as guests; nothing they do leaves their device.
- Salary figures are estimates; sources and dates are shown on each career page.
- Sounds from Mixkit.
