/* Elite HQ v100 — small features on top of the Control Room: live status chip, count-up numbers, collapsible sidebar, quick actions. */
(function () {
  'use strict';
  var d = document; if (!d.getElementById('app')) return;
  function $(s, r) { return (r || d).querySelector(s); }
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* 1 status chip + sidebar toggle in the top bar */
  function top() {
    var t = $('.top'), ttl = $('#ttl'); if (!t || !ttl || $('#v100-st')) return;
    var b = d.createElement('button'); b.type = 'button'; b.className = 'v100-mini-btn'; b.id = 'v100-mini'; b.setAttribute('aria-label', 'Collapse or expand the sidebar'); b.textContent = '⇔';
    b.onclick = function () { var on = d.documentElement.classList.toggle('v100-mini'); try { localStorage.setItem('ie_hq_mini', on ? '1' : '0'); } catch (e) { } };
    t.insertBefore(b, ttl);
    var s = d.createElement('span'); s.id = 'v100-st'; s.className = 'v100-st'; s.innerHTML = '<i class="dot"></i><b>Online</b><time></time>'; t.insertBefore(s, ttl.nextSibling); tick();
  }
  function tick() {
    var s = $('#v100-st'); if (!s) return; var on = navigator.onLine !== false; s.classList.toggle('off', !on);
    $('b', s).textContent = on ? 'Online' : 'Offline'; var n = new Date(); $('time', s).textContent = ('0' + n.getHours()).slice(-2) + ':' + ('0' + n.getMinutes()).slice(-2);
  }
  try { if (localStorage.getItem('ie_hq_mini') === '1') d.documentElement.classList.add('v100-mini'); } catch (e) { }
  addEventListener('online', tick); addEventListener('offline', tick); setInterval(tick, 30000);
  /* 2 count-up for big numbers */
  function count(el) {
    if (el.getAttribute('data-v100')) return; var raw = el.textContent.trim(); if (!/^\d[\d,]*$/.test(raw)) return; el.setAttribute('data-v100', '1');
    var to = +raw.replace(/,/g, ''); if (reduce || to < 2 || to > 1e7) return; var t0 = performance.now(), dur = 700;
    (function f(t) { var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e).toLocaleString('en-IN'); if (p < 1) requestAnimationFrame(f); else el.textContent = raw; })(t0);
  }
  /* 3 quick actions on the dashboard */
  var WANT = [['🏆 Tournaments', /tournament/i], ['✅ Verify & rooms', /desk|verify/i], ['👥 Squads', /squad|roster/i], ['👕 Jersey shop', /jersey|shop/i], ['🎵 Songs', /song|live/i], ['🚀 Publish', /publish|sync/i]];
  function qa() {
    var p = $('#p-dash'); if (!p || $('.v100-qa', p)) return; var navs = [].slice.call(d.querySelectorAll('#nav .nv')); if (!navs.length) return;
    var w = d.createElement('div'); w.className = 'v100-qa'; w.innerHTML = '<small>Quick actions</small>'; var n = 0;
    WANT.forEach(function (x) { var hit = navs.filter(function (a) { return x[1].test(a.textContent); })[0]; if (!hit) return; var b = d.createElement('button'); b.type = 'button'; b.textContent = x[0]; b.onclick = function () { hit.click(); }; w.appendChild(b); n++; });
    if (n) p.insertBefore(w, p.firstChild);
  }
  function scan() { top(); [].forEach.call(d.querySelectorAll('.stat b'), count); qa(); }
  var busy = 0; new MutationObserver(function () { if (busy) return; busy = 1; requestAnimationFrame(function () { busy = 0; scan(); }); }).observe(d.getElementById('app'), { childList: true, subtree: true });
  scan();
})();
