// Real-browser tests under the REAL Content-Security-Policy. Needs Chrome/Chromium:
//   CHROME_PATH=/path/to/chrome npm test      (or: npx playwright-core install chromium)
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright-core';
import { startServer } from './helpers/server.mjs';

const candidates = [process.env.CHROME_PATH, ...fs.existsSync('/opt/pw-browsers') ? fs.readdirSync('/opt/pw-browsers').filter(d => d.startsWith('chromium-')).map(d => `/opt/pw-browsers/${d}/chrome-linux64/chrome`) : [], '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean);
const exe = candidates.find(p => fs.existsSync(p));

let srv, browser;
before(async () => {
  srv = await startServer(0);
  browser = await chromium.launch(exe ? { executablePath: exe } : {});
});
after(async () => { await browser?.close(); srv?.server.close(); });

// Every non-local request is answered locally so tests never touch the network.
async function newPage(opts = {}) {
  const { intro, ...ctxOpts } = opts; // intro: true lets the opening wordmark play (it is switched off for every other test)
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...ctxOpts });
  if (!intro) await ctx.addInitScript(() => { try { localStorage.setItem('ie_intro', '0'); } catch (e) {} });
  await ctx.addInitScript(() => { window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI)); });
  const posts = [];
  await ctx.route(u => !u.href.startsWith(srv.base), route => {
    const r = route.request();
    if (r.method() !== 'GET' && /supabase/.test(r.url())) posts.push(r.url());
    const u = r.url();
    if (/supabase\.co\/rest/.test(u)) return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    if (/fonts\.googleapis/.test(u)) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    return route.fulfill({ status: 200, contentType: 'text/plain', body: '' });
  });
  const page = await ctx.newPage();
  const problems = [];
  page.on('pageerror', e => problems.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') problems.push('console: ' + m.text()); });
  return { ctx, page, problems, posts };
}

const PAGES = ['/', '/tournaments.html', '/register.html', '/results.html', '/squads.html', '/awards.html', '/community.html', '/dream.html', '/shop.html', '/player.html', '/gallery.html', '/rules.html', '/privacy.html', '/terms.html', '/control-room'];

for (const p of PAGES) {
  test(`loads cleanly under CSP: ${p}`, { skip: !exe && 'no Chrome found' }, async () => {
    const { ctx, page, problems } = await newPage();
    const res = await page.goto(srv.base + p, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    assert.equal(res.status(), 200);
    assert.deepEqual(await page.evaluate(() => window.__csp), [], 'CSP violations');
    assert.deepEqual(problems, [], 'console/page errors');
    assert.ok((await page.title()).length > 2);
    assert.ok((await page.evaluate(() => document.body.innerText.trim().length)) > 40, 'page rendered something');
    if (p !== '/control-room') assert.ok(await page.locator('h1').count() >= 1, 'has an h1');
    await ctx.close();
  });
}

test('unknown URL gives the friendly 404 page with a 404 status', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page, problems } = await newPage();
  const res = await page.goto(srv.base + '/nope-not-here', { waitUntil: 'load' });
  assert.equal(res.status(), 404);
  assert.deepEqual(problems.filter(p => !/404/.test(p)), []);
  assert.ok((await page.locator('a[href="/"]').count()) >= 1, '404 page links home');
  await ctx.close();
});

test('old addresses redirect to the new pages', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page } = await newPage();
  for (const [from, to] of [['/schedule.html', '/tournaments.html'], ['/arena.html', '/rules.html'], ['/owner', '/control-room']]) {
    await page.goto(srv.base + from, { waitUntil: 'load' });
    assert.equal(new URL(page.url()).pathname, to);
  }
  await ctx.close();
});

test('home: phone layout has no sideways scroll', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page } = await newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.goto(srv.base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(over <= 1, `page is ${over}px wider than the screen`);
  await ctx.close();
});

test('security: hostile player names are shown as text, never executed', { skip: !exe && 'no Chrome' }, async (t) => {
  // This test swaps the demo player name "IE.Deku" for an attack string. The home page no longer ships demo players (squads come from the
  // database), so with no seed to swap the route handler used to throw and the page load hung for 30 s. Skip with a clear reason instead.
  if (!fs.readFileSync(new URL('../site/index.html', import.meta.url), 'utf8').includes('IE.Deku')) { t.skip('home page has no demo player names any more; hostile names are covered where squads are drawn from data'); return; }
  const { ctx, page } = await newPage();
  const payload = '<img src=x id=xss onerror=window.__xss=1>';
  await page.route(srv.base + '/', async route => {
    const res = await route.fetch();
    let body = await res.text();
    assert.ok(body.includes('IE.Deku'), 'seed data present');
    body = body.replace(/IE\.Deku/g, payload);
    const headers = { ...res.headers() }; delete headers['content-encoding']; headers['content-length'] = String(Buffer.byteLength(body)); await route.fulfill({ status: res.status(), headers, body }); // the body was edited, so the old length / encoding headers must not be reused
  });
  await page.goto(srv.base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(1800);
  assert.equal(await page.evaluate(() => window.__xss), undefined, 'handler must not run');
  assert.equal(await page.locator('#xss').count(), 0, 'no <img> element was created from the name');
  assert.ok((await page.locator('h3', { hasText: '<img src=x' }).count()) >= 1, 'name is displayed literally as text');
  await ctx.close();
});

test('register: an empty form does not send anything to the database', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page, posts } = await newPage();
  await page.goto(srv.base + '/register.html', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const submit = page.locator('form button[type="submit"], form button:not([type])').first();
  if (await submit.count()) await submit.click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(600);
  assert.deepEqual(posts, [], 'no write requests');
  assert.ok(new URL(page.url()).pathname.endsWith('register.html'));
  await ctx.close();
});

