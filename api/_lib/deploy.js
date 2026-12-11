// Netlify Function: /.netlify/functions/deploy   (owner only)
//   POST  -> starts a fresh Netlify build (re-bakes the latest Supabase content). Needs env BUILD_HOOK_URL.
//   GET   -> latest deploys (state, time, commit). Needs env NETLIFY_TOKEN and NETLIFY_SITE_ID (optional).
const SB_URL = process.env.SUPABASE_URL || 'https://zmtpzdnwzqoswwvgbdbu.supabase.co', SB_KEY = process.env.SUPABASE_KEY || 'sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5';
const json = (c, o) => ({ statusCode: c, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(o) });
async function isOwner(h) {
  const t = (h || '').replace(/^Bearer\s+/i, ''); if (!t || !SB_URL || !SB_KEY) return false;
  try { const r = await fetch(`${SB_URL}/rest/v1/rpc/is_owner`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' }, body: '{}' }); return r.ok && (await r.json()) === true; } catch (e) { return false; }
}
export const handler = async (event) => {
  if (!(await isOwner(event.headers.authorization || event.headers.Authorization))) return json(403, { error: 'Owner login required.' });
  if (event.httpMethod === 'POST') {
    const hook = process.env.BUILD_HOOK_URL;
    if (!hook) return json(503, { error: 'BUILD_HOOK_URL is not set in Vercel environment variables.' });
    const r = await fetch(hook, { method: 'POST' });
    return r.ok ? json(200, { ok: true, message: 'Build started. It is live in about a minute.' }) : json(502, { error: 'Netlify refused the build hook (' + r.status + ')' });
  }
  if (event.httpMethod === 'GET') {
    const tok = process.env.NETLIFY_TOKEN, site = process.env.NETLIFY_SITE_ID;
    if (!tok || !site) return json(200, { configured: false, deploys: [] });
    const r = await fetch(`https://api.netlify.com/api/v1/sites/${site}/deploys?per_page=5`, { headers: { Authorization: `Bearer ${tok}` } });
    if (!r.ok) return json(502, { error: 'Netlify API ' + r.status });
    const d = await r.json();
    return json(200, { configured: true, deploys: d.map(x => ({ id: x.id, state: x.state, created_at: x.created_at, published_at: x.published_at, branch: x.branch, commit: (x.commit_ref || '').slice(0, 7), error: x.error_message || null, url: x.deploy_ssl_url })) });
  }
  return json(405, { error: 'GET or POST only' });
};
