/* Origin Island (v87)
   A small pill in the centred island group (top centre, under the header, PC and phone) that shows what matters right now: a live event, the next event
   countdown, open registration, and (for a team that registered on this device) the status of their
   team and a "Room ID is out" alert. Tap it to expand. Inspired by phone "island" status bars.
   - Works on every public page, no libraries, no timers while the tab is hidden.
   - Never shows on the Control Room. Visitors can hide it for the day.
   - Reads only public data. The room ID comes from the same private lookup the Tournaments page uses
     (registration ID + last 4 digits), at most once every 4 minutes. */
(function () {
  if (window.__ieIsland || /admin\.html|control-room/.test(location.pathname)) return;
  window.__ieIsland = 1;
  var SB = 'https://zmtpzdnwzqoswwvgbdbu.supabase.co', KEY = 'sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5';
  var H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  var d = document, R = d.documentElement;

  function copyText(v, b) {
    var label = b.getAttribute('data-l') || b.textContent; b.setAttribute('data-l', label);
    function done(ok) { b.textContent = ok ? 'Copied \u2713' : 'Hold to copy'; clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = label; }, 1600); }
    function legacy() {
      var ok = false, t = d.createElement('textarea');
      t.value = v; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;font-size:16px';
      d.body.appendChild(t); try { t.focus({ preventScroll: true }); } catch (e) { } t.select(); try { t.setSelectionRange(0, v.length); } catch (e) { }
      try { ok = d.execCommand('copy'); } catch (e) { }
      d.body.removeChild(t); return ok;
    }
    try { if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) { navigator.clipboard.writeText(v).then(function () { done(true); }, function () { done(legacy()); }); return; } } catch (e) { }
    done(legacy());
  }
  function J(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v } catch (e) { return def } }
  function S(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v) } catch (e) { return null } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function today() { return new Date().toISOString().slice(0, 10) }
  function safeUrl(u) { u = String(u || ''); return /^https:\/\//i.test(u) ? u : '' }
  function lite() { return R.classList.contains('ie-lite') || matchMedia('(prefers-reduced-motion: reduce)').matches }
  try { if (localStorage.getItem('ie_island_off') === today()) return } catch (e) { }

  var T = J('ie_tourneys', []), links = J('ie_links', {}), mine = J('ie_reg_mine', null), roomInfo = null, alertKey = '';
  var root, pill, txt, panel, open = false, idx = 0, rot = 0, tick = 0, polls = 0, pollT = 0, closeT = 0;

  /* ---------- what is happening ---------- */
  function when(t) { var x = t && t.start ? new Date(t.start) : null; return x && !isNaN(x) ? x : null }
  function cd(ms, secs) {
    if (ms <= 0) return 'now';
    var s = Math.floor(ms / 1e3), dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
    return dd ? dd + 'd ' + hh + 'h' : hh ? hh + 'h ' + mm + 'm' : secs ? mm + 'm ' + ss + 's' : mm + 'm';
  }
  function slides() {
    var L = [], now = Date.now(), live = T.filter(function (t) { return t && t.s === 'live' })[0],
      up = T.filter(function (t) { return t && t.s === 'up' }).map(function (t) { return { t: t, w: when(t) } })
        .sort(function (a, b) { return (a.w ? a.w.getTime() : 9e15) - (b.w ? b.w.getTime() : 9e15) }),
      nextUp = up.filter(function (x) { return !x.w || x.w.getTime() > now - 36e5 })[0] || up[0],
      yt = safeUrl(live && live.yt);
    if (alertKey && roomInfo) {
      L.push({ k: 'room', ico: '🔑', short: 'Room ID is out', title: 'Room ID is out', sub: esc(roomInfo.team || '') + (roomInfo.tournament ? ' · ' + esc(roomInfo.tournament) : ''), room: true });
    }
    if (live) L.push({ k: 'live', ico: '●', short: 'LIVE · ' + live.n, title: 'Live now', sub: esc(live.n) + (live.g ? ' · ' + esc(live.g) : ''), acts: [yt ? ['Watch', yt, 1] : ['Open', '/tournaments.html']] });
    if (roomInfo && !alertKey && roomInfo.verified != null) {
      L.push({ k: 'mine', ico: roomInfo.verified ? '✓' : '⏳', short: (roomInfo.team || 'Your team') + (roomInfo.verified ? ' · verified' : ' · approved'), title: roomInfo.verified ? 'Team verified' : 'Team approved', sub: esc(roomInfo.team || '') + ' · ' + esc(roomInfo.tournament || ''), acts: [['My registration', '/register.html#status']] });
    }
    if (nextUp) {
      var t = nextUp.t, ms = nextUp.w ? nextUp.w.getTime() - now : null, openReg = t.rg !== false && !/registration\s*-?\s*closed/i.test(t.stg || '');
      L.push({ k: 'next', ico: '⏱', short: t.n + (ms != null ? ' · ' + cd(ms) : ''), title: 'Next up', sub: esc(t.n) + (t.pz ? ' · Prize ' + esc(t.pz) : ''), t0: nextUp.w, acts: openReg ? [['Register', '/register.html?t=' + encodeURIComponent(t.n)]] : [['Details', '/tournaments.html']] });
      if (openReg && !mine) L.push({ k: 'reg', ico: '✍', short: 'Registration open', title: 'Registration open', sub: esc(t.n) + (t.en ? ' · Entry ' + esc(t.en) : ''), acts: [['Register', '/register.html?t=' + encodeURIComponent(t.n)]] });
    }
    return L;
  }

  /* ---------- drawing ---------- */
  function build() {
    root = d.createElement('div'); root.id = 'ie-island'; root.className = 'oi'; root.hidden = true;
    root.innerHTML = '<button type="button" class="oi-pill" aria-label="Site status" aria-expanded="false" aria-controls="oi-panel"><i class="oi-dot" aria-hidden="true"></i><span class="oi-txt" aria-live="polite"></span></button>' +
      '<div class="oi-panel" id="oi-panel" role="dialog" aria-label="Live status" hidden></div>';
    var h = d.getElementById('ie-isl'); if (!h) { h = d.createElement('div'); h.id = 'ie-isl'; h.className = 'ie-isl'; d.body.appendChild(h) } // shared centred group with the music island
    h.appendChild(root);
    pill = root.firstChild; txt = pill.querySelector('.oi-txt'); panel = root.lastChild;
    pill.addEventListener('click', function () { toggle() });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-oi]'); if (!b) return;
      var a = b.getAttribute('data-oi');
      if (a === 'close') toggle(false);
      else if (a === 'hide') { try { localStorage.setItem('ie_island_off', today()) } catch (x) { } root.remove(); clearInterval(rot); clearInterval(tick); clearTimeout(pollT) }
      else if (a === 'copy') { copyText(b.getAttribute('data-v'), b) }
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) toggle(false) });
    d.addEventListener('click', function (e) { if (open && !root.contains(e.target)) toggle(false) });
  }
  function paintPill(L) {
    if (!L.length) { root.hidden = true; return }
    root.hidden = false; idx = idx % L.length; var s = L[idx];
    txt.textContent = s.short; pill.setAttribute('data-k', s.k);
    pill.setAttribute('aria-label', s.short + '. Tap for details');
  }
  function paintPanel(L) {
    var now = Date.now();
    panel.innerHTML = '<div class="oi-h"><b>Indian Elite</b><button type="button" data-oi="close" aria-label="Close">✕</button></div>' +
      L.map(function (s) {
        var body = '<div class="oi-r" data-k="' + s.k + '"><span class="oi-i" aria-hidden="true">' + s.ico + '</span><div class="oi-b"><strong>' + s.title + '</strong><small>' + s.sub + '</small>';
        if (s.t0) body += '<em class="oi-cd" data-t0="' + s.t0.getTime() + '">' + cd(s.t0.getTime() - now, true) + '</em>';
        if (s.room && roomInfo) body += roomHtml();
        if (s.acts) body += '<div class="oi-a">' + s.acts.map(function (a) { return '<a class="oi-btn" href="' + esc(a[1]) + '"' + (a[2] ? ' target="_blank" rel="noopener"' : '') + '>' + esc(a[0]) + '</a>' }).join('') + '</div>';
        return body + '</div></div>';
      }).join('') +
      '<div class="oi-f">' + (safeUrl(links.wach) ? '<a class="oi-btn" href="' + esc(links.wach) + '" target="_blank" rel="noopener">WhatsApp channel</a>' : '') + '<button type="button" class="oi-btn o" data-oi="hide">Hide for today</button></div>';
  }
  function roomHtml() {
    return (roomInfo.groups || []).filter(function (g) { return g.released && g.rooms && g.rooms.length }).map(function (g) {
      return '<div class="oi-room"><small>' + esc(g.grp) + (g.starts_at ? ' · ' + esc(g.starts_at) : '') + '</small>' + g.rooms.map(function (r) {
        return '<div class="oi-rm"><span>M' + esc(r.match) + (r.map ? ' · ' + esc(r.map) : '') + '</span><code>' + esc(r.room_id) + '</code><button type="button" class="oi-btn sm" data-oi="copy" data-v="' + esc(r.room_id) + '">Copy ID</button>' +
          (r.room_pw ? '<code>' + esc(r.room_pw) + '</code><button type="button" class="oi-btn sm" data-oi="copy" data-v="' + esc(r.room_pw) + '">Copy pw</button>' : '') +
          '<a class="oi-btn sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('Indian Elite room, match ' + r.match + (r.map ? ' (' + r.map + ')' : '') + '\nID: ' + r.room_id + (r.room_pw ? '\nPassword: ' + r.room_pw : '')) + '">Send on WhatsApp</a></div>';
      }).join('') + '</div>';
    }).join('');
  }
  function render() { var L = slides(); paintPill(L); if (open) paintPanel(L); return L }
  function toggle(v) {
    open = v === undefined ? !open : v; clearTimeout(closeT);
    pill.setAttribute('aria-expanded', open ? 'true' : 'false'); root.classList.toggle('on', open);
    if (open) { panel.hidden = false; paintPanel(slides()); clearInterval(tick); tick = setInterval(function () { [].forEach.call(panel.querySelectorAll('.oi-cd'), function (n) { n.textContent = cd(+n.getAttribute('data-t0') - Date.now(), true) }) }, 1000) }
    else { clearInterval(tick); setTimeout(function () { if (!open) panel.hidden = true }, lite() ? 0 : 260) }
  }

  /* ---------- data ---------- */
  function refreshTournaments() {
    fetch(SB + '/rest/v1/site_data?key=eq.ie_tourneys&select=value', { headers: H }).then(function (r) { return r.json() })
      .then(function (a) { var v = a && a[0] && JSON.parse(a[0].value); if (Array.isArray(v)) { T = v; render() } }).catch(function () { });
    fetch(SB + '/rest/v1/site_data?key=eq.ie_links&select=value', { headers: H }).then(function (r) { return r.json() })
      .then(function (a) { var v = a && a[0] && JSON.parse(a[0].value); if (v && typeof v === 'object') links = v }).catch(function () { });
  }
  function pollRoom() {
    clearTimeout(pollT);
    mine = J('ie_reg_mine', null);
    if (!mine || !mine.id || !mine.w || polls >= 10 || d.hidden && polls) { if (mine && polls < 10) pollT = setTimeout(pollRoom, 240000); return }
    polls++;
    fetch(SB + '/rest/v1/rpc/reg_rooms', { method: 'POST', headers: H, body: JSON.stringify({ p_id: mine.id, p_wa: mine.w }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json() })
      .then(function (r) {
        if (!r || !r.found || !r.approved) { roomInfo = null; render(); return }
        roomInfo = r;
        var sig = (r.groups || []).filter(function (g) { return g.released && g.rooms && g.rooms.length }).map(function (g) { return g.grp + ':' + g.rooms.map(function (x) { return x.room_id + x.room_pw }).join(',') }).join('|');
        var seen = J('ie_island_seen', '');
        if (sig && sig !== seen) {
          alertKey = sig; try { localStorage.setItem('ie_island_seen', JSON.stringify(sig)) } catch (e) { }
          idx = 0; render(); root.classList.add('ping'); try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate([60, 40, 60]) } catch (e) { }
          if (!open) { toggle(true); closeT = setTimeout(function () { if (open) toggle(false) }, 9000) }
          setTimeout(function () { root.classList.remove('ping') }, 4000);
        } else if (sig) { alertKey = ''; roomInfo.released = true; render() } else render();
        pollT = setTimeout(pollRoom, 240000);
      }).catch(function () { /* rate limited or offline: stay quiet */ });
  }

  function start() {
    build(); render(); refreshTournaments();
    setTimeout(pollRoom, 2500);
    rot = setInterval(function () { if (open || d.hidden || lite()) return; var L = slides(); if (L.length > 1) { idx = (idx + 1) % L.length; txt.classList.add('swap'); setTimeout(function () { paintPill(L); txt.classList.remove('swap') }, 160) } else paintPill(L) }, 5200);
    setInterval(function () { if (!d.hidden && !open) render() }, 30000);
    d.addEventListener('visibilitychange', function () { if (!d.hidden) render() });
  }
  if (d.body) start(); else d.addEventListener('DOMContentLoaded', start);
})();
