# Indian Elite — Garena Free Fire India site

Static multi-page site in `site/`, built from `src/` (CSS/JS) plus Supabase. Hosted on Vercel or Netlify.
Owner email: **indianelite08@gmail.com**. Branding is **INDIAN ELITE** only.

## Palette (4 colours only, plus green for live/success)
- Black `#050505` (surfaces; `#0B0B0B`, `#120607` red-tinted and `#0D0E10` silver-tinted for alternate sections).
- Red `#E10600` - every button, one colour site-wide.
- Silver `#C7CCD1` - lines, secondary text, secondary buttons.
- White `#F5F1E8` - text.
Each page sets `data-pg` on `<body>`; `src/css/brand.css` gives each page a lead accent (red: home, tournaments, register,
results, dream; silver: squads, awards, community, rules, terms, privacy; white: shop, gallery, player). Buttons never change.

## Edit and build
- CSS/JS: edit files in `src/`, then run `npm install` (once) and `npm run build`.
- HTML lives in `site/`; the build stamps asset hashes, `ie-v`, `sw.js` and `version.json`.
- If you patch `site/assets` directly, mirror the same change in `src/` so the next build keeps it.
- Tests: `npm test` (node + jsdom) and `npm test:browser` (needs Chrome).

## Supabase / admin
- Run `supabase/00-ALL-IN-ONE.sql` once in the Supabase SQL editor (safe to re-run).
- Create the owner user `indianelite08@gmail.com` in Supabase Auth, then open `/control-room`.
- Site content (squads, tournaments, links, shop, banners) is read live from Supabase, not from the HTML.
- Optional Vercel env vars: `SUPABASE_URL`, `SUPABASE_KEY`, `YOUTUBE_API_KEY`, `BUILD_HOOK_URL`.
  `SUPABASE_SERVICE_KEY` and `ANTHROPIC_API_KEY` are not used.
- Push notifications need `VAPID_PUBLIC`, `VAPID_PRIVATE`, `VAPID_SUBJECT`; iPhone push only works
  after adding the site to the Home Screen.

## Contact details used on the site
- Email: indianelite08@gmail.com
- WhatsApp: +91 90649 77097 (`https://wa.me/919064977097`)
- Technical support WhatsApp: +91 62637 71810 (`https://wa.me/916263771810`)
- Instagram: https://www.instagram.com/indianelite.in/
- YouTube: https://www.youtube.com/@indianelite_in

Discord and Kick are not used as site-wide links; where a Discord invite is present in saved site
data it is used only for that link. Do not add invented Discord/Kick links.

## Payments and orders
Jersey orders are paid by UPI. The buyer enters the UTR; the organiser compares it with the UPI app
before confirming payment. Delivery time, returns/replacements and availability are confirmed by
the Indian Elite team, not promised on the site.

## Deploy
Deploy the `site/` directory. `robots.txt`, `sitemap.xml`, `_headers` and `_redirects` are included.
After changing the domain, update the canonical links and `sitemap.xml` (or run
`sh tools/set-domain.sh https://your-domain.in` where available).

## Control Room access
The sign-in now asks the database (`reg_admin_ping`) whether the account is in `site_owners`. A fan who signed up on the
public site is signed out of the Control Room immediately. Add owners only with `insert into public.site_owners`.
In Supabase > Authentication, keep "Confirm email" ON.

## Player photos
`node tools/export-player-photos.mjs` moves photos stored inside the database into `site/img` and writes
`supabase/replace-player-photos.sql` (run it once in the SQL editor).