test('control room shows a sign-in gate, not data, to anonymous visitors', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page } = await newPage();
  await page.goto(srv.base + '/control-room', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  assert.ok(await page.locator('input[type="password"]').count() >= 1, 'password field visible');
  assert.equal(await page.evaluate(() => Object.keys(sessionStorage).filter(k => /token|session|auth/i.test(k)).length), 0);
  await ctx.close();
});

test('service worker registers and never caches the Control Room', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page } = await newPage();
  await page.goto(srv.base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  const reg = await page.evaluate(async () => !!(await navigator.serviceWorker?.getRegistration()));
  assert.ok(reg, 'service worker registered');
  await page.goto(srv.base + '/control-room', { waitUntil: 'load' });
  await page.waitForTimeout(800);
  const cached = await page.evaluate(async () => { const out = []; for (const k of await caches.keys()) { const c = await caches.open(k); out.push(...(await c.keys()).map(r => r.url)); } return out; });
  assert.ok(!cached.some(u => /admin|control-room/.test(u)), 'Control Room must not be in cache');
  await ctx.close();
});

test('v2.5: island sits in the header lane (no overlap), menu on the right, theme song plays, player page has no island, merch is off', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page, problems } = await newPage({ viewport: { width: 390, height: 800 } });
  await page.goto(srv.base + '/squads.html', { waitUntil: 'load' }); await page.waitForTimeout(1800);
  const g = await page.evaluate(() => { const hd = document.querySelector('header'), n = document.querySelector('#ie-notch .n-body').getBoundingClientRect(), bs = [...hd.querySelectorAll('button')].map(b => b.getBoundingClientRect()); return { lane: !!document.querySelector('#ie-isl #ie-notch'), clash: bs.some(m => !(n.right < m.left || n.left > m.right || n.bottom < m.top || n.top > m.bottom)), lm: !!document.getElementById('ie-lm') }; });
  assert.ok(g.lane && g.lm, 'island in lane and menu present'); assert.equal(g.clash, false, 'island does not touch header buttons');
  await page.click('#ie-lm'); await page.waitForTimeout(700);
  assert.ok(await page.evaluate(() => !!document.querySelector('#m2 a[href="/"]')), 'drawer has Home');
  await page.click('#ie-lm'); await page.waitForTimeout(500);
  await page.click('.n-body'); await page.waitForTimeout(800); await page.click('[data-a=pp]'); await page.waitForTimeout(1500);
  assert.ok(await page.evaluate(() => /Theme|Anthem/.test(IE.now().title) && IE.now().pos > 0.3), 'theme song plays');
  await page.goto(srv.base + '/player.html', { waitUntil: 'load' }); await page.waitForTimeout(1200);
  assert.equal(await page.evaluate(() => !!document.getElementById('ie-notch')), false, 'no island on the Elite Player page');
  await page.goto(srv.base + '/', { waitUntil: 'load' }); await page.waitForTimeout(1200);
  assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('shop')).display), 'none', 'merch section is off');
  await ctx.close();
});


test('v3.3: scroll story pins four scenes, no "See details" anywhere, install sheet opens and closes', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page, problems } = await newPage();
  await page.goto(srv.base + '/', { waitUntil: 'load' }); await page.waitForTimeout(900);
  const st = await page.evaluate(() => { const s = document.getElementById('story'); return { on: s.classList.contains('story-on'), n: s.querySelectorAll('.sty-s').length, stats: s.querySelectorAll('.sty-stat').length }; });
  assert.ok(st.on && st.n === 4, 'story is pinned and has four scenes');
  assert.ok(st.stats >= 1, 'numbers come from the hero tiles');
  assert.equal(/see details/i.test(await page.evaluate(() => document.body.innerText)), false, 'no "See details" on the home page');
  await page.evaluate(() => document.getElementById('ie-ibtn').click());
  assert.ok(await page.evaluate(() => !!document.getElementById('ie-isheet')), 'install sheet opens');
  await page.keyboard.press('Escape');
  assert.ok(await page.evaluate(() => !document.getElementById('ie-isheet')), 'Escape closes it');
  assert.deepEqual(problems, [], 'console/page errors');
  await ctx.close();
});
