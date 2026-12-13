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
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opts });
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

test('home: in-page links scroll, the colour switch works and persists, fonts finish loading async', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page, problems } = await newPage();
  await page.goto(srv.base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const before = await page.evaluate(() => scrollY);
  await page.locator('a.btn[href="#tr"]').first().click();
  await page.waitForTimeout(1200);
  assert.ok((await page.evaluate(() => scrollY)) > before + 300, 'Tournaments button scrolled the page');
  // v2: the colour switch lives in the header bar
  const sw = page.locator('#b-theme');
  const k0 = await page.evaluate(() => localStorage.getItem('ie_accent'));
  await sw.click();
  const k1 = await page.evaluate(() => localStorage.getItem('ie_accent'));
  assert.notEqual(k1, k0, 'accent changed');
  await page.reload({ waitUntil: 'load' });
  assert.equal(await page.evaluate(() => localStorage.getItem('ie_accent')), k1, 'accent remembered');
  assert.equal(await page.evaluate(() => document.querySelector('link[data-asyncfont]')?.media), 'all', 'font stylesheet switched to media=all');
  assert.deepEqual(problems, []);
  await ctx.close();
});

test('v91: no floating buttons, and the island group is centred on PC and phone', { skip: 'replaced by the new shell island' }, async () => {
  const seed = () => {
    localStorage.setItem('ie_tourneys', JSON.stringify([{ n: 'Elite Cup S3', s: 'up', start: new Date(Date.now() + 172800000).toISOString(), rg: true }]));
  };
  for (const opts of [{ viewport: { width: 1440, height: 900 } }, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }]) {
    for (const path of ['/', '/tournaments.html']) {
      const { ctx, page, problems } = await newPage(opts);
      await page.addInitScript(seed);
      await page.goto(srv.base + path, { waitUntil: 'load' });
      await page.waitForTimeout(1800);
      const r = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth, floats = [];
        document.querySelectorAll('body *').forEach(el => {
          if (el.closest('#ie-isl, header, #hd, nav, aside, [role=dialog]') || !['BUTTON', 'A'].includes(el.tagName) && !/fab|toggle|-th$|-tg$/.test(el.id)) return;
          const cs = getComputedStyle(el), b = el.getBoundingClientRect();
          if (cs.position === 'fixed' && cs.display !== 'none' && cs.visibility !== 'hidden' && b.width > 0 && b.top > -1 && b.bottom <= innerHeight + 1) floats.push(el.id || el.className);
        });
        const isl = document.querySelector('#ie-isl'), kids = [...isl.children].filter(k => k.getBoundingClientRect().width > 0).map(k => k.getBoundingClientRect());
        const l = Math.min(...kids.map(k => k.left)), rr = Math.max(...kids.map(k => k.right));
        return { vw, floats, centre: (l + rr) / 2, left: l, right: rr, top: isl.getBoundingClientRect().top, hb: (document.querySelector('header')||{getBoundingClientRect(){return{bottom:0}}}).getBoundingClientRect().bottom, docked: !!isl.closest('header') };
      });
      assert.deepEqual(r.floats, [], `${path} ${opts.viewport.width}px: floating buttons found`);
      assert.ok(Math.abs(r.centre - r.vw / 2) <= 1.5, `${path} ${opts.viewport.width}px: island group centre ${r.centre} vs ${r.vw / 2}`);
      assert.ok(r.left >= 0 && r.right <= r.vw, 'island stays on screen');
      assert.ok(r.vw <= 700 ? r.top >= 0 && r.top < 20 : r.top >= r.hb - 1, 'phone: notch at the very top; desktop: in the lane under the header');
      assert.ok(r.docked, 'v99: the island group is docked inside the header lane (moves with it, never over page content)');
      assert.deepEqual(problems, []);
      await ctx.close();
    }
  }
});

test('v1: status pill and music island are one joined island, and only one of them is open at a time', { skip: 'replaced by the new shell island' }, async () => {
  const { ctx, page, problems } = await newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => { try { localStorage.setItem('ie_tourneys', JSON.stringify([{ n: 'Test Cup', s: 'up', start: new Date(Date.now() + 864e5).toISOString(), rg: true }])); } catch (e) {} });
  await page.goto(srv.base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(2200);
  const r = await page.evaluate(() => {
    const g = document.querySelector('#ie-isl'), oi = g.querySelector('.oi'), lw = g.querySelector('.lwp-mini');
    const a = oi.getBoundingClientRect(), b = lw.getBoundingClientRect();
    return { joined: g.classList.contains('v1-one'), gap: Math.round(Math.max(b.left - a.right, a.left - b.right)), visible: !oi.hidden };
  });
  if (r.visible) { assert.ok(r.joined, 'v1: both parts are in one joined group'); assert.ok(Math.abs(r.gap) <= 2, `v1: no gap between the status pill and the music island (gap ${r.gap}px)`); }
  await page.click('.lwp-ic'); await page.waitForTimeout(500);
  if (r.visible) {
    await page.click('.oi-pill', { force: true }); await page.waitForTimeout(900);
    const o = await page.evaluate(() => ({ card: !!document.querySelector('.lwp-mini.x'), panel: document.querySelector('.oi').classList.contains('on') }));
    assert.ok(!(o.card && o.panel), 'v1: the music card and the status panel are never open together');
  }
  assert.deepEqual(problems, []);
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

test('v2 shell: Home in the menu, menu opens on the right, island expands, page switch keeps the player', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page, problems } = await newPage({ viewport: { width: 390, height: 800 } });
  await page.goto(srv.base + '/squads.html', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  await page.click('#b-menu'); await page.waitForTimeout(500);
  const r = await page.evaluate(() => { const b = document.getElementById('b-pop').getBoundingClientRect(); return { right: b.right, vw: innerWidth, home: !!document.querySelector('#b-pop a[href="/"]') }; });
  assert.ok(r.home, 'menu has Home'); assert.ok(r.vw - r.right <= 16, 'menu sits at the right edge');
  await page.keyboard.press('Escape');
  const box = page.locator('.n-body'); await box.click(); await page.waitForTimeout(900);
  assert.ok(await page.evaluate(() => document.getElementById('ie-notch').classList.contains('open')), 'island expands');
  await page.keyboard.press('Escape'); await page.waitForTimeout(600);
  await page.evaluate(() => { window.__keepNode = document.getElementById('ie-keep'); });
  await page.click('#b-menu'); await page.waitForTimeout(400); await page.click('#b-pop a[href="/"]'); await page.waitForTimeout(1800);
  assert.equal(await page.evaluate(() => location.pathname), '/');
  assert.ok(await page.evaluate(() => window.__keepNode === document.getElementById('ie-keep')), 'player holder survives the page change');
  assert.deepEqual(problems, []);
  await ctx.close();
});
