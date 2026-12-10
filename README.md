# Indian Elite — Free Fire tournament site

Static multi-page site (built from `src/` into `site/`) + Supabase (database, auth, storage) + one small deploy API. Hosted on Vercel (or Netlify). Owner / admin email: **babitabansal386@gmail.com**.

## 1. Set up — which SQL to run
Supabase → SQL Editor. Every file is safe to re-run.

| Your situation | Run |
|---|---|
| **Already live (v86 or older)** | `supabase/02-v87-update.sql`, then `supabase/03-v88-update.sql` |
| **Brand-new Supabase project** | `01-base.sql`, then `02-v87-update.sql`, then `03-v88-update.sql` |

- The owner email is already set to babitabansal386@gmail.com inside both files. Sign up / sign in with that email (keep "Confirm email" ON in Authentication → Email).
- **Nightly backup:** Supabase → Database → Extensions → enable **pg_cron**, then re-run `02-v87-update.sql`. It schedules a backup at 03:00 IST (21:30 UTC) and keeps the newest 30. Without pg_cron everything else works; use "Back up now" in Control Room → Backups.
- Elite Pass and Elite AI were removed from the site. Their old tables (if you had them) are left untouched in your database; nothing needs deleting.
- Vercel env vars (all optional now): `BUILD_HOOK_URL`, `NETLIFY_TOKEN`, `NETLIFY_SITE_ID` (deploy button), `SUPABASE_URL`, `SUPABASE_KEY`, `YOUTUBE_API_KEY` (song search, see v92). `SUPABASE_SERVICE_KEY` and `ANTHROPIC_API_KEY` are no longer used.
- Open `/control-room`, sign in, check **Health & security**.

## 2. Build and test
`npm install` (once) → `npm run build` → `npm test` → deploy `site/`. Edit only files in `src/` (never `site/assets`). The build also writes `site/sitemap.xml`. After a domain change: `sh tools/set-domain.sh https://your-domain.in`.

## 3. Tournament flow (v87)
1. Control Room → **Tournaments** (create, slots, type). 2. Players register on `register.html`. 3. **Desk · verify & rooms** is the one place to approve: tabs Needs verify / Waitlist / Verified / Send room ID / Rejected; one-tap Verify, Approve, Waitlist, Reject, bulk select, keys **J/K** move, **V** verify, **A** approve, **X** reject; duplicate in-game IDs are flagged. 4. **Groups, room ID & results** builds groups and room IDs. 5. Desk → *Send room ID*: one tap opens WhatsApp (works on iPhone) with the message ready for the captain; a tick remembers who was sent. Players can also see their Room ID on the site.

## 4. Version history
### v92 - search any song by name, plays straight from YouTube (on top of v91)
No SQL changes. Run `npm run build` after editing `src/`. New files: `api/yt-search.js`, `api/_lib/ytsearch.js`, `tests/ytsearch.test.mjs`.
- **No link needed.** In the island's full player (and on `/player.html`) type a song or artist name. Results (thumbnail, title, channel, length) appear as you type; tap one to play, tap **+** to add it to the queue, or press **Enter / Play** to play the top match straight away. Pasting a YouTube link or playlist still works.
- **Suggestions:** tappable chips (your last searches, or Bollywood hits / Punjabi hits / Arijit Singh / Free Fire BGM / Lofi beats / Gaming music before you have any). Recent searches are remembered on the device.
- **Smart fallback:** a search result plays with the next 3 matches kept in reserve; if a video's owner blocks embedding, the player quietly tries the next match instead of skipping the song.
- **How search works:** `/api/yt-search?q=...` is a small Vercel function (same origin, so the strict CSP is unchanged). Playback still uses the official YouTube embed; nothing is downloaded. Results are cached for an hour at the edge, hour-long mixes are ranked below normal songs, and it is rate limited per visitor.
- **Optional but recommended: `YOUTUBE_API_KEY`** (Vercel env var, free from Google Cloud -> YouTube Data API v3). With it, search uses the official API (about 100 uncached searches a day on the free quota, repeated searches are cached). Without it, the function uses YouTube's public web search, which needs no key but can occasionally be blocked from a server; if search is ever unavailable the player says so and link pasting keeps working.
- Service worker cache label is now `ie-v92`.

