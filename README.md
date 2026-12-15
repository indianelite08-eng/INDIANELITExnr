# Indian Elite — Free Fire tournament site

Static multi-page site (built from `src/` into `site/`) + Supabase (database, auth, storage) + one small deploy API. Hosted on Vercel (or Netlify). Owner / admin email: **indianelite08@gmail.com**.

## 1. Set up
Supabase -> SQL Editor -> run **`supabase/00-ALL-IN-ONE.sql`** once (safe to re-run). It is the only SQL file you need.

- Owner email is set to indianelite08@gmail.com inside the file. Create that user in Supabase -> Authentication -> Users -> Add user (tick Auto Confirm), then sign in at `/control-room`.
- **Nightly backup:** Supabase -> Database -> Extensions -> enable **pg_cron**, then re-run `00-ALL-IN-ONE.sql`. Without pg_cron use "Back up now" in Control Room -> Backups.
- Vercel env vars (all optional now): `BUILD_HOOK_URL`, `NETLIFY_TOKEN`, `NETLIFY_SITE_ID` (deploy button), `SUPABASE_URL`, `SUPABASE_KEY`. `SUPABASE_SERVICE_KEY` and `ANTHROPIC_API_KEY` are no longer used.
- Open `/control-room`, sign in, check **Health & security**.

### One-time setup for the new features (v92)
| What | Where | How |
|---|---|---|
| **Jersey shop (UPI)** | Supabase SQL | `00-ALL-IN-ONE.sql` already includes it (or run `supabase/04-shop.sql` alone). Then Control Room -> **Jersey shop & orders** -> *Shop settings*: enter your **UPI ID**, name, delivery charge, jersey photos and sizes -> Save. Live at once. |
| **Song search (YouTube)** | Vercel env var | `YOUTUBE_API_KEY`. Google Cloud Console -> new project -> enable **YouTube Data API v3** -> Credentials -> API key. Free quota is about 100 searches a day; results are cached at the edge for a day. Redeploy after adding it. |
| **Publish button ("BUILD_HOOK_URL")** | Vercel | Project -> Settings -> Git -> **Deploy Hooks** -> create one -> copy the URL -> Settings -> Environment Variables -> add `BUILD_HOOK_URL` -> Redeploy. Optional: `VERCEL_TOKEN` + `VERCEL_PROJECT_ID` to show deploy status. |

**Orders:** buyer pays by UPI and enters the UTR -> order shows under *Check payment* -> compare the UTR with your UPI app -> **Confirm payment** -> **Mark shipped** (courier + tracking) -> **Delivered**. WhatsApp buttons open a ready message. Export CSV any time.

**Why some things updated and some did not (fixed):** every build now stamps a build id into `version.json`, every page and `sw.js`. Open tabs notice a new release by themselves and show a *Reload* bar; you never edit `?v=` or the service-worker version by hand. Content saved in the Control Room (squads, tournaments, links, shop) is read live from Supabase, never from the page. The Squads page refreshes by itself every 45 s. Code and image changes still need `npm run build` and a deploy. If you replace a photo, give it a new file name (images are cached for a year).

**Music:** the Elite Island (every page) and the Elite Player page share one queue. Leave the player page and the YouTube song carries on in the Island at the same second; open the player page and the Island's song comes back. Browsers need one tap to resume sound on a new page. Files added from your own device only play on the player page. Motion: add `?v92=0` to switch the new scroll animations off on a device (still controlled by Control Room -> Animations).

## 2. Build and test
`npm install` (once) → `npm run build` → `npm test` → deploy `site/`. Edit only files in `src/` (never `site/assets`). The build also writes `site/sitemap.xml`. After a domain change: `sh tools/set-domain.sh https://your-domain.in`.

## 3. Tournament flow (v87)
1. Control Room → **Tournaments** (create, slots, type). 2. Players register on `register.html`. 3. **Desk · verify & rooms** is the one place to approve: tabs Needs verify / Waitlist / Verified / Send room ID / Rejected; one-tap Verify, Approve, Waitlist, Reject, bulk select, keys **J/K** move, **V** verify, **A** approve, **X** reject; duplicate in-game IDs are flagged. 4. **Groups, room ID & results** builds groups and room IDs. 5. Desk → *Send room ID*: one tap opens WhatsApp (works on iPhone) with the message ready for the captain; a tick remembers who was sent. Players can also see their Room ID on the site.

## 4. Version history

