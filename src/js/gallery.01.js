/* Highlights & gallery page (v87). Data: site_data key ie_gallery = [{id,type:photo|clip|winner,t,img,yt,tn,d,cap,pin}] */
(function () {
  var SB = 'https://zmtpzdnwzqoswwvgbdbu.supabase.co', KEY = 'sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5', $ = function (i) { return document.getElementById(i) };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) };
  function okImg(u) { return /^(https:\/\/|\/img\/|data:image\/(png|jpeg|webp);base64,)/.test(String(u || '')) }
  function ytId(u) { var m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/); return m ? m[1] : '' }
  var ALL = [], type = 'all', tn = 'all', shown = [], cur = 0;
  var LAB = { photo: 'Photo', clip: 'Clip', winner: 'Winners' };
  function thumb(g) { return okImg(g.img) ? g.img : g.type === 'clip' && ytId(g.yt) ? 'https://i.ytimg.com/vi/' + ytId(g.yt) + '/hqdefault.jpg' : '' }
  function chips(id, list, cv, fn) { $(id).innerHTML = list.map(function (x) { return '<button type="button" class="ch' + (x[0] === cv ? ' on' : '') + '" data-v="' + esc(x[0]) + '">' + esc(x[1]) + '</button>' }).join(''); $(id).onclick = function (e) { var b = e.target.closest('button'); if (b) fn(b.dataset.v) } }
  function draw() {
    var evs = []; ALL.forEach(function (g) { if (g.tn && evs.indexOf(g.tn) < 0) evs.push(g.tn) });
    chips('ty', [['all', 'All'], ['photo', 'Photos'], ['clip', 'Clips'], ['winner', 'Winners']], type, function (v) { type = v; draw() });
    $('ev').hidden = evs.length < 2; chips('ev', [['all', 'All events']].concat(evs.map(function (e) { return [e, e] })), tn, function (v) { tn = v; draw() });
    shown = ALL.filter(function (g) { return (type === 'all' || g.type === type) && (tn === 'all' || g.tn === tn) && thumb(g) });
    if (!shown.length) {
      $('out').innerHTML = '<div class="empty"><svg viewBox="0 0 160 120" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><rect x="22" y="26" width="116" height="76" rx="8"/><circle cx="58" cy="54" r="10"/><path d="M26 96l36-30 24 20 18-14 30 26"/><path d="M118 12l4 9M122 12l-4 9"/></svg><p>' + (ALL.length ? 'Nothing in this filter yet.' : 'Highlights land here after the next tournament.') + '</p><a class="ch on" style="display:inline-block;text-decoration:none;line-height:24px" href="/tournaments.html">See tournaments</a></div>'; return
    }
    $('out').innerHTML = '<div class="gg">' + shown.map(function (g, i) {
      return '<button type="button" class="gi" data-i="' + i + '" aria-label="' + esc(g.t || LAB[g.type] || 'Open') + '"><img src="' + esc(thumb(g)) + '" alt="' + esc(g.t || '') + '" loading="' + (i < 4 ? 'eager' : 'lazy') + '" decoding="async"' + (i < 4 ? ' fetchpriority="high"' : '') + '><span class="tag ' + esc(g.type) + '">' + esc(LAB[g.type] || 'Photo') + '</span>' +
        (g.type === 'clip' ? '<span class="play"><i>▶</i></span>' : '') + (g.t || g.tn ? '<span class="cp"><b>' + esc(g.t || '') + '</b><small>' + esc(g.tn || '') + (g.d ? ' · ' + esc(g.d) : '') + '</small></span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function open(i) {
    cur = (i + shown.length) % shown.length; var g = shown[cur], y = g.type === 'clip' ? ytId(g.yt) : '', o = $('lb');
    if (!o) { o = document.createElement('div'); o.id = 'lb'; o.className = 'lb'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.appendChild(o); o.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (e.target === o || (b && b.dataset.a === 'x')) close(); else if (b) open(cur + (b.dataset.a === 'n' ? 1 : -1)) }) }
    o.innerHTML = '<button class="x" data-a="x" type="button" aria-label="Close">✕</button><div class="lb-s">' + (y ? '<iframe src="https://www.youtube-nocookie.com/embed/' + y + '?rel=0" title="' + esc(g.t || 'Clip') + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>' : '<img src="' + esc(thumb(g)) + '" alt="' + esc(g.t || '') + '">') + '</div><div class="lb-c"><button data-a="p" type="button" aria-label="Previous">‹</button><div><b>' + esc(g.t || '') + '</b><small>' + esc(g.cap || g.tn || '') + '</small></div><button data-a="n" type="button" aria-label="Next">›</button></div>';
    o.querySelector('.x').focus();
  }
  function close() { var o = $('lb'); if (o) o.remove() }
  $('out').addEventListener('click', function (e) { var b = e.target.closest('.gi'); if (b) open(+b.dataset.i) });
  addEventListener('keydown', function (e) { if (!$('lb')) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') open(cur + 1); else if (e.key === 'ArrowLeft') open(cur - 1) });
  function norm(v) { return (Array.isArray(v) ? v : []).filter(function (g) { return g && g.on !== false && /^(photo|clip|winner)$/.test(g.type) }).sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || String(b.d || '').localeCompare(String(a.d || '')) }) }
  var c = null; try { c = JSON.parse(localStorage.getItem('ie_gallery') || 'null') } catch (e) { }
  if (c) { ALL = norm(c); draw() } else draw();
  fetch(SB + '/rest/v1/site_data?key=eq.ie_gallery&select=value', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }).then(function (r) { return r.json() })
    .then(function (a) { var v = a && a[0] && JSON.parse(a[0].value); if (Array.isArray(v)) { try { localStorage.setItem('ie_gallery', JSON.stringify(v)) } catch (e) { } ALL = norm(v); draw() } }).catch(function () { });
})();