### v91 - one centred island, no floating buttons (on top of v90)
No SQL changes. Run `npm run build` after editing `src/`. New file: `src/css/nofloat.css` (loaded last on every public page).
- **No floating buttons.** Hidden on every public page: WhatsApp / tech-support bubbles, round colour button, motion bolt, back-to-top, Quick find, Share button, and the old bottom-corner pills. They are hidden, not deleted, so code that clicks them (Share from the menu, Quick find) still works. Kept on purpose: the phone bottom tab bar and the shop cart button (it only appears when a sale item is in the cart). The Control Room is untouched.
- **One centred island group** (`#ie-isl`) on PC and phone, just under the header so it never covers the logo or the menu. The status pill (next tournament / live / room ID) and the music island sit side by side as a pair that is centred as a whole; the music island alone is exactly centred. While the music island shows its title, expanded card or full player, the status pill steps aside so the player is dead centre. The status panel opens centred under the group. The group fades out while a menu is open.
- **Music island is always there** (no more round music button): compact artwork + live bars -> peek (title) -> expanded card -> full "Now playing" sheet. The full sheet drops from the island on PC, and is a bottom sheet under the island on phones, with a dimmed backdrop (tap outside to close).
- **Better music system:** seek by dragging the wave in the island card too (not only in the full sheet); Space plays / pauses and the arrow keys seek 5 s while the player is open; lock-screen / headset controls now also show the position scrubber; if a thumbnail cannot load the island falls back to the note icon; the colour theme switch now lives in the full player sheet (palette button), since the floating colour button is gone.
- `?player=0` still hides the music island on a device; `?v90=0` still switches the motion layer off (the bolt button is gone).
- Service worker cache label is now `ie-v91`.

### v90 - premium motion layer (on top of v88 + LastWave)
No SQL changes. Run `npm run build` after editing `src/`. New files: `src/js/v90.js`, `src/css/v90.css` (loaded on every public page after the LastWave layer; nothing from v88 was removed).
- **Cards:** 3D tilt toward the cursor, 6px lift, brand-colour glow, press-scale (mouse; touch gets press-scale only).
- **Buttons:** quick shine sweep (hover, focus, tap), magnetic pull (smoothed in requestAnimationFrame), press-scale on every button.
- **Cursor spotlight** glow that follows the mouse (desktop only).
- **Hero parallax:** background layers drift slower than the content (home hero glow + grid + visual, squads hero art); the big "ELITE" ghost text keeps its existing parallax.
- **Headlines:** inner-page titles reveal word by word through a mask, 60ms apart. (The home headline already did this.)
- **Numbers:** count-up on inner-page stat counters (squads etc.); a live badge pings; the header logo pops in and the header logo shrinks slightly after you scroll.
- **Menu:** the dropdown / mobile menu opens with a smooth clip-path reveal. **Toast:** springy pop.
- **Stagger:** cards in re-rendered tab panels arrive 60ms apart.
- **Motion toggle:** round bolt button (bottom-left above the music button). `?v90=0` in any address turns the layer off on that device, `?v90=1` back on. It also switches off by itself for "reduce motion" and the site's animations-off / low-end mode; in low-end (lite) mode tilt, spotlight and parallax stay off.
- Only transform, opacity and the individual `translate` / `scale` properties are animated (the glow is a small box-shadow change on the one hovered card). will-change is set only while something is moving, then removed.
- Service worker cache label is now `ie-v90`.

