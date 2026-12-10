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

const PAGES = ['/', '/tournaments.html', '/register.html', '/results.html', '/squads.html', '/awards.html', '/community.html', '/dream.html', '/rules.html', '/privacy.html', '/terms.html', '/control-room'];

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
  // v91: no floating colour button; the colour switch lives in the player sheet (island -> Now playing -> palette)
  await page.locator('.lwp-ic').click();
  await page.locator('.lwp-open').click();
  const sw = page.locator('.lwp-th');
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

test('v91: no floating buttons, and the island group is centred on PC and phone', { skip: !exe && 'no Chrome' }, async () => {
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
        return { vw, floats, centre: (l + rr) / 2, left: l, right: rr, top: isl.getBoundingClientRect().top };
      });
      assert.deepEqual(r.floats, [], `${path} ${opts.viewport.width}px: floating buttons found`);
      assert.ok(Math.abs(r.centre - r.vw / 2) <= 1.5, `${path} ${opts.viewport.width}px: island group centre ${r.centre} vs ${r.vw / 2}`);
      assert.ok(r.left >= 0 && r.right <= r.vw, 'island stays on screen');
      assert.ok(r.top >= 69, 'island sits under the header, never over the logo or menu');
      assert.deepEqual(problems, []);
      await ctx.close();
    }
  }
});

test('home: phone layout has no sideways scroll', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page } = await newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.goto(srv.base + '/', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(over <= 1, `page is ${over}px wider than the screen`);
  await ctx.close();
});

test('security: hostile player names are shown as text, never executed', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page } = await newPage();
  const payload = '<img src=x id=xss onerror=window.__xss=1>';
  await page.route(srv.base + '/', async route => {
    const res = await route.fetch();
    let body = await res.text();
    assert.ok(body.includes('IE.Deku'), 'seed data present');
    body = body.replace(/IE\.Deku/g, payload);
    await route.fulfill({ response: res, body });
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

test('v92: typing a song name finds it on YouTube and plays it, no link needed (island + Elite Player page)', { skip: !exe && 'no Chrome' }, async () => {
  const { ctx, page, problems } = await newPage();
  const hits = [];
  await page.route('**/api/yt-search*', route => {
    hits.push(new URL(route.request().url()).searchParams.get('q'));
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ src: 'web', results: [{ id: 'aaaaaaaaaaa', t: 'Tum Hi Ho', a: 'T-Series', d: 262 }, { id: 'bbbbbbbbbbb', t: 'Tum Hi Ho (Cover)', a: 'Someone', d: 240 }] }) });
  });
  await page.goto(srv.base + '/', { waitUntil: 'load' });
  await page.locator('.lwp-ic').click();
  await page.locator('.lwp-open').click();
  assert.equal(await page.locator('.lwp-in').getAttribute('type'), 'search');
  assert.ok(await page.locator('.lwp-chip').count() >= 4, 'suggestion chips are shown');
  await page.locator('.lwp-in').fill('tum hi ho');
  await page.locator('.lwp-sri').first().waitFor();
  assert.equal(await page.locator('.lwp-sri').count(), 2, 'results listed');
  assert.deepEqual(hits, ['tum hi ho'], 'one debounced search');
  await page.locator('.lwp-in').press('Enter'); // results on screen -> plays the top match, no second search
  const q = await page.evaluate(() => JSON.parse(localStorage.getItem('ie_lwp')).q);
  assert.equal(q[0].id, 'aaaaaaaaaaa'); assert.equal(q[0].t, 'Tum Hi Ho'); assert.equal(q[0].alt[0].id, 'bbbbbbbbbbb', 'next match kept as a fallback');
  assert.equal(hits.length, 1);
  await page.locator('.lwp-sra').nth(1).click(); // "+" adds the second result to the queue
  assert.equal((await page.evaluate(() => JSON.parse(localStorage.getItem('ie_lwp')).q)).length, 2);
  await page.reload({ waitUntil: 'load' });
  await page.locator('.lwp-ic').click(); await page.locator('.lwp-open').click();
  await page.locator('.lwp-in').fill('arijit'); await page.locator('.lwp-sri').first().waitFor();
  await page.locator('.lwp-in').press('Enter');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('ie_lwp')).rs[0]), 'arijit', 'recent search remembered');
  // a pasted link still works, and is not sent to search
  const n = hits.length;
  await page.locator('.lwp-in').fill('https://youtu.be/dQw4w9WgXcQ'); await page.locator('.lwp-in').press('Enter');
  await page.waitForTimeout(500);
  assert.equal(hits.length, n);
  assert.ok((await page.evaluate(() => JSON.parse(localStorage.getItem('ie_lwp')).q)).some(t => t.id === 'dQw4w9WgXcQ'));
  // Elite Player page
  await page.goto(srv.base + '/player.html', { waitUntil: 'load' });
  await page.locator('#mp-fq').fill('kesariya'); await page.locator('.mp-sri').first().waitFor();
  await page.locator('#mp-fq').press('Enter');
  const mine = await page.evaluate(() => JSON.parse(localStorage.getItem('iemp_mine')));
  assert.equal(mine[0].yt, 'aaaaaaaaaaa'); assert.equal(mine[0].title, 'Tum Hi Ho');
  assert.deepEqual(await page.evaluate(() => window.__csp), [], 'no CSP violations');
  assert.deepEqual(problems.filter(p => !/youtube|ERR_|Failed to load resource/i.test(p)), []);
  await ctx.close();
});
