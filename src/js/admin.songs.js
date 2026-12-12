/* Elite HQ · Team songs (readable source, loaded after admin.01.js through window.__hq)
   The owner adds, orders and removes the team's YouTube songs here. They are saved in site_data key "ie_playlist" and reach the
   Elite Island player and the Elite Player page within a minute, with no build or deploy. (The old /playlist.json file still works too.) */
(function () {
  var Q = window.__hq; if (!Q) return;
  var $ = Q.$, esc = Q.esc, jf = Q.jf, toast = Q.toast, L = [], loaded = 0;
  function vid(s) { s = String(s || '').trim(); var m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/); if (m) return m[1]; return /^[\w-]{11}$/.test(s) ? s : ''; }
  function load() {
    return jf('site_data?key=eq.ie_playlist&select=value').then(function (a) {
      var j = null; try { j = a && a[0] && JSON.parse(a[0].value); } catch (e) { }
      L = (j && Array.isArray(j.tracks) ? j.tracks : []).filter(function (t) { return t && t.yt; }).map(function (t) { return { yt: String(t.yt), title: String(t.title || ''), artist: String(t.artist || '') }; });
      loaded = 1;
    });
  }
  function read() {
    var rows = document.querySelectorAll('#sg-list [data-i]'), out = [], bad = 0;
    [].forEach.call(rows, function (r) {
      var v = vid(r.querySelector('[data-k="yt"]').value), t = r.querySelector('[data-k="title"]').value.trim().slice(0, 120), a = r.querySelector('[data-k="artist"]').value.trim().slice(0, 80);
      if (!v) { if (r.querySelector('[data-k="yt"]').value.trim()) bad++; return; }
      out.push({ yt: v, title: t || 'Untitled', artist: a });
    });
    return { out: out, bad: bad };
  }
  function draw() {
    $('sg-list').innerHTML = L.length ? L.map(function (t, i) {
      return '<div class="row" data-i="' + i + '" style="gap:8px;margin:6px 0;align-items:center;flex-wrap:wrap">' +
        '<input data-k="title" placeholder="Song title" value="' + esc(t.title) + '" style="flex:1 1 150px">' +
        '<input data-k="artist" placeholder="Artist (optional)" value="' + esc(t.artist) + '" style="flex:1 1 120px">' +
        '<input data-k="yt" placeholder="YouTube link" value="' + esc(t.yt.length === 11 ? 'https://youtu.be/' + t.yt : t.yt) + '" style="flex:2 1 200px">' +
        '<button class="btn o" type="button" data-sg="up" title="Move up">↑</button><button class="btn o" type="button" data-sg="dn" title="Move down">↓</button>' +
        '<button class="btn o" type="button" data-sg="rm" title="Remove">✕</button></div>';
    }).join('') : '<p class="muted">No songs yet. Press <b>Add song</b>.</p>';
  }
  function pSongs() {
    var el = $('p-songs');
    el.innerHTML = '<div class="card hero"><h3>Team songs</h3><p class="muted" style="margin:6px 0 12px">These songs play in the Elite Island on every page and on <b>/player.html</b>. Paste a YouTube or YouTube Music link. Press <b>Save songs</b>; visitors get them within a minute, no deploy needed.</p>' +
      '<div id="sg-list"><p class="muted">Loading…</p></div><div class="row" style="gap:8px;margin-top:12px"><button class="btn o" type="button" data-sg="add">+ Add song</button><button class="btn" type="button" data-sg="save">Save songs</button></div></div>';
    (loaded ? Promise.resolve() : load()).then(draw).catch(function (e) { $('sg-list').innerHTML = '<p class="muted">Could not load: ' + esc(String(e.message || e).slice(0, 140)) + '</p>'; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-sg]'); if (!b || !$('p-songs') || !$('p-songs').contains(b)) return;
    var a = b.getAttribute('data-sg'), r = b.closest('[data-i]'), i = r ? +r.getAttribute('data-i') : -1;
    if (a !== 'save') { var cur = [].map.call(document.querySelectorAll('#sg-list [data-i]'), function (x) { return { yt: x.querySelector('[data-k="yt"]').value, title: x.querySelector('[data-k="title"]').value, artist: x.querySelector('[data-k="artist"]').value }; }); L = cur; }
    if (a === 'add') { L.push({ yt: '', title: '', artist: '' }); draw(); }
    else if (a === 'rm') { L.splice(i, 1); draw(); }
    else if (a === 'up' && i > 0) { L.splice(i - 1, 0, L.splice(i, 1)[0]); draw(); }
    else if (a === 'dn' && i < L.length - 1) { L.splice(i + 1, 0, L.splice(i, 1)[0]); draw(); }
    else if (a === 'save') {
      var x = read(); if (x.bad) { toast(x.bad + ' link(s) are not YouTube links. Fix or remove them.', 1); return; }
      Q.api('site_data', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([{ key: 'ie_playlist', value: JSON.stringify({ tracks: x.out }), updated_at: new Date().toISOString() }]) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); L = x.out; draw(); toast('Songs saved. Live within a minute.'); }).catch(function (er) { toast('Could not save (' + String(er.message || er).slice(0, 80) + ').', 1); });
    }
  });
  Q.PANES.songs = pSongs;
})();
