import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site'), SRC = path.join(ROOT, 'src');
const read = (p) => fs.readFileSync(p, 'utf8');
const pub = fs.readdirSync(SITE).filter(f => f.endsWith('.html') && f !== 'admin.html');

test('every public page is installable: manifest, apple icon, theme colour, install script', () => {
  for (const f of pub) {
    const h = read(path.join(SITE, f));
    assert.match(h, /<link rel="manifest" href="\/manifest\.webmanifest">/, `${f} manifest`);
    assert.match(h, /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png">/, `${f} apple icon`);
    assert.match(h, /apple-mobile-web-app-status-bar-style/, `${f} status bar`);
    assert.match(h, /\/assets\/install\.js\?v=/, `${f} install.js`);
  }
  const m = JSON.parse(read(path.join(SITE, 'manifest.webmanifest')));
  assert.ok(m.icons.some(i => i.purpose === 'maskable'), 'maskable icon');
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(SITE, i.src)), i.src);
});

test('home page shows no tournament section and no "See details" button', () => {
  const h = read(path.join(SITE, 'index.html'));
  assert.match(h, /<section id="tr" hidden/, 'home tournaments are hidden');
  assert.ok(!/See details/i.test(read(path.join(SRC, 'js/index.07.js'))), 'no See details label');
  assert.ok(!/href="#tr"/.test(h), 'no link to the home tournaments section');
});

test('Glacial Wars is listed on the Tournaments page and two built-in tracks exist', () => {
  assert.match(read(path.join(SRC, 'js/tournaments.02.js')), /Glacial Wars/);
  const isl = read(path.join(SRC, 'js/elite-island.js'));
  assert.match(isl, /IE_THEME_02/);
  for (const f of ['theme.mp3', 'anthem.mp3']) assert.ok(fs.statSync(path.join(SITE, 'audio', f)).size > 500_000, f);
});

test('island stays above the page scrim, menu sits on the right, wavy bar is off', () => {
  const css = read(path.join(SRC, 'css/layout.css'));
  assert.match(css, /html\.n-open header/);
  assert.match(css, /#ie-lm\{margin-left:auto!important/);
  assert.match(css, /#lw-wave\{display:none/);
});
