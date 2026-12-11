// Lets the same function code run on Vercel (req/res) and Netlify (event/return).
// Adds: body-size cap, per-IP rate limit (best effort on serverless), no stack/err leakage, security headers.
const hits = new Map();
const MAX_BODY = 100 * 1024, LIMIT = 90, WINDOW = 60000;
const ip = (h) => String(h['x-vercel-forwarded-for'] || h['x-real-ip'] || h['x-forwarded-for'] || 'x').split(',')[0].trim();
function limited(k) {
  const now = Date.now(), a = (hits.get(k) || []).filter(t => now - t < WINDOW);
  a.push(now); hits.set(k, a);
  if (hits.size > 5000) for (const [x, v] of hits) if (!v.length || now - v[v.length - 1] > WINDOW) hits.delete(x);
  return a.length > LIMIT;
}
const send = (res, c, o) => { res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Content-Type-Options', 'nosniff'); res.status(c).send(JSON.stringify(o)); };
export default (handler) => async (req, res) => {
  try {
    if (limited(ip(req.headers || {}))) return send(res, 429, { error: 'Too many requests. Wait a minute and try again.' });
    const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
    if (body.length > MAX_BODY) return send(res, 413, { error: 'Request too large.' });
    const r = await handler({ httpMethod: req.method, headers: req.headers, body, queryStringParameters: req.query || {} });
    Object.entries(r.headers || {}).forEach(([k, v]) => res.setHeader(k, v));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(r.statusCode).send(r.body || '');
  } catch (e) {
    console.error('api error', e && e.message);
    send(res, 500, { error: 'Something went wrong. Try again in a moment.' });
  }
};
