import test from 'node:test';
import assert from 'node:assert/strict';
import { handler, collect, rank } from '../api/_lib/ytsearch.js';

const vr = (id, title, len, ch = 'Some Channel') => ({ videoRenderer: { videoId: id, title: { runs: [{ text: title }] }, ownerText: { runs: [{ text: ch }] }, lengthText: { simpleText: len } } });
const page = (...v) => ({ contents: { twoColumnSearchResultsRenderer: { primaryContents: { sectionListRenderer: { contents: [{ itemSectionRenderer: { contents: [{ adSlotRenderer: {} }, ...v, { shelfRenderer: { content: { verticalListRenderer: { items: [vr('ZZZZZZZZZZZ', 'Nested', '2:00')] } } } }] } }] } } } } });
const call = (q, m = 'GET') => handler({ httpMethod: m, queryStringParameters: q == null ? {} : { q } });

test('collect finds videos anywhere, skips live streams (no length) and keeps duration/channel', () => {
  const list = collect(page(vr('aaaaaaaaaaa', 'Tum Hi Ho', '4:22', 'T-Series'), { videoRenderer: { videoId: 'bbbbbbbbbbb', title: { runs: [{ text: 'LIVE' }] } } }, vr('bad', 'short id', '1:00')), [], 0);
  assert.deepEqual(list.map(x => x.id), ['aaaaaaaaaaa', 'ZZZZZZZZZZZ']);
  assert.equal(list[0].d, 262); assert.equal(list[0].a, 'T-Series');
});

test('rank puts hour-long mixes last unless the search asks for one, and removes duplicates', () => {
  const l = [{ id: 'a', t: 'Mix', a: '', d: 3600 }, { id: 'b', t: 'Song', a: '', d: 240 }, { id: 'b', t: 'Song', a: '', d: 240 }, { id: 'c', t: 'Song 2', a: '', d: 200 }];
  assert.deepEqual(rank(l, 'arijit singh').map(x => x.id), ['b', 'c', 'a']);
  assert.deepEqual(rank(l, 'lofi mix').map(x => x.id), ['a', 'b', 'c']);
});

test('handler: rejects bad input, answers from the web search, caches, and falls back to the results page', async () => {
  assert.equal((await call('a')).statusCode, 400);
  assert.equal((await call('hello', 'POST')).statusCode, 405);
  const real = globalThis.fetch; let calls = [];
  try {
    globalThis.fetch = async (u) => { calls.push(String(u)); return { ok: true, json: async () => page(vr('aaaaaaaaaaa', 'Kesariya', '4:28', 'Sony Music')) }; };
    const r = await call('kesariya song'); const j = JSON.parse(r.body);
    assert.equal(r.statusCode, 200); assert.equal(j.src, 'web'); assert.equal(j.results[0].id, 'aaaaaaaaaaa');
    assert.match(r.headers['Cache-Control'], /s-maxage/);
    await call('kesariya song'); assert.equal(calls.length, 1, 'second identical search is served from cache');

    globalThis.fetch = async (u) => String(u).includes('youtubei')
      ? { ok: false, status: 403, json: async () => ({}) }
      : { ok: true, text: async () => '<script>var ytInitialData = ' + JSON.stringify(page(vr('ccccccccccc', 'Fallback', '3:00'))) + ';</script>' };
    const f = JSON.parse((await call('fallback test')).body); assert.equal(f.src, 'page'); assert.equal(f.results[0].id, 'ccccccccccc');

    globalThis.fetch = async () => { throw new Error('offline'); };
    const bad = await call('nothing works'); assert.equal(bad.statusCode, 502); assert.equal(bad.headers['Cache-Control'], 'no-store');
  } finally { globalThis.fetch = real; }
});

test('handler: uses the official YouTube API when YOUTUBE_API_KEY is set', async () => {
  const real = globalThis.fetch; process.env.YOUTUBE_API_KEY = 'test-key';
  try {
    globalThis.fetch = async (u) => String(u).includes('/search')
      ? { ok: true, json: async () => ({ items: [{ id: { videoId: 'ddddddddddd' }, snippet: { title: 'Song &amp; Dance', channelTitle: 'Chan' } }] }) }
      : { ok: true, json: async () => ({ items: [{ id: 'ddddddddddd', contentDetails: { duration: 'PT3M5S' } }] }) };
    const j = JSON.parse((await call('official api check')).body);
    assert.equal(j.src, 'api'); assert.deepEqual(j.results[0], { id: 'ddddddddddd', t: 'Song & Dance', a: 'Chan', d: 185 });
  } finally { globalThis.fetch = real; delete process.env.YOUTUBE_API_KEY; }
});
