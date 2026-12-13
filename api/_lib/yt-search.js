// Song search for the Elite Player: GET /api/yt-search?q=arijit%20singh
// Uses the official YouTube Data API v3. Needs ONE env var:  YOUTUBE_API_KEY  (free, see README "Song search").
// Only embeddable videos are returned, so every result can play inside the player. Results are cached at the edge for a day,
// which keeps the free quota (about 100 searches per day) going a long way.
// Optional keyless fallback: INVIDIOUS_URL=https://your-invidious-host  (public instances change often; not recommended).
const API = (process.env.YT_API_BASE || 'https://www.googleapis.com/youtube/v3').replace(/\/$/, '');
const json = (c, o, cache) => ({ statusCode: c, headers: { 'Content-Type': 'application/json', 'Cache-Control': cache || 'no-store' }, body: JSON.stringify(o) });
const iso = (d) => { const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(d || ''); if (!m) return 0; return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };
const clean = (s) => String(s || '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').slice(0, 120);
const thumb = (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
const ID = /^[A-Za-z0-9_-]{11}$/;

async function viaGoogle(q, key) {
  const s = new URL(API + '/search');
  s.search = new URLSearchParams({ part: 'snippet', type: 'video', videoEmbeddable: 'true', videoCategoryId: '10', maxResults: '12', safeSearch: 'moderate', q, key }).toString();
  const r = await fetch(s, { headers: { Accept: 'application/json' } });
  if (!r.ok) { let why = ''; try { why = ((await r.json()).error || {}).errors?.[0]?.reason || ''; } catch (e) {} const e = new Error('yt ' + r.status + ' ' + why); e.reason = why; e.status = r.status; throw e; }
  const d = await r.json();
  const ids = (d.items || []).map(x => x.id && x.id.videoId).filter(x => ID.test(x || ''));
  if (!ids.length) return [];
  const v = new URL(API + '/videos');
  v.search = new URLSearchParams({ part: 'contentDetails,status', id: ids.join(','), key }).toString();
  const vr = await fetch(v, { headers: { Accept: 'application/json' } });
  const meta = {};
  if (vr.ok) (await vr.json()).items.forEach(x => { meta[x.id] = { dur: iso(x.contentDetails && x.contentDetails.duration), ok: !x.status || x.status.embeddable !== false }; });
  return d.items.filter(x => ID.test(x.id.videoId || '') && (!meta[x.id.videoId] || meta[x.id.videoId].ok)).map(x => ({ id: x.id.videoId, title: clean(x.snippet.title), channel: clean(x.snippet.channelTitle), thumb: thumb(x.id.videoId), dur: (meta[x.id.videoId] || {}).dur || 0 }));
}
async function viaInvidious(q, base) {
  const r = await fetch(base.replace(/\/$/, '') + '/api/v1/search?type=video&q=' + encodeURIComponent(q), { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error('inv ' + r.status);
  return (await r.json()).filter(x => ID.test(x.videoId || '')).slice(0, 12).map(x => ({ id: x.videoId, title: clean(x.title), channel: clean(x.author), thumb: thumb(x.videoId), dur: +x.lengthSeconds || 0 }));
}
// No key needed: reads YouTube's public results page. Unofficial, so it can stop working if YouTube changes or blocks it.
async function viaWeb(q) {
  const r = await fetch('https://www.youtube.com/results?hl=en&gl=IN&sp=EgIQAQ%253D%253D&search_query=' + encodeURIComponent(q), { headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en', Cookie: 'CONSENT=YES+1' } });
  const m = r.ok && /ytInitialData\s*=\s*(\{.+?\});\s*<\/script>/s.exec(await r.text());
  if (!m) throw new Error('web ' + r.status);
  const out = [];
  const text = (t) => (t && (t.simpleText || (t.runs || []).map((x) => x.text).join(''))) || '';
  (function walk(n) {
    if (!n || typeof n !== 'object' || out.length >= 12) return;
    const v = n.videoRenderer;
    if (v && ID.test(v.videoId || '')) out.push({ id: v.videoId, title: clean(text(v.title)), channel: clean(text(v.ownerText)), thumb: thumb(v.videoId), dur: text(v.lengthText).split(':').reduce((a, b) => a * 60 + (+b || 0), 0) });
    else Object.values(n).forEach(walk);
  })(JSON.parse(m[1]));
  return out;
}
export const handler = async (event) => {
  if (event.httpMethod !== 'GET') return json(405, { error: 'GET only' });
  const q = String((event.queryStringParameters || {}).q || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  if (q.length < 2) return json(400, { error: 'Type at least 2 letters to search.' });
  const key = (process.env.YOUTUBE_API_KEY || '').trim(), inv = (process.env.INVIDIOUS_URL || '').trim();
  try {
    let items;
    if (key) items = await viaGoogle(q, key);
    else {
      const tries = [() => viaWeb(q)];
      if (inv) tries.push(() => viaInvidious(q, inv));
      ['https://inv.nadeko.net', 'https://yewtu.be', 'https://invidious.nerdvpn.de'].forEach((b) => tries.push(() => viaInvidious(q, b)));
      tries.push(async () => { const r = await fetch('https://pipedapi.kavin.rocks/search?filter=videos&q=' + encodeURIComponent(q)); if (!r.ok) throw new Error('piped'); return ((await r.json()).items || []).map((x) => { const m = /v=([\w-]{11})/.exec(x.url || ''); return m && { id: m[1], title: clean(x.title), channel: clean(x.uploaderName), thumb: thumb(m[1]), dur: x.duration || 0 }; }).filter(Boolean).slice(0, 12); });
      for (const t of tries) { try { items = await t(); if (items && items.length) break; } catch (e) { } }
      if (!items || !items.length) throw new Error('no source');
    }
    return json(200, { items }, 'public, s-maxage=86400, stale-while-revalidate=604800');
  } catch (e) {
    console.error('yt-search', e && e.message);
    if (e && (e.reason === 'quotaExceeded' || e.reason === 'dailyLimitExceeded' || e.status === 429)) return json(429, { error: 'Today’s free song-search limit is used up. Paste a YouTube link instead, or try again tomorrow.' });
    if (e && (e.status === 400 || e.status === 403)) return json(502, { error: 'YouTube refused the search key. Check that YOUTUBE_API_KEY is correct and "YouTube Data API v3" is enabled.' });
    return json(502, { error: 'Search is unavailable right now. Try again in a moment, or paste a YouTube link.' });
  }
};