### v3.3
- **CSS** is now `src/css/base.css` + `src/css/layers.css` (the old 16 stacked override files, in the same cascade order) + one file per page. Edit `layers.css`; the Control Room keeps its own CSS.
- **Island**: fixed the overlay that swallowed taps; sound-effect chips (Bass boost, Deep bass, Hall, 8D, Cinematic, Clear) work on the two built-in theme songs; the song resumes where it was after a page change. `sw.js` no longer touches audio or Range requests (this broke seeking).
- **Second theme song** `site/audio/anthem.mp3` (Elite Anthem) next to the classic `theme.mp3`.
- **Tournaments**: ended tournaments get a flame-tinted poster, a Results tab (podium, trophy, downloadable certificates, optional results image) and no register/ask buttons. Glacial Wars and Diwali Warzone are built in as ended fallbacks (`BUILTIN` in `tournaments.02.js` and `results.02.js`). The Control Room "Winner & result" card has third place and a PNG/JPG results image.
- **Squads page** rebuilt (tabs, roster cards / list, open slots). Home shows 2 squads. Managers: Aryan (Head Manager), Krishna (Manager).
- **Home**: two-column desktop hero, scroll story (`#story`), no tournament showcase, no wavy bar.
- **Offline page** (`offline.html`), per-page share images (`img/og-*.jpg`), 44px footer links and FAQ questions.
- Removed unused `island.js`, `miniplayer.js`, `v1.js`, `miniplayer.css` and the old stacked CSS files.

### v5 - animated INDIAN ELITE opening (on top of v4)
Run `npm run build`, deploy. No SQL changes. New files: `src/js/intro.js`, `src/css/intro.css` (added to every public page; not the Control Room or the 404 page).
- When the site opens, an animated **INDIAN ELITE** wordmark (letters rise in one by one, a floating glass slab, orange glow, tricolour line) plays instead of the logo, then fades into the page. About 3 seconds; tap or any key skips it.
- Plays once per browser session. If the site reloads itself for a new release, it plays again. Off for good on a device: add `?intro=0` to any address (`?intro=1` turns it back on). With "reduce motion" on, the wordmark just appears for a second.
- New browser test checks it plays once, shows text (no logo image) and can be skipped.

### v3.2 - Elite Island as liquid glass (OpenPixel-style), copy button fixed
Run `npm run build`, deploy. No SQL changes. New file: `src/css/island-glass.css` (loaded after `flame.css`).
- The pixel-art island is replaced by a black **liquid-glass capsule**: blurs only what is behind it, thin edge shine, a colour wash that drifts while music plays, spring open/close, round glass buttons. Original CSS inspired by the look of the OpenPixel notch; no OpenPixel code or assets are used (its source licence does not allow reuse).
- **Copy buttons** (room ID / password): no more pop-up `prompt()`, which many Android browsers block. Now: clipboard API, then a hidden-field fallback, then the button says *Hold to copy*. The label returns after 1.6 s.
- The yellow room dot is now off-white (no yellow left in the island).

