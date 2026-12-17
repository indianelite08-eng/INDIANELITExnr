/* Elite HQ · v87 add-on panes (readable source, loaded after admin.01.js through window.__hq)
     Desk            one-tap Approve / Verify / Waitlist / Reject, keyboard shortcuts, WhatsApp room-ID sender
     Gallery & sponsors   photos, clips, winner posters, sponsor logos, WhatsApp channel link
     Signups         newsletter / WhatsApp-channel subscribers
     Backups         nightly snapshots, download, restore                                                  */
(function () {
  var Q = window.__hq; if (!Q) return;
  var $ = Q.$, esc = Q.esc, jf = Q.jf, toast = Q.toast, D = Q.D;
  var SQLMSG = 'Run supabase/00-ALL-IN-ONE.sql in the Supabase SQL editor first.';
  function rpc(name, body) {
    return Q.api('rpc/' + name, { method: 'POST', body: JSON.stringify(body || {}) }).then(function (r) {
      if (r.ok) return r.json();
      return r.text().then(function (t) { var e = new Error(/PGRST202|42883|does not exist/.test(t) || r.status === 404 ? SQLMSG : (/not_owner/.test(t) ? 'Your email is not an owner.' : /not_approved/.test(t) ? 'Approve the team first.' : t.slice(0, 120))); throw e });
    });
  }
  function ago(iso) { var s = (Date.now() - new Date(iso)) / 1000; return s < 90 ? 'just now' : s < 5400 ? Math.round(s / 60) + ' min ago' : s < 129600 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago' }
  function digits(w) { var n = String(w || '').replace(/\D/g, ''); return n.length > 10 ? n.slice(-10) : n }
  function lsGet(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d } catch (e) { return d } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }
  function download(name, text, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove() }, 500) }
  function csv(rows) { return rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c }).join(',') }).join('\n') }
  function shrink(file, max, type, q) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { var s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { b ? ok({ blob: b, w: c.width, h: c.height }) : no(new Error('Could not convert the image')) }, type, q) };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('That file is not a readable image')) }; im.src = u;
    });
  }
  function upload(path, blob) {
    return Q.token().then(function (t) { return fetch(Q.SB_URL + '/storage/v1/object/media/' + path, { method: 'POST', headers: { apikey: Q.KEY, Authorization: 'Bearer ' + t, 'Content-Type': blob.type, 'x-upsert': 'true' }, body: blob }) })
      .then(function (r) { if (!r.ok) return r.text().then(function (t) { throw new Error('Upload failed. ' + SQLMSG + ' (' + t.slice(0, 80) + ')') }); return Q.SB_URL + '/storage/v1/object/public/media/' + path });
  }
  function rid() { return Math.random().toString(36).slice(2, 9) }

  /* ===================================================================== DESK */
  var RG = [], tour = '', view = 'verify', q = '', loadedAt = 0, focusId = '', ROOMS = {}, busy = {};
  function stat(p) { return p.status || 'pending' }
  function tours() { var n = D.ie_tourneys.filter(function (t) { return t.s !== 'past' }).map(function (t) { return t.n }); RG.forEach(function (e) { var x = e.payload.tournament; if (x && n.indexOf(x) < 0) n.push(x) }); return n }
  function mine() { return RG.filter(function (e) { return !tour || e.payload.tournament === tour }) }
  function bucket(e) { var p = e.payload, s = stat(p); return s === 'approved' ? (p.verified ? 'verified' : 'verify') : s === 'pending' ? 'approve' : s }
  function inView(e) { var b = bucket(e); return view === 'all' ? true : view === 'approve' ? (b === 'approve' || b === 'waitlist') : view === 'rooms' ? b === 'verified' || b === 'verify' : b === view }
  function dupUids(e) {
    var mineU = (e.payload.roster || []).map(function (r) { return String(r.uid || '').trim() }).filter(Boolean), out = [];
    RG.forEach(function (o) { if (o.id === e.id || o.payload.tournament !== e.payload.tournament || /rejected/.test(stat(o.payload))) return; (o.payload.roster || []).forEach(function (r) { if (mineU.indexOf(String(r.uid || '').trim()) > -1 && out.indexOf(o.payload.team) < 0) out.push(o.payload.team) }) });
    return out;
  }
  function slotInfo() {
    var t = D.ie_tourneys.filter(function (x) { return x.n === tour })[0] || {}, cap = parseInt(t.sl, 10) || 0, ok = mine().filter(function (e) { return stat(e.payload) === 'approved' }).length;
    return { cap: cap, used: ok };
  }
  function feeOf(name) { var t = ((D && D.ie_tourneys) || []).filter(function (x) { return x.n === name })[0]; return t ? (parseInt(t.fee, 10) || 0) : 0 }
  function payLine(p) {
    if (p.pay_utr) return '<div class="sm-t dk-pay">💳 ₹' + esc(p.pay_amt || '?') + ' · UTR <code>' + esc(p.pay_utr) + '</code> <span class="muted">· match it with your UPI history</span></div>';
    return feeOf(p.tournament) > 0 ? '<div class="dk-warn">⚠ Paid tournament (₹' + feeOf(p.tournament) + ') but no payment reference was entered.</div>' : '';
  }
  function card(e, i) {
    var p = e.payload, b = bucket(e), id = esc(e.id), dups = dupUids(e), wn = digits(p.whatsapp);
    var chip = { verified: '<span class="chip live">verified ✓</span>', verify: '<span class="chip warn pulse">needs verify</span>', approve: '<span class="chip warn">pending</span>', waitlist: '<span class="chip none">waitlist</span>', rejected: '<span class="chip none">rejected</span>' }[b] || '';
    var ros = (p.roster || []).map(function (r) { return '<span>' + (r.role === 'captain' ? '👑 ' : r.role === 'sub' ? '🔁 ' : '') + esc(r.ign) + ' · <code>' + esc(r.uid) + '</code></span>' }).join('');
    var acts = '';
    if (b === 'verify') acts = '<button class="btn" data-k="verify" data-id="' + id + '">✔ Verify</button><button class="btn o" data-k="waitlist" data-id="' + id + '">Waitlist</button><button class="btn o danger" data-k="reject" data-id="' + id + '">Reject</button>';
    else if (b === 'verified') acts = '<button class="btn o" data-k="unverify" data-id="' + id + '">Undo verify</button><button class="btn o danger" data-k="reject" data-id="' + id + '">Reject</button>';
    else acts = '<button class="btn" data-k="approve" data-id="' + id + '">✓ Approve</button>' + (b === 'rejected' ? '' : '<button class="btn o danger" data-k="reject" data-id="' + id + '">Reject</button>');
    return '<article class="card dk-c' + (e.id === focusId ? ' on' : '') + '" tabindex="0" data-id="' + id + '" style="--i:' + Math.min(i, 10) + '">' +
      '<label class="dk-sel"><input type="checkbox" data-sel="' + id + '" aria-label="Select ' + esc(p.team) + '"></label>' +
      '<div class="dk-slot" title="Slot">' + (stat(p) === 'approved' && p.slot ? esc(p.slot) : '–') + '</div><div class="dk-m"><div class="dk-t"><b>' + esc(p.team) + '</b>' + (p.tag ? ' <span class="muted">[' + esc(p.tag) + ']</span>' : '') + ' ' + chip + '</div>' +
      '<div class="sm-t muted">' + esc(p.reg_id || '') + ' · ' + ago(e.created_at) + (p.rtype ? ' · ' + esc(p.rtype) : '') + (p.city ? ' · ' + esc(p.city) : '') + '</div>' +
      '<div class="sm-t">👤 ' + esc(p.captain || '') + ' · <a href="https://wa.me/91' + wn + '" target="_blank" rel="noopener">' + esc(p.whatsapp || '') + '</a>' + (p.email ? ' · ' + esc(p.email) : '') + '</div>' +
      payLine(p) +
      (dups.length ? '<div class="dk-warn">⚠ A player ID also appears in: ' + dups.map(esc).join(', ') + '</div>' : '') +
      '<div class="dk-r">' + ros + '</div>' +
      '<div class="row dk-a"><input data-note="' + id + '" value="' + esc(p.note || '') + '" placeholder="Note shown to the team (optional)" maxlength="300">' + acts + '</div></div></article>';
  }
  function roomRows() {
    var rows = mine().filter(function (e) { return bucket(e) === 'verified' || bucket(e) === 'verify' }), R = ROOMS[tour];
    if (R === undefined) { return '<div class="card muted">Loading rooms…</div>' }
    var sent = lsGet('ie_dk_sent', {});
    if (!R.length) return '<div class="card muted">No room IDs saved for this tournament yet. Add them in <b>Groups, room ID &amp; results</b>, then come back.</div>';
    return '<div class="card muted sm-t">Tap <b>WhatsApp</b> to open a ready message to the captain. Sent teams get a tick. Works on every phone.</div>' + rows.map(function (e) {
      var p = e.payload, msg = roomMsg(e), key = tour + '|' + e.id + '|' + sigRooms(e);
      return '<article class="card dk-c"><div class="dk-slot">' + esc(p.slot || '–') + '</div><div class="dk-m"><div class="dk-t"><b>' + esc(p.team) + '</b> ' + (sent[key] ? '<span class="chip live">sent ✓</span>' : '') + '</div><div class="sm-t muted">' + esc(p.captain || '') + ' · ' + esc(p.whatsapp || '') + '</div>' +
        (msg ? '<div class="row dk-a"><button class="btn" data-wa="' + esc(e.id) + '">WhatsApp room ID</button><button class="btn o" data-cp="' + esc(e.id) + '">Copy message</button></div>' : '<div class="dk-warn">Not in a group with room details yet.</div>') + '</div></article>';
    }).join('');
  }
  function teamRooms(e) { var tm = String(e.payload.team || '').trim().toLowerCase(); return (ROOMS[tour] || []).filter(function (r) { return (r.teams || []).indexOf(tm) > -1 && r.room_id }) }
  function sigRooms(e) { return teamRooms(e).map(function (r) { return r.grp + r.match_no + r.room_id + r.room_pw }).join('').length + ':' + teamRooms(e).map(function (r) { return r.room_id }).join('') }
  function roomMsg(e) {
    var rs = teamRooms(e); if (!rs.length) return '';
    var p = e.payload, by = {}; rs.forEach(function (r) { (by[r.grp] = by[r.grp] || []).push(r) });
    var out = 'Hi ' + (p.captain || 'captain') + ', here are the custom room details for *' + p.team + '* in ' + tour + ':\n';
    Object.keys(by).forEach(function (g) { out += '\n*' + g + '*' + (by[g][0].starts_at ? ' · ' + by[g][0].starts_at : '') + '\n'; by[g].sort(function (a, b) { return a.match_no - b.match_no }).forEach(function (r) { out += 'Match ' + r.match_no + (r.map ? ' (' + r.map + ')' : '') + ': Room ID ' + r.room_id + (r.room_pw ? ' · Password ' + r.room_pw : '') + '\n' }) });
    return out + '\nJoin 10 minutes early. Do not share the room ID. Good luck! 🔥 Indian Elite';
  }
  function loadRooms() {
    if (!tour || ROOMS[tour] !== undefined) return;
    ROOMS[tour] = undefined;
    jf('tourney_rooms?select=*&tournament=eq.' + encodeURIComponent(tour) + '&order=grp.asc,match_no.asc').then(function (r) { ROOMS[tour] = r || []; if (view === 'rooms') draw() }).catch(function () { ROOMS[tour] = []; if (view === 'rooms') draw() });
  }
  function draw() {
    var el = $('p-desk'); if (!el) return;
    var ts = tours(); if (!tour || ts.indexOf(tour) < 0) tour = ts[0] || '';
    var all = mine(), cnt = { verify: 0, verified: 0, approve: 0, waitlist: 0, rejected: 0 }; all.forEach(function (e) { cnt[bucket(e)]++ });
    var si = slotInfo(), ql = q.toLowerCase();
    var list = all.filter(inView).filter(function (e) { var p = e.payload; return !ql || (p.team + ' ' + (p.tag || '') + ' ' + (p.captain || '') + ' ' + (p.whatsapp || '') + ' ' + (p.reg_id || '') + ' ' + (p.roster || []).map(function (r) { return r.ign + ' ' + r.uid }).join(' ')).toLowerCase().indexOf(ql) > -1 });
    var lastDl = +localStorage.getItem('ie_bk_dl') || 0, stale = !lastDl || Date.now() - lastDl > 7 * 864e5;
    var tabs = [['verify', 'Needs verify', cnt.verify], ['approve', 'Pending / waitlist', cnt.approve + cnt.waitlist], ['verified', 'Verified', cnt.verified], ['rooms', 'Send room ID', cnt.verified + cnt.verify], ['rejected', 'Rejected', cnt.rejected], ['all', 'All', all.length]];
    el.innerHTML = '<div class="dk-top"><select id="dk-t" aria-label="Tournament">' + ts.map(function (n) { return '<option' + (n === tour ? ' selected' : '') + '>' + esc(n) + '</option>' }).join('') + '</select>' +
      '<div class="dk-kpi"><b>' + si.used + (si.cap ? ' / ' + si.cap : '') + '</b><small>slots taken</small></div><div class="dk-kpi"><b>' + cnt.verified + '</b><small>verified</small></div><div class="dk-kpi' + (cnt.verify ? ' hot' : '') + '"><b>' + cnt.verify + '</b><small>to verify</small></div>' +
      '<button class="btn o sm" id="dk-rf" type="button">↻ Refresh</button></div>' +
      (stale ? '<div class="card dk-note">📦 You have not downloaded a backup this week. <button class="btn o sm" data-go="bkp" type="button">Open Backups</button></div>' : '') +
      '<div class="dk-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (view === t[0]) + '" class="' + (view === t[0] ? 'on' : '') + '" data-v="' + t[0] + '">' + t[1] + (t[2] ? ' <i>' + t[2] + '</i>' : '') + '</button>' }).join('') + '</div>' +
      (view === 'rooms' ? '' : '<div class="row dk-bar"><input id="dk-q" type="search" placeholder="Search team, player, UID, WhatsApp…" value="' + esc(q) + '"><span class="muted sm-t dk-keys">Keys: <kbd>J</kbd>/<kbd>K</kbd> move · <kbd>V</kbd> verify · <kbd>A</kbd> approve · <kbd>X</kbd> reject</span></div>' +
        '<div class="row dk-bulk" id="dk-bulk" hidden><b id="dk-n"></b><button class="btn sm" data-b="verify" type="button">Verify selected</button><button class="btn o sm" data-b="approve" type="button">Approve selected</button><button class="btn o sm danger" data-b="reject" type="button">Reject selected</button><button class="btn o sm" data-b="all" type="button">Select all shown</button></div>') +
      '<div id="dk-l">' + (view === 'rooms' ? roomRows() : list.length ? list.map(card).join('') : '<div class="card muted dk-empty">' + (all.length ? 'Nothing here. 🎉' : 'No registrations yet for this tournament.') + '</div>') + '</div>';
    if (view === 'rooms') loadRooms();
  }
  function load() { return jf('entries?select=id,created_at,payload&payload->>type=eq.tournament_registration&order=created_at.asc&limit=1500').then(function (r) { RG = r || []; loadedAt = Date.now(); draw() }).catch(function (e) { var el = $('p-desk'); if (el) el.innerHTML = '<div class="card">Could not load registrations: ' + esc(e.message) + '</div>' }) }
  function setRow(id, payload) { RG.forEach(function (e) { if (e.id === id) e.payload = payload }) }
  function nextAfter(id) { var l = mine().filter(inView), i = l.findIndex(function (e) { return e.id === id }); return (l[i + 1] || l[i - 1] || {}).id || '' }
  function act(id, a) {
    if (busy[id]) return; busy[id] = 1;
    var inp = document.querySelector('[data-note="' + id + '"]'), note = inp && inp.value !== undefined ? inp.value : null, nxt = nextAfter(id);
    rpc('reg_desk_act', { p_id: id, p_action: a, p_note: note && note.trim() ? note.trim() : null }).then(function (p) {
      setRow(id, p); focusId = nxt; draw(); var n = focusId && document.querySelector('.dk-c[data-id="' + focusId + '"]'); if (n) { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'center', behavior: 'smooth' }) }
      toast({ verify: 'Verified ✓', approve: 'Approved', reject: 'Rejected', waitlist: 'Moved to waitlist', unverify: 'Verification removed', restore: 'Restored' }[a] || 'Done');
    }).catch(function (e) { toast(e.message, 1) }).then(function () { delete busy[id] });
  }
  function selected() { return [].map.call(document.querySelectorAll('#dk-l [data-sel]:checked'), function (c) { return c.getAttribute('data-sel') }) }
  function pDesk() {
    var el = $('p-desk'); if (!el) return;
    if (!el.dataset.on) {
      el.dataset.on = 1;
      el.addEventListener('change', function (e) {
        if (e.target.id === 'dk-t') { tour = e.target.value; draw() }
        if (e.target.matches('[data-sel]')) { var n = selected().length, b = $('dk-bulk'); b.hidden = !n; $('dk-n').textContent = n + ' selected' }
      });
      el.addEventListener('input', function (e) { if (e.target.id === 'dk-q') { q = e.target.value; clearTimeout(pDesk._t); pDesk._t = setTimeout(function () { var pos = e.target.selectionStart; draw(); var i = $('dk-q'); if (i) { i.focus(); i.setSelectionRange(pos, pos) } }, 180) } });
      el.addEventListener('click', function (e) {
        var t = e.target, b;
        if ((b = t.closest('[data-k]'))) act(b.getAttribute('data-id'), b.getAttribute('data-k'));
        else if ((b = t.closest('.dk-tabs [data-v]'))) { view = b.getAttribute('data-v'); draw() }
        else if (t.closest('#dk-rf')) load();
        else if ((b = t.closest('[data-go]'))) Q.go(b.getAttribute('data-go'));
        else if ((b = t.closest('[data-b]'))) {
          var a = b.getAttribute('data-b');
          if (a === 'all') { [].forEach.call(document.querySelectorAll('#dk-l [data-sel]'), function (c) { c.checked = true }); var n = selected().length; $('dk-bulk').hidden = !n; $('dk-n').textContent = n + ' selected'; return }
          var ids = selected(); if (!ids.length) return;
          if (a === 'reject' && !confirm('Reject ' + ids.length + ' team(s)?')) return;
          rpc('reg_desk_bulk', { p_ids: ids, p_action: a }).then(function (r) { toast(r.done + ' done' + (r.skipped ? ', ' + r.skipped + ' skipped' : '')); return load() }).catch(function (x) { toast(x.message, 1) });
        }
        else if ((b = t.closest('[data-wa]'))) {
          var e1 = RG.filter(function (x) { return x.id === b.getAttribute('data-wa') })[0], m = e1 && roomMsg(e1); if (!m) { toast('Not in a group with room details yet', 1); return }
          var sent = lsGet('ie_dk_sent', {}); sent[tour + '|' + e1.id + '|' + sigRooms(e1)] = Date.now(); lsSet('ie_dk_sent', sent);
          window.open('https://wa.me/91' + digits(e1.payload.whatsapp) + '?text=' + encodeURIComponent(m), '_blank', 'noopener'); setTimeout(draw, 400);
        }
        else if ((b = t.closest('[data-cp]'))) { var e2 = RG.filter(function (x) { return x.id === b.getAttribute('data-cp') })[0], m2 = e2 && roomMsg(e2); if (m2) navigator.clipboard.writeText(m2).then(function () { toast('Message copied') }, function () { if(window.ieCopy)ieCopy(m2,'Message copied') }) }
      });
      document.addEventListener('keydown', function (e) {
        if (!el.classList.contains('on') || /INPUT|TEXTAREA|SELECT/.test((e.target.tagName || '')) || e.ctrlKey || e.metaKey || e.altKey) return;
        var l = [].slice.call(document.querySelectorAll('#dk-l .dk-c')), i = l.indexOf(document.activeElement.closest && document.activeElement.closest('.dk-c')), k = e.key.toLowerCase();
        if (k === 'j' || k === 'k') { e.preventDefault(); var n = l[Math.max(0, Math.min(l.length - 1, i + (k === 'j' ? 1 : -1)))]; if (n) { n.focus(); n.scrollIntoView({ block: 'center' }); focusId = n.getAttribute('data-id') } }
        else if (i > -1 && (k === 'v' || k === 'a' || k === 'x')) { var id = l[i].getAttribute('data-id'), b = bucketOf(id); if (k === 'v' && b === 'verify') act(id, 'verify'); else if (k === 'a' && b !== 'verify' && b !== 'verified') act(id, 'approve'); else if (k === 'x' && confirm('Reject this team?')) act(id, 'reject') }
      });
    }
    if (!loadedAt || Date.now() - loadedAt > 60000) { el.innerHTML = '<div class="card muted">Loading registrations…</div>'; load() } else draw();
  }
  function bucketOf(id) { var e = RG.filter(function (x) { return x.id === id })[0]; return e ? bucket(e) : '' }

  /* ============================================================= GALLERY & SPONSORS */
  function pMedia() {
    var el = $('p-media'); if (!el) return;
    var G = D.ie_gallery, SP = D.ie_sponsors, L = D.ie_links || (D.ie_links = {}), evs = D.ie_tourneys.map(function (t) { return t.n });
    el.innerHTML = '<div class="card"><h3>WhatsApp channel</h3><p class="muted sm-t">The "Join our WhatsApp channel" button on the home page, Tournaments, Highlights and the Island.</p><div class="row"><input id="md-wa" value="' + esc(L.wach || '') + '" placeholder="https://whatsapp.com/channel/…" style="flex:1;min-width:220px"><button class="btn" id="md-wasv" type="button">Save link</button></div></div>' +
      '<div class="card"><h3>Add to Highlights</h3><div class="grid2 dk-form"><label>Type<select id="md-ty"><option value="photo">Photo</option><option value="clip">Clip (YouTube)</option><option value="winner">Winner poster</option></select></label>' +
      '<label>Title<input id="md-t" maxlength="80" placeholder="Grand final booyah"></label><label>Tournament<input id="md-tn" list="md-ev" maxlength="60" placeholder="Pick or type"><datalist id="md-ev">' + evs.map(function (n) { return '<option>' + esc(n) + '</option>' }).join('') + '</datalist></label>' +
      '<label>Date<input id="md-d" type="date" value="' + new Date().toISOString().slice(0, 10) + '"></label><label id="md-yl" hidden>YouTube link<input id="md-yt" placeholder="https://youtu.be/…"></label><label id="md-fl">Picture (JPG, PNG, WebP)<input id="md-f" type="file" accept="image/png,image/jpeg,image/webp" data-noresize="1"></label>' +
      '<label>Or picture link<input id="md-u" placeholder="https://…"></label></div><div class="row" style="margin-top:8px"><button class="btn" id="md-add" type="button">Add</button><span class="muted sm-t" id="md-m"></span></div></div>' +
      '<div class="card"><h3>Winner poster</h3><p class="muted sm-t">Draws a sketch-style poster from a tournament points table (top 3) and adds it to Highlights.</p><div class="row"><select id="md-pt">' + D.ie_tourneys.filter(function (t) { return (t.lb || []).length }).map(function (t) { return '<option>' + esc(t.n) + '</option>' }).join('') + '</select><button class="btn o" id="md-pv" type="button">Preview</button><button class="btn" id="md-pp" type="button">Post to Highlights</button></div></div>' +
      '<div class="card"><h3>Highlights (' + G.length + ')</h3><div class="dk-g">' + (G.length ? G.map(function (g, i) { var im = g.img || (g.yt && /youtu/.test(g.yt) ? 'https://i.ytimg.com/vi/' + (String(g.yt).match(/([A-Za-z0-9_-]{11})(?:[?&].*)?$/) || [])[1] + '/mqdefault.jpg' : ''); return '<div class="dk-gi"><img src="' + esc(im) + '" alt="" loading="lazy"><b>' + esc(g.t || g.type) + '</b><small class="muted">' + esc(g.type) + (g.tn ? ' · ' + esc(g.tn) : '') + '</small><div class="row"><button class="btn o sm" data-gp="' + i + '" type="button">' + (g.pin ? 'Unpin' : 'Pin') + '</button><button class="btn o sm" data-gh="' + i + '" type="button">' + (g.on === false ? 'Show' : 'Hide') + '</button><button class="btn o sm danger" data-gd="' + i + '" type="button">Delete</button></div></div>' }).join('') : '<p class="muted">Nothing yet.</p>') + '</div></div>' +
      '<div class="card"><h3>Sponsors &amp; partners (' + SP.length + ')</h3><div class="dk-sp">' + SP.map(function (s, i) { return '<div class="dk-spi"><img src="' + esc(s.logo || '') + '" alt=""><div style="flex:1;min-width:0"><b>' + esc(s.n) + '</b><small class="muted"> ' + esc(s.tier || 'partner') + '</small><div class="sm-t muted">' + esc(s.u || '') + '</div></div><button class="btn o sm" data-sh="' + i + '" type="button">' + (s.on === false ? 'Show' : 'Hide') + '</button><button class="btn o sm danger" data-sd="' + i + '" type="button">Delete</button></div>' }).join('') + '</div>' +
      '<div class="grid2 dk-form"><label>Name<input id="sp-n" maxlength="50"></label><label>Website (https://)<input id="sp-u" placeholder="https://…"></label><label>Level<select id="sp-t"><option value="title">Title sponsor</option><option value="gold">Gold</option><option value="partner" selected>Partner</option></select></label><label>Logo (PNG/WebP, transparent is best)<input id="sp-f" type="file" accept="image/png,image/jpeg,image/webp" data-noresize="1"></label></div><div class="row" style="margin-top:8px"><button class="btn" id="sp-add" type="button">Add sponsor</button><span class="muted sm-t" id="sp-m"></span></div></div>';
    var ty = $('md-ty'); ty.onchange = function () { $('md-yl').hidden = ty.value !== 'clip'; $('md-fl').hidden = ty.value === 'clip' };
    $('md-wasv').onclick = function () { var v = $('md-wa').value.trim(); if (v && !/^https:\/\/(chat\.whatsapp\.com|whatsapp\.com\/channel|wa\.me)\//i.test(v)) { toast('Use a https://whatsapp.com/channel/… or chat.whatsapp.com link', 1); return } L.wach = v; Q.save(['ie_links'], 'Channel link saved') };
    function addItem(it) { G.unshift(it); return Q.save(['ie_gallery'], 'Added to Highlights') }
    $('md-add').onclick = function () {
      var type = ty.value, m = $('md-m'), base = { id: rid(), type: type, t: $('md-t').value.trim().slice(0, 80), tn: $('md-tn').value.trim().slice(0, 60), d: $('md-d').value, on: true };
      if (type === 'clip') { var y = $('md-yt').value.trim(); if (!/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(y)) { m.textContent = 'Paste a YouTube link.'; return } base.yt = y; return void addItem(base) }
      var f = $('md-f').files[0], u = $('md-u').value.trim();
      if (!f && !/^https:\/\//.test(u)) { m.textContent = 'Pick a picture or paste an https link.'; return }
      m.textContent = 'Working…'; $('md-add').disabled = true;
      (f ? shrink(f, 1800, 'image/webp', .84).then(function (r) { return upload('gallery/' + base.id + '.webp', r.blob) }) : Promise.resolve(u)).then(function (url) { base.img = url; return addItem(base) }).catch(function (e) { m.textContent = e.message; $('md-add').disabled = false });
    };
    var clickMap = function (e) {
      var b = e.target.closest('button'), i;
      if (!b) return;
      if (b.dataset.gp != null) { i = +b.dataset.gp; G[i].pin = !G[i].pin; Q.save(['ie_gallery']) }
      else if (b.dataset.gh != null) { i = +b.dataset.gh; G[i].on = G[i].on === false; Q.save(['ie_gallery']) }
      else if (b.dataset.gd != null) { i = +b.dataset.gd; if (confirm('Delete this item from Highlights?')) { var g = G.splice(i, 1)[0]; var m = g && /\/object\/public\/media\/(gallery\/[A-Za-z0-9._-]+)$/.exec(g.img || ''); if (m) Q.token().then(function (t) { fetch(Q.SB_URL + '/storage/v1/object/media/' + m[1], { method: 'DELETE', headers: { apikey: Q.KEY, Authorization: 'Bearer ' + t } }) }).catch(function () { }); Q.save(['ie_gallery'], 'Deleted') } }
      else if (b.dataset.sh != null) { i = +b.dataset.sh; SP[i].on = SP[i].on === false; Q.save(['ie_sponsors']) }
      else if (b.dataset.sd != null) { i = +b.dataset.sd; if (confirm('Delete this sponsor?')) { SP.splice(i, 1); Q.save(['ie_sponsors'], 'Deleted') } }
      else if (b.id === 'md-pv' || b.id === 'md-pp') {
        var t = D.ie_tourneys.filter(function (x) { return x.n === $('md-pt').value })[0]; if (!t) { toast('No tournament with a points table yet', 1); return }
        if (!window.ieShare) { toast('Poster tool is still loading, try again', 1); return }
        if (b.id === 'md-pv') return void ieShare.winners(t);
        b.disabled = true; ieShare.draw.winners(t, 2).then(function (c) { return new Promise(function (ok) { c.toBlob(ok, 'image/png') }) }).then(function (bl) { var id = rid(); return upload('gallery/' + id + '.png', bl).then(function (url) { return addItem({ id: id, type: 'winner', t: 'Winners · ' + t.n, tn: t.n, d: new Date().toISOString().slice(0, 10), img: url, on: true }) }) }).catch(function (x) { toast(x.message, 1) }).then(function () { b.disabled = false });
      }
      else if (b.id === 'sp-add') {
        var n = $('sp-n').value.trim(), u = $('sp-u').value.trim(), f = $('sp-f').files[0], m = $('sp-m');
        if (!n || !f) { m.textContent = 'Name and logo are needed.'; return } if (u && !/^https:\/\//.test(u)) { m.textContent = 'Website must start with https://'; return }
        m.textContent = 'Working…'; b.disabled = true; var id = rid();
        shrink(f, 600, 'image/webp', .9).then(function (r) { return upload('sponsors/' + id + '.webp', r.blob) }).then(function (url) { SP.push({ n: n, u: u, tier: $('sp-t').value, logo: url, on: true }); return Q.save(['ie_sponsors'], 'Sponsor added') }).catch(function (x) { m.textContent = x.message; b.disabled = false });
      }
    };
    el.onclick = clickMap;
  }

  /* ================================================================ SIGNUPS */
  var SUB = [];
  function pSubs() {
    var el = $('p-subs'); if (!el) return;
    el.innerHTML = '<div class="card muted">Loading signups…</div>';
    jf('entries?select=id,created_at,payload&payload->>type=eq.subscribe&order=created_at.desc&limit=5000').then(function (r) {
      SUB = r || []; var wa = SUB.filter(function (e) { return e.payload.kind !== 'email' }), em = SUB.filter(function (e) { return e.payload.kind === 'email' });
      el.innerHTML = '<div class="dk-top"><div class="dk-kpi"><b>' + SUB.length + '</b><small>signups</small></div><div class="dk-kpi"><b>' + wa.length + '</b><small>WhatsApp</small></div><div class="dk-kpi"><b>' + em.length + '</b><small>email</small></div></div>' +
        '<div class="card"><div class="row"><button class="btn" id="sb-cw" type="button">Copy WhatsApp numbers</button><button class="btn o" id="sb-ce" type="button">Copy emails</button><button class="btn o" id="sb-csv" type="button">Download CSV</button></div><p class="muted sm-t">Send updates from your WhatsApp channel or a broadcast list. Only message people who signed up here.</p></div>' +
        '<div class="card">' + (SUB.length ? SUB.slice(0, 300).map(function (e) { return '<div class="dk-sub"><b>' + esc(e.payload.contact) + '</b><span class="muted sm-t">' + esc(e.payload.kind) + ' · ' + esc(e.payload.src || '') + ' · ' + ago(e.created_at) + '</span><button class="btn o sm danger" data-sdel="' + esc(e.id) + '" type="button">Remove</button></div>' }).join('') + (SUB.length > 300 ? '<p class="muted sm-t">Showing the newest 300. Download the CSV for all.</p>' : '') : '<p class="muted">No signups yet. The sign-up card is on the home page, Tournaments, Results, Fan zone, Squads and Highlights.</p>') + '</div>';
      function cp(list, label) { var t = list.map(function (e) { return e.payload.contact }).join('\n'); if (!t) return toast('Nothing to copy', 1); navigator.clipboard.writeText(t).then(function () { toast(list.length + ' ' + label + ' copied') }, function () { if(window.ieCopy)ieCopy(t,'Copied') }) }
      $('sb-cw').onclick = function () { cp(wa, 'numbers') }; $('sb-ce').onclick = function () { cp(em, 'emails') };
      $('sb-csv').onclick = function () { download('indian-elite-signups-' + new Date().toISOString().slice(0, 10) + '.csv', csv([['contact', 'kind', 'source', 'date']].concat(SUB.map(function (e) { return [e.payload.contact, e.payload.kind, e.payload.src, e.created_at] }))), 'text/csv') };
      el.onclick = function (e) { var b = e.target.closest('[data-sdel]'); if (!b || !confirm('Remove this signup?')) return; jf('entries?id=eq.' + encodeURIComponent(b.dataset.sdel), { method: 'DELETE' }).then(function () { toast('Removed'); pSubs() }).catch(function (x) { toast(x.message, 1) }) };
    }).catch(function (e) { el.innerHTML = '<div class="card">Could not load: ' + esc(e.message) + '</div>' });
  }

  /* ================================================================ BACKUPS */
  function regCsv(entries) {
    var head = ['tournament', 'slot', 'status', 'verified', 'team', 'tag', 'captain', 'whatsapp', 'email', 'city', 'reg_id', 'players (ign:uid)', 'sent'];
    return csv([head].concat(entries.filter(function (e) { return e.payload.type === 'tournament_registration' }).map(function (e) { var p = e.payload; return [p.tournament, p.slot, p.status, p.verified ? 'yes' : 'no', p.team, p.tag, p.captain, p.whatsapp, p.email, p.city, p.reg_id, (p.roster || []).map(function (r) { return r.ign + ':' + r.uid }).join(' | '), p.sent || e.created_at] })));
  }
  function pBkp() {
    var el = $('p-bkp'); if (!el) return;
    el.innerHTML = '<div class="card muted">Loading backups…</div>';
    jf('site_backups?select=id,taken_at,note,size_kb&order=taken_at.desc&limit=30').then(function (r) { return r || [] }, function () { return null }).then(function (list) {
      var dl = +localStorage.getItem('ie_bk_dl') || 0, nightly = list && list.some(function (b) { return b.note === 'nightly' });
      el.innerHTML = '<div class="card"><h3>Your safety copy</h3><p class="muted sm-t">One file with the whole website content, every registration, application and signup. Keep a copy on your own phone or Drive. ' + (dl ? 'Last downloaded ' + ago(new Date(dl).toISOString()) + '.' : '<b>Not downloaded yet.</b>') + '</p><div class="row"><button class="btn" id="bk-dl" type="button">⬇ Download everything now</button><button class="btn o" id="bk-csv" type="button">⬇ Registrations (CSV)</button></div></div>' +
        (list === null ? '<div class="card dk-note">Server backups are not set up yet. ' + SQLMSG + '</div>' :
          '<div class="card"><h3>Server backups</h3><p class="muted sm-t">' + (nightly ? 'Nightly backup is running (03:00 IST). The newest 30 are kept.' : 'No nightly backup has run yet. In Supabase open Database → Extensions, turn on <b>pg_cron</b>, then run 02-v87-update.sql again. Until then press the button below.') + '</p><div class="row"><button class="btn" id="bk-now" type="button">Back up now</button></div>' +
          (list.length ? '<div class="dk-bl">' + list.map(function (b) { return '<div class="dk-sub"><b>#' + b.id + '</b><span class="muted sm-t">' + esc(new Date(b.taken_at).toLocaleString()) + ' · ' + esc(b.note) + ' · ' + (b.size_kb || 0) + ' KB</span><span><button class="btn o sm" data-bd="' + b.id + '" type="button">Download</button> <button class="btn o sm danger" data-br="' + b.id + '" type="button">Restore site content</button></span></div>' }).join('') + '</div>' : '') + '</div>');
      $('bk-dl').onclick = function () {
        var b = this; b.disabled = true;
        Promise.all([jf('site_data?select=*&limit=500'), jf('entries?select=*&order=created_at.asc&limit=10000')]).then(function (r) {
          download('indian-elite-backup-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ version: 87, taken_at: new Date().toISOString(), site_data: r[0], entries: r[1] }));
          localStorage.setItem('ie_bk_dl', String(Date.now())); toast('Backup downloaded'); pBkp();
        }).catch(function (e) { toast(e.message, 1) }).then(function () { b.disabled = false });
      };
      $('bk-csv').onclick = function () { jf('entries?select=payload&payload->>type=eq.tournament_registration&order=created_at.asc&limit=10000').then(function (r) { download('indian-elite-registrations-' + new Date().toISOString().slice(0, 10) + '.csv', regCsv(r), 'text/csv') }).catch(function (e) { toast(e.message, 1) }) };
      var now = $('bk-now'); if (now) now.onclick = function () { rpc('take_backup', { p_note: 'manual' }).then(function () { toast('Backup saved'); pBkp() }).catch(function (e) { toast(e.message, 1) }) };
      el.onclick = function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.bd) jf('site_backups?id=eq.' + b.dataset.bd + '&select=data').then(function (r) { download('indian-elite-server-backup-' + b.dataset.bd + '.json', JSON.stringify(r[0].data)); localStorage.setItem('ie_bk_dl', String(Date.now())) }).catch(function (x) { toast(x.message, 1) });
        else if (b.dataset.br && confirm('Put the website content back exactly as in backup #' + b.dataset.br + '? A fresh backup of today is taken first. Registrations are not touched.')) rpc('restore_site_data', { p_backup: +b.dataset.br }).then(function (n) { toast(n + ' content blocks restored. Reloading…'); setTimeout(function () { location.reload() }, 1200) }).catch(function (x) { toast(x.message, 1) });
      };
    });
  }

  Q.PANES.desk = pDesk; Q.PANES.media = pMedia; Q.PANES.subs = pSubs; Q.PANES.bkp = pBkp;
})();

/* Match day panel on the Today screen: go live, end live, registration switch, announcement */
(function(){
var Q=window.__hq;if(!Q||!Q.PANES.dash)return;
var $=Q.$,esc=Q.esc,D=Q.D,base=Q.PANES.dash;
function ok(u){return/(youtu\.be\/|youtube\.com\/|kick\.com\/)\S+/i.test(String(u||""))}
function onAir(){var a=(D.ie_streams||[]).filter(function(x){return x.s==="live"&&ok(x.url)}).map(function(x){return{n:x.n,u:x.url}});
 (D.ie_tourneys||[]).forEach(function(t){if(t.s==="live"&&ok(t.yt))a.push({n:t.n,u:t.yt})});if(ok(D.ie_live))a.push({n:"Main stream",u:D.ie_live});return a}
function panel(){
 var el=$("p-dash");if(!el||!Array.isArray(D.ie_streams)||!Array.isArray(D.ie_tourneys))return;
 var old=$("md-day");if(old)old.remove();
 var a=onAir(),open=(D.ie_ctl||{}).regOpen!==false,c=document.createElement("div");c.id="md-day";c.className="card";
 c.style.borderTop="3px solid "+(a.length?"#1FC77E":"#F5C451");
 c.innerHTML='<h3>Match day</h3><p class="muted" style="margin:6px 0 10px">'+(a.length?"On air: <b>"+esc(a[0].n)+"</b>. Visitors can see the Live section.":"Nothing is live. The Live section is hidden from visitors.")+'</p>'+
 '<div class="row" style="flex-wrap:wrap;gap:8px"><input id="md-n" placeholder="Match title" maxlength="60" aria-label="Match title"><input id="md-u" type="url" placeholder="YouTube or Kick link" aria-label="Stream link"><button type="button" class="btn" id="md-go">Go live</button>'+
 (a.length?'<button type="button" class="btn o" id="md-end">End live</button><button type="button" class="btn o" id="md-copy">Copy announcement</button>':"")+
 '<button type="button" class="btn o" id="md-reg">'+(open?"Close registration":"Open registration")+'</button></div>';
 el.insertBefore(c,el.children[1]||null);
 $("md-go").onclick=function(){var u=$("md-u").value.trim();if(!ok(u)){Q.toast("Paste a YouTube or Kick link first.",1);return}
  D.ie_streams.unshift({id:"s_"+Date.now().toString(36),s:"live",n:$("md-n").value.trim()||"Indian Elite live",url:u});Q.save(["ie_streams"],"You are live.");Q.PANES.dash()};
 if(a.length){
  $("md-end").onclick=function(){if(!confirm("End every live stream?"))return;D.ie_streams.forEach(function(x){if(x.s==="live")x.s="past"});D.ie_tourneys.forEach(function(t){if(t.s==="live")t.yt=""});D.ie_live="";Q.save(["ie_streams","ie_tourneys","ie_live"],"Live ended.");Q.PANES.dash()};
  $("md-copy").onclick=function(){navigator.clipboard.writeText("Indian Elite is LIVE: "+a[0].n+"\nWatch: "+a[0].u).then(function(){Q.toast("Announcement copied.")},function(){Q.toast("Could not copy.",1)})}}
 $("md-reg").onclick=function(){D.ie_ctl=D.ie_ctl||{};D.ie_ctl.regOpen=!open;Q.save(["ie_ctl"],open?"Registration closed.":"Registration opened.");Q.PANES.dash()};
}
Q.PANES.dash=function(){base();panel()};
if($("p-dash")&&$("p-dash").children.length)panel();
})();
