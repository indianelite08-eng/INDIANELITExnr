/* Indian Elite v92 - LastWave island player (public pages; the full player stays at /player.html).
   v92: type a song or artist name and it plays straight from YouTube (search runs through /api/yt-search); pasting a link still works.
   The island lives in the shared centred group (#ie-isl) under the header, on PC and phone. No floating buttons: compact island -> peek -> expanded card -> full now-playing sheet. Plays YouTube / YouTube Music links through the
   official YouTube embed (nothing is downloaded or re-hosted). Queue, position and settings are remembered on this device.
   Owner: put your own songs in DEFAULT_IDS below (11-character YouTube video IDs), or visitors add links themselves.
   Off switch for a device: add ?player=0 to any address (back on with ?player=1). */
(function () {
  "use strict";
  var d = document, R = d.documentElement, K = "ie_lwp", KOFF = "ie_lwp_off";
  var DEFAULT_IDS = []; // e.g. ["dQw4w9WgXcQ", "9bZkp7q19f0"]

  try {
    var q = location.search.match(/[?&]player=([01])/);
    if (q) localStorage.setItem(KOFF, q[1] === "0" ? "1" : "0");
    if (localStorage.getItem(KOFF) === "1") return;
  } catch (e) {}
  if (d.getElementById("lwp") || /(^|\/)(admin|control-room|player)(\.html)?$/.test(location.pathname)) return; // not on the Control Room, not on the Elite Player page itself

  /* ---------- state (saved) ---------- */
  var S = { seen: [], q: [], i: 0, pos: 0, play: false, sh: false, rp: 1, v: 80, ui: "mini", rs: [] };
  try { var raw = JSON.parse(localStorage.getItem(K) || "null"); if (raw && typeof raw === "object") for (var k in S) if (k in raw) S[k] = raw[k]; } catch (e) {}
  if (!Array.isArray(S.q)) S.q = [];
  if (!Array.isArray(S.seen)) S.seen = [];
  S.rs = Array.isArray(S.rs) ? S.rs.filter(function (x) { return typeof x === "string" && x.length > 1; }).map(function (x) { return x.slice(0, 100); }).slice(0, 8) : [];
  S.q = S.q.filter(function (t) { return t && /^[\w-]{11}$/.test(t.id); }).slice(0, 300);
  if (!S.q.length && DEFAULT_IDS.length) S.q = DEFAULT_IDS.map(function (id) { return { id: id, t: "", a: "" }; });
  if (S.i >= S.q.length || S.i < 0) S.i = 0;
  S.rp = S.rp === 0 || S.rp === 2 ? S.rp : 1;
  S.v = Math.max(0, Math.min(100, +S.v || 80));
  S.ui = "mini"; // every page starts with the island; the full sheet is opened on purpose
  var resume = S.play && S.q.length; // was playing when the last page closed: one tap anywhere resumes
  var saveT = 0;
  function save() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} }

  /* ---------- helpers ---------- */
  function host() { var h = d.getElementById("ie-isl"); if (!h) { h = d.createElement("div"); h.id = "ie-isl"; h.className = "ie-isl"; d.body.appendChild(h); } return h; }
  function $(s, r) { return (r || root).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); var m = Math.floor(s / 60), r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; }
  function thumb(id, q) { return "https://i.ytimg.com/vi/" + id + "/" + (q || "mqdefault") + ".jpg"; }
  function motion() { return R.classList.contains("lw-motion"); } // set by lastwave.js: honours reduce-motion and the site's animations-off switch
  var IC = {
    play: '<path d="M8 5.5v13a1 1 0 0 0 1.54.84l10-6.5a1 1 0 0 0 0-1.68l-10-6.5A1 1 0 0 0 8 5.5z"/>',
    pause: '<rect x="6" y="4.5" width="4.6" height="15" rx="1.6"/><rect x="13.4" y="4.5" width="4.6" height="15" rx="1.6"/>',
    next: '<path d="M6 6.2v11.6a.9.9 0 0 0 1.4.75l8.2-5.8a.9.9 0 0 0 0-1.5L7.4 5.45A.9.9 0 0 0 6 6.2z"/><rect x="16.6" y="5" width="2.6" height="14" rx="1.3"/>',
    prev: '<path d="M18 6.2v11.6a.9.9 0 0 1-1.4.75l-8.2-5.8a.9.9 0 0 1 0-1.5l8.2-5.8A.9.9 0 0 1 18 6.2z"/><rect x="4.8" y="5" width="2.6" height="14" rx="1.3"/>',
    shuf: '<path d="M16 3h5v5m0-5-6.5 6.5M3 5l16 16m2-5v5h-5M4 20l5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    rep: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    vol: '<path d="M4 9.5v5h3.6l4.4 3.6V5.9L7.6 9.5H4z"/><path d="M15.5 8.6a4.8 4.8 0 0 1 0 6.8M18 6a8.4 8.4 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    find: '<circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16 16l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    note: '<path d="M9 17.5V6.2l10-2v11.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.8" cy="17.6" r="2.7"/><circle cx="16.8" cy="15.6" r="2.7"/>',
    down: '<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    x: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    add: '<path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    pal: '<path d="M12 3a9 9 0 1 0 0 18c1.3 0 2-.9 2-1.8 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><circle cx="7.6" cy="11.4" r="1.3"/><circle cx="10.6" cy="7.6" r="1.3"/><circle cx="15.4" cy="7.8" r="1.3"/>'
  };
  function svg(n, c) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"' + (c ? ' class="' + c + '"' : "") + ' fill="currentColor">' + IC[n] + "</svg>"; }

  /* ---------- markup ---------- */
  var root = d.createElement("div");
  root.id = "lwp"; root.className = "lwp";
  root.innerHTML =
    '<div class="lwp-mini" role="region" aria-label="Music player">' +
      '<button type="button" class="lwp-ic" aria-label="Expand player" aria-expanded="false"><span class="lwp-ico"><img alt="" width="26" height="26" decoding="async">' + svg("note") + '</span><span class="lwp-pk"></span><span class="lwp-eq2" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>' +
      '<div class="lwp-ix ies-p">' +
        '<div class="lwp-ixr"><button type="button" class="lwp-open" aria-label="Open now playing"><img alt="" width="56" height="56" decoding="async"><span class="lwp-mt"><b></b><small></small></span></button>' +
        '<button type="button" class="lwp-hide" aria-label="Close player card">' + svg("x") + '</button></div>' +
        '<div class="lwp-ms ies-p"><canvas class="lwp-mw" aria-hidden="true"></canvas><input class="lwp-mr" type="range" min="0" max="1000" step="1" value="0" aria-label="Seek"></div>' +
        '<div class="lwp-ixc"><span class="lwp-t1">0:00</span><button type="button" class="lwp-pv" aria-label="Previous track">' + svg("prev") + '</button>' +
        '<button type="button" class="lwp-playm" aria-label="Play">' + svg("play") + '</button>' +
        '<button type="button" class="lwp-nextm" aria-label="Next track">' + svg("next") + '</button><span class="lwp-t2">0:00</span></div>' +
      '</div>' +
    '</div>' +
    '<div class="lwp-scrim" aria-hidden="true"></div>' +
    '<div class="lwp-full" role="dialog" aria-label="Now playing" aria-hidden="true">' +
      '<div class="lwp-bg" aria-hidden="true"></div>' +
      '<div class="lwp-top"><span class="lwp-grab" aria-hidden="true"></span><strong>Now playing</strong><button type="button" class="lwp-b lwp-th" aria-label="Change colour theme">' + svg("pal") + '</button><button type="button" class="lwp-b lwp-min" aria-label="Minimise player">' + svg("down") + '</button></div>' +
      '<div class="lwp-scroll">' +
        '<div class="lwp-vid"><div id="lwp-yt"></div><div class="lwp-empty"><p>Search a song or artist below and it plays right here.</p></div></div>' +
        '<div class="lwp-meta"><h3 class="lwp-title">Nothing playing</h3><p class="lwp-art"></p></div>' +
        '<div class="lwp-seek ies-p"><canvas class="lwp-sw" aria-hidden="true"></canvas><input class="lwp-range" type="range" min="0" max="1000" step="1" value="0" aria-label="Seek"><div class="lwp-tm"><span class="lwp-cur">0:00</span><span class="lwp-dur">0:00</span></div></div>' +
        '<div class="lwp-ctl">' +
          '<button type="button" class="lwp-b lwp-sh" aria-label="Shuffle" aria-pressed="false">' + svg("shuf") + '</button>' +
          '<button type="button" class="lwp-b lwp-pv" aria-label="Previous track">' + svg("prev") + '</button>' +
          '<button type="button" class="lwp-play" aria-label="Play">' + svg("play") + '</button>' +
          '<button type="button" class="lwp-b lwp-nx" aria-label="Next track">' + svg("next") + '</button>' +
          '<button type="button" class="lwp-b lwp-rp" aria-label="Repeat: all" data-m="1">' + svg("rep") + '<em></em></button>' +
        '</div>' +
        '<label class="lwp-volw">' + svg("vol") + '<input class="lwp-vol" type="range" min="0" max="100" step="1" aria-label="Volume"></label>' +
        '<form class="lwp-add" role="search" autocomplete="off"><input type="search" enterkeyhint="search" class="lwp-in" placeholder="Search any song or artist" aria-label="Search for a song" maxlength="100"><button type="submit" class="lwp-addb" aria-label="Search and play">' + svg("find") + '<span>Play</span></button></form>' +
        '<div class="lwp-chips" aria-label="Suggestions"></div>' +
        '<p class="lwp-st" role="status" aria-live="polite"></p>' +
        '<ol class="lwp-sr" aria-label="Search results" hidden></ol>' +
        '<div class="lwp-qh"><strong>Queue</strong><span class="lwp-qn"></span><button type="button" class="lwp-clr">Clear</button></div>' +
        '<ol class="lwp-q"></ol>' +
      '</div>' +
    '</div>';

  var mini = $(".lwp-mini"), full = $(".lwp-full");
  var mw = $(".lwp-mw"), sw = $(".lwp-sw"), range = $(".lwp-range"), mrange = $(".lwp-mr"), volIn = $(".lwp-vol");

  /* ---------- YouTube ---------- */
  var scrubF = 0, peekId = null, yt = null, ytReady = false, ytLoading = false, importing = null, dur = 0, cur = 0, scrub = false, lastState = -1, errRun = 0;
  function ensureYT(cb) {
    if (ytReady) { cb && cb(); return; }
    if (cb) (ensureYT.q = ensureYT.q || []).push(cb);
    if (ytLoading) return;
    ytLoading = true;
    function make() {
      yt = new window.YT.Player("lwp-yt", {
        host: "https://www.youtube-nocookie.com", width: "100%", height: "100%",
        playerVars: { playsinline: 1, controls: 0, rel: 0, modestbranding: 1, disablekb: 1, fs: 0, iv_load_policy: 3, origin: location.origin },
        events: {
          onReady: function () {
            ytReady = true; try { yt.setVolume(S.v); } catch (e) {}
            var q2 = ensureYT.q || []; ensureYT.q = [];
            if (S.q[S.i]) { try { yt.cueVideoById({ videoId: S.q[S.i].id, startSeconds: S.pos || 0 }); } catch (e) {} }
            q2.forEach(function (f) { f(); });
            paint();
          },
          onStateChange: onState,
          onError: onErr
        }
      });
    }
    if (window.YT && window.YT.Player) { make(); return; }
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { try { prev && prev(); } catch (e) {} make(); };
    var s = d.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.async = true;
    s.onerror = function () { ytLoading = false; say("Couldn't reach YouTube. Check your connection and try again."); };
    d.head.appendChild(s);
  }

  function onState(e) {
    var st = e.data; lastState = st;
    if (st === 1) { // playing
      errRun = 0; S.play = true; 
      var vd = {}; try { vd = yt.getVideoData() || {}; } catch (er) {}
      var t = S.q[S.i];
      if (t && vd.title && (t.t !== vd.title || !t.a)) { t.t = vd.title; t.a = vd.author || t.a; paintQueue(); }
      if (S.ui === "mini" && peekId !== (t && t.id)) { peekId = t && t.id; peek(3.2); }
      try { dur = yt.getDuration() || 0; } catch (er) {}
      media(); save();
    } else if (st === 2) { S.play = false; save(); }
    else if (st === 0) { advance(true); }
    else if (st === 5) {
      if (importing) { takePlaylist(); return; }
      try { dur = yt.getDuration() || 0; } catch (er) {}
    }
    paint(); tickStart();
  }
  function onErr(e) {
    var c = e && e.data;
    if (importing) { importing = null; say("That playlist is private or can't be embedded."); restoreAfterImport(); return; }
    var t = S.q[S.i];
    if (t && Array.isArray(t.alt) && t.alt.length) { // a song found by search: this upload can't be embedded, try the next match
      var n = t.alt.shift();
      if (n && /^[\w-]{11}$/.test(n.id)) { t.id = n.id; t.t = String(n.t || "").slice(0, 120); t.a = String(n.a || "").slice(0, 80); say("That version can't play here. Trying another one…"); cueIndex(S.i, 0, true); return; }
    }
    say((t && t.t ? "“" + t.t + "”" : "This track") + (c === 100 ? " was removed." : " can't be played here.") + " Skipping.");
    errRun++;
    if (errRun < S.q.length && S.q.length > 1) { setTimeout(function () { advance(true); }, 700); }
    else { S.play = false; paint(); }
  }

  /* ---------- queue + transport ---------- */
  var hist = [], exp = false, expT = 0, pkT = 0;
  /* Island behaviour (Dynamic Island / OriginOS style): three sizes that morph with a spring.
     compact = artwork + live bars; peek = pill with the song title (new track); expanded = card with controls.
     Expanded collapses by itself after a few seconds (unless the pointer or focus is on it), on outside tap, Esc, or swipe up. */
  function syncHost() { var h = d.getElementById("ie-isl"); if (h) h.classList.toggle("mx", exp || S.ui === "full" || mini.classList.contains("pk")); }
  function island(on, secs) {
    exp = !!on; clearTimeout(expT); mini.classList.toggle("x", exp); syncHost();
    if (exp) { clearTimeout(pkT); mini.classList.remove("pk"); syncHost(); }
    $(".lwp-ic").setAttribute("aria-expanded", exp ? "true" : "false");
    if (exp) { tickStart(); if (secs) expT = setTimeout(function () { if (mini.matches(":hover,:focus-within")) island(true, 2.5); else island(false); }, secs * 1000); }
  }
  function peek(secs) {
    if (exp || S.ui !== "mini") return;
    mini.classList.add("pk"); syncHost(); clearTimeout(pkT);
    pkT = setTimeout(function () { mini.classList.remove("pk"); syncHost(); }, (secs || 3) * 1000);
  }
  function cueIndex(i, start, play) {
    if (!S.q[i]) return;
    S.i = i; S.pos = start || 0; cur = S.pos; dur = 0; paint(); save();
    if (!ytReady) { ensureYT(function () { cueIndex(i, start, play); }); return; }
    var o = { videoId: S.q[i].id, startSeconds: S.pos };
    try { play ? yt.loadVideoById(o) : yt.cueVideoById(o); } catch (e) {}
    if (play) S.play = true;
  }
  function go(play) {
    if (!S.q.length) { setUI("full"); $(".lwp-in").focus(); return; }
    if (!ytReady) { ensureYT(function () { cueIndex(S.i, S.pos, play); }); return; }
    if (play) { if (lastState === -1 || lastState === 5) cueIndex(S.i, S.pos, true); else try { yt.playVideo(); } catch (e) {} }
    else try { yt.pauseVideo(); } catch (e) {}
  }
  function toggle() { var playing = ytReady && lastState === 1; go(!playing); }
  function pickNext() {
    var n = S.q.length; if (!n) return -1;
    if (S.sh && n > 1) { var j; do { j = Math.floor(Math.random() * n); } while (j === S.i); return j; }
    return (S.i + 1) % n;
  }
  function advance(auto) {
    var n = S.q.length; if (!n) return;
    if (auto && S.rp === 2) { cueIndex(S.i, 0, true); return; }
    if (auto && S.rp === 0 && !S.sh && S.i === n - 1) { S.play = false; cueIndex(0, 0, false); return; }
    hist.push(S.i); if (hist.length > 50) hist.shift();
    cueIndex(pickNext(), 0, true);
  }
  function back() {
    if (cur > 3) { seekTo(0); return; }
    var j = hist.length ? hist.pop() : (S.i - 1 + S.q.length) % Math.max(1, S.q.length);
    cueIndex(j, 0, true);
  }
  function seekTo(sec) { cur = sec; try { yt.seekTo(sec, true); } catch (e) {} drawAll(); }

  function parse(txt) {
    txt = String(txt || "").trim(); if (!txt) return null;
    if (/^[\w-]{11}$/.test(txt)) return { v: txt };
    var u; try { u = new URL(/^https?:\/\//i.test(txt) ? txt : "https://" + txt); } catch (e) { return null; }
    var h = u.hostname.replace(/^www\.|^m\.|^music\./, "");
    if (h !== "youtube.com" && h !== "youtu.be" && h !== "youtube-nocookie.com") return null;
    var list = u.searchParams.get("list"), v = u.searchParams.get("v");
    if (h === "youtu.be") v = u.pathname.slice(1).split("/")[0];
    var m = u.pathname.match(/^\/(?:shorts|embed|live|v)\/([\w-]{11})/); if (m) v = m[1];
    if (list && /^[\w-]{10,64}$/.test(list) && !/^RD/.test(list)) return { l: list, v: v && /^[\w-]{11}$/.test(v) ? v : null };
    return v && /^[\w-]{11}$/.test(v) ? { v: v } : null;
  }
  function addIds(ids) {
    var have = {}; S.q.forEach(function (t) { have[t.id] = 1; });
    var n = 0; ids.forEach(function (id) { if (/^[\w-]{11}$/.test(id) && !have[id] && S.q.length < 300) { have[id] = 1; S.q.push({ id: id, t: "", a: "" }); n++; } });
    return n;
  }
  function addLink(txt) {
    var p = parse(txt);
    if (!p) { say("That doesn't look like a YouTube link."); return; }
    var wasEmpty = !S.q.length;
    if (p.l) {
      say("Loading playlist…");
      var snap = { id: S.q[S.i] && S.q[S.i].id, pos: cur, play: ytReady && lastState === 1, empty: wasEmpty };
      importing = { list: p.l, snap: snap, tries: 0 };
      ensureYT(function () { try { yt.cuePlaylist({ listType: "playlist", list: p.l }); } catch (e) { importing = null; say("Couldn't load that playlist."); } });
      return;
    }
    var before = S.q.length, n = addIds([p.v]);
    if (!n) { say("Already in your queue."); var ix = S.q.findIndex(function (t) { return t.id === p.v; }); if (ix >= 0) cueIndex(ix, 0, true); return; }
    say("Added to queue.");
    paintQueue(); save();
    if (wasEmpty || !(ytReady && lastState === 1)) cueIndex(before, 0, true);
  }
  function takePlaylist() {
    var im = importing; if (!im) return;
    var ids = null; try { ids = yt.getPlaylist(); } catch (e) {}
    if (!ids || !ids.length) {
      if (++im.tries < 8) { setTimeout(function () { if (importing === im) takePlaylist(); }, 350); return; }
      importing = null; say("Couldn't read that playlist."); restoreAfterImport(im.snap); return;
    }
    importing = null;
    var first = S.q.length, n = addIds(ids);
    say(n ? "Added " + n + " track" + (n === 1 ? "" : "s") + "." : "Those tracks are already in your queue.");
    paintQueue();
    if (im.snap.empty && n) cueIndex(first, 0, true); else restoreAfterImport(im.snap);
    save();
  }
  function restoreAfterImport(sn) {
    sn = sn || (importing && importing.snap);
    if (!sn || !sn.id || !ytReady) return;
    try { sn.play ? yt.loadVideoById({ videoId: sn.id, startSeconds: sn.pos || 0 }) : yt.cueVideoById({ videoId: sn.id, startSeconds: sn.pos || 0 }); } catch (e) {}
  }
  function removeAt(i) {
    if (i < 0 || i >= S.q.length) return;
    var wasCur = i === S.i; S.q.splice(i, 1);
    if (!S.q.length) { S.i = 0; S.play = false; S.pos = 0; try { yt && yt.stopVideo(); } catch (e) {} lastState = -1; dur = cur = 0; }
    else if (wasCur) { S.i = Math.min(i, S.q.length - 1); cueIndex(S.i, 0, S.play); }
    else if (i < S.i) S.i--;
    paint(); save();
  }

/* ---------- search: type a name, get songs, tap (or press Enter) to play ---------- */
  var DEFAULT_CHIPS = ["Bollywood hits", "Punjabi hits", "Arijit Singh", "Free Fire BGM", "Lofi beats", "Gaming music"];
  var srT = 0, srCtl = null, srQ = "", srRes = [];
  function cleanQ(v) { return String(v || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 100); }
  function remember(q) {
    S.rs = [q].concat(S.rs.filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); })).slice(0, 8); save(); paintChips();
  }
  function paintChips() {
    var box = $(".lwp-chips"), list = (S.rs.length ? S.rs : DEFAULT_CHIPS).slice(0, 6);
    box.innerHTML = list.map(function (c) { return '<button type="button" class="lwp-chip" data-q="' + esc(c) + '">' + esc(c) + "</button>"; }).join("");
    box.hidden = !!srRes.length;
  }
  function paintResults() {
    var ol = $(".lwp-sr"), cur_ = S.q[S.i] && S.q[S.i].id;
    ol.hidden = !srRes.length; $(".lwp-chips").hidden = !!srRes.length;
    ol.innerHTML = srRes.map(function (r, i) {
      return '<li class="' + (r.id === cur_ ? "on" : "") + '"><button type="button" class="lwp-sri" data-i="' + i + '" aria-label="Play ' + esc(r.t) + '"><img alt="" loading="lazy" decoding="async" width="48" height="36" src="' + thumb(r.id) + '"><span><b>' + esc(r.t) + "</b><small>" + esc(r.a) + (r.d ? " · " + fmt(r.d) : "") + '</small></span></button><button type="button" class="lwp-sra" data-i="' + i + '" aria-label="Add ' + esc(r.t) + ' to queue">' + svg("add") + "</button></li>";
    }).join("");
  }
  function clearResults() { srRes = []; srQ = ""; try { srCtl && srCtl.abort(); } catch (e) {} root.classList.remove("is-busy"); paintResults(); }
  function search(q, autoplay) {
    q = cleanQ(q);
    if (q.length < 2) { clearResults(); return; }
    try { srCtl && srCtl.abort(); } catch (e) {}
    var ctl = window.AbortController ? new AbortController() : null; srCtl = ctl; srQ = q;
    root.classList.add("is-busy");
    fetch("/api/yt-search?q=" + encodeURIComponent(q), { credentials: "same-origin", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j && j.error) || "search failed"); return j; }); })
      .then(function (j) {
        if (srQ !== q) return;
        root.classList.remove("is-busy");
        srRes = ((j && j.results) || []).filter(function (r) { return r && /^[\w-]{11}$/.test(r.id) && r.t; }).slice(0, 12);
        paintResults();
        if (!srRes.length) { say("No songs found for “" + q + "”. Try the artist name too."); return; }
        remember(q);
        if (autoplay) playResult(0);
      })
      .catch(function (e) {
        if (e && e.name === "AbortError") return;
        if (srQ !== q) return;
        root.classList.remove("is-busy");
        say("Search isn't available right now. You can still paste a YouTube link.");
      });
  }
  function playResult(i) {
    var r = srRes[i]; if (!r) return;
    resume = false;
    var ix = S.q.findIndex(function (t) { return t.id === r.id; });
    if (ix < 0) {
      if (S.q.length >= 300) { say("Your queue is full (300 tracks). Clear some first."); return; }
      var alt = srRes.slice(i + 1, i + 4).map(function (x) { return { id: x.id, t: x.t, a: x.a }; });
      ix = S.q.length ? S.i + 1 : 0;
      S.q.splice(ix, 0, { id: r.id, t: r.t, a: r.a, alt: alt });
    }
    cueIndex(ix, 0, true); paintResults(); paintQueue(); save();
  }
  function addResult(i) {
    var r = srRes[i]; if (!r) return;
    if (!S.q.length) { playResult(i); return; }
    if (S.q.some(function (t) { return t.id === r.id; })) { say("Already in your queue."); return; }
    if (S.q.length >= 300) { say("Your queue is full (300 tracks). Clear some first."); return; }
    S.q.push({ id: r.id, t: r.t, a: r.a }); paintQueue(); save(); say("Added to queue.");
  }

  /* ---------- painting ---------- */
  var st = $(".lwp-st"), stT = 0;
  function say(t) { st.textContent = t; clearTimeout(stT); stT = setTimeout(function () { st.textContent = ""; }, 5000); }
  function isPlaying() { return ytReady && lastState === 1; }
  function paint() {
    var t = S.q[S.i], playing = isPlaying();
    root.setAttribute("data-ui", S.ui);
    root.classList.toggle("is-play", playing);
    root.classList.toggle("is-empty", !S.q.length);
    full.setAttribute("aria-hidden", S.ui === "full" ? "false" : "true");
    if (S.ui === "full") full.removeAttribute("inert"); else full.setAttribute("inert", "");
    var title = t ? (t.t || "Track " + (S.i + 1)) : "Nothing playing";
    var sub = t ? (t.a || "YouTube") : "Add a song to start";
    if (resume && !playing) sub = "Tap anywhere to resume";
    $(".lwp-mt b").textContent = title; $(".lwp-mt small").textContent = sub;
    $(".lwp-title").textContent = title; $(".lwp-art").textContent = t ? (t.a || "") : "";
    $(".lwp-pk").textContent = title;
    var imgs = [$(".lwp-open img"), $(".lwp-ico img")];
    imgs.forEach(function (img) {
      if (t) { if (img.getAttribute("data-id") !== t.id) { img.setAttribute("data-id", t.id); img.src = thumb(t.id); } img.hidden = false; img.onerror = function () { img.hidden = true; $(".lwp-ico").classList.remove("has"); }; }
      else { img.hidden = true; img.removeAttribute("data-id"); }
    });
    $(".lwp-ico").classList.toggle("has", !!t);
    $(".lwp-bg").style.backgroundImage = t ? "url(" + thumb(t.id, "hqdefault") + ")" : "";
    mini.classList.toggle("x", exp); syncHost();
    $(".lwp-ic").setAttribute("aria-expanded", exp ? "true" : "false");
    var lbl = playing ? "Pause" : "Play";
    [$(".lwp-playm"), $(".lwp-play")].forEach(function (b) { b.setAttribute("aria-label", lbl); b.innerHTML = svg(playing ? "pause" : "play"); });
    var sh = $(".lwp-sh"); sh.setAttribute("aria-pressed", S.sh ? "true" : "false"); sh.classList.toggle("on", S.sh);
    var rp = $(".lwp-rp"); rp.dataset.m = S.rp; rp.classList.toggle("on", S.rp !== 0);
    rp.setAttribute("aria-label", "Repeat: " + ["off", "all", "one track"][S.rp]);
    $(".lwp-clr").hidden = !S.q.length;
    volIn.value = S.v;
    paintQueue(); paintResults(); paintChips();
    drawAll();
  }
  function paintQueue() {
    var ol = $(".lwp-q");
    $(".lwp-qn").textContent = S.q.length ? S.q.length + " track" + (S.q.length === 1 ? "" : "s") : "";
    ol.innerHTML = S.q.map(function (t, i) {
      return '<li class="' + (i === S.i ? "on" : "") + '"><button type="button" class="lwp-qi" data-i="' + i + '"' + (i === S.i ? ' aria-current="true"' : "") + '><img alt="" loading="lazy" decoding="async" width="48" height="36" src="' + thumb(t.id) + '"><span><b>' + esc(t.t || "Track " + (i + 1)) + "</b><small>" + esc(t.a || "YouTube") + '</small></span></button><button type="button" class="lwp-qx" data-i="' + i + '" aria-label="Remove from queue">' + svg("x") + "</button></li>";
    }).join("");
  }

  mini.addEventListener("transitionend", function (e) { if (e.target === mini && (e.propertyName === "width" || e.propertyName === "height")) drawAll(); }); // the card finished growing: redraw the wave at its final size

  /* ---------- wavy seek (the LastWave signature) ---------- */
  var phase = 0, amp = 0, col = ["#c6f100", "#e3ff6b"], raf = 0, lastFrame = 0;
  function readCols() { try { var cs = getComputedStyle(R); col = [(cs.getPropertyValue("--ac") || col[0]).trim(), (cs.getPropertyValue("--ac2") || col[1]).trim()]; } catch (e) {} }
  function fit(cv) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return false;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    cv.__d = dpr; cv.__w = w; cv.__h = h; return true;
  }
  function wave(cv, frac, a, thumbDot) {
    if (!fit(cv)) return;
    var c = cv.getContext("2d"), dpr = cv.__d, w = cv.__w, h = cv.__h, mid = h / 2, x1 = Math.max(0, Math.min(w, frac * w));
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.lineCap = "round";
    c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,.16)"; c.beginPath(); c.moveTo(x1, mid); c.lineTo(w - 2, mid); c.stroke();
    if (x1 > 1) {
      var g = c.createLinearGradient(0, 0, Math.max(x1, 1), 0); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
      c.strokeStyle = g; c.lineWidth = 3.4; c.beginPath();
      var k = 2 * Math.PI / 22;
      for (var x = 2; x <= x1; x += 2) { var f = Math.min(1, x / 18, (x1 - x) / 18 + .2); var y = mid + Math.sin(x * k - phase) * a * f; if (x === 2) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke();
    }
    if (thumbDot) { c.fillStyle = col[1]; c.beginPath(); c.roundRect ? c.roundRect(x1 - 2.5, mid - 11, 5, 22, 3) : c.rect(x1 - 2.5, mid - 11, 5, 22); c.fill(); }
  }
  function frac() { return dur > 0 ? Math.min(1, cur / dur) : 0; }
  function drawAll() {
    var f = scrub ? scrubF : frac();
    if (exp) { wave(mw, f, amp * .6, false); if (!scrub) mrange.value = Math.round(f * 1000); $(".lwp-t1").textContent = fmt(scrub ? f * dur : cur); $(".lwp-t2").textContent = fmt(dur); }
    if (S.ui === "full") {
      wave(sw, f, amp, true);
      if (!scrub) range.value = Math.round(f * 1000);
      $(".lwp-cur").textContent = fmt(scrub ? f * dur : cur); $(".lwp-dur").textContent = fmt(dur);
      range.setAttribute("aria-valuetext", fmt(cur) + " of " + fmt(dur));
    }
  }
  var iv = 0;
  function poll() {
    if (!ytReady) return;
    if (!scrub) { try { cur = yt.getCurrentTime() || 0; } catch (e) {} }
    if (!dur) { try { dur = yt.getDuration() || 0; } catch (e) {} }
    S.pos = cur;
    if (dur && "mediaSession" in navigator && navigator.mediaSession.setPositionState) { try { navigator.mediaSession.setPositionState({ duration: dur, position: Math.min(cur, dur), playbackRate: 1 }); } catch (e) {} }
    if (Date.now() - saveT > 3000) { saveT = Date.now(); save(); }
  }
  function frame(t) {
    raf = 0;
    if (d.hidden) return;
    var playing = isPlaying(), tgt = playing ? 3.4 : 0, anim = motion();
    if (!anim && t - lastFrame < 250) { raf = requestAnimationFrame(frame); return; } // animations off: still wavy, but redraw only 4x/second
    lastFrame = t;
    if (anim) { amp += (tgt - amp) * .12; phase += .13 * (.4 + amp / 3.4); } else amp = tgt;
    poll(); drawAll();
    if (playing || amp > .05 || scrub) raf = requestAnimationFrame(frame);
    else { amp = 0; drawAll(); }
  }
  function tickStart() { if (!raf && !d.hidden) raf = requestAnimationFrame(frame); }
  function tickLoop() { clearInterval(iv); iv = setInterval(function () { if (isPlaying()) { poll(); if (d.hidden) drawAll(); } }, 1000); }

  /* ---------- UI state ---------- */
  var lastFocus = null;
  function setUI(u) {
    var was = S.ui; S.ui = u; if (u === "full") island(false); save(); paint(); syncHost();
    if (u === "full" && was !== "full") { lastFocus = d.activeElement; setTimeout(function () { try { $(".lwp-min").focus({ preventScroll: true }); } catch (e) {} }, 60); }
    if (was === "full" && u !== "full" && lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    readCols(); tickStart();
  }

  /* ---------- media session (lock-screen / headset keys) ---------- */
  function media() {
    if (!("mediaSession" in navigator) || !window.MediaMetadata) return;
    var t = S.q[S.i]; if (!t) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.t || "Track", artist: t.a || "Indian Elite", artwork: [{ src: thumb(t.id, "hqdefault"), sizes: "480x360", type: "image/jpeg" }] });
      navigator.mediaSession.setActionHandler("play", function () { go(true); });
      navigator.mediaSession.setActionHandler("pause", function () { go(false); });
      navigator.mediaSession.setActionHandler("nexttrack", function () { advance(false); });
      navigator.mediaSession.setActionHandler("previoustrack", function () { back(); });
      navigator.mediaSession.setActionHandler("seekto", function (e) { if (e && e.seekTime != null) seekTo(e.seekTime); });
    } catch (e) {}
  }

  /* ---------- events ---------- */
  root.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("lwp-ic")) { if (S.ui === "full") setUI("mini"); else island(true, 6); return; }
    if (b.classList.contains("lwp-hide")) { island(false); return; }
    if (b.classList.contains("lwp-th")) { try { window.ieAccent && ieAccent.next(); } catch (er) {} return; }
    if (b.classList.contains("lwp-open")) { island(false); setUI("full"); return; }
    if (b.classList.contains("lwp-min")) { setUI("mini"); return; }
    if (b.classList.contains("lwp-playm") || b.classList.contains("lwp-play")) { resume = false; toggle(); return; }
    if (b.classList.contains("lwp-nextm") || b.classList.contains("lwp-nx")) { resume = false; advance(false); return; }
    if (b.classList.contains("lwp-pv")) { back(); return; }
    if (b.classList.contains("lwp-sh")) { S.sh = !S.sh; save(); paint(); return; }
    if (b.classList.contains("lwp-rp")) { S.rp = (S.rp + 1) % 3; save(); paint(); return; }
    if (b.classList.contains("lwp-clr")) { S.q = []; S.i = 0; S.play = false; S.pos = 0; try { yt && yt.stopVideo(); } catch (er) {} lastState = -1; dur = cur = 0; paint(); save(); return; }
    if (b.classList.contains("lwp-qx")) { removeAt(+b.dataset.i); return; }
    if (b.classList.contains("lwp-qi")) { resume = false; cueIndex(+b.dataset.i, 0, true); return; }
    if (b.classList.contains("lwp-sri")) { playResult(+b.dataset.i); return; }
    if (b.classList.contains("lwp-sra")) { addResult(+b.dataset.i); return; }
    if (b.classList.contains("lwp-chip")) { var q0 = b.dataset.q || ""; $(".lwp-in").value = q0; search(q0, false); return; }
  });
  $(".lwp-add").addEventListener("submit", function (e) {
    e.preventDefault();
    var inp = $(".lwp-in"), v = cleanQ(inp.value); if (!v) return;
    clearTimeout(srT); resume = false;
    if (parse(v)) { inp.value = ""; clearResults(); addLink(v); return; } // a pasted YouTube link still works
    if (srRes.length && srQ.toLowerCase() === v.toLowerCase()) { playResult(0); return; } // results already on screen: play the top match
    search(v, true);
  });
  $(".lwp-in").addEventListener("input", function () {
    var v = cleanQ(this.value); clearTimeout(srT);
    if (v.length < 2 || /^(https?:\/\/|www\.|youtu|music\.youtube)/i.test(v)) { if (!v) clearResults(); return; }
    srT = setTimeout(function () { search(v, false); }, 380);
  });
  $(".lwp-in").addEventListener("paste", function () { var inp = this; setTimeout(function () { var f = $(".lwp-add"); if (parse(inp.value) && f.requestSubmit) f.requestSubmit(); }, 0); });
  volIn.addEventListener("input", function () { S.v = +volIn.value; try { yt && yt.setVolume(S.v); yt && S.v > 0 && yt.unMute(); } catch (e) {} save(); });
  function wireSeek(el) {
    el.addEventListener("input", function () { scrub = true; scrubF = el.value / 1000; tickStart(); drawAll(); });
    el.addEventListener("change", function () { scrubF = el.value / 1000; scrub = false; if (dur) seekTo(scrubF * dur); drawAll(); });
  }
  wireSeek(range); wireSeek(mrange);
  d.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (S.ui === "full") setUI("mini"); else if (exp) island(false); return; }
    // keyboard control while the player is open: Space = play / pause, arrows = seek 5 s
    if ((S.ui !== "full" && !exp) || e.ctrlKey || e.metaKey || e.altKey) return;
    var tg = e.target, tn = tg && tg.tagName;
    if (tn === "INPUT" || tn === "TEXTAREA" || tn === "SELECT" || tn === "BUTTON" || tn === "A" || (tg && tg.isContentEditable)) return;
    if (e.key === " ") { e.preventDefault(); resume = false; toggle(); }
    else if (e.key === "ArrowRight" && dur) { e.preventDefault(); seekTo(Math.min(dur, cur + 5)); }
    else if (e.key === "ArrowLeft" && dur) { e.preventDefault(); seekTo(Math.max(0, cur - 5)); }
  });
  d.addEventListener("pointerdown", function (e) {
    if (exp && !mini.contains(e.target)) island(false);
    if (S.ui === "full" && !full.contains(e.target) && !mini.contains(e.target)) setUI("mini");
  }, true);
  var sy = null;
  mini.addEventListener("pointerdown", function (e) { sy = exp ? e.clientY : null; });
  mini.addEventListener("pointerup", function (e) { if (sy !== null && sy - e.clientY > 28) { island(false); } sy = null; });
  mini.addEventListener("pointercancel", function () { sy = null; });
  d.addEventListener("visibilitychange", function () { if (!d.hidden) tickStart(); });
  d.addEventListener("ie-accent", function () { setTimeout(function () { readCols(); drawAll(); }, 40); });
  addEventListener("resize", function () { drawAll(); });
  // resume after a page change: the first tap anywhere is the gesture the browser needs
  function onFirstTap(e) {
    if (!resume) return;
    if (root.contains(e.target) && e.target.closest("button")) { resume = false; return; } // a real player button handles itself
    resume = false; go(true); paint();
  }
  d.addEventListener("pointerdown", onFirstTap, true);
  d.addEventListener("keydown", function (e) { if (resume && e.key !== "Tab" && e.key !== "Shift") { resume = false; go(true); paint(); } }, true);
  addEventListener("pagehide", function () { S.pos = cur; save(); });


  /* The team playlist (/playlist.json, edited by the owner) feeds the queue: any YouTube track not offered to this visitor before is added.
     Tracks the visitor removed do not come back. Tracks that are only an audio "src" link are left to the Elite Player page. */
  function seedTeam() {
    fetch("/playlist.json", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !Array.isArray(j.tracks)) return;
      var added = 0;
      j.tracks.forEach(function (t) {
        var p = t && t.yt ? parse(t.yt) : null; if (!p || !p.v) return;
        var known = S.q.filter(function (x) { return x.id === p.v; })[0];
        if (known) { if (!known.t && t.title) { known.t = String(t.title).slice(0, 120); known.a = String(t.artist || "").slice(0, 80); } if (S.seen.indexOf(p.v) < 0) S.seen.push(p.v); return; }
        if (S.seen.indexOf(p.v) >= 0 || S.q.length >= 300) return;
        S.seen.push(p.v); S.q.push({ id: p.v, t: String(t.title || "").slice(0, 120), a: String(t.artist || "").slice(0, 80) }); added++;
      });
      S.seen = S.seen.slice(-400);
      if (added || j.tracks.length) { save(); paint(); }
    }).catch(function () {});
  }

  /* ---------- boot ---------- */
  function boot() {
    if (!d.body || d.getElementById("lwp")) return;
    host().appendChild(root);
    R.classList.add("lwp-on");
    if (!window.ieAccent) $(".lwp-th").hidden = true; // colour themes not loaded on this page
    readCols(); paint(); tickLoop(); seedTeam();
    if (S.q.length && S.play) ensureYT(); // lazy: only visitors who already used the player pay for the YouTube script
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();

  window.ieLwp = { add: addLink, play: function () { go(true); }, pause: function () { go(false); }, open: function () { setUI("full"); }, off: function () { try { localStorage.setItem(KOFF, "1"); } catch (e) {} location.reload(); }, on: function () { try { localStorage.setItem(KOFF, "0"); } catch (e) {} location.reload(); } };
})();
