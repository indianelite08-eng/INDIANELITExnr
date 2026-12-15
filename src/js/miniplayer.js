/* Indian Elite v91 - LastWave island player (public pages; the full player stays at /player.html).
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
  var S = { seen: [], q: [], i: 0, pos: 0, play: false, sh: false, rp: 1, v: 80, ui: "mini" };
  try { var raw = JSON.parse(localStorage.getItem(K) || "null"); if (raw && typeof raw === "object") for (var k in S) if (k in raw) S[k] = raw[k]; } catch (e) {}
  if (!Array.isArray(S.q)) S.q = [];
  if (!Array.isArray(S.seen)) S.seen = [];
  S.q = S.q.filter(function (t) { return t && /^[\w-]{11}$/.test(t.id); }).slice(0, 300);
  if (!S.q.length && DEFAULT_IDS.length) S.q = DEFAULT_IDS.map(function (id) { return { id: id, t: "", a: "" }; });
  /* the website theme song is always the first track */
  var THEME = "IE_THEME_02", TH = { IE_THEME_02: ["/audio/anthem.mp3", "Rise of the Elite \u00b7 Indian Elite Anthem"], IE_THEME_01: ["/audio/theme.mp3", "Born to Dominate \u00b7 Indian Elite Theme"] }, shimId = "IE_THEME_02";
  (function () { var add = []; ["IE_THEME_02", "IE_THEME_01"].forEach(function (id) { if (!S.q.some(function (t) { return t.id === id; })) add.push({ id: id, t: TH[id][1], a: "Indian Elite" }); }); if (add.length) { var was = S.q.length; S.q.unshift.apply(S.q, add); S.i = was ? S.i + add.length : 0; } })();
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
  function thumb(id, q) { if (TH[id]) return "/icon-192.png"; return "https://i.ytimg.com/vi/" + id + "/" + (q || "mqdefault") + ".jpg"; }
  function motion() { return R.classList.contains("lw-motion"); } // set by lastwave.js: honours reduce-motion and the site's animations-off switch
  var IC = {
    play: '<path d="M8 5.5v13a1 1 0 0 0 1.54.84l10-6.5a1 1 0 0 0 0-1.68l-10-6.5A1 1 0 0 0 8 5.5z"/>',
    pause: '<rect x="6" y="4.5" width="4.6" height="15" rx="1.6"/><rect x="13.4" y="4.5" width="4.6" height="15" rx="1.6"/>',
    next: '<path d="M6 6.2v11.6a.9.9 0 0 0 1.4.75l8.2-5.8a.9.9 0 0 0 0-1.5L7.4 5.45A.9.9 0 0 0 6 6.2z"/><rect x="16.6" y="5" width="2.6" height="14" rx="1.3"/>',
    prev: '<path d="M18 6.2v11.6a.9.9 0 0 1-1.4.75l-8.2-5.8a.9.9 0 0 1 0-1.5l8.2-5.8A.9.9 0 0 1 18 6.2z"/><rect x="4.8" y="5" width="2.6" height="14" rx="1.3"/>',
    shuf: '<path d="M16 3h5v5m0-5-6.5 6.5M3 5l16 16m2-5v5h-5M4 20l5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    rep: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    vol: '<path d="M4 9.5v5h3.6l4.4 3.6V5.9L7.6 9.5H4z"/><path d="M15.5 8.6a4.8 4.8 0 0 1 0 6.8M18 6a8.4 8.4 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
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
        '<div class="lwp-vid"><div id="lwp-yt"></div><div class="lwp-empty"><p>Paste a YouTube or YouTube Music link below to start.</p></div></div>' +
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
        '<form class="lwp-add" autocomplete="off"><input type="text" inputmode="url" class="lwp-in" placeholder="Paste a YouTube / YT Music link or playlist" aria-label="Add a YouTube link"><button type="submit" class="lwp-addb" aria-label="Add to queue">' + svg("add") + '<span>Add</span></button></form>' +
        '<p class="lwp-st" role="status" aria-live="polite"></p>' +
        '<div class="lwp-qh"><strong>Queue</strong><span class="lwp-qn"></span><button type="button" class="lwp-clr">Clear</button></div>' +
        '<ol class="lwp-q"></ol>' +
      '</div>' +
    '</div>';

  var mini = $(".lwp-mini"), full = $(".lwp-full");
  var mw = $(".lwp-mw"), sw = $(".lwp-sw"), range = $(".lwp-range"), mrange = $(".lwp-mr"), volIn = $(".lwp-vol");

  /* ---------- YouTube ---------- */
  var ytReal = null, realReady = false, au = null, shim = null;
  /* the theme song is a local mp3; this small stand-in answers the same calls as the YouTube player, so every island button works on it */
  function themeShim() {
    if (shim) return shim;
    au = new Audio("/audio/theme.mp3"); au.preload = "none";
    function fire(n) { try { onState({ data: n }); } catch (e) {} }
    au.addEventListener("playing", function () { fire(1); });
    au.addEventListener("pause", function () { if (!au.ended) fire(2); });
    au.addEventListener("ended", function () { fire(0); });
    au.addEventListener("waiting", function () { fire(3); });
    au.addEventListener("error", function () { try { onErr({ data: 100 }); } catch (e) {} });
    function from(o) { var st = (o && o.startSeconds) || 0; var u = o && TH[o.videoId] && TH[o.videoId][0]; if (u) { shimId = o.videoId; if (au.getAttribute("data-ts") !== u) { au.setAttribute("data-ts", u); au.src = u; } } au.volume = S.v / 100; if (st) au.addEventListener("loadedmetadata", function f() { au.removeEventListener("loadedmetadata", f); try { au.currentTime = st; } catch (e) {} }); }
    shim = {
      loadVideoById: function (o) { from(o); au.currentTime = 0; au.play().catch(function () { fire(2); }); },
      cueVideoById: function (o) { from(o); try { au.currentTime = 0; } catch (e) {} fire(5); },
      playVideo: function () { au.play().catch(function () {}); }, pauseVideo: function () { au.pause(); }, stopVideo: function () { au.pause(); },
      seekTo: function (x) { try { au.currentTime = x; } catch (e) {} }, getCurrentTime: function () { return au.currentTime || 0; }, getDuration: function () { return au.duration || 60; },
      getVideoData: function () { return { title: (TH[shimId] || TH[THEME])[1], author: "Indian Elite", video_id: shimId }; },
      setVolume: function (v) { au.volume = Math.max(0, Math.min(1, v / 100)); }, getVolume: function () { return au.volume * 100; }, setPlaybackRate: function (x) { au.playbackRate = x; },
      mute: function () { au.muted = true; }, unMute: function () { au.muted = false; }, getPlayerState: function () { return lastState; }
    };
    return shim;
  }
  function useEngine(isT) {
    if (isT) { if (yt !== shim) { if (yt) { ytReal = yt; try { ytReal.pauseVideo(); } catch (e) {} } themeShim(); yt = shim; ytReady = true; } }
    else if (shim && yt === shim) { try { au.pause(); } catch (e) {} yt = ytReal; ytReady = !!(ytReal && realReady); }
  }
  var scrubF = 0, peekId = null, yt = null, ytReady = false, ytLoading = false, importing = null, dur = 0, cur = 0, scrub = false, lastState = -1, errRun = 0;
  function ensureYT(cb) {
    if (ytReady) { cb && cb(); return; }
    if (cb) (ensureYT.q = ensureYT.q || []).push(cb);
    if (ytLoading) return;
    ytLoading = true;
    function make() {
      yt = ytReal = new window.YT.Player("lwp-yt", {
        host: "https://www.youtube-nocookie.com", width: "100%", height: "100%",
        playerVars: { playsinline: 1, controls: 0, rel: 0, modestbranding: 1, disablekb: 1, fs: 0, iv_load_policy: 3, origin: location.origin },
        events: {
          onReady: function () {
            realReady = true; ytReady = true; try { ytReal.setVolume(S.v); } catch (e) {}
            var q2 = ensureYT.q || []; ensureYT.q = [];
            if (S.q[S.i] && !TH[S.q[S.i].id]) { try { ytReal.cueVideoById({ videoId: S.q[S.i].id, startSeconds: S.pos || 0 }); } catch (e) {} }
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
    S.i = i; S.pos = start || 0; cur = S.pos; dur = 0; useEngine(!!TH[S.q[i].id]); paint(); save();
    if (!ytReady) { ensureYT(function () { cueIndex(i, start, play); }); return; }
    var o = { videoId: S.q[i].id, startSeconds: S.pos };
    try { play ? yt.loadVideoById(o) : yt.cueVideoById(o); } catch (e) {}
    if (play) S.play = true;
  }
  function go(play) {
    if (!S.q.length) { setUI("full"); $(".lwp-in").focus(); return; }
    if (S.q[S.i] && TH[S.q[S.i].id] && yt !== shim) { cueIndex(S.i, S.pos, play); return; }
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
    var up = $(".lwp-up");
    if (!up) { up = d.createElement("small"); up.className = "lwp-up"; $(".lwp-mt").appendChild(up); }
    var nx = S.q.length > 1 ? S.q[(S.i + 1) % S.q.length] : null;
    up.textContent = t && S.q.length ? (S.i + 1) + " of " + S.q.length + (nx ? " · Next: " + (nx.t || "Track " + (((S.i + 1) % S.q.length) + 1)) : "") : "";
    tint(t && t.id);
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
    paintQueue();
    drawAll();
  }
  /* ---------- artwork colour: the glow, play button and wave take the colour of the song's thumbnail (Apple Music style) ---------- */
  var tintCache = {}, tintId = null;
  var tw = 0, curA = null, curB = null;
  function parseCol(v) { try { var e = d.createElement("i"); e.style.color = (v || "").trim(); if (!e.style.color) return null; d.body.appendChild(e); var m = getComputedStyle(e).color.match(/\d+(\.\d+)?/g); e.remove(); return m ? [+m[0], +m[1], +m[2]] : null; } catch (er) { return null; } }
  function setCols(a, b) { var lum = (.2126 * (a[0] + b[0]) + .7152 * (a[1] + b[1]) + .0722 * (a[2] + b[2])) / 510; root.style.setProperty("--mp-on", lum > .4 ? "#051014" : "#fff"); var ra = a.map(Math.round); root.style.setProperty("--ac", "rgb(" + ra + ")"); root.style.setProperty("--ac2", "rgb(" + b.map(Math.round) + ")"); root.style.setProperty("--acr", ra.join(",")); }
  function applyTint(c) {
    cancelAnimationFrame(tw);
    if (!c) { curA = curB = null; ["--ac", "--ac2", "--acr"].forEach(function (k) { root.style.removeProperty(k); }); readCols(); drawAll(); return; }
    var cs = getComputedStyle(root), fa = curA || parseCol(cs.getPropertyValue("--ac")) || c.a, fb = curB || parseCol(cs.getPropertyValue("--ac2")) || c.b;
    if (!motion() || R.classList.contains("ie-lite")) { setCols(c.a, c.b); curA = c.a; curB = c.b; readCols(); drawAll(); return; }
    var t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / 520), e = 1 - Math.pow(1 - k, 3);
      setCols([0, 1, 2].map(function (n) { return fa[n] + (c.a[n] - fa[n]) * e; }), [0, 1, 2].map(function (n) { return fb[n] + (c.b[n] - fb[n]) * e; }));
      readCols();
      if (k < 1) tw = requestAnimationFrame(step); else { curA = c.a; curB = c.b; drawAll(); }
    })(t0);
  }
  function tint(id) {
    if (id === tintId) return; tintId = id;
    try { var cn = navigator.connection; if (!id || (cn && cn.saveData) || localStorage.getItem("ie_tint") === "0") { applyTint(null); return; } } catch (e) {}
    if (tintCache[id]) { applyTint(tintCache[id]); return; }
    var im = new Image(); im.crossOrigin = "anonymous";
    im.onload = function () {
      try {
        var cv = d.createElement("canvas"); cv.width = 24; cv.height = 14; var cx = cv.getContext("2d", { willReadFrequently: true });
        cx.drawImage(im, 0, 8, im.width, im.height - 16, 0, 0, 24, 14); // skip the letterbox bars of YouTube thumbnails
        var px = cx.getImageData(0, 0, 24, 14).data, R0 = 0, G0 = 0, B0 = 0, W = 0;
        for (var i = 0; i < px.length; i += 4) {
          var r = px[i], g = px[i + 1], b = px[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0, w = sat * sat * (mx / 255) + .001;
          R0 += r * w; G0 += g * w; B0 += b * w; W += w;
        }
        var r2 = R0 / W, g2 = G0 / W, b2 = B0 / W, h = rgb2hsl(r2, g2, b2);
        if (h[1] < .18) { tintCache[id] = null; if (tintId === id) applyTint(null); return; } // grey / black-and-white art: keep the site accent
        var c1 = hsl2rgb(h[0], Math.min(1, Math.max(.6, h[1])), .62), c2 = hsl2rgb(h[0], Math.min(1, Math.max(.55, h[1])), .78);
        var out = { a: c1, b: c2 };
        tintCache[id] = out; if (tintId === id) applyTint(out);
      } catch (e) { /* canvas tainted or blocked: the site accent stays */ }
    };
    im.onerror = function () {};
    im.src = thumb(id);
  }
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s2 = 0, dd = mx - mn; if (dd) { s2 = l > .5 ? dd / (2 - mx - mn) : dd / (mx + mn); h = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h /= 6; } return [h, s2, l]; }
  function hsl2rgb(h, s2, l) { function f(n) { var k = (n + h * 12) % 12, a = s2 * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); } return [f(0), f(8), f(4)]; }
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
  function readCols() { try { var cs = getComputedStyle(root); col = [(cs.getPropertyValue("--ac") || col[0]).trim(), (cs.getPropertyValue("--ac2") || col[1]).trim()]; } catch (e) {} }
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
    /* lite mode / low-end phones: the wave still moves, but drawn at ~12 frames a second (the eye reads it as smooth, the CPU stays cool).
       Only a real "reduce motion" setting or the visitor's own animations-off switch keeps it still (redrawn 4x/second). */
    var cheap = !anim && !reducedPref() && R.classList.contains("ie-lite") || anim && R.classList.contains("ie-lite");
    var step = cheap ? 80 : anim ? 0 : 250;
    if (step && t - lastFrame < step) { raf = requestAnimationFrame(frame); return; }
    lastFrame = t;
    if (anim || cheap) { var k = cheap ? .32 : .12; amp += (tgt - amp) * k; phase += (cheap ? .34 : .13) * (.4 + amp / 3.4); } else amp = tgt;
    poll(); drawAll();
    if (playing || amp > .05 || scrub) raf = requestAnimationFrame(frame);
    else { amp = 0; drawAll(); }
  }
  function reducedPref() { try { if (matchMedia("(prefers-reduced-motion:reduce)").matches) return true; return (JSON.parse(localStorage.getItem("ie_ctl") || "{}").anim === "off"); } catch (e) { return false; } }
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
  });
  $(".lwp-add").addEventListener("submit", function (e) {
    e.preventDefault();
    var inp = $(".lwp-in"), v = inp.value; if (!v.trim()) return;
    inp.value = ""; resume = false; addLink(v);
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
  function teamJson(){
    var SBU="https://zmtpzdnwzqoswwvgbdbu.supabase.co",KY="sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5";
    var a=fetch("/playlist.json",{credentials:"same-origin",cache:"no-cache"}).then(function(r){return r.ok?r.json():{tracks:[]}}).catch(function(){return{tracks:[]}});
    var b=fetch(SBU+"/rest/v1/site_data?key=eq.ie_playlist&select=value",{headers:{apikey:KY,Authorization:"Bearer "+KY}}).then(function(r){return r.ok?r.json():[]}).then(function(x){var v=x&&x[0]&&JSON.parse(x[0].value);return v&&Array.isArray(v.tracks)?v:{tracks:[]}}).catch(function(){return{tracks:[]}});
    return Promise.all([a,b]).then(function(r){var seen={},out=[];((r[1].tracks||[]).concat(r[0].tracks||[])).forEach(function(t){var k=t&&(t.yt||t.src);if(!k||seen[k])return;seen[k]=1;out.push(t)});return{tracks:out}});
  }
  function seedTeam() {
    teamJson().then(function (j) {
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
    /* lazy: only visitors who already used the player pay for the YouTube script. On lite mode / Data Saver / slow networks it waits for the first tap
       (the resume tap, which starts the song anyway), so a visitor who never touches the player downloads nothing from YouTube. */
    var cn = navigator.connection || {}, lazy = R.classList.contains("ie-lite") || cn.saveData || /(^|-)[23]g$/.test(cn.effectiveType || "");
    if (S.q.length && S.play && !lazy) ensureYT();
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();

  window.ieLwp = { add: addLink, play: function () { go(true); }, pause: function () { go(false); }, open: function () { setUI("full"); }, off: function () { try { localStorage.setItem(KOFF, "1"); } catch (e) {} location.reload(); }, on: function () { try { localStorage.setItem(KOFF, "0"); } catch (e) {} location.reload(); } };
})();
