/* Squads — one renderer for the Squads page and the home section. Data: Supabase site_data key ie_pl_squads (edited in the Control Room). */
(function () {
  var box = document.getElementById('sqd'); if (!box) return;
  var SB = 'https://zmtpzdnwzqoswwvgbdbu.supabase.co', KEY = 'sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5', CK = 'ie_pl_squads', SQ = [], sel = 'all', q = '', ready = false;
  var page = /squads/.test(location.pathname);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function name(s) { return /^\d+$/.test(String(s.n).trim()) ? 'Squad ' + s.n : String(s.n || 'Squad'); }
  function clean(h) { return String(h || '').replace(/^IE[.\s_-]*/i, ''); }
  function slots(s) { return (s.slots || []).filter(Boolean).filter(function (x) { return x.t !== 't' && (x.t === 'o' || x.h); }); }
  function match(x) { return !q || (x.t !== 'o' && (String(x.h) + ' ' + (x.nm || '') + ' ' + (x.r || '')).toLowerCase().indexOf(q) >= 0); }
  function card(x, i) {
    var d = ' style="--i:' + Math.min(i, 12) + '"';
    if (x.t === 'o') return '<li class="sq-c open"' + d + '><a href="/register.html" aria-label="Apply for the open ' + esc(x.r || 'player') + ' slot"><i class="sq-av">+</i><b>Open slot</b><small>' + esc(x.r || 'Player') + '</small><em>Apply now</em></a></li>';
    var ph = /^(https:\/\/|data:image\/)/.test(x.ph || '');
    return '<li class="sq-c"' + d + '><i class="sq-av">' + (ph ? '<img src="' + esc(x.ph) + '" alt="" loading="lazy" decoding="async">' : esc(clean(x.h).charAt(0).toUpperCase())) + '</i><span class="sq-r">' + esc(x.r || 'Player') + '</span><b>' + esc(x.h) + '</b><small>' + esc(x.nm || 'Indian Elite') + '</small></li>';
  }
  function frame() {
    box.className = 'sq' + (page ? ' sq-page' : '');
    box.innerHTML = '<header class="sq-h"><p class="sq-k">The roster</p>' + (page ? '<h1>Meet the squads</h1>' : '<h2>Our squads</h2>') + '<p class="sq-s" id="sq-s">Loading squads…</p>' +
      '<div class="sq-bar"><label class="sq-f"><span class="sr">Search players</span><input type="search" placeholder="Search a player or role" autocomplete="off"></label>' + (page ? '' : '<a class="sq-all" href="/squads.html">All squads</a>') + '</div><div class="sq-t" role="tablist" aria-label="Squads"></div></header><div class="sq-l" aria-live="polite"><div class="sq-sk"></div><div class="sq-sk"></div><div class="sq-sk"></div></div>';
  }
  function draw() {
    var tabs = box.querySelector('.sq-t'), list = box.querySelector('.sq-l'), sum = box.querySelector('#sq-s');
    var all = SQ.map(function (s) { var a = slots(s); return { s: s, a: a, p: a.filter(function (x) { return x.t !== 'o'; }).length, o: a.filter(function (x) { return x.t === 'o'; }).length }; }).filter(function (x) { return x.a.length; });
    var pl = all.reduce(function (n, x) { return n + x.p; }, 0), op = all.reduce(function (n, x) { return n + x.o; }, 0);
    sum.textContent = all.length + (all.length === 1 ? ' squad' : ' squads') + ' · ' + pl + (pl === 1 ? ' player' : ' players') + (op ? ' · ' + op + ' open ' + (op === 1 ? 'slot' : 'slots') : '');
    tabs.innerHTML = [{ id: 'all', n: 'All squads' }].concat(all.map(function (x) { return x.s; })).map(function (s) { var on = String(s.id) === sel; return '<button type="button" role="tab" data-v="' + esc(s.id) + '" aria-selected="' + on + '">' + esc(s.id === 'all' ? s.n : name(s)) + '</button>'; }).join('');
    var out = all.filter(function (x) { return sel === 'all' || String(x.s.id) === sel; }).map(function (x) {
      var cards = x.a.filter(match).map(card).join(''); if (!cards) return '';
      var tot = x.a.length, pct = tot ? Math.round(x.p / tot * 100) : 0;
      return '<section class="sq-g"><div class="sq-gh"><h3>' + esc(name(x.s)) + '</h3>' + (x.s.pill ? '<em>' + esc(x.s.pill) + '</em>' : '') + '<span class="sq-n">' + x.p + ' of ' + tot + ' filled</span><i class="sq-p" aria-hidden="true"><b style="width:' + pct + '%"></b></i></div><ul class="sq-u">' + cards + '</ul></section>';
    }).join('');
    list.innerHTML = out || '<p class="sq-e">' + (q ? 'No player or role matches “' + esc(q) + '”.' : 'No squads to show yet.') + '</p>';
  }
  function apply(raw) {
    try {
      var d = JSON.parse(raw);
      SQ = Object.keys(d).map(function (k) { var s = d[k]; if (s && s.id == null) s.id = k; return s; }).filter(function (s) { return s && s.live !== false; }).sort(function (a, b) { return (a.o == null ? 1e9 : a.o) - (b.o == null ? 1e9 : b.o); });
      if (sel !== 'all' && !SQ.some(function (s) { return String(s.id) === sel; })) sel = 'all';
      ready = true; draw(); return true;
    } catch (e) { return false; }
  }
  frame();
  box.addEventListener('click', function (e) { var b = e.target.closest('.sq-t button'); if (b) { sel = b.getAttribute('data-v'); draw(); } });
  box.querySelector('input').addEventListener('input', function () { q = this.value.trim().toLowerCase(); draw(); });
  var old; try { old = localStorage.getItem(CK); } catch (e) { }
  if (old) apply(old);
  fetch(SB + '/rest/v1/site_data?key=eq.ie_pl_squads&select=value', { cache: 'no-store', headers: { apikey: KEY } }).then(function (r) { return r.json(); }).then(function (r) { if (r && r[0] && apply(r[0].value)) { try { localStorage.setItem(CK, r[0].value); } catch (e) { } } else if (!ready) throw 0; })
    .catch(function () { if (!ready) box.querySelector('.sq-l').innerHTML = '<p class="sq-e">Could not load squads. Check your internet and try again.</p>'; });
  /* the page refreshes the roster by itself while it is open */
  setInterval(function () { if (document.hidden) return; fetch(SB + '/rest/v1/site_data?key=eq.ie_pl_squads&select=value', { cache: 'no-store', headers: { apikey: KEY } }).then(function (r) { return r.json(); }).then(function (r) { if (r && r[0] && r[0].value !== old) { old = r[0].value; apply(old); } }).catch(function () { }); }, 45000);
})();