### v88 + LastWave theme and floating island player (added on top of the LastWave motion / Elite Player release)
No SQL changes. Run `npm run build` after editing `src/`. New files: `src/js/miniplayer.js`, `src/css/miniplayer.css` (named so they never clash with the Elite Player page files).
- **LastWave colour theme** — third look, lime `#c6f100` on deep teal (the LastWave app logo colours). Pick it in the home-page Theme panel, or tap the round colour button (bottom right), which now cycles Default → Blue → LastWave. Saved per device (`ie_accent`). Files: `themes.js`, last block of `ui.css`.
- **Floating island player** on every public page except the Control Room and `/player.html`. A round music button (bottom left) opens a black Dynamic-Island / OriginOS-style pill at the top: compact (artwork + live bars) → peek (song title when the track changes) → expanded card (artwork, title, wavy progress, times, previous / play / next). Collapses by itself, on outside tap, Esc or swipe up; tap the artwork for the full queue sheet (add YouTube / YouTube Music links, shuffle, repeat, volume).
  - **It reads the team playlist** (`site/playlist.json`): every track with a `yt` link is added to a visitor's queue once (tracks they remove do not come back). Tracks that only have an audio `src` link stay on the Elite Player page.
  - Page changes stop the audio (separate pages); the player remembers the track and position and resumes on one tap anywhere ("Tap anywhere to resume").
  - Your status Origin Island is untouched: on desktop it sits at the right, the music pill at the top centre; on phones the music pill sits just under the header so the two never overlap.
  - `?player=0` in any address hides the floating player on that device (`?player=1` brings it back). In low-end ("lite") mode the wave is drawn still instead of animated.
- **Background logo:** the blurred logo layer now shows **one** logo, centred (the second bottom-right copy was removed). It still turns slowly and follows the animations-off setting.
- Service worker cache label is now `ie-v88-lw2`.

### v88 + LastWave motion and Elite Player (added on top of v88)
No SQL changes. New files: `src/js/lastwave.js`, `src/css/lastwave.css` (loaded on every public page), `src/js/player.js`, `src/css/player.01.css`, `src/css/player.css`, `site/player.html`, `site/playlist.json`.
- **Liquid glass selector** on every tab row (Tournaments, Register, Fan zone, home tabs, squad tabs): a glass pill glides to the chosen tab with a spring and a small squish. Press the active tab and drag sideways to flick to another.
- **Glass nav hover:** a glass pill follows the item under the pointer in the main menu.
- **Wavy scroll progress** at the top of every page (ripples while you scroll, relaxes flat when still). Replaces the plain home-page bar.
- **Rotating artwork background:** the team logo, blurred, drifts slowly. On the player page it becomes the current cover.
- **Smooth motion:** spring easing, press-squish buttons, staggered page entry on inner pages, spring-in when tab content changes, smoother page transitions.
- It follows the visitor's reduce-motion setting and the site's low-end "animations off" mode (static then). `?lw=0` in any address turns the layer off on that device, `?lw=1` turns it back on. It does not depend on the Control Room "Animations, one by one" switches.
- **Elite Player** (`/player.html`, in the Play menu): LastWave-style Now Playing with a three-wave wavy seekbar (drag or use arrow keys), play/pause, previous/next, shuffle, repeat, volume, queue, lock-screen controls.
  - **Team playlist:** edit `site/playlist.json` (instructions are inside the file). A track needs a title and either `yt` (YouTube link or video id) or `src` (an https link to an audio file you have the right to share).
  - **Visitors** can add their own YouTube or https audio links; they stay on that visitor's device only.
  - YouTube tracks play through YouTube's official embedded player (the video stays visible). The player does not download or extract audio from YouTube, and it does not copy the LastWave app's stream extraction. Videos whose owner blocks embedding will not play.
  - Audio links must be https and the host must allow range requests (any normal host does) so seeking works.
- Service worker cache label is now `ie-v88-lw`.

### v88 — Phase 2: registration, UPI entry fee, tournaments page
**Run:** `supabase/03-v88-update.sql` (after 01 and 02; safe to re-run). New projects: 01 → 02 → 03.
**Features**
- **UPI entry fee.** Control Room → Tournaments → edit: set *Entry fee (₹)*, *Your UPI ID*, payee name and an optional QR picture link. On the last registration step players see the amount, a copy-able UPI ID, a one-tap "Pay with your UPI app" button (phones), your QR if you added one, and must paste the payment reference (UTR). Free tournaments (fee empty) are unchanged.
- **Review screen** before submitting (tournament, type, team, captain, every player and UID); numbered progress steps.
- **Desk** shows each team's amount and UTR (match it with your UPI history) and warns when a paid tournament has no reference.
- **Tournaments page:** "Your registration" strip (status, slot, link to Room ID); cards show the ₹ entry fee, a "Starts in" chip, "Filling fast" at 80% full and a Register button.
**Security**
- The server checks the UTR (10–22 letters/digits), normalises it, and refuses a reference already used by another registration (stops one payment covering many teams). `utr_used()` lets the form check without exposing data.
- Payments are confirmed by you, not by the site: UPI cannot be verified from a website without a payment gateway. Always compare the UTR with your bank/UPI app before pressing Verify.
**Tests:** `node tests/v88.flow.mjs <outdir>`.

