// Build: minify src/ -> site/assets and stamp content hashes (?v=) into the HTML.
// Usage: npm run build        (edit files in src/, never in site/assets/)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const SITE = path.join(ROOT, 'site');
const OUT = path.join(SITE, 'assets');
const manifest = JSON.parse(fs.readFileSync(path.join(SRC, 'manifest.json'), 'utf8'));
const NOMIN = process.argv.includes('--no-minify');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const hashes = {};
let rawTotal = 0, minTotal = 0;

async function emit(name, code, loader) {
  rawTotal += Buffer.byteLength(code);
  const res = NOMIN ? { code } : await transform(code, { loader, minify: true, legalComments: 'none', charset: 'utf8' });
  minTotal += Buffer.byteLength(res.code);
  fs.writeFileSync(path.join(OUT, name), res.code);
  hashes[name] = crypto.createHash('sha1').update(res.code).digest('hex').slice(0, 10);
}

for (const f of manifest.js) await emit(f, fs.readFileSync(path.join(SRC, 'js', f), 'utf8'), 'js');
// CSS: shared base (site.css + ui.css) is its own cacheable file; per-page runs keep the ORIGINAL cascade order.
// Layers that every public page loads in the same order. Contiguous runs of these become ONE cached file (shared.<hash>.css)
// instead of being copied into every page bundle.
const SHARED = new Set(['site.css','ui.css','v87.css','lastwave.css','v90.css','v92.css','nofloat.css','black.css','motion94.css','esports96.css','v99.css','v1.css','fix20.css','elite-island.css','mobile.css','flame.css','refresh.css','island-glass.css','pwa.css','layout.css','motion2.css','brand.css']);
const byContent = new Map();
const cssLinks = {};
for (const [page, parts] of Object.entries(manifest.css)) {
  const runs = [];
  for (const p of parts) {
    const shared = SHARED.has(p);
    const last = runs[runs.length - 1];
    if (last && last.shared === shared) last.parts.push(p); else runs.push({ shared, parts: [p] });
  }
  let n = 0;
  cssLinks[page] = [];
  for (const r of runs) {
    const css = r.parts.map(p => { const c = fs.readFileSync(path.join(SRC, 'css', p), 'utf8'); return c; }).join('\n');
    const key = crypto.createHash('sha1').update(css).digest('hex');
    let name = byContent.get(key);
    if (!name) {
      name = r.shared ? `shared.${key.slice(0, 6)}.css` : `${page}.${++n}.css`;
      if (fs.existsSync(path.join(OUT, name))) name = `${page}.${key.slice(0, 6)}.css`;
      byContent.set(key, name);
      await emit(name, css, 'css');
    }
    cssLinks[page].push(name);
  }
}

let patched = 0;
for (const f of fs.readdirSync(SITE).filter(x => x.endsWith('.html'))) {
  const p = path.join(SITE, f);
  const html = fs.readFileSync(p, 'utf8');
  let next = html.replace(/<!--css:([a-z0-9]+)-->[\s\S]*?<!--\/css-->/g, (m, page) => {
    if (!cssLinks[page]) throw new Error(`${f}: no css bundle for ${page}`);
    return `<!--css:${page}-->` + cssLinks[page].map(n => `<link rel="stylesheet" href="/assets/${n}?v=${hashes[n]}">`).join('') + '<!--/css-->';
  });
  next = next.replace(/(\/assets\/([A-Za-z0-9._-]+))\?v=[A-Za-z0-9]+/g, (m, base, name) => {
    if (!hashes[name]) throw new Error(`${f} references missing asset ${name}`);
    return `${base}?v=${hashes[name]}`;
  });
  if (next !== html) { fs.writeFileSync(p, next); patched++; }
}
// Build version: one short id for this exact set of files. Written to version.json (never cached), stamped into every
// page as <meta name="ie-v"> and into sw.js, so open tabs can notice a new release and old caches are dropped automatically.
const BV = crypto.createHash('sha1').update(JSON.stringify(Object.keys(hashes).sort().map(k => [k, hashes[k]]))).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(SITE, 'version.json'), JSON.stringify({ v: BV, t: new Date().toISOString() }));
for (const f of fs.readdirSync(SITE).filter(x => x.endsWith('.html'))) {
  const p = path.join(SITE, f), html = fs.readFileSync(p, 'utf8'), tag = `<meta name="ie-v" content="${BV}">`;
  const next = /<meta name="ie-v" content="[^"]*">/.test(html) ? html.replace(/<meta name="ie-v" content="[^"]*">/, tag) : html.replace(/(<meta charset="utf-8">)/i, '$1' + tag);
  if (next !== html) fs.writeFileSync(p, next);
}
{ const p = path.join(SITE, 'sw.js'); if (fs.existsSync(p)) { const t = fs.readFileSync(p, 'utf8'), n = t.replace(/var V='[^']*';/, `var V='ie-${BV}';`); if (n !== t) fs.writeFileSync(p, n); } }
// sitemap is generated from the pages themselves, so a new page is listed automatically
const SKIP = new Set(['admin.html', '404.html']);
// base URL comes from the home page canonical (set-domain.sh keeps it current), so the sitemap never ships a placeholder
const BASE = ((/<link rel="canonical" href="(https?:\/\/[^"\/]+)\/?"/.exec(fs.readFileSync(path.join(SITE, 'index.html'), 'utf8')) || [])[1]) || '__SITE_URL__';
const pages = fs.readdirSync(SITE).filter(x => x.endsWith('.html') && !SKIP.has(x))
  .sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)));
fs.writeFileSync(path.join(SITE, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  pages.map(f => `  <url><loc>${BASE}/${f === 'index.html' ? '' : f}</loc></url>`).join('\n') + '\n</urlset>\n');
console.log(`build ${BV}: built ${Object.keys(hashes).length} assets, ${(rawTotal/1024).toFixed(0)} KB -> ${(minTotal/1024).toFixed(0)} KB, stamped ${patched} pages`);
