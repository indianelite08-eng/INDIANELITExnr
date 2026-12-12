import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site');
const pages = fs.readdirSync(SITE).filter(f => f.endsWith('.html'));
const publicPages = pages.filter(f => f !== 'admin.html' && f !== '404.html');
const read = f => fs.readFileSync(path.join(SITE, f), 'utf8');

test('every local href/src in every page points at a real file', () => {
  for (const f of pages) {
    const html = read(f).replace(/<script[^>]*>[\s\S]*?<\/script>/g, m => m.match(/^<script[^>]*>/)[0]); // ignore code text
    for (const m of html.matchAll(/\b(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
      const p = m[1];
      if (p === '/' || p === '/control-room' || /^\/(api|\.netlify)\//.test(p)) continue;
      assert.ok(fs.existsSync(path.join(SITE, p)), `${f} links to missing file ${p}`);
    }
  }
});

test('no inline <script> code and no inline event-handler attributes (needed for strict CSP)', () => {
  for (const f of pages) {
    const html = read(f);
    for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      const attrs = m[1];
      if (/\bsrc=/.test(attrs) || /type="application(\/|\\\/)(ld\+)?json"/.test(attrs)) continue;
      assert.fail(`${f} has inline script: ${m[2].slice(0, 60)}`);
    }
    assert.doesNotMatch(html.replace(/<script[\s\S]*?<\/script>/g, ''), /\son[a-z]+\s*=\s*["']/i, `${f} has an inline on*= handler`);
    assert.doesNotMatch(html, /href="javascript:/i, `${f} has a javascript: URL`);
  }
});

test('CSP forbids unsafe-inline / unsafe-eval scripts, in vercel.json and _headers', () => {
  const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const csps = [];
  for (const rule of v.headers) for (const h of rule.headers) if (h.key === 'Content-Security-Policy') csps.push(h.value);
  for (const m of fs.readFileSync(path.join(SITE, '_headers'), 'utf8').matchAll(/Content-Security-Policy: (.*)/g)) csps.push(m[1]);
  assert.ok(csps.length >= 4);
  for (const c of csps) {
    const script = /script-src ([^;]*)/.exec(c)[1];
    assert.doesNotMatch(script, /unsafe-(inline|eval)/, `script-src too loose: ${script}`);
    assert.match(c, /object-src 'none'/);
    assert.match(c, /base-uri/);
  }
  const vSet = new Set(csps.slice(0, 2)), hSet = new Set(csps.slice(2));
  for (const c of hSet) assert.ok(vSet.has(c), '_headers CSP differs from vercel.json');
});

test('asset ?v= stamps match file contents (run `npm run build` if this fails)', () => {
  for (const f of pages) {
    for (const m of read(f).matchAll(/\/assets\/([A-Za-z0-9._-]+)\?v=([a-f0-9]+)/g)) {
      const file = path.join(SITE, 'assets', m[1]);
      assert.ok(fs.existsSync(file), `${f}: missing asset ${m[1]}`);
      const h = crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 10);
      assert.equal(m[2], h, `${f}: stale stamp for ${m[1]}`);
    }
  }
});

test('performance budget: pages stay small and ship no unreferenced assets', () => {
  for (const f of pages) assert.ok(read(f).length < (f === 'admin.html' ? 80_000 : 120_000), `${f} too large (${read(f).length} bytes)`);
  const used = new Set(pages.flatMap(f => [...read(f).matchAll(/\/assets\/([A-Za-z0-9._-]+)\?v=/g)].map(m => m[1])));
  for (const a of fs.readdirSync(path.join(SITE, 'assets'))) assert.ok(used.has(a), `orphan asset ${a}`);
});

test('every public page has title, description, canonical, og:image, a single h1 or none-empty main', () => {
  for (const f of publicPages) {
    const h = read(f);
    assert.match(h, /<title>[^<]{3,}<\/title>/, `${f} title`);
    assert.match(h, /<meta name="description" content="[^"]{20,}"/, `${f} description`);
    assert.match(h, /<link rel="canonical" href="[^"]+"/, `${f} canonical`);
    assert.match(h, /property="og:image" content="[^"]+"/, `${f} og:image`);
    assert.match(h, /<html[^>]*\blang="/, `${f} lang`);
    assert.match(h, /name="viewport"/, `${f} viewport`);
  }
});

test('admin page stays private (noindex headers + robots) and the health-check marker survives', () => {
  const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const rule = v.headers.find(r => r.source.includes('control-room'));
  assert.ok(rule.headers.some(h => h.key === 'X-Robots-Tag' && /noindex/.test(h.value)));
  assert.match(fs.readFileSync(path.join(SITE, 'robots.txt'), 'utf8'), /Disallow: \/control-room/);
  assert.match(read('index.html'), /id="v20-boot"/, 'Control Room health check looks for id="v20-boot"');
});

test('sitemap lists only real pages; manifest and service worker are valid', () => {
  const xml = fs.readFileSync(path.join(SITE, 'sitemap.xml'), 'utf8');
  for (const m of xml.matchAll(/<loc>[^<]*?(\/[^/<]*)<\/loc>/g)) {
    const p = m[1] === '/' ? 'index.html' : m[1].slice(1);
    assert.ok(fs.existsSync(path.join(SITE, p)), `sitemap lists missing ${p}`);
  }
  const man = JSON.parse(fs.readFileSync(path.join(SITE, 'manifest.webmanifest'), 'utf8'));
  for (const i of man.icons) assert.ok(fs.existsSync(path.join(SITE, i.src)), `manifest icon ${i.src}`);
  for (const s of man.shortcuts) assert.ok(pages.includes(s.url.slice(1)), `shortcut ${s.url}`);
  const sw = fs.readFileSync(path.join(SITE, 'sw.js'), 'utf8');
  new Function(sw); // syntax check
  assert.match(sw, /never|api\|rest\|auth/);
  assert.match(sw, /admin\\\.html\|control-room/, 'sw must never cache the Control Room');
});

test('redirects in vercel.json and _redirects agree and target real pages', () => {
  const v = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const n = fs.readFileSync(path.join(SITE, '_redirects'), 'utf8').trim().split('\n').map(l => l.split(/\s+/).slice(0, 2).join(' '));
  for (const r of v.redirects) {
    assert.ok(n.includes(`${r.source} ${r.destination}`), `_redirects missing ${r.source}`);
    const d = r.destination === '/' ? 'index.html' : r.destination.replace(/^\//, '');
    assert.ok(d === 'control-room' || fs.existsSync(path.join(SITE, d)), `redirect target ${r.destination}`);
  }
});

test('secrets: no service key or private token shipped in the static site', () => {
  const files = [...pages.map(f => path.join(SITE, f)), ...fs.readdirSync(path.join(SITE, 'assets')).map(f => path.join(SITE, 'assets', f))];
  for (const f of files) {
    const t = fs.readFileSync(f, 'utf8');
    assert.doesNotMatch(t, /sb_secret_[A-Za-z0-9_-]{16,}|sk-ant-[A-Za-z0-9_-]{20,}|eyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/, `${path.basename(f)} may contain a secret`);
  }
});

test('sitemap has no placeholder and no page has a duplicate offline banner source', () => {
  const xml = fs.readFileSync(path.join(SITE, 'sitemap.xml'), 'utf8');
  assert.doesNotMatch(xml, /__SITE_URL__/, 'sitemap still has the __SITE_URL__ placeholder');
  const core = fs.readFileSync(path.join(ROOT, 'src', 'js', 'core.js'), 'utf8');
  assert.equal((core.match(/['"]ie-off['"]/g) || []).length, 1, 'ie-off banner created more than once');
});

test('SQL migrations that touch owner-edited shop data run once, and admin help never names a missing SQL file', () => {
  const sql = fs.readFileSync(path.join(ROOT, 'supabase', '00-ALL-IN-ONE.sql'), 'utf8');
  assert.match(sql, /ie_mig_v93/, 'v93 shop migration must be guarded by a marker row');
  const have = new Set(fs.readdirSync(path.join(ROOT, 'supabase')));
  for (const f of ['admin.01.js', 'admin.desk.js', 'admin.jersey.js', 'shop.js']) {
    const js = fs.readFileSync(path.join(ROOT, 'src', 'js', f), 'utf8');
    for (const m of js.matchAll(/supabase\/([A-Za-z0-9._-]+\.sql)/g)) assert.ok(have.has(m[1]), `${f} mentions missing supabase/${m[1]}`);
  }
});
