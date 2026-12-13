/* Indian Elite · shell.js — the one persistent layer on every public page.
   1 Engine  : one YouTube player + queue. It lives outside the page, so songs never stop when you change page.
   2 Island  : iPhone-style Dynamic Island (music + live status), same on every page and on the Elite Player page.
   3 Bar     : one clean header with Home; the menu opens under its own button.
   4 Router  : opens pages without reloading, then starts the new page's scripts from scratch.
   Search works without any API key (own server route first, then public Piped / Invidious mirrors). */
(function () {
  'use strict';
  if (window.IE && window.IE.ready) return;
  var d = document, R = d.documentElement, IE = window.IE = { ready: 1 };
  var on = window.__ieAdd || function (t, e, f, o) { t.addEventListener(e, f, o); };
  function $(s, r) { return (r || d).querySelector(s); }
  function el(t, c, h) { var e = d.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function J(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function keepIv(f, n) { window.__ieKeepIv = 1; var id = setInterval(f, n); window.__ieKeepIv = 0; return id; }
  var reduced = function () { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };
  var ID = /^[\w-]{11}$/;
  function fmt(n) { n = Math.max(0, Math.round(+n || 0)); var m = Math.floor(n / 60), s = n % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  var THEME = 'IE_THEME_01';
  function thumb(id) { if (id === THEME) return '/icon-192.png'; return 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg'; }
  function ytId(s) { s = String(s || '').trim(); if (ID.test(s)) return s; var m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|music\.youtube\.com\/watch\?(?:.*&)?v=)([\w-]{11})/.exec(s); return m ? m[1] : ''; }

  /* =============================== 1 ENGINE =============================== */
  var K = 'ie_lwp', S = { q: [], i: 0, pos: 0, play: false, sh: false, rp: 1, v: 80, seen: [] };
  (function () { var r = J(K, null); if (r && typeof r === 'object') for (var k in S) if (k in r) S[k] = r[k]; })();
  if (!Array.isArray(S.q)) S.q = []; if (!Array.isArray(S.seen)) S.seen = [];
  S.q = S.q.filter(function (t) { return t && ID.test(t.id); }).slice(0, 300);
  if (S.i >= S.q.length || S.i < 0) S.i = 0;
  S.v = Math.max(0, Math.min(100, +S.v || 80)); S.rp = S.rp === 0 || S.rp === 2 ? S.rp : 1;
  var saveT = 0; function save() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { } }, 250); }
  var yt = null, ready = false, loading = false, pend = [], st = -1, dur = 0, errRun = 0, wantResume = !!(S.play && S.q.length), pollId = 0;
  var subs = [], pageSubs = [];
  function emit(ev, a) { subs.concat(pageSubs).forEach(function (f) { try { f(ev, a); } catch (e) { } }); }
  IE.on = function (f, page) { (page ? pageSubs : subs).push(f); return function () { var l = page ? pageSubs : subs, i = l.indexOf(f); if (i > -1) l.splice(i, 1); }; };
  IE.clearPageSubs = function () { pageSubs.length = 0; };

  var holder = el('div', 'ie-keep'); holder.id = 'ie-keep'; holder.setAttribute('aria-hidden', 'true'); holder.appendChild(el('div')); holder.firstChild.id = 'ie-yt';
  function ensure(cb) {
    if (ready) { cb && cb(); return; }
    if (cb) pend.push(cb); if (loading) return; loading = true;
    function make() {
      yt = new YT.Player('ie-yt', {
        host: 'https://www.youtube-nocookie.com', width: 200, height: 112,
        playerVars: { playsinline: 1, controls: 0, rel: 0, modestbranding: 1, disablekb: 1, fs: 0, iv_load_policy: 3, origin: location.origin },
        events: {
          onReady: function () { ready = true; try { yt.setVolume(S.v); } catch (e) { } var c = S.q[S.i]; if (c) { try { yt.cueVideoById({ videoId: c.id, startSeconds: S.pos || 0 }); } catch (e) { } } var p = pend; pend = []; p.forEach(function (f) { f(); }); emit('ready'); },
          onStateChange: onState, onError: onErr
        }
      });
    }
    if (window.YT && YT.Player) { make(); return; }
    var prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = function () { try { prev && prev(); } catch (e) { } make(); };
    var s = d.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
    s.onerror = function () { loading = false; emit('fail', 'Could not reach YouTube. Check your connection.'); }; d.head.appendChild(s);
  }
  var au = null;
  function isT() { var c = S.q[S.i]; return !!c && c.id === THEME; }
  function audio() {
    if (au) return au; au = new Audio('/audio/theme.mp3'); au.preload = 'none';
    au.addEventListener('playing', function () { st = 1; S.play = true; wantResume = false; meta(); emit('state', 1); });
    au.addEventListener('pause', function () { if (au.ended || !isT()) return; st = 2; S.play = false; save(); emit('state', 2); });
    au.addEventListener('waiting', function () { st = 3; emit('state', 3); });
    au.addEventListener('ended', function () { st = 0; S.pos = 0; ended(); });
    au.addEventListener('timeupdate', function () { if (!isT()) return; S.pos = au.currentTime; dur = au.duration || dur; emit('tick'); });
    au.addEventListener('error', function () { emit('error', 100); onErr({ data: 100 }); });
    return au;
  }
  function cur() { return S.q[S.i] || null; }
  function onState(e) {
    st = e.data; var c = cur();
    if (st === 1) {
      errRun = 0; wantResume = false; S.play = true;
      try { var vd = yt.getVideoData() || {}; if (c && vd.video_id === c.id && vd.title && (c.t !== vd.title || !c.a)) { c.t = vd.title; c.a = vd.author || c.a; } dur = yt.getDuration() || dur; } catch (er) { }
      startPoll(); meta(); save();
    } else if (st === 2) { S.play = false; stopPoll(); save(); }
    else if (st === 0) { stopPoll(); S.pos = 0; ended(); }
    emit('state', st); try { if (navigator.mediaSession) navigator.mediaSession.playbackState = st === 1 ? 'playing' : 'paused'; } catch (e) { }
  }
  function onErr(e) { errRun++; emit('error', e && e.data); if (S.q.length > 1 && errRun < S.q.length) setTimeout(function () { IE.next(true); }, 700); else { S.play = false; emit('state', 2); } }
  function startPoll() { stopPoll(); pollId = keepIv(function () { try { S.pos = yt.getCurrentTime() || 0; dur = yt.getDuration() || dur; if (!(Math.round(S.pos) % 4)) save(); } catch (e) { } emit('tick'); }, 500); }
  function stopPoll() { if (pollId) { clearInterval(pollId); pollId = 0; } }
  function ended() { if (S.rp === 2) { IE.seek(0); IE.play(); return; } IE.next(true); }
  function load(auto, start) {
    var c = cur(); if (!c) return; S.pos = start || 0; dur = 0; S.play = !!auto; errRun = auto ? errRun : 0;
    if (c.id === THEME) { try { yt && ready && yt.pauseVideo(); } catch (e) { } stopPoll(); var a0 = audio(); try { a0.volume = S.v / 100; a0.currentTime = start || 0; } catch (e) { } st = auto ? 3 : 5; if (auto) a0.play().catch(function () { S.play = false; st = 2; emit('state', 2); }); meta(); emit('track', c); save(); return; }
    if (au) try { au.pause(); } catch (e) { }
    ensure(function () { try { (auto ? yt.loadVideoById : yt.cueVideoById).call(yt, { videoId: c.id, startSeconds: start || 0 }); yt.setVolume(S.v); } catch (e) { } });
    meta(); emit('track', c); save();
  }
  IE.now = function () { var c = cur(); return { id: c ? c.id : '', title: c ? (c.t || 'YouTube track') : '', artist: c ? c.a : '', thumb: c ? thumb(c.id) : '', playing: S.play && st !== 2 && st !== 0 && st !== 5, has: !!c, pos: S.pos, dur: dur, sh: S.sh, rp: S.rp, resume: wantResume, buffering: st === 3 }; };
  IE.queue = function () { return S.q.slice(); };
  IE.index = function () { return S.i; };
  IE.playIndex = function (i) { if (i < 0 || i >= S.q.length) return; S.i = i; load(true, 0); };
  IE.add = function (it, playNow) {
    if (!it || !ID.test(it.id)) return; var k = -1; S.q.forEach(function (x, i) { if (x.id === it.id) k = i; });
    if (k < 0) { if (S.q.length >= 300) S.q.shift(); S.q.push({ id: it.id, t: String(it.title || it.t || '').slice(0, 120), a: String(it.channel || it.artist || it.a || '').slice(0, 80) }); k = S.q.length - 1; if (S.i >= S.q.length) S.i = 0; }
    save(); emit('queue'); if (playNow) IE.playIndex(k); return k;
  };
  IE.playId = function (id, title, artist, start) { var k = IE.add({ id: id, title: title, artist: artist }, false); if (k == null) return; var c = S.q[k]; if (S.i === k && yt && ready && cur() && cur().id === id && st !== -1 && st !== 5 && st !== 0) { if (!S.play) IE.play(); return; } S.i = k; load(true, start || 0); };
  IE.setQueue = function (list, curId) { var q = (list || []).filter(function (t) { return t && ID.test(t.id); }).slice(0, 300); if (!q.length) return; var c = cur(), wasT = !!c && c.id === THEME; S.q = q; var k = q.findIndex(function (t) { return t.id === (curId || (c && c.id)); }); S.i = k >= 0 ? k : 0; ensureTheme(); if (wasT && !curId) S.i = S.q.findIndex(function (t) { return t.id === THEME; }); save(); };
  IE.play = function () { wantResume = false; if (isT()) { var a1 = audio(); a1.volume = S.v / 100; if (st === 0 || st === 5) a1.currentTime = 0; a1.play().catch(function () { }); S.play = true; return; } if (!ready) { S.play = true; ensure(function () { if (cur()) load(true, S.pos); }); return; } try { if (st === 5 || st === -1 || st === 0) { if (cur()) load(true, S.pos); } else yt.playVideo(); } catch (e) { } S.play = true; emit('state', 1); };
  IE.pause = function () { S.play = false; if (isT()) { try { au && au.pause(); } catch (e) { } st = 2; emit('state', 2); return; } try { yt && yt.pauseVideo(); } catch (e) { } emit('state', 2); save(); };
  IE.stop = function () { S.play = false; try { au && au.pause(); } catch (e) { } try { yt && yt.stopVideo(); } catch (e) { } stopPoll(); emit('state', 5); };
  IE.toggle = function () { if (IE.now().playing || (S.play && st === 3)) IE.pause(); else IE.play(); };
  IE.seek = function (s) { S.pos = Math.max(0, s); if (isT()) { try { audio().currentTime = S.pos; } catch (e) { } emit('tick'); return; } try { yt && yt.seekTo(S.pos, true); } catch (e) { } emit('tick'); save(); };
  IE.time = function () { if (isT()) return au ? au.currentTime || S.pos : S.pos; try { return yt && ready ? yt.getCurrentTime() || 0 : S.pos; } catch (e) { return S.pos; } };
  IE.dur = function () { if (isT()) return (au && au.duration) || 60; try { return yt && ready ? yt.getDuration() || dur : dur; } catch (e) { return dur; } };
  IE.vol = function (v) { if (v == null) return S.v; S.v = Math.max(0, Math.min(100, v)); try { if (au) au.volume = S.v / 100; } catch (e) { } try { yt && yt.setVolume(S.v); } catch (e) { } save(); };
  IE.rate = function (r) { try { yt && yt.setPlaybackRate(r); } catch (e) { } };
  IE.mute = function (m) { try { m ? yt.mute() : yt.unMute(); } catch (e) { } };
  IE.data = function () { try { return yt.getVideoData() || {}; } catch (e) { return {}; } };
  IE.shuffle = function () { S.sh = !S.sh; save(); emit('mode'); };
  IE.repeat = function () { S.rp = (S.rp + 1) % 3; save(); emit('mode'); };
  IE.next = function (auto) {
    if (!S.q.length) return; var n = S.q.length;
    if (S.sh && n > 1) { var j; do { j = Math.floor(Math.random() * n); } while (j === S.i); S.i = j; }
    else { if (S.i + 1 >= n && S.rp === 0 && auto) { IE.pause(); S.i = 0; S.pos = 0; emit('track', cur()); return; } S.i = (S.i + 1) % n; }
    load(true, 0);
  };
  IE.prev = function () { if (!S.q.length) return; if (IE.time() > 4) { IE.seek(0); return; } S.i = (S.i - 1 + S.q.length) % S.q.length; load(true, 0); };
  IE.remove = function (i) { if (i < 0 || i >= S.q.length) return; S.q.splice(i, 1); if (i < S.i) S.i--; else if (i === S.i) { S.i = Math.min(S.i, S.q.length - 1); if (S.q.length) load(S.play, 0); else IE.stop(); } save(); emit('queue'); };
  /* what the Elite Player page uses: same calls as a YouTube player, handled by this engine */
  IE.adapter = function (h) {
    var rm = IE.on(function (ev, a) { if (ev === 'state' && h.state) h.state({ data: st }); else if (ev === 'error' && h.error) h.error({ data: a }); else if (ev === 'track' && h.track && a) h.track(a); }, true);
    return {
      loadVideoById: function (o) { var c = cur(); if (c && c.id === o.videoId && S.play && st !== 0 && st !== 5 && st !== -1) { if (h.state) h.state({ data: st }); return; } var q = S.q.filter(function (t) { return t.id === o.videoId; })[0]; IE.playId(o.videoId, q && q.t, q && q.a, o.startSeconds || 0); },
      cueVideoById: function (o) { var k = IE.add({ id: o.videoId, title: '', artist: '' }, false); if (k != null) { S.i = k; load(false, o.startSeconds || 0); } },
      playVideo: IE.play, pauseVideo: IE.pause, stopVideo: IE.stop, seekTo: function (s) { IE.seek(s); },
      getCurrentTime: IE.time, getDuration: IE.dur, getVideoData: function () { var d0 = IE.data(); return d0; },
      setVolume: function (v) { IE.vol(v); }, mute: function () { IE.mute(true); }, unMute: function () { IE.mute(false); }, setPlaybackRate: function (r) { IE.rate(r); }, destroy: rm
    };
  };
  function meta() {
    var c = cur(); if (!c || !navigator.mediaSession || !window.MediaMetadata) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: c.t || 'YouTube track', artist: c.a || 'Indian Elite', album: 'Elite Player', artwork: c.id === THEME ? [{ src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] : [{ src: 'https://i.ytimg.com/vi/' + c.id + '/mqdefault.jpg', sizes: '320x180', type: 'image/jpeg' }, { src: 'https://i.ytimg.com/vi/' + c.id + '/hqdefault.jpg', sizes: '480x360', type: 'image/jpeg' }] });
      var A = navigator.mediaSession; A.setActionHandler('play', IE.play); A.setActionHandler('pause', IE.pause); A.setActionHandler('previoustrack', IE.prev); A.setActionHandler('nexttrack', function () { IE.next(); });
      A.setActionHandler('seekto', function (e) { if (e && e.seekTime != null) IE.seek(e.seekTime); });
    } catch (e) { }
  }
  /* first tap after a full reload resumes the song that was playing */
  on(d, 'pointerdown', function () { if (wantResume && S.q.length) { wantResume = false; IE.play(); } }, true);
  on(window, 'pagehide', function () { S.pos = IE.time(); try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { } });
  on(window, 'storage', function (e) { if (e.key === K && e.newValue && !IE.now().playing) { try { var o = JSON.parse(e.newValue); if (o && Array.isArray(o.q)) { S.q = o.q.filter(function (t) { return t && ID.test(t.id); }); emit('queue'); } } catch (x) { } } });

  /* ---- team playlist (Control Room songs + /playlist.json), added once per visitor ---- */
  var SB = 'https://zmtpzdnwzqoswwvgbdbu.supabase.co', KEY = 'sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5', H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  function ensureTheme() { if (!S.q.some(function (t) { return t.id === THEME; })) { S.q.unshift({ id: THEME, t: 'Born to Dominate · Indian Elite Theme', a: 'Indian Elite' }); S.i = Math.min(S.i + 1, S.q.length - 1); if (S.q.length === 1) S.i = 0; } }
  IE.playTheme = function () { ensureTheme(); var k = S.q.findIndex(function (t) { return t.id === THEME; }); save(); emit('queue'); IE.playIndex(k); };
  function seedTeam() { ensureTheme();
    var a = fetch('/playlist.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : { tracks: [] }; }).catch(function () { return { tracks: [] }; });
    var b = fetch(SB + '/rest/v1/site_data?key=eq.ie_playlist&select=value', { headers: H }).then(function (r) { return r.ok ? r.json() : []; }).then(function (x) { var v = x && x[0] && JSON.parse(x[0].value); return v && Array.isArray(v.tracks) ? v : { tracks: [] }; }).catch(function () { return { tracks: [] }; });
    Promise.all([a, b]).then(function (r) {
      var seen = {}, n = 0; (r[1].tracks || []).concat(r[0].tracks || []).forEach(function (t) {
        var id = t && t.yt ? ytId(t.yt) : ''; if (!id || seen[id]) return; seen[id] = 1;
        var k = S.q.filter(function (x) { return x.id === id; })[0];
        if (k) { if (!k.t && t.title) { k.t = String(t.title).slice(0, 120); k.a = String(t.artist || '').slice(0, 80); } if (S.seen.indexOf(id) < 0) S.seen.push(id); return; }
        if (S.seen.indexOf(id) >= 0 || S.q.length >= 300) return; S.seen.push(id); S.q.push({ id: id, t: String(t.title || '').slice(0, 120), a: String(t.artist || '').slice(0, 80) }); n++;
      }); S.seen = S.seen.slice(-400); if (n || S.q.length) { save(); emit('queue'); }
    }).catch(function () { });
  }

  /* ---- song search without a YouTube key ---- */
  function tmo(ms) { var c = new AbortController(); setTimeout(function () { c.abort(); }, ms); return c.signal; }
  var scache = {};
  IE.search = function (q) {
    q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 100); if (q.length < 2) return Promise.reject(new Error('Type at least 2 letters to search.'));
    var k = q.toLowerCase(); if (scache[k]) return Promise.resolve(scache[k]);
    var own = fetch('/api/yt-search?q=' + encodeURIComponent(q), { signal: tmo(6000) }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { var a = (j.items || []).filter(function (x) { return x && ID.test(x.id || ''); }); if (!a.length) throw 0; return a; });
    return own
      .then(function (a) { scache[k] = a; return a; })
      .catch(function () { throw new Error('Search is busy right now. Paste a YouTube link instead, or try again in a minute.'); });
  };
  IE.ytId = ytId;

  /* =============================== 2 ISLAND =============================== */
  var T = J('ie_tourneys', []), links = J('ie_links', {}), mine = J('ie_reg_mine', null), roomInfo = null, alertKey = '', polls = 0, pollT = 0;
  function safeUrl(u) { u = String(u || ''); return /^https:\/\//i.test(u) ? u : ''; }
  function when(t) { var x = t && t.start ? new Date(t.start) : null; return x && !isNaN(x) ? x : null; }
  function cd(ms, secs) { if (ms <= 0) return 'now'; var s = Math.floor(ms / 1e3), dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60; return dd ? dd + 'd ' + hh + 'h' : hh ? hh + 'h ' + mm + 'm' : secs ? mm + 'm ' + ss + 's' : mm + 'm'; }
  function slides() {
    var L = [], now = Date.now(), live = T.filter(function (t) { return t && t.s === 'live'; })[0],
      up = T.filter(function (t) { return t && t.s === 'up'; }).map(function (t) { return { t: t, w: when(t) }; }).sort(function (a, b) { return (a.w ? a.w.getTime() : 9e15) - (b.w ? b.w.getTime() : 9e15); }),
      nx = up.filter(function (x) { return !x.w || x.w.getTime() > now - 36e5; })[0] || up[0], yu = safeUrl(live && live.yt);
    if (alertKey && roomInfo) L.push({ k: 'room', ico: '🔑', short: 'Room ID is out', title: 'Room ID is out', sub: esc(roomInfo.team || '') + (roomInfo.tournament ? ' · ' + esc(roomInfo.tournament) : ''), room: true });
    if (live) L.push({ k: 'live', ico: '●', short: 'LIVE · ' + live.n, title: 'Live now', sub: esc(live.n) + (live.g ? ' · ' + esc(live.g) : ''), acts: (yu ? [['Watch', yu, 1]] : [['Open', '/tournaments.html']]).concat(S.q.length ? [['Play team songs', '#team']] : []) });
    if (roomInfo && !alertKey && roomInfo.verified != null) L.push({ k: 'mine', ico: roomInfo.verified ? '✓' : '⏳', short: (roomInfo.team || 'Your team') + (roomInfo.verified ? ' · verified' : ' · approved'), title: roomInfo.verified ? 'Team verified' : 'Team approved', sub: esc(roomInfo.team || '') + ' · ' + esc(roomInfo.tournament || ''), acts: [['My registration', '/register.html']] });
    if (nx) {
      var t = nx.t, ms = nx.w ? nx.w.getTime() - now : null, openReg = t.rg !== false && !/registration\s*-?\s*closed/i.test(t.stg || '');
      L.push({ k: 'next', ico: '⏱', short: t.n + (ms != null ? ' · ' + cd(ms) : ''), title: 'Next up', sub: esc(t.n) + (t.pz ? ' · Prize ' + esc(t.pz) : ''), t0: nx.w, acts: openReg ? [['Register', '/register.html?t=' + encodeURIComponent(t.n)]] : [['Details', '/tournaments.html']] });
      if (openReg && !mine) L.push({ k: 'reg', ico: '✍', short: 'Registration open', title: 'Registration open', sub: esc(t.n) + (t.en ? ' · Entry ' + esc(t.en) : ''), acts: [['Register', '/register.html?t=' + encodeURIComponent(t.n)]] });
    }
    return L;
  }
  function roomHtml() {
    return (roomInfo.groups || []).filter(function (g) { return g.released && g.rooms && g.rooms.length; }).map(function (g) {
      return '<div class="n-room"><small>' + esc(g.grp) + (g.starts_at ? ' · ' + esc(g.starts_at) : '') + '</small>' + g.rooms.map(function (r) {
        return '<div class="n-rm"><span>M' + esc(r.match) + (r.map ? ' · ' + esc(r.map) : '') + '</span><code>' + esc(r.room_id) + '</code><button type="button" class="n-btn sm" data-copy="' + esc(r.room_id) + '">Copy ID</button>' + (r.room_pw ? '<code>' + esc(r.room_pw) + '</code><button type="button" class="n-btn sm" data-copy="' + esc(r.room_pw) + '">Copy pw</button>' : '') + '</div>';
      }).join('') + '</div>';
    }).join('');
  }

  var N, body, cEl, xEl, open = false, slideIdx = 0, mode = 'idle', searchOpen = false, lastTrack = '', hid = false;
  var ICO = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.2" height="14" rx="1.4"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5.5v13a1 1 0 0 0 2 0v-5.4l9.2 5.9A1 1 0 0 0 18.7 18V6a1 1 0 0 0-1.5-.84L8 11V5.5a1 1 0 0 0-2 0z"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5.5v13a1 1 0 0 1-2 0v-5.4L6.8 19A1 1 0 0 1 5.3 18V6A1 1 0 0 1 6.8 5.16L16 11V5.5a1 1 0 0 1 2 0z"/></svg>',
    shuf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    rep: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    srch: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4.2-4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  function buildIsland() {
    N = el('div', 'ie-notch'); N.id = 'ie-notch'; N.setAttribute('data-m', 'idle'); N.setAttribute('role', 'region'); N.setAttribute('aria-label', 'Elite Island');
    N.innerHTML = '<div class="n-body" role="button" tabindex="0" aria-expanded="false" aria-label="Elite Island">' +
      '<div class="n-c"><img class="n-art" alt="" width="24" height="24"><i class="n-dot"></i><span class="n-t"></span><span class="n-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>' +
      '<div class="n-x" hidden></div></div>';
    var lv = el('div', 'sr-only'); lv.id = 'ie-live'; lv.setAttribute('aria-live', 'polite'); lv.setAttribute('role', 'status'); N.appendChild(lv);
    body = N.firstChild; cEl = body.firstChild; xEl = body.lastChild;
    d.body.appendChild(N);
    var down = null, lp = 0, moved = false;
    on(body, 'pointerdown', function (e) { if (open && e.target.closest('button,input,a,.n-scrub,.n-list')) return; down = { x: e.clientX, y: e.clientY, t: Date.now() }; moved = false; body.classList.add('press'); lp = setTimeout(function () { if (down && !moved && !open) { down = null; body.classList.remove('press'); try { navigator.vibrate && navigator.vibrate(8); } catch (x) { } setOpen(true); } }, 380); });
    on(body, 'pointermove', function (e) { if (!down) return; var dy = e.clientY - down.y; if (Math.abs(dy) > 8 || Math.abs(e.clientX - down.x) > 8) moved = true; if (!open && dy > 14) { clearTimeout(lp); down = null; body.classList.remove('press'); setOpen(true); } else if (open && dy < -22) { clearTimeout(lp); down = null; body.classList.remove('press'); setOpen(false); } });
    on(body, 'pointerup', function (e) { clearTimeout(lp); body.classList.remove('press'); if (down && !moved) { var inX = e.target.closest('.n-x'); if (!open) setOpen(true); else if (!inX || e.target.classList.contains('n-x')) { /* tap on empty card area keeps it open */ } } down = null; });
    on(body, 'pointercancel', function () { clearTimeout(lp); down = null; body.classList.remove('press'); });
    on(body, 'keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === body) { e.preventDefault(); setOpen(!open); } });
    on(d, 'keydown', function (e) { if (e.key === 'Escape' && open) setOpen(false); }, true);
    on(d, 'pointerdown', function (e) { if (open && !N.contains(e.target)) setOpen(false); }, true);
    on(xEl, 'click', xClick);
    on(xEl, 'input', function (e) { if (e.target.classList.contains('n-seek')) { var m = IE.dur(); $('.n-tc', xEl).textContent = fmt(e.target.value / 1000 * m); e.target.dragging = 1; } });
    on(xEl, 'change', function (e) { if (e.target.classList.contains('n-seek')) { IE.seek(e.target.value / 1000 * IE.dur()); e.target.dragging = 0; } });
    on(xEl, 'submit', function (e) { e.preventDefault(); runSearch(); });
  }
  function xClick(e) {
    var b = e.target.closest('[data-a],[data-copy],[data-i],[data-add],a'); if (!b) return;
    if (b.hasAttribute('data-copy')) { var v = b.getAttribute('data-copy'); (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { b.textContent = 'Copied'; }).catch(function () { prompt('Copy:', v); }); return; }
    if (b.hasAttribute('data-add')) { var r = b._r; if (r) { IE.add(r, false); b.textContent = '✓'; b.disabled = true; pop(); } return; }
    if (b.hasAttribute('data-i')) { var rr = b._r; if (rr) { IE.add(rr, true); searchOpen = false; paintX(); pop(); } else IE.playIndex(+b.getAttribute('data-i')); return; }
    var a = b.getAttribute('data-a'); if (!a) return;
    if (a === 'pp') IE.toggle(); else if (a === 'nx') IE.next(); else if (a === 'pv') IE.prev(); else if (a === 'sh') IE.shuffle(); else if (a === 'rp') IE.repeat();
    else if (a === 'close') setOpen(false);
    else if (a === 'theme') { IE.playTheme(); pop(); }
    else if (a === 'team') { if (S.q.length) { S.sh = true; IE.playIndex(Math.floor(Math.random() * S.q.length)); pop(); } }
    else if (a === 'srch') { searchOpen = !searchOpen; paintX(); if (searchOpen) setTimeout(function () { var i = $('.n-q', xEl); i && i.focus(); }, 60); }
    else if (a === 'hide') { hid = true; try { localStorage.setItem('ie_island_off', new Date().toISOString().slice(0, 10)); } catch (x) { } N.classList.add('gone'); }
    else if (a === 'player') { setOpen(false); IE.go('/player.html'); }
  }
  function runSearch() {
    var inp = $('.n-q', xEl), q = inp ? inp.value.trim() : '', box = $('.n-res', xEl); if (!box) return; if (q.length < 2) return;
    var id = ytId(q); if (id) { IE.add({ id: id, title: 'YouTube video' }, true); inp.value = ''; searchOpen = false; paintX(); return; }
    box.innerHTML = '<p class="n-note">Searching…</p>'; sizeX();
    IE.search(q).then(function (items) {
      box.innerHTML = ''; items.slice(0, 8).forEach(function (r) {
        var row = el('div', 'n-row'), play = el('button', 'n-rp'), add = el('button', 'n-ra', '+'); play.type = add.type = 'button'; play._r = r; play.setAttribute('data-i', '-1'); add._r = r; add.setAttribute('data-add', '1'); add.setAttribute('aria-label', 'Add to queue'); play.setAttribute('aria-label', 'Play ' + r.title);
        play.innerHTML = '<img alt="" loading="lazy" width="48" height="27" src="' + esc(r.thumb) + '"><span><b>' + esc(r.title) + '</b><small>' + esc(r.channel) + (r.dur ? ' · ' + fmt(r.dur) : '') + '</small></span>';
        row.appendChild(play); row.appendChild(add); box.appendChild(row);
      }); sizeX();
    }).catch(function (er) { box.innerHTML = '<p class="n-note err">' + esc(er.message) + '</p>'; sizeX(); });
  }
  function pop() { if (reduced()) return; N.classList.remove('pop'); void N.offsetWidth; N.classList.add('pop'); }
  function modeNow() { var n = IE.now(); if (n.has && (n.playing || n.resume || S.play || n.pos > 0)) return 'music'; return slides().length ? 'status' : 'idle'; }
  function setOpen(v) {
    if (open === v) return; open = v; body.setAttribute('aria-expanded', v ? 'true' : 'false'); if (!v) searchOpen = false;
    if (v) { xEl.hidden = false; paintX(); void xEl.offsetWidth; } N.classList.toggle('open', v); if (!v) { xEl.style.opacity = ''; setTimeout(function () { if (!open) { xEl.hidden = true; paintC(); sizeC(); } }, reduced() ? 0 : 320); }
    sizeX(); pop(); if (v) tickX();
  }
  var cw = { idle: [118, 30], status: [0, 34], music: [0, 36] };
  function sizeC() {
    if (open) return;
    var m = mode, w = cw[m][0], h = cw[m][1];
    if (!w) { var t = $('.n-t', cEl); var tw = Math.min(t.scrollWidth, m === 'music' ? 150 : 210); w = (m === 'music' ? 24 + 10 + 18 + 24 : 14 + 8 + 24) + tw + (m === 'music' ? 18 : 0); w = Math.max(w, 128); w = Math.min(w, Math.max(128, innerWidth - (innerWidth < 760 ? 150 : 480))); }
    body.style.width = Math.round(w) + 'px'; body.style.height = h + 'px';
  }
  function sizeX() {
    if (!open) return; var w = Math.min(innerWidth - 20, 372);
    body.style.width = w + 'px'; xEl.style.width = w + 'px';
    body.style.height = Math.min(xEl.scrollHeight, innerHeight - 90) + 'px';
  }
  function paintC() {
    var n = IE.now(), L = slides(), nm = modeNow(), t = $('.n-t', cEl), art = $('.n-art', cEl);
    if (nm !== mode) { mode = nm; N.setAttribute('data-m', mode); pop(); }
    N.classList.toggle('playing', n.playing); N.classList.toggle('alert', mode === 'music' && L.some(function (x) { return x.k === 'room' || x.k === 'live'; }));
    if (mode === 'music') { t.textContent = n.title + (n.artist ? ' · ' + n.artist : ''); if (art.getAttribute('data-id') !== n.id) { art.setAttribute('data-id', n.id); art.src = n.thumb; } t.classList.toggle('scroll', t.scrollWidth > 150); }
    else if (mode === 'status') { slideIdx = slideIdx % L.length; var s = L[slideIdx]; t.textContent = s.short; N.setAttribute('data-k', s.k); }
    else t.textContent = '';
    cEl.setAttribute('aria-label', mode === 'music' ? (n.playing ? 'Playing ' : 'Paused ') + n.title : mode === 'status' ? t.textContent : 'Elite Island');
  }
  function paintX() {
    var n = IE.now(), L = slides(), h = '';
    h += '<div class="n-h"><b>Elite Island</b><span class="n-hb"><button type="button" class="n-ic" data-a="srch" aria-label="Search songs">' + ICO.srch + '</button><button type="button" class="n-ic" data-a="close" aria-label="Close">✕</button></span></div>';
    if (searchOpen) {
      h += '<form class="n-sf"><input class="n-q" type="search" placeholder="Search a song or paste a YouTube link" aria-label="Search songs" autocomplete="off"><button type="submit" class="n-btn">Go</button></form><div class="n-res"></div>';
    }
    if (n.has) {
      h += '<div class="n-m"><div class="n-cv"><img alt="" src="' + esc(n.thumb) + '"></div><div class="n-mi"><b>' + esc(n.title) + '</b><small>' + esc(n.artist || 'Elite Player') + '</small></div><span class="n-eq lg" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>' +
        '<div class="n-scrub"><span class="n-tc">' + fmt(n.pos) + '</span><input class="n-seek" type="range" min="0" max="1000" value="' + (n.dur ? Math.round(n.pos / n.dur * 1000) : 0) + '" aria-label="Seek"><span class="n-td">' + fmt(n.dur) + '</span></div>' +
        '<div class="n-ctl"><button type="button" class="n-ic' + (n.sh ? ' on' : '') + '" data-a="sh" aria-label="Shuffle" aria-pressed="' + n.sh + '">' + ICO.shuf + '</button><button type="button" class="n-ic big" data-a="pv" aria-label="Previous">' + ICO.prev + '</button><button type="button" class="n-pp" data-a="pp" aria-label="' + (n.playing ? 'Pause' : 'Play') + '">' + (n.playing ? ICO.pause : ICO.play) + '</button><button type="button" class="n-ic big" data-a="nx" aria-label="Next">' + ICO.next + '</button><button type="button" class="n-ic' + (n.rp !== 1 ? ' on' : '') + '" data-a="rp" aria-label="Repeat: ' + ['off', 'all', 'one'][n.rp] + '">' + ICO.rep + (n.rp === 2 ? '<sup>1</sup>' : '') + '</button></div>';
      var q = IE.queue(), ix = IE.index(); if (q.length > 1) { var nx = q[(ix + 1) % q.length]; h += '<button type="button" class="n-up" data-i="' + ((ix + 1) % q.length) + '"><small>Up next</small><span>' + esc(nx.t || 'YouTube track') + '</span></button>'; }
    } else if (!searchOpen) {
      h += '<div class="n-empty"><b>Music for every page</b><small>Search any song and it keeps playing while you browse.</small><div class="n-a"><button type="button" class="n-btn" data-a="theme">Play theme song</button><button type="button" class="n-btn o" data-a="srch">Search a song</button><button type="button" class="n-btn o" data-a="player">Open Elite Player</button></div></div>';
    }
    if (L.length) {
      h += '<div class="n-st">' + L.slice(0, n.has ? 1 : 3).map(function (s) {
        var b = '<div class="n-r" data-k="' + s.k + '"><span class="n-i" aria-hidden="true">' + s.ico + '</span><div class="n-b"><strong>' + s.title + '</strong><small>' + s.sub + '</small>';
        if (s.t0) b += '<em class="n-cd" data-t0="' + s.t0.getTime() + '">' + cd(s.t0.getTime() - Date.now(), true) + '</em>';
        if (s.room && roomInfo) b += roomHtml();
        if (s.acts) b += '<div class="n-a">' + s.acts.map(function (a) { if (a[1] === '#team') return '<button type="button" class="n-btn sm" data-a="team">' + esc(a[0]) + '</button>'; return '<a class="n-btn sm" href="' + esc(a[1]) + '"' + (a[2] ? ' target="_blank" rel="noopener"' : '') + '>' + esc(a[0]) + '</a>'; }).join('') + '</div>';
        return b + '</div></div>';
      }).join('') + '</div>';
    }
    h += '<div class="n-f"><button type="button" class="n-link" data-a="hide">Hide for today</button></div>';
    xEl.style.setProperty('--art', n.has ? 'url(' + n.thumb + ')' : 'none');
    var keep = searchOpen && $('.n-q', xEl) ? $('.n-q', xEl).value : ''; xEl.innerHTML = h;
    if (searchOpen) { var qi = $('.n-q', xEl); if (qi) qi.value = keep; }
    sizeX();
  }
  function tickX() {
    if (!open) return; var n = IE.now(), sk = $('.n-seek', xEl);
    if (sk && !sk.dragging) { var m = IE.dur(), p = IE.time(); sk.value = m ? Math.round(p / m * 1000) : 0; $('.n-tc', xEl).textContent = fmt(p); $('.n-td', xEl).textContent = fmt(m); sk.style.setProperty('--p', (m ? p / m * 100 : 0) + '%'); }
    [].forEach.call(xEl.querySelectorAll('.n-cd'), function (c) { c.textContent = cd(+c.getAttribute('data-t0') - Date.now(), true); });
  }
  var lastSig = '';
  function refresh(full) {
    if (!N || hid) return; var n = IE.now(); paintC();
    var sig = n.id + '|' + n.playing + '|' + n.sh + '|' + n.rp + '|' + slides().length + '|' + (searchOpen ? 1 : 0);
    if (open && (full || sig !== lastSig) && !(searchOpen && $('.n-q', xEl) && d.activeElement === $('.n-q', xEl) && sig.split('|')[0] === lastSig.split('|')[0])) { if (!(searchOpen && $('.n-res', xEl) && $('.n-res', xEl).children.length && sig.split('|')[0] === lastSig.split('|')[0])) paintX(); }
    lastSig = sig; if (!open) sizeC(); else { tickX(); sizeX(); }
  }
  IE.on(function (ev) {
    if (ev === 'track') { var n = IE.now(); if (n.id !== lastTrack) { lastTrack = n.id; var lvr = d.getElementById('ie-live'); if (lvr) lvr.textContent = 'Now playing ' + n.title + (n.artist ? ' by ' + n.artist : ''); if (!open && !reduced()) { /* new song: peek */ N.classList.add('peek'); setTimeout(function () { N.classList.remove('peek'); }, 2200); pop(); } } }
    if (ev === 'tick') { tickX(); if (!open && mode === 'music') { /* title may update once YouTube reports it */ var t = $('.n-t', cEl), n2 = IE.now(), s = n2.title + (n2.artist ? ' · ' + n2.artist : ''); if (t.textContent !== s) { t.textContent = s; sizeC(); } } return; }
    if (ev === 'fail') { /* keep quiet in island; player page shows its own message */ }
    refresh(ev === 'queue' || ev === 'mode' || ev === 'track');
  });
  /* ---- live data for the status side ---- */
  function loadTourneys() {
    fetch(SB + '/rest/v1/site_data?key=eq.ie_tourneys&select=value', { headers: H }).then(function (r) { return r.json(); }).then(function (a) { var v = a && a[0] && JSON.parse(a[0].value); if (Array.isArray(v)) { T = v; refresh(); } }).catch(function () { });
    fetch(SB + '/rest/v1/site_data?key=eq.ie_links&select=value', { headers: H }).then(function (r) { return r.json(); }).then(function (a) { var v = a && a[0] && JSON.parse(a[0].value); if (v && typeof v === 'object') links = v; }).catch(function () { });
  }
  function pollRoom() {
    clearTimeout(pollT); mine = J('ie_reg_mine', null);
    if (!mine || !mine.id || !mine.w || polls >= 10 || (d.hidden && polls)) { if (mine && polls < 10) pollT = setTimeout(pollRoom, 240000); return; }
    polls++;
    fetch(SB + '/rest/v1/rpc/reg_rooms', { method: 'POST', headers: H, body: JSON.stringify({ p_id: mine.id, p_wa: mine.w }) }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (r) {
      if (!r || !r.found || !r.approved) { roomInfo = null; refresh(true); return; } roomInfo = r;
      var sig = (r.groups || []).filter(function (g) { return g.released && g.rooms && g.rooms.length; }).map(function (g) { return g.grp + ':' + g.rooms.map(function (x) { return x.room_id + x.room_pw; }).join(','); }).join('|'), seen = J('ie_island_seen', '');
      if (sig && sig !== seen) { alertKey = sig; try { localStorage.setItem('ie_island_seen', JSON.stringify(sig)); } catch (e) { } slideIdx = 0; refresh(true); try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate([60, 40, 60]); } catch (e) { } if (!open) { setOpen(true); setTimeout(function () { if (open) setOpen(false); }, 9000); } }
      else { alertKey = ''; refresh(true); } pollT = setTimeout(pollRoom, 240000);
    }).catch(function () { });
  }

  /* =============================== 3 BAR =============================== */
  var NAV = [['Home', '/'], ['Tournaments', '/tournaments.html'], ['Squads', '/squads.html'], ['Shop', '/shop.html'], ['Elite Player', '/player.html']];
  var MENU = [['Home', '/', '⌂'], ['Tournaments', '/tournaments.html', '🏆'], ['Squads', '/squads.html', '👥'], ['Live', '/#lv', '●'], ['Results', '/results.html', '📊'], ['Trophy room', '/awards.html', '🥇'], ['Highlights', '/gallery.html', '🎬'], ['Jersey shop', '/shop.html', '👕'], ['Fan zone', '/community.html', '💬'], ['Elite Player', '/player.html', '♪'], ['Our dream', '/dream.html', '✦'], ['Rules & FAQ', '/rules.html', '?'], ['Register', '/register.html', '✍']];
  var THEME_ITEM = ['Theme song', '#theme', '🎵'];
  var bar, pop2, mbtn;
  function pathKey(p) { p = p.replace(/\/index\.html$/, '/').replace(/\.html$/, ''); return p || '/'; }
  function paintBar() {
    var cur2 = pathKey(location.pathname);
    [].forEach.call(bar.querySelectorAll('a[data-p]'), function (a) { var on2 = pathKey(a.getAttribute('data-p')) === cur2 && !/#/.test(a.getAttribute('href')); a.classList.toggle('on', on2); if (on2) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  function buildBar() {
    bar = el('header', 'ie-bar'); bar.id = 'ie-bar';
    bar.innerHTML = '<a class="b-logo" href="/" aria-label="Indian Elite home"><img src="/icon-192.png" alt="" width="32" height="32"><span>INDIAN<b>ELITE</b></span></a>' +
      '<nav class="b-nav" aria-label="Main">' + NAV.map(function (n) { return '<a href="' + n[1] + '" data-p="' + n[1] + '">' + n[0] + '</a>'; }).join('') + '</nav>' +
      '<div class="b-r"><button type="button" class="b-theme" id="b-theme" aria-label="Change colour" title="Colour">🎨</button><a class="b-cta" href="/register.html">Register</a><button type="button" class="b-menu" id="b-menu" aria-haspopup="true" aria-expanded="false" aria-controls="b-pop" aria-label="Open menu"><i></i><i></i><i></i></button></div>' +
      '<div class="b-pop" id="b-pop" role="menu" hidden>' + MENU.concat([THEME_ITEM]).map(function (m) { return m[1] === '#theme' ? '<a role="menuitem" href="#theme" data-theme="1"><span aria-hidden="true">' + m[2] + '</span>' + m[0] + '</a>' : '<a role="menuitem" href="' + m[1] + '" data-p="' + m[1] + '"><span aria-hidden="true">' + m[2] + '</span>' + m[0] + '</a>'; }).join('') + '</div>';
    d.body.insertBefore(bar, d.body.firstChild); pop2 = $('#b-pop', bar); mbtn = $('#b-menu', bar);
    function tog(v) { var o = v === undefined ? pop2.hidden : v; if (o) { pop2.hidden = false; void pop2.offsetWidth; } bar.classList.toggle('menu-open', o); mbtn.setAttribute('aria-expanded', o ? 'true' : 'false'); if (!o) setTimeout(function () { if (!bar.classList.contains('menu-open')) pop2.hidden = true; }, reduced() ? 0 : 220); }
    IE.closeMenu = function () { tog(false); };
    on(mbtn, 'click', function (e) { e.stopPropagation(); tog(); });
    on(d, 'click', function (e) { if (bar.classList.contains('menu-open') && !pop2.contains(e.target)) tog(false); });
    on(d, 'keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('menu-open')) { tog(false); mbtn.focus(); } });
    on(pop2, 'click', function (e) { var a = e.target.closest('a'); if (!a) return; if (a.hasAttribute('data-theme')) { e.preventDefault(); IE.playTheme(); tog(false); return; } tog(false); });
    on(d, 'click', function (e) { if (e.target.closest && e.target.closest('#b-theme') && window.ieAccent) window.ieAccent.next(); });
    paintBar();
  }

  /* =============================== 4 ROUTER =============================== */
  var cache = {}, tok = 0, curKey = location.pathname + location.search;
  function fetchText(k) {
    var c = cache[k]; if (c && Date.now() - c.t < 30000) return c.p;
    var p = fetch(k, { credentials: 'same-origin' }).then(function (r) { if (!r.ok || !/html/.test(r.headers.get('content-type') || '')) throw 0; return r.text(); });
    cache[k] = { t: Date.now(), p: p }; p.catch(function () { delete cache[k]; }); return p;
  }
  function sameDoc(u) { return pathKey(u.pathname) === pathKey(location.pathname) && u.search === location.search; }
  function skipUrl(u) { return u.origin !== location.origin || /\/(admin|control-room|api)(\b|\/|\.)/.test(u.pathname) || /\.(pdf|png|jpe?g|webp|gif|svg|zip|json|xml|txt|webmanifest|mp3|mp4)$/i.test(u.pathname); }
  IE.go = function (to, o) { var u; try { u = new URL(to, location.href); } catch (e) { return; } if (skipUrl(u)) { location.href = u.href; return; } if (sameDoc(u) && u.hash) { location.hash = u.hash; return; } nav(u, !(o && o.noPush)); };
  function nav(u, push) {
    var my = ++tok, key = u.pathname + u.search; R.classList.add('ie-nav'); IE.closeMenu && IE.closeMenu(); if (open) setOpen(false);
    fetchText(key).then(function (txt) { if (my !== tok) return; swap(new DOMParser().parseFromString(txt, 'text/html'), u, push, my); }).catch(function () { if (my === tok) location.href = u.href; });
  }
  function linkLoaded(l) { return new Promise(function (ok) { var done = false; function f() { if (!done) { done = true; ok(); } } l.onload = f; l.onerror = f; setTimeout(f, 3500); }); }
  function swap(doc, u, push, my) {
    var oldS = [].slice.call(d.head.querySelectorAll('link[rel="stylesheet"],style[data-pg]')).filter(function (n) { return !n.hasAttribute('data-keep'); });
    var waits = [];
    [].forEach.call(doc.head.querySelectorAll('link[rel="stylesheet"],style'), function (n) {
      if (n.tagName === 'LINK') { var l = d.createElement('link'); l.rel = 'stylesheet'; l.href = n.getAttribute('href'); d.head.appendChild(l); waits.push(linkLoaded(l)); }
      else { var s = d.createElement('style'); s.setAttribute('data-pg', '1'); s.textContent = n.textContent; d.head.appendChild(s); }
    });
    Promise.all(waits).then(function () {
      if (my !== tok) return;
      if (window.__ieTeardown) window.__ieTeardown(); IE.clearPageSubs();
      oldS.forEach(function (n) { n.remove(); });
      [].slice.call(d.body.children).forEach(function (c) { if (c !== bar && c !== N && c !== holder && c.id !== 'ie-bar' && c.id !== 'ie-notch' && c.id !== 'ie-keep') c.remove(); });
      var scripts = [].slice.call(doc.head.querySelectorAll('script')).concat([].slice.call(doc.body.querySelectorAll('script')));
      [].forEach.call(doc.body.querySelectorAll('script'), function (s) { if (s.type !== 'application/json' && s.type !== 'application/ld+json') s.remove(); });
      var frag = d.createDocumentFragment(); [].slice.call(doc.body.childNodes).forEach(function (n) { frag.appendChild(d.adoptNode(n)); }); d.body.appendChild(frag);
      d.body.className = (doc.body.className || '') + ' ie-sh'; d.title = doc.title || d.title;
      var m = doc.querySelector('meta[name="description"]'), cm = d.querySelector('meta[name="description"]'); if (m && cm) cm.setAttribute('content', m.getAttribute('content'));
      var cn = doc.querySelector('link[rel="canonical"]'), cc = d.querySelector('link[rel="canonical"]'); if (cn && cc) cc.setAttribute('href', cn.getAttribute('href'));
      if (push) history.pushState({ ie: 1 }, '', u.pathname + u.search + u.hash); curKey = u.pathname + u.search; paintBar();
      window.__ieReplay = true; window.__ieHold = true; window.__ieQ = [];
      var list = scripts.filter(function (s) { var src = s.getAttribute('src') || ''; return !/\/assets\/(pre|shell)\.js/.test(src); });
      return list.reduce(function (p, s) { return p.then(function () { return my === tok ? runOne(s) : null; }); }, Promise.resolve()).then(function () {
        window.__ieHold = false; if (window.__ieFlush) window.__ieFlush();
        R.classList.remove('ie-nav'); R.classList.add('ie-go'); setTimeout(function () { R.classList.remove('ie-go'); }, 520);
        toHash(u); setTimeout(function () { toHash(u, 1); }, 350);
        try { window.dispatchEvent(new CustomEvent('ie:page', { detail: { url: u.href } })); } catch (e) { }
        refresh(true);
      });
    });
  }
  function toHash(u, soft) { var t = u.hash && d.getElementById(decodeURIComponent(u.hash.slice(1))); if (t) { t.scrollIntoView(); } else if (!soft) window.scrollTo(0, 0); }
  function runOne(s) {
    var type = (s.getAttribute('type') || '').toLowerCase(); if (type && !/^(text\/javascript|application\/javascript|module)$/.test(type)) return null;
    return new Promise(function (ok) { var n = d.createElement('script'); if (type === 'module') n.type = 'module'; if (s.getAttribute('src')) { n.src = s.getAttribute('src'); n.async = false; n.onload = n.onerror = ok; } else n.textContent = s.textContent; if (s.id) n.id = s.id; d.body.appendChild(n); if (!s.getAttribute('src')) ok(); });
  }
  on(d, 'click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var h = a.getAttribute('href') || ''; if (/^(#|mailto:|tel:|javascript:|whatsapp:|upi:|intent:)/i.test(h)) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; } if (skipUrl(u)) return;
    if (sameDoc(u)) { if (!u.hash) { e.preventDefault(); e.stopPropagation(); window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); } return; }
    e.preventDefault(); e.stopPropagation(); nav(u, true);
  }, true);
  function warm(e) { var a = e.target.closest && e.target.closest('a[href]'); if (!a) return; try { var u = new URL(a.href, location.href); if (!skipUrl(u) && !sameDoc(u)) fetchText(u.pathname + u.search); } catch (x) { } }
  on(d, 'pointerover', function (e) { if (e.pointerType === 'mouse') warm(e); }, { passive: true });
  on(d, 'touchstart', warm, { passive: true, capture: true });
  on(window, 'popstate', function () { var u = new URL(location.href); if (u.pathname + u.search !== curKey) nav(u, false); });
  IE.refreshPage = function () { nav(new URL(location.href), false); };


  /* ---- smaller pictures on phones: big images load a 560px copy when the screen is narrow ---- */
  var SM = ["/img/p-f6f89a46dc", "/img/p-95231e6217", "/img/p-c6bbff9bc3", "/img/p-9a139f6735", "/img-webp/p-402a3cdd2c", "/img-webp/p-94cdb7d391", "/img-webp/p-be55dc5f88", "/img-webp/p-e34a187422", "/img-webp/p-d06e70aa3f", "/img-webp/p-31870aea24", "/img-webp/p-8fadd98c69"];
  function shrinkImgs(root) {
    if (innerWidth > 560) return;
    [].forEach.call((root || d).querySelectorAll('img[src]'), function (im) {
      var m = /^(\/img(?:-webp)?\/p-[\w]+)\.webp(\?.*)?$/.exec(im.getAttribute('src') || ''); if (m && SM.indexOf(m[1]) > -1) im.setAttribute('src', m[1] + '-sm.webp' + (m[2] || ''));
    });
  }

  /* =============================== boot =============================== */
  function boot() {
    if (d.getElementById('ie-bar')) return;
    d.body.appendChild(holder); buildBar(); buildIsland();
    try { if (localStorage.getItem('ie_island_off') === new Date().toISOString().slice(0, 10)) { hid = true; N.classList.add('gone'); } } catch (e) { }
    refresh(true); sizeC(); loadTourneys(); setTimeout(pollRoom, 2500); seedTeam();
    keepIv(function () { if (open || d.hidden || reduced() || mode !== 'status') return; var L = slides(); if (L.length > 1) { slideIdx = (slideIdx + 1) % L.length; var t = $('.n-t', cEl); t.classList.add('swap'); setTimeout(function () { paintC(); sizeC(); t.classList.remove('swap'); }, 170); } }, 5200);
    keepIv(function () { if (!d.hidden) refresh(); }, 30000);
    on(window, 'resize', function () { open ? sizeX() : sizeC(); });
    on(d, 'visibilitychange', function () { if (!d.hidden) refresh(); });
    shrinkImgs(); try { new MutationObserver(function () { shrinkImgs(); }).observe(d.body, { childList: true, subtree: true }); } catch (e) { }
    R.classList.add('ie-shell-on');
    window.ieLwp = { add: function (l) { var id = ytId(l); if (id) IE.add({ id: id, title: '' }, true); }, play: IE.play, pause: IE.pause, open: function () { setOpen(true); } };
  }
  IE.openIsland = function () { setOpen(true); };
  if (d.body) boot(); else on(d, 'DOMContentLoaded', boot);
})();
