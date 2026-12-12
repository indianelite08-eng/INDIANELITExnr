/* Elite HQ · Notifications (readable source, loaded after admin.01.js through window.__hq)
   Sends a push notification (for example "Room ID is out") to every team that turned on Room ID alerts on the website.
   Needs the one-time setup shown on this page (VAPID keys on the host). Server side: api/_lib/push.js. */
(function () {
  var Q = window.__hq; if (!Q || !Q.fn) return;
  var $ = Q.$, esc = Q.esc, toast = Q.toast;
  var HOW = '<ol class="muted" style="margin:8px 0 0 18px;line-height:1.7"><li>On your computer run <code>npx web-push generate-vapid-keys</code> once. It prints a public and a private key.</li>' +
    '<li>On Vercel (Project > Settings > Environment Variables) add <code>VAPID_PUBLIC</code>, <code>VAPID_PRIVATE</code> and <code>VAPID_SUBJECT</code> (for example <code>mailto:indianelite08@gmail.com</code>).</li>' +
    '<li>Run <code>supabase/00-ALL-IN-ONE.sql</code> once, then redeploy the site. Keep the private key secret.</li></ol>';
  function status() {
    var box = $('nt-st'); if (!box) return;
    Q.fn('push', { method: 'GET' }).then(function (r) { return r.json().then(function (j) { return { r: r, j: j }; }); }).then(function (x) {
      if (x.r.status === 503) box.innerHTML = '<b>Not set up yet.</b>' + HOW;
      else if (!x.r.ok) box.innerHTML = '<b>' + esc(x.j.error || 'Could not check.') + '</b>' + (/Run supabase/.test(x.j.error || '') ? '' : HOW);
      else box.innerHTML = '<b>' + (+x.j.count || 0) + '</b> phone' + (x.j.count === 1 ? '' : 's') + ' / browser' + (x.j.count === 1 ? '' : 's') + ' will get your message.';
    }).catch(function () { box.innerHTML = '<b>Push function not reachable.</b> It needs the site to be deployed on Vercel or Netlify (not just opened from files).'; });
  }
  function pNotify() {
    $('p-notify').innerHTML = '<div class="card hero"><h3>Notifications</h3><p class="muted" style="margin:6px 0 12px">Teams that registered on the website can press <b>Get Room ID alerts</b> in the island. Send them a message here, for example when Room IDs are out. It arrives even when the site is closed.</p>' +
      '<div id="nt-st" class="muted">Checking…</div>' +
      '<div style="margin-top:14px"><input id="nt-t" placeholder="Title" value="Room ID is out" maxlength="80" style="width:100%;margin-bottom:8px"><textarea id="nt-b" placeholder="Message" maxlength="240" rows="3" style="width:100%">Open the Tournaments page to see your Room ID and password.</textarea></div>' +
      '<div class="row" style="gap:8px;margin-top:10px"><button class="btn" type="button" id="nt-go">Send to all</button></div></div>';
    status();
    $('nt-go').onclick = function () {
      var body = $('nt-b').value.trim(); if (!body) { toast('Write a message first.', 1); return; }
      if (!confirm('Send this to every subscribed team now?')) return;
      Q.fn('push', { method: 'POST', body: JSON.stringify({ title: $('nt-t').value.trim() || 'Indian Elite', body: body, url: '/tournaments.html' }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || r.status); return j; }); })
        .then(function (j) { toast('Sent to ' + j.sent + (j.removed ? ' (removed ' + j.removed + ' old)' : '') + (j.failed ? ', ' + j.failed + ' failed' : '') + '.'); status(); })
        .catch(function (e) { toast(String(e.message || e).slice(0, 160), 1); });
    };
  }
  Q.PANES.notify = pNotify;
})();
