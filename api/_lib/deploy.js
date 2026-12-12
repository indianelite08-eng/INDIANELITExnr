// Deploy function: /api/deploy   (owner only). Works on Vercel and Netlify.
//   POST  -> starts a fresh build. Needs ONE env var holding a Deploy Hook URL:  BUILD_HOOK_URL
//            (Vercel: Project > Settings > Git > Deploy Hooks.  Netlify: Site settings > Build hooks.)
//   GET   -> latest deploys. Vercel: VERCEL_TOKEN + VERCEL_PROJECT_ID (+ VERCEL_TEAM_ID).  Netlify: NETLIFY_TOKEN + NETLIFY_SITE_ID.
// Content edits (squads, tournaments, shop, links...) are LIVE from Supabase and never need a build. A build is only for code/design changes.
const SB_URL = process.env.SUPABASE_URL || 'https://zmtpzdnwzqoswwvgbdbu.supabase.co', SB_KEY = process.env.SUPABASE_KEY || 'sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5';
const json = (c, o) => ({ statusCode: c, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(o) });
async function isOwner(h) {
  const t = (h || '').replace(/^Bearer\s+/i, ''); if (!t || !SB_URL || !SB_KEY) return false;
  try { const r = await fetch(`${SB_URL}/rest/v1/rpc/is_owner`, { method: 'POST', headers: { apikey: SB_KEY, Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' }, body: '{}' }); return r.ok && (await r.json()) === true; } catch (e) { return false; }
}
const HOW = [
  'Vercel: open your project > Settings > Git > Deploy Hooks. Name it "Control Room", pick branch main, press Create Hook, copy the URL.',
  'Then Settings > Environment Variables > add  BUILD_HOOK_URL  = that URL (all environments) > Save > Redeploy once.',
  'Netlify instead: Site configuration > Build & deploy > Build hooks > Add build hook, and use the same variable name.'
];
const hookUrl = () => (process.env.BUILD_HOOK_URL || process.env.VERCEL_DEPLOY_HOOK_URL || process.env.DEPLOY_HOOK_URL || process.env.NETLIFY_BUILD_HOOK || '').trim();
const provider = (u) => /vercel\.com/.test(u) ? 'Vercel' : /netlify\.com/.test(u) ? 'Netlify' : 'the host';
export const handler = async (event) => {
  if (!(await isOwner(event.headers.authorization || event.headers.Authorization))) return json(403, { error: 'Owner login required.' });
  if (event.httpMethod === 'POST') {
    const hook = hookUrl();
    if (!hook && process.env.VERCEL_TOKEN && process.env.VERCEL_PROJECT_ID) {
      // No Deploy Hook: redeploy the latest production deployment with the Vercel API instead.
      const vt = process.env.VERCEL_TOKEN, vp = process.env.VERCEL_PROJECT_ID, team = process.env.VERCEL_TEAM_ID ? `&teamId=${encodeURIComponent(process.env.VERCEL_TEAM_ID)}` : '';
      try {
        const l = await fetch(`https://api.vercel.com/v6/deployments?projectId=${encodeURIComponent(vp)}&target=production&limit=1${team}`, { headers: { Authorization: `Bearer ${vt}` } });
        if (!l.ok) return json(502, { error: 'Vercel API ' + l.status + '. Check VERCEL_TOKEN and VERCEL_PROJECT_ID.', how: HOW });
        const last = ((await l.json()).deployments || [])[0];
        if (!last) return json(502, { error: 'No earlier deployment found to rebuild. Deploy once from Vercel first.', how: HOW });
        const r = await fetch(`https://api.vercel.com/v13/deployments?forceNew=1${team}`, { method: 'POST', headers: { Authorization: `Bearer ${vt}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: last.name, deploymentId: last.uid, target: 'production' }) });
        return r.ok ? json(200, { ok: true, message: 'Rebuild started on Vercel. Code and design changes are live in about a minute.' })
          : json(502, { error: 'Vercel refused the rebuild (' + r.status + '). Check that VERCEL_TOKEN can deploy this project.', how: HOW });
      } catch (e) { return json(502, { error: 'Could not reach Vercel. Try again in a moment.' }); }
    }
    if (!hook) return json(503, { error: 'Publishing is not connected yet. Add a Deploy Hook URL as BUILD_HOOK_URL (or VERCEL_TOKEN + VERCEL_PROJECT_ID) in your host settings (steps are in the Publish tab). Content edits are already live without it.', how: HOW });
    if (!/^https:\/\//i.test(hook)) return json(503, { error: 'BUILD_HOOK_URL must start with https:// . Paste the full Deploy Hook URL.', how: HOW });
    let r;
    try { r = await fetch(hook, { method: 'POST' }); } catch (e) { return json(502, { error: 'Could not reach the deploy hook. Check the URL and try again.' }); }
    const who = provider(hook);
    return r.ok ? json(200, { ok: true, message: 'Build started on ' + who + '. Code and design changes are live in about a minute.' })
      : json(502, { error: who + ' refused the deploy hook (' + r.status + '). The hook may have been deleted. Create a new one and update BUILD_HOOK_URL.', how: HOW });
  }
  if (event.httpMethod === 'GET') {
    const hook = !!hookUrl();
    const vt = process.env.VERCEL_TOKEN, vp = process.env.VERCEL_PROJECT_ID;
    if (vt && vp) {
      const team = process.env.VERCEL_TEAM_ID ? `&teamId=${encodeURIComponent(process.env.VERCEL_TEAM_ID)}` : '';
      const r = await fetch(`https://api.vercel.com/v6/deployments?projectId=${encodeURIComponent(vp)}&limit=5${team}`, { headers: { Authorization: `Bearer ${vt}` } });
      if (!r.ok) return json(502, { error: 'Vercel API ' + r.status + '. Check VERCEL_TOKEN and VERCEL_PROJECT_ID.' });
      const d = await r.json(), st = { READY: 'ready', ERROR: 'error', CANCELED: 'error', BUILDING: 'building', QUEUED: 'building', INITIALIZING: 'building' };
      return json(200, { configured: true, hook, deploys: (d.deployments || []).map(x => ({ id: x.uid, state: st[x.state] || String(x.state || '').toLowerCase(), created_at: new Date(x.created || x.createdAt || Date.now()).toISOString(), branch: x.meta && x.meta.githubCommitRef || '', commit: ((x.meta && x.meta.githubCommitSha) || '').slice(0, 7), error: x.errorMessage || null })) });
    }
    const tok = process.env.NETLIFY_TOKEN, site = process.env.NETLIFY_SITE_ID;
    if (!tok || !site) return json(200, { configured: false, hook, deploys: [] });
    const r = await fetch(`https://api.netlify.com/api/v1/sites/${site}/deploys?per_page=5`, { headers: { Authorization: `Bearer ${tok}` } });
    if (!r.ok) return json(502, { error: 'Netlify API ' + r.status });
    const d = await r.json();
    return json(200, { configured: true, hook, deploys: d.map(x => ({ id: x.id, state: x.state, created_at: x.created_at, published_at: x.published_at, branch: x.branch, commit: (x.commit_ref || '').slice(0, 7), error: x.error_message || null })) });
  }
  return json(405, { error: 'GET or POST only' });
};
