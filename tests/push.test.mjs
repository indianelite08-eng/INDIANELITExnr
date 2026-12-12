import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('push api: public key is served only when VAPID keys are set; sending needs the owner', async () => {
  delete process.env.VAPID_PUBLIC; delete process.env.VAPID_PRIVATE;
  const { handler } = await import('../api/_lib/push.js');
  let r = await handler({ httpMethod: 'GET', headers: {}, queryStringParameters: { key: '1' }, body: '' });
  assert.equal(r.statusCode, 200); assert.deepEqual(JSON.parse(r.body), { configured: false });
  process.env.VAPID_PUBLIC = 'PUBKEY'; process.env.VAPID_PRIVATE = 'PRIVKEY';
  r = await handler({ httpMethod: 'GET', headers: {}, queryStringParameters: { key: '1' }, body: '' });
  assert.equal(JSON.parse(r.body).pub, 'PUBKEY'); assert.ok(!r.body.includes('PRIVKEY'), 'private key never leaves the server');
  r = await handler({ httpMethod: 'POST', headers: {}, queryStringParameters: {}, body: '{"body":"hi"}' });
  assert.equal(r.statusCode, 403, 'no login, no sending');
});

test('push: SQL keeps subscriptions private, service worker shows pushes, pages load the subscribe script', () => {
  const sql = fs.readFileSync(new URL('../supabase/00-ALL-IN-ONE.sql', import.meta.url), 'utf8');
  assert.match(sql, /alter table public\.push_subs enable row level security/);
  assert.match(sql, /revoke all on public\.push_subs from anon, authenticated/);
  assert.doesNotMatch(sql, /grant execute on function public\.push_list\(\) to anon/);
  assert.match(fs.readFileSync(new URL('../site/sw.js', import.meta.url), 'utf8'), /addEventListener\('push'/);
  assert.match(fs.readFileSync(new URL('../site/index.html', import.meta.url), 'utf8'), /assets\/push\.js/);
});
