/* "Stay in the loop" card (v87): join the WhatsApp channel and/or leave a WhatsApp number or email.
   Place <div id="ie-signup"></div> where it should appear. Signups are stored as entries of type
   "subscribe" (owner-only, one row per contact) and listed in Elite HQ > Signups. */
(function () {
  var host = document.getElementById('ie-signup');
  if (!host || window.__ieSignup) return;
  window.__ieSignup = 1;
  var SB = 'https://wpcsrbkvfugoahaberci.supabase.co', KEY = 'sb_publishable_ErzkbvB07oAlk-H7qgAlew_TyFXHvov';
  var H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  var links = {}; try { links = JSON.parse(localStorage.getItem('ie_links') || '{}') || {} } catch (e) { }
  var done = false; try { done = localStorage.getItem('ie_sub') === '1' } catch (e) { }
  function norm(v) {
    v = String(v || '').trim();
    if (/^\S+@\S+\.\S{2,}$/.test(v) && v.length <= 80) return v.toLowerCase();
    var n = v.replace(/[\s\-()]/g, '').replace(/^(\+?91|0)(?=\d{10}$)/, '');
    return /^[6-9]\d{9}$/.test(n) ? n : '';
  }
  function draw() {
    var ch = /^https:\/\//i.test(links.wach || '') ? links.wach : '';
    host.className = 'su';
    host.innerHTML = '<div class="su-w"><div><p class="su-k">Stay in the loop</p><h2>Never miss a room ID or a result</h2>' +
      '<p class="su-p">Tournament dates, room IDs, winners and giveaways. No spam, one message when it matters.</p></div><div class="su-f">' +
      (ch ? '<a class="su-btn wa" href="' + esc(ch) + '" target="_blank" rel="noopener">Join our WhatsApp channel</a>' : '') +
      (done ? '<p class="su-ok">You are on the list. Thank you!</p>' :
        '<form class="su-form" novalidate><label class="su-l" for="su-c">WhatsApp number or email</label><div class="su-row"><input id="su-c" name="contact" autocomplete="tel email" inputmode="email" maxlength="80" placeholder="98765 43210 or you@mail.com">' +
        '<input class="su-hp" tabindex="-1" autocomplete="off" aria-hidden="true" name="website"><button type="submit" class="su-btn">Notify me</button></div><p class="su-m" role="status"></p></form>') +
      '</div></div>';
    var f = host.querySelector('form'); if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = f.querySelector('.su-m'), c = norm(f.contact.value);
      if (f.website.value) return;                                    /* bot trap */
      if (!c) { m.textContent = 'Enter a 10-digit WhatsApp number or a valid email.'; m.className = 'su-m bad'; return }
      var last = 0; try { last = +localStorage.getItem('ie_sub_t') || 0 } catch (x) { }
      if (Date.now() - last < 15000) { m.textContent = 'Please wait a few seconds.'; m.className = 'su-m bad'; return }
      var b = f.querySelector('button'); b.disabled = true; m.textContent = 'Saving…'; m.className = 'su-m';
      fetch(SB + '/rest/v1/entries', { method: 'POST', headers: H, body: JSON.stringify({ payload: { type: 'subscribe', contact: c, src: location.pathname.slice(1, 20) || 'home' } }) })
        .then(function (r) { return r.ok ? '' : r.text() }).then(function (t) {
          if (t && !/23505|duplicate/.test(t)) throw new Error('x');           /* a repeat signup counts as success */
          try { localStorage.setItem('ie_sub', '1'); localStorage.setItem('ie_sub_t', String(Date.now())) } catch (x) { }
          done = true; draw();
        }).catch(function () { b.disabled = false; m.textContent = 'Could not save. Check your connection and try again.'; m.className = 'su-m bad' });
    });
  }
  draw();
  fetch(SB + '/rest/v1/site_data?key=eq.ie_links&select=value', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
    .then(function (r) { return r.json() }).then(function (a) {
      var v = a && a[0] && JSON.parse(a[0].value); if (v && typeof v === 'object' && v.wach !== links.wach) { links = v; if (!document.activeElement || document.activeElement.id !== 'su-c') draw() }
    }).catch(function () { });
})();
