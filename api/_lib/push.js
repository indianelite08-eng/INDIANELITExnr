// Push function: /api/push. Works on Vercel and Netlify.
//   GET  ?key=1   -> { pub } the public VAPID key (visitors use it to subscribe), or { configured:false }
//   GET  (owner)  -> { configured, count } number of subscribed phones/browsers
//   POST (owner)  -> { title, body, url } sends a notification to every subscriber; dead subscriptions are removed
// Needs env vars: VAPID_PUBLIC, VAPID_PRIVATE, VAPID_SUBJECT (mailto:you@example.com). Create keys once with:  npx web-push generate-vapid-keys
import webpush from 'web-push';
const SB_URL = process.env.SUPABASE_URL || 'https://zmtpzdnwzqoswwvgbdbu.supabase.co', SB_KEY = process.env.SUPABASE_KEY || 'sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5';
const json = (c, o) => ({ statusCode: c, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(o) });
const conf = () => !!(process.env.VAPID_PUBLIC && process.env.VAPID_PRIVATE);
const rpc = (name, tok, body) => fetch(`${SB_URL}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
async function isOwner(tok) { try { const r = await rpc('is_owner', tok); return r.ok && (await r.json()) === true; } catch (e) { return false; } }
export const handler = async (event) => {
  const q = event.queryStringParameters || {};
  if (event.httpMethod === 'GET' && q.key) return conf() ? json(200, { pub: process.env.VAPID_PUBLIC }) : json(200, { configured: false });
  const tok = String(event.headers.authorization || event.headers.Authorization || '').replace(/^Bearer\s+/i, '');
  if (!tok || !(await isOwner(tok))) return json(403, { error: 'Owner login required.' });
  if (!conf()) return json(503, { error: 'Push is not set up yet. Add VAPID_PUBLIC, VAPID_PRIVATE and VAPID_SUBJECT in your host settings (steps are in the Notifications tab), then redeploy.' });
  const l = await rpc('push_list', tok);
  if (!l.ok) return json(502, { error: 'Run supabase/00-ALL-IN-ONE.sql once (it adds the push tables). ' + (l.status || '') });
  const subs = await l.json();
  if (event.httpMethod === 'GET') return json(200, { configured: true, count: subs.length });
  if (event.httpMethod !== 'POST') return json(405, { error: 'Use POST.' });
  let b = {}; try { b = JSON.parse(event.body || '{}'); } catch (e) { }
  const title = String(b.title || 'Indian Elite').slice(0, 80), body = String(b.body || '').slice(0, 240), url = /^\/[^\/]/.test(b.url || '') ? b.url : '/tournaments.html';
  if (!body) return json(400, { error: 'Write a message first.' });
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:indianelite08@gmail.com', process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
  const payload = JSON.stringify({ title, body, url }), dead = []; let sent = 0, failed = 0;
  await Promise.all(subs.map(async (s) => {
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 3600 }); sent++; }
    catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) dead.push(s.endpoint); else failed++; }
  }));
  if (dead.length) await rpc('push_drop', tok, { p_endpoints: dead }).catch(() => { });
  return json(200, { ok: true, sent, removed: dead.length, failed });
};
