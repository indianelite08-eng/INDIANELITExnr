# Indian Elite — Garena Free Fire India site

Static multi-page site in `site/`, built from `src/` (CSS/JS) plus Supabase. Hosted on Vercel or Netlify.
Owner email: **indianelite08@gmail.com**. Branding is **INDIAN ELITE** only.

## Palette
- Red `#FF0000` — primary actions.
- Gold `#EED59A` — accent only (headlines, labels, prices, hairlines).
- Dark `#050505` / `#0B0B0B` — surfaces.
- Warm white `#F5F1E8` — text.

`src/css/brand.css` is loaded last and enforces this palette. `src/js/themes.js` keeps the
`logo` theme and sets the browser theme colour to `#050505`.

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