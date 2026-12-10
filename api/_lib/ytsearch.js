// Song search for the music player: /api/yt-search?q=tum+hi+ho   ->  { results: [{ id, t, a, d }], src }
//   id = 11-char YouTube video id, t = title, a = channel, d = duration in seconds.
// Playback itself always stays on the official YouTube embed; this only finds video ids.
// Order: official YouTube Data API v3 when env YOUTUBE_API_KEY is set (most reliable, 100 searches/day on the free quota),
//        otherwise YouTube's own public web search (no key needed), then the plain results page as a last resort.
const MAX = 12, TTL = 10 * 60 * 1000, cache = new Map();
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const json = (c, o, h) => ({ statusCode: c, headers: Object.assign({ 'Content-Type': 'application/json' }, h || {}), body: JSON.stringify(o) });
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const secs = (t) => { const p = String(t || '').split(':').map(Number); if (!p.length || p.some(isNaN)) return 0; return p.reduce((a, x) => a * 60 + x, 0); };
const iso = (s) => { const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(s || ''); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0; };
const timeout = (ms) => (typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined);

// --- walk YouTube's search JSON and collect video renderers (shape changes now and then, so search by key, not by path)
export function collect(node, out, depth) {
  if (!node || typeof node !== 'object' || (depth || 0) > 14 || out.length >= 40) return out;
  if (Array.isArray(node)) { for (const x of node) collect(x, out, (depth || 0) + 1); return out; }
  const v = node.videoRenderer;
  if (v && /^[\w-]{11}$/.test(v.videoId || '')) {
    const len = v.lengthText && (v.lengthText.simpleText || (v.lengthText.runs || []).map(r => r.text).join(''));
    const title = (v.title && (v.title.runs ? v.title.runs.map(r => r.text).join('') : v.title.simpleText)) || '';
    const own = v.ownerText || v.longBylineText || {};
    if (len && title) out.push({ id: v.videoId, t: clean(title, 120), a: clean((own.runs && own.runs[0] && own.runs[0].text) || '', 80), d: secs(len) });
    return out;
  }
  for (const k of Object.keys(node)) collect(node[k], out, (depth || 0) + 1);
  return out;
}

// --- rank: real songs first, hour-long mixes and compilations last; drop duplicates
export function rank(list, q) {
  const wantLong = /\b(mix|jukebox|playlist|nonstop|non stop|hour|hours|lofi|lo-fi|album|bgm|live)\b/i.test(q);
  const seen = new Set(), keep = [];
  for (const r of list) { if (!seen.has(r.id) && r.d > 0) { seen.add(r.id); keep.push(r); } }
  const score = (r) => (!wantLong && r.d > 15 * 60 ? 2 : 0) + (r.d < 45 ? 1 : 0);
  return keep.map((r, i) => ({ r, i })).sort((a, b) => score(a.r) - score(b.r) || a.i - b.i).map(x => x.r).slice(0, MAX);
}

async function viaApi(q, key) {
  const u = new URL('https://www.googleapis.com/youtube/v3/search');
  u.search = new URLSearchParams({ part: 'snippet', type: 'video', videoCategoryId: '10', videoEmbeddable: 'true', safeSearch: 'moderate', maxResults: String(MAX), q, key }).toString();
  const r = await fetch(u, { signal: timeout(6000) }); if (!r.ok) throw new Error('api ' + r.status);
  const items = ((await r.json()).items || []).filter(x => x.id && /^[\w-]{11}$/.test(x.id.videoId || ''));
  if (!items.length) return [];
  const u2 = new URL('https://www.googleapis.com/youtube/v3/videos');
  u2.search = new URLSearchParams({ part: 'contentDetails', id: items.map(x => x.id.videoId).join(','), key }).toString();
  const r2 = await fetch(u2, { signal: timeout(6000) }); const dur = {};
  if (r2.ok) for (const v of (await r2.json()).items || []) dur[v.id] = iso(v.contentDetails && v.contentDetails.duration);
  return items.map(x => ({ id: x.id.videoId, t: clean(decode(x.snippet.title), 120), a: clean(decode(x.snippet.channelTitle), 80), d: dur[x.id.videoId] || 0 }));
}
const decode = (s) => String(s || '').replace(/&(amp|quot|lt|gt|#39);/g, (m, c) => ({ amp: '&', quot: '"', lt: '<', gt: '>', '#39': "'" }[c]));

async function viaWeb(q) {
  const r = await fetch('https://www.youtube.com/youtubei/v1/search?prettyPrint=false', {
    method: 'POST', signal: timeout(6000),
    headers: { 'Content-Type': 'application/json', 'User-Agent': UA, 'Accept-Language': 'en-IN,en;q=0.8', Origin: 'https://www.youtube.com' },
    body: JSON.stringify({ context: { client: { clientName: 'WEB', clientVersion: '2.20241126.01.00', hl: 'en', gl: 'IN' } }, query: q, params: 'EgIQAQ%3D%3D' })
  });
  if (!r.ok) throw new Error('web ' + r.status);
  return collect(await r.json(), [], 0);
}
async function viaPage(q) {
  const r = await fetch('https://www.youtube.com/results?hl=en&gl=IN&sp=EgIQAQ%253D%253D&search_query=' + encodeURIComponent(q), { signal: timeout(7000), headers: { 'User-Agent': UA, 'Accept-Language': 'en-IN,en;q=0.8', Cookie: 'CONSENT=YES+1; SOCS=CAI' } });
  if (!r.ok) throw new Error('page ' + r.status);
  const m = /var ytInitialData\s*=\s*(\{[\s\S]*?\});<\/script>/.exec(await r.text());
  if (!m) throw new Error('page: no data');
  return collect(JSON.parse(m[1]), [], 0);
}

export const handler = async (event) => {
  if (event.httpMethod !== 'GET') return json(405, { error: 'GET only' }, { 'Cache-Control': 'no-store' });
  const q = clean((event.queryStringParameters || {}).q, 100);
  if (q.length < 2) return json(400, { error: 'Type at least 2 letters.' }, { 'Cache-Control': 'no-store' });
  const k = q.toLowerCase(), hit = cache.get(k);
  const hdr = { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' };
  if (hit && Date.now() - hit.t < TTL) return json(200, hit.v, hdr);
  const key = process.env.YOUTUBE_API_KEY, tries = [];
  if (key) tries.push(['api', () => viaApi(q, key)]);
  tries.push(['web', () => viaWeb(q)], ['page', () => viaPage(q)]);
  let last = 'none';
  for (const [name, fn] of tries) {
    try {
      const results = rank(await fn(), q);
      if (results.length) {
        const v = { results, src: name }; cache.set(k, { t: Date.now(), v });
        if (cache.size > 300) cache.delete(cache.keys().next().value);
        return json(200, v, hdr);
      }
      last = name + ': empty';
    } catch (e) { last = name + ': ' + (e && e.message); }
  }
  console.error('yt-search failed', last);
  return json(502, { error: 'Search is not available right now.' }, { 'Cache-Control': 'no-store' });
};