### v3.0 - flame palette, menu on the right, pixel-art Elite Island
Run `npm run build`, deploy. No SQL changes. New files: `src/css/flame.css` (loaded last on every public page), `site/fonts/press-start-2p-latin-400-normal.woff2` (pixel font, OFL licence, served from your own site).
- **New colour palette** from the black / maroon / flame kit art: charcoal black `#0b0b0a`, maroon `#7a1c1c`, flame `#e0552f`, ember `#f08a5e`, off-white stripe `#f4e6e0`. Every saffron/orange in `src/css`, `src/js` and the HTML was replaced; the palette variables are at the top of `flame.css`. Images (logo, jersey photos) are not recoloured.
- **Menu button on the right** of the header (after Register team). Desktop panel opens from the right edge; phones keep the full-width panel.
- **Elite Island: pixel art.** Stepped corners, Press Start 2P text, square buttons, segmented seek bar, stepped animation. It stays pinned in the header lane while you scroll, and its idle pill now says ELITE.
- **No "Show details" buttons:** every home section is fully shown (`FOLD=[]` in `src/js/ui.js`).
- **Kit section:** the yellow scrolling strip is gone; on phones the grid, size chips, buy box and Front / Back / Flat / 3D / 4D / AR buttons no longer run off the screen.
### v2.9 (site clean-up)
Better titles and descriptions on every page, a 404 description, admin favicon, one footer on every page (current year, tel and email links, privacy/terms), phone numbers and emails turn into links automatically, online/offline messages, buttons outside forms set to type=button, JPEGs recompressed, a 96px header icon, Elite Player no longer wider than a phone, old home link row removed.
### v2.5 (built on v1.9)
- Only changes on top of 1.9: theme song (`site/audio/theme.mp3`, first track in the island), the Elite Island from v2.4 (in the header lane, never overlaps; hidden on the Elite Player page, which plays through the same engine), ONE menu: a single header button opens a glass panel with every group (Compete, Team, Play, Shop, Join) as a horizontal row, Home first. The old dropdown menus and the three-line menu are hidden, motion always on (lite mode and the animations switch are gone), pages reload by themselves on a new release unless a song is playing, one colour look only, merch turned off (jersey store at /shop.html stays).
### v1 - one island (on top of v99)
Run `npm run build`, deploy. No SQL changes. New files: `src/js/v1.js`, `src/css/v1.css` (loaded after v99; island.js and miniplayer.js are untouched).
- **One capsule:** the status pill (live / next tournament / Room ID / your team) and the music island are joined into a single island in the header lane: same height, no gap, one soft seam.
- **One open surface:** opening the status panel closes the music card, and opening the music card closes the status panel, so two cards never overlap.
- **Smart priority:** while music plays and nothing urgent is happening, the status side shrinks to its dot (hover, focus or tap brings the text back). A live match, a Room ID alert or a new Room ID ping shows the full status again.
- Off switch for a device: add `?one=0` to any address (`?one=1` back on). v99 gestures (press and hold, swipe) and `?lane=0` / `?player=0` still work.
- **Room ID push notifications (off until you set the keys):** a team that registered on the device sees **Get Room ID alerts** in the status island; tapping it subscribes that browser (`src/js/push.js`, `push_subscribe` in the database, push handler in `sw.js`). Control Room > Live & shop > **Notifications** sends a message to every subscribed team (`api/push.js`, `api/_lib/push.js`, `src/js/admin.notify.js`); dead subscriptions are removed automatically. One-time setup: run `npx web-push generate-vapid-keys`, add `VAPID_PUBLIC`, `VAPID_PRIVATE`, `VAPID_SUBJECT` (e.g. `mailto:indianelite08@gmail.com`) to the host's environment variables, run `00-ALL-IN-ONE.sql` once, run `npm install` (new dependency `web-push`) and redeploy. iPhone only supports push for sites added to the Home Screen. Not tested end to end here (needs your keys); the API, SQL privacy and service worker are covered by `tests/push.test.mjs`.
- New browser test checks the joined group and the one-open-at-a-time rule.
- **Team songs (Control Room > Live & shop > Team songs):** add, reorder and remove the team's YouTube songs without a build or deploy. Saved in `site_data` key `ie_playlist` (new file `src/js/admin.songs.js`); the Elite Island and `/player.html` read it together with the old `/playlist.json` (Control Room songs first, duplicates dropped). Live within about a minute.
- **Live "Only N left":** the shop page re-reads the pieces left every 30 s (tab visible, no sheet open) and redraws only if a number changed.
- **Tests:** the `hostile player names` browser test was stale (it swapped a demo name, "IE.Deku", that the home page no longer ships, so the page load hung). It now skips with a clear reason; the test harness no longer reuses old length headers. Full run: 36 pass, 0 fail, 1 skipped.
- **Security check (no change needed):** all 11 tables in `00-ALL-IN-ONE.sql` have row level security; visitors can only read `site_data` / `standings` and insert into `entries` / `analytics_events`; everything else goes through named functions. The Supabase key in the JS files is the publishable (public by design) key.
- New browser test checks the joined group and the one-open-at-a-time rule.

### v98 - Publish now rebuilt, limited edition jerseys, player tools removed (on top of v97)
Run `npm run build`, deploy. Then run `supabase/00-ALL-IN-ONE.sql` once (adds the limited-pieces check; safe to re-run).
- **Publish now (Control Room > Publish & sync):** now works on any host. Step 1 always succeeds: it stamps `ie_published` in the database, so every open page refreshes with your saved content within about 20 seconds. Step 2 rebuilds the host copy if a Deploy Hook (`BUILD_HOOK_URL`) is set, or, new, if `VERCEL_TOKEN` + `VERCEL_PROJECT_ID` are set (it redeploys the latest production build). If neither is set you get a plain "rebuild not connected (optional)" note, not an error. The result of each step is shown on the page.
- **Limited edition jerseys:** the same two jerseys already on the site (First White, Second Black), nothing remade. Each shows a "Limited edition" badge and "Only N left" on the home Official kit box and on the shop page. Control Room > Jersey shop: per jersey, tick *Limited edition* and set *Limited pieces* (0 = no limit). The database refuses orders beyond the pieces (new `shop_stock()` and `shop_used()` functions, stock check inside `shop_place_order`). Paid, confirmed, shipped and delivered orders count, plus unpaid orders from the last 24 hours; cancelled or refunded orders free their pieces. The one-time update (marker `ie_mig_v98`) sets both jerseys to 100 pieces: change the numbers in Control Room.
- **Player tools removed:** the whole Elite Tools dialog (name styler, prize split, bracket, points, match time, squad draw, map picker, checklist, K/D, planner, challenger card, shortcuts), its buttons, menu strip, `T` and `?` shortcuts, and its Control Room options are gone. Game plan, Role quiz and Maps stay.