### v87 (this release)
**Features**
- **Desk** (admin): fast verify/approve queue, bulk actions, keyboard keys, duplicate-UID warnings, WhatsApp room-ID sender, stale-backup warning.
- **Origin Island**: a small pill at the top of every public page that expands: live event, next countdown, registration open, and your team's status / "Room ID is out" alert. Hide for today; Esc closes; polls the server at most every 4 minutes.
- **Highlights & gallery** (`gallery.html`): photos, YouTube clips, winner posters; filters and lightbox. Managed in Control Room → Gallery & sponsors (uploads are resized to WebP and stored in the `media` bucket).
- **Sponsors strip** on public pages, managed in the same pane (`ie_sponsors`).
- **Share cards**: auto-made hand-drawn "sketch" winner posters and "We are registered for X" squad cards, PNG at 2160×2700 (Ultra 4× on desktop). Registration IDs are not printed on the card.
- **Signups**: "Stay in the loop" card (WhatsApp channel link from `ie_links.wach`, email/WhatsApp number). Control Room → Signups lists, copies, exports CSV.
- **Backups**: download everything as JSON, registrations as CSV, nightly server backups, one-click restore of site content.
- **Squads page** rebuilt: hero, sticky filters, role-coloured cards, progress ring, captain crown, optional photo.
- **One menu**: the menu and quick-search come from a single list; sitemap is generated.
- **Faster on low-end devices**: lite mode switches on automatically for ≤4 GB RAM, ≤4 CPU cores, Data Saver or 2G/3G (visitors can override).
- **Removed**: Elite Pass, Elite AI, unused SQL files and images.

**Security**
- Server strips fake `verified`, `slot`, `status`, `note`, etc. from anything a visitor submits (owner is exempt).
- `reg_id` format and uniqueness enforced; duplicate team names rejected.
- Registration look-ups rate-limited (8 tries / 10 min per ID + IP); room IDs are never returned without the check.
- Verify/approve/slots only via owner-only server functions; slot assignment is locked against races.
- Signup duplicates blocked; media bucket is images-only, 4 MB, owner-only writes.
- Deploy API fixed to ES modules; CSP updated for storage images and YouTube thumbnails.

**SQL:** `supabase/02-v87-update.sql`.

## v86 — code layout, build and tests
**Where to edit.** All CSS/JS now lives in `src/` (readable). `npm run build` minifies it into `site/assets/` and stamps content hashes (`?v=…`) into the HTML, so browsers cache assets forever and refetch only what changed. Never edit `site/assets/` by hand.
- `src/js/` page scripts (`index.06.js` = main home-page logic, `core.js`, `ui.js`, `admin.01.js` …) · `src/css/` styles (`site.css`, `ui.css`, plus numbered per-page parts) · `src/manifest.json` lists the files and the exact cascade order per page. Keep that order: CSS order decides which rule wins.
- After any change: `npm install` (once) → `npm run build` → `npm test` → deploy `site/`.
- The HTML pages are now small (home page 553 KB → 68 KB). They contain no inline scripts.

**Strict CSP.** `script-src` no longer allows `'unsafe-inline'`: injected `<script>` or `onclick=` text cannot run. Do not add inline `<script>` blocks or `on…=` attributes; add a file under `src/js/` and list it in `manifest.json`. (`style-src` still allows inline style attributes.)

**Tests** (`npm test`, ~1 minute): static checks (links, no inline code, CSP rules, asset stamps, page-size budget, SEO tags, redirects, secrets) plus real-browser checks under the real CSP (every page loads with no errors or CSP violations, scroll/theme/PWA/404/redirects, phone layout, hostile player names shown as text, empty registration sends nothing, Control Room gate, service worker never caches the Control Room). Browser tests need Chrome: set `CHROME_PATH` or run `npx playwright-core install chromium`.
