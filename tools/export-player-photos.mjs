// Moves player photos that are stored INSIDE the database (data:image/... strings) into real files.
// Usage:  node tools/export-player-photos.mjs
// 1) reads ie_pl_squads from Supabase (public read), 2) writes each embedded photo to site/img/player-<id>.<ext>,
// 3) writes supabase/replace-player-photos.sql. Run that SQL once in the Supabase SQL editor, then deploy.
import fs from 'node:fs';
const URL = 'https://zmtpzdnwzqoswwvgbdbu.supabase.co', KEY = 'sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5';
const r = await fetch(`${URL}/rest/v1/site_data?key=eq.ie_pl_squads&select=value`, { headers: { apikey: KEY } });
const rows = await r.json();
if (!rows.length) throw new Error('ie_pl_squads not found');
let data = typeof rows[0].value === 'string' ? JSON.parse(rows[0].value) : rows[0].value, n = 0;
const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
(function walk(o, path) {
  for (const k of Object.keys(o || {})) {
    const v = o[k];
    if (typeof v === 'string' && v.startsWith('data:image/')) {
      const m = /^data:(image\/[a-z]+);base64,(.*)$/s.exec(v); if (!m || !ext[m[1]]) continue;
      const name = `player-${path.concat(k).join('-').replace(/[^a-z0-9-]/gi, '')}.${ext[m[1]]}`;
      fs.writeFileSync(new URL(`../site/img/${name}`, import.meta.url), Buffer.from(m[2], 'base64'));
      o[k] = `/img/${name}`; n++;
    } else if (v && typeof v === 'object') walk(v, path.concat(k));
  }
})(data, []);
fs.writeFileSync(new URL('../supabase/replace-player-photos.sql', import.meta.url),
  `update public.site_data set value = $json$${JSON.stringify(data)}$json$ where key = 'ie_pl_squads';\n`);
console.log(`moved ${n} embedded photo(s) to site/img and wrote supabase/replace-player-photos.sql`);