### v95 - bug-fix pass on v94 (no new SQL needed; re-run `00-ALL-IN-ONE.sql` is now safe)
Run `npm run build`, deploy. Optional: re-run `supabase/00-ALL-IN-ONE.sql` (it now only applies the v93 shop update once).
- **Shop prices:** re-running the SQL used to reset every shop item price to Rs 600 and wipe your delivery setting. The v93 update now runs once (marker row `ie_mig_v93` in `site_data`), so prices you set in the Control Room stay.
- **Sitemap:** `npm run build` wrote `__SITE_URL__` into `sitemap.xml`. It now takes the domain from the home page canonical link.
- **Control Room help text:** messages told you to run SQL files that no longer exist (`setup.sql`, `rooms.sql`, `ledger.sql`, `registration.sql`, `community.sql`, `RUN-THIS-ONE.sql`, `02-v87-update.sql`). They now all point to `00-ALL-IN-ONE.sql`. The Health check no longer probes a table (`lobby_ledger`) that does not exist.
- **Offline banner:** every page created the "You are offline" banner twice (duplicate id). Now once.
- **Accessibility:** the status pill button now has a label.
- **Tests:** shop, player and gallery pages are now in the real-browser test; new checks for the sitemap, the offline banner and SQL file names.

### v94 - fixed UPI amount, menu fix, black theme, Elite HQ redesign, motion rules
Run `npm run build`. No SQL changes.
- **Payment:** the QR and "Pay with UPI app" link carry the order amount (`am` + `mam`) and order code, so the buyer pays the fixed order total. The old static PhonePe image (no amount) is no longer shown. 
- **Menu:** `overflow-x:hidden` on html/body (Dream, Trophy room, Player) broke the sticky header; fixed with `overflow-x:clip`. Desktop dropdown now shows from 900px.
- **Black theme:** `src/css/black.css`. **Songs for everyone:** `node tools/add-song.mjs <youtube link> "Title" "Artist"` then build + deploy.
- **Elite HQ:** `src/css/admin.v94.css` - black redesign, accent rail, glass top bar (no personalise option).
- **Payment gate:** an order exists only once it is saved in the database; nothing is prepared or shipped until you press Confirm payment (a prompt makes you check the exact amount + UTR in your UPI app). Revenue counts confirmed orders only.
- **Live sync:** anything saved in the Control Room reaches open site pages within ~20 s (page refreshes itself, or shows a Refresh bar if the visitor is typing / in shop or register).
- **Motion (`src/css/motion94.css`):** buttons 0.15s background-color, primary dims to 88%; page content fades in with blur-clear (text also slides up, buttons/chips/cards fade only) in 0.4s; all off under prefers-reduced-motion.

### v93 - UPI scanner, free delivery, calmer Control Room (on top of v92)
Run `npm run build`, then run `supabase/00-ALL-IN-ONE.sql` once (adds a small update: jersey price 600, delivery 0, UPI ID filled in).
- **Payment:** UPI ID `7827488064-u0ff@axl` is the default. The shop payment step shows the PhonePe scanner (`site/img/upi-qr.jpg`), the UPI ID with a Copy button, and a "Pay with your UPI app" button on phones. If you later change the UPI ID in Control Room -> Jersey shop, a fresh QR is generated for the new ID automatically.
- **Jersey:** price is Rs 600 for both jerseys. Delivery is always free (shop page, cart, home kit section, and the database no longer adds a delivery charge).
- **Control Room redesign:** new `src/css/admin.v93.css`, loaded last. No borders, rules or divider lines: soft filled surfaces, rounded cards, filled tabs and chips, spaced table rows, floating sidebar, calmer login. Works in every colour theme and on phones.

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
