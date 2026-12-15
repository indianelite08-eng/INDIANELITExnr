/* Indian Elite v87 - Elite Player (browser music player, LastWave-style Now Playing).
   Plays: (a) the team playlist from /playlist.json, (b) tracks a visitor adds on this device.
   Sources: direct https audio links (mp3, ogg, wav, m4a, flac ...) through an <audio> element, and YouTube links through the
   official YouTube IFrame Player API (the video stays visible; nothing is downloaded or extracted).
   Visitor tracks live only in this browser (localStorage). No inline code: strict CSP safe.
   v92: audio files from the visitor's own device (kept in this browser's IndexedDB, never uploaded), drag and drop, playback speed,
   sleep timer, keyboard shortcuts, clear-all. */
(function () {
  "use strict";
  var d = document, R = d.documentElement, root = d.getElementById("mp");
  if (!root) return;

  var LOGO = "/icon-512.png", LS_MINE = "iemp_mine", LS_ST = "iemp_state", MAXMINE = 100, MAXFILE = 80 * 1048576, RATES = [0.75, 1, 1.25, 1.5, 2];

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || root).querySelector(s); }
  function el(tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); var m = Math.floor(s / 60), x = s % 60; return m + ":" + (x < 10 ? "0" : "") + x; }
  function lsGet(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function cut(s, n) { return String(s == null ? "" : s).replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n); }
  function safeUrl(u) { u = String(u || "").trim(); return /^https:\/\/[^\s"'()<>\\]+$/i.test(u) || /^\/[A-Za-z0-9._\-\/%~?&=]+$/.test(u) ? u : ""; }
  function reducedMotion() {
    var m = R.getAttribute("data-motion");
    return R.classList.contains("noanim") || m === "reduce" || (m !== "full" && matchMedia("(prefers-reduced-motion:reduce)").matches);
  }
  function uid() { return "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* YouTube id from the usual link shapes (watch, youtu.be, shorts, embed, music.youtube.com) */
  function ytId(s) {
    s = String(s || "").trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
    var m = s.match(/^https?:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#\/]|$)/i);
    return m ? m[1] : "";
  }
  function ytThumb(id) { return "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"; }

  function normTrack(t, mine) {
    if (!t || typeof t !== "object") return null;
    if (t.local && mine) return { id: cut(t.id, 24) || uid(), title: cut(t.title, 90) || "Audio file", artist: cut(t.artist, 70), yt: "", src: "", local: true, hyd: false, cover: LOGO, mine: true, size: +t.size || 0 };
    var yt = t.yt ? ytId(t.yt) : "", src = t.src ? safeUrl(t.src) : "";
    if (!yt && !src) return null;
    var cover = safeUrl(t.cover) || (yt ? ytThumb(yt) : LOGO);
    return { id: cut(t.id, 24) || (yt ? "y" + yt : "s" + hash(src)), title: cut(t.title, 90) || (yt ? "YouTube track" : fileName(src)), artist: cut(t.artist, 70), yt: yt, src: yt ? "" : src, cover: cover, mine: !!mine };
  }
  function fileName(u) { try { var n = decodeURIComponent(u.split("?")[0].split("/").pop() || ""); return cut(n.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_-]+/g, " "), 90) || "Track"; } catch (e) { return "Track"; } }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

  /* ---------- state ---------- */
  var team = [], mine = (lsGet(LS_MINE, []) || []).map(function (t) { return normTrack(t, true); }).filter(Boolean).slice(0, MAXMINE);
  var st = lsGet(LS_ST, {}) || {};
  var S = { list: [], i: -1, playing: false, shuffle: !!st.sh, repeat: clamp(+st.rp || 0, 0, 2), rate: RATES.indexOf(+st.r) >= 0 ? +st.r : 1, sleepAt: 0, sleepEot: false, sleepT: 0, vol: typeof st.v === "number" ? clamp(st.v, 0, 1) : .8, muted: false, tab: "team", dragging: false, order: [], time: 0, dur: 0, ready: false };

  /* ---------- skeleton ---------- */
  root.innerHTML =
    '<section class="mp-now" aria-label="Now playing">' +
    '<div class="mp-stage"><div class="mp-art"><img alt="" id="mp-cover" width="640" height="640" decoding="async"></div>' +
    '<div class="mp-yt" id="mp-ytbox" hidden><div id="mp-yt"></div></div></div>' +
    '<div class="mp-meta"><h2 id="mp-title" aria-live="polite">Nothing playing</h2><p id="mp-artist"></p><p id="mp-next"></p></div>' +
    '<div class="mp-seek"><canvas id="mp-wave" tabindex="0" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0"></canvas>' +
    '<div class="mp-times"><span id="mp-t0">0:00</span><span id="mp-t1">0:00</span></div></div>' +
    '<div class="mp-ctl">' +
    '<button type="button" class="mp-b sm" id="mp-sh" aria-label="Shuffle" aria-pressed="false" title="Shuffle"><svg viewBox="0 0 24 24"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg></button>' +
    '<button type="button" class="mp-b" id="mp-pv" aria-label="Previous track" title="Previous"><svg viewBox="0 0 24 24"><path class="f" d="M6 5h2v14H6zM20 5v14L9 12z"/></svg></button>' +
    '<button type="button" class="mp-b big" id="mp-pp" aria-label="Play" title="Play / pause"><svg viewBox="0 0 24 24" class="ic-play"><path class="f" d="M8 5v14l11-7z"/></svg><svg viewBox="0 0 24 24" class="ic-pause"><path class="f" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></button>' +
    '<button type="button" class="mp-b" id="mp-nx" aria-label="Next track" title="Next"><svg viewBox="0 0 24 24"><path class="f" d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg></button>' +
    '<button type="button" class="mp-b sm" id="mp-rp" aria-label="Repeat: off" title="Repeat"><svg viewBox="0 0 24 24"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/></svg><i id="mp-rp1">1</i></button>' +
    '</div>' +
    '<div class="mp-vol"><button type="button" class="mp-b sm" id="mp-mu" aria-label="Mute" title="Mute"><svg viewBox="0 0 24 24"><path class="f" d="M4 9v6h4l5 4V5L8 9z"/><path class="wv" d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg></button>' +
    '<input type="range" id="mp-vl" min="0" max="100" step="1" aria-label="Volume"></div>' +
    '<div class="mp-extra"><button type="button" class="mp-pill" id="mp-sp" aria-label="Playback speed: 1x" title="Playback speed">1\u00d7</button>' +
    '<button type="button" class="mp-pill" id="mp-lk" aria-pressed="false">Like</button><button type="button" class="mp-pill" id="mp-share">Share</button>' +
    '<button type="button" class="mp-pill" id="mp-sl" aria-label="Sleep timer: off" title="Sleep timer">Sleep: off</button></div>' +
    '<p class="mp-note" id="mp-msg" role="status"></p>' +
    '<p class="mp-keys"><kbd>Space</kbd> play \u00b7 <kbd>\u2190</kbd><kbd>\u2192</kbd> seek 5s \u00b7 <kbd>\u2191</kbd><kbd>\u2193</kbd> volume \u00b7 <kbd>N</kbd> next \u00b7 <kbd>P</kbd> previous \u00b7 <kbd>M</kbd> mute \u00b7 <kbd>S</kbd> shuffle \u00b7 <kbd>R</kbd> repeat</p>' +
    '</section>' +
    '<section class="mp-side" aria-label="Playlist">' +
    '<form class="mp-search" id="mp-search" role="search" autocomplete="off"><input id="mp-sq" type="search" placeholder="Search any song on YouTube\u2026" aria-label="Search songs" maxlength="100" enterkeyhint="search"><button type="submit" class="btn" id="mp-sgo">Search</button></form>' +
    '<div class="mp-sr" id="mp-sr" hidden></div>' +
    '<div class="tabs" id="mp-tabs"><button type="button" class="on" data-t="team">Team playlist <em id="mp-n0">0</em></button><button type="button" data-t="mine">My tracks <em id="mp-n1">0</em></button><button type="button" data-t="fav">Liked <em id="mp-n2">0</em></button></div>' +
    '<ol class="mp-q" id="mp-q"></ol>' +
    '<button type="button" class="mp-clear" id="mp-clr" hidden>Remove all my tracks</button>' +
    '<div class="mp-drop" id="mp-drop"><b>Play files from your device</b><span>Drop audio files anywhere on this page, or choose them. They stay in this browser and are never uploaded.</span>' +
    '<label class="btn mp-file">Choose audio files<input type="file" id="mp-file" accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.opus,.flac" multiple hidden></label></div>' +
    '<form class="mp-add" id="mp-add" autocomplete="off"><h3>Add a track</h3>' +
    '<label>YouTube link or https audio link<input id="mp-url" type="url" inputmode="url" placeholder="https://youtu.be/…  or  https://…/song.mp3" maxlength="500" required></label>' +
    '<div class="mp-two"><label>Title (optional)<input id="mp-ti" type="text" maxlength="90"></label><label>Artist (optional)<input id="mp-ar" type="text" maxlength="70"></label></div>' +
    '<button type="submit" class="btn">Add to my tracks</button>' +
    '<p class="mp-hint">Saved on this device only. YouTube tracks play through YouTube\u2019s own player, so the video stays visible and ads or restrictions set by the owner still apply.</p></form>' +
    '</section>';

  var cover = $("#mp-cover"), titleEl = $("#mp-title"), artistEl = $("#mp-artist"), ppBtn = $("#mp-pp"), wave = $("#mp-wave");
  var msgEl = $("#mp-msg"), qEl = $("#mp-q"), ytBox = $("#mp-ytbox"), stage = $(".mp-stage");
  var msgT = 0;
  function say(t, keep) { msgEl.textContent = t || ""; clearTimeout(msgT); if (t && !keep) msgT = setTimeout(function () { msgEl.textContent = ""; }, 4200); }

  /* ---------- engines ---------- */
  var audio = new Audio(); audio.preload = "metadata";
  var yt = { p: null, ready: false, wanted: null, poll: 0, loading: false };
  var kind = ""; // "a" | "y" | ""

  function engTime() { try { return kind === "y" ? (yt.p && yt.p.getCurrentTime ? yt.p.getCurrentTime() : 0) : audio.currentTime || 0; } catch (e) { return 0; } }
  function engDur() { try { var v = kind === "y" ? (yt.p && yt.p.getDuration ? yt.p.getDuration() : 0) : audio.duration; return isFinite(v) ? v : 0; } catch (e) { return 0; } }

  function applyVol() {
    var v = S.muted ? 0 : S.vol;
    audio.volume = v;
    try { if (yt.p && yt.p.setVolume) { yt.p.setVolume(Math.round(v * 100)); if (S.muted) yt.p.mute(); else yt.p.unMute(); } } catch (e) {}
    applyRate();
  }
  function applyRate() {
    try { audio.playbackRate = S.rate; audio.defaultPlaybackRate = S.rate; } catch (e) {}
    try { if (yt.p && yt.ready && yt.p.setPlaybackRate) yt.p.setPlaybackRate(S.rate); } catch (e) {}
  }

  audio.addEventListener("timeupdate", function () { if (kind === "a" && !S.dragging) tickUI(); });
  audio.addEventListener("loadedmetadata", function () { if (kind === "a") tickUI(); });
  audio.addEventListener("play", function () { if (kind === "a") setPlaying(true); });
  audio.addEventListener("pause", function () { if (kind === "a" && !audio.ended) setPlaying(false); });
  audio.addEventListener("ended", function () { if (kind === "a") onEnded(); });
  audio.addEventListener("waiting", function () { if (kind === "a") root.classList.add("busy"); });
  audio.addEventListener("playing", function () { root.classList.remove("busy"); });
  audio.addEventListener("error", function () { if (kind === "a") failed("This audio link could not be played."); });

  function loadYT(cb) {
    if (window.YT && window.YT.Player) return cb();
    if (yt.loading) { yt.q = (yt.q || []).concat(cb); return; }
    yt.loading = true; yt.q = [cb];
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { try { prev && prev(); } catch (e) {} (yt.q || []).forEach(function (f) { f(); }); yt.q = []; };
    var s = d.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.async = true;
    s.onerror = function () { yt.loading = false; failed("YouTube could not be loaded. Check your connection."); };
    d.head.appendChild(s);
  }
  function ensureAdapter() {
    if (!(window.IE && IE.adapter) || yt.p) return !!yt.p;
    yt.p = IE.adapter({ state: ytState, error: ytError, track: function (c) { if (/^IE_THEME_0[12]$/.test(c.id)) { try { audio.pause(); } catch (e) {} return; } var t = findYt(c.id) || addYt({ id: c.id, title: c.t, channel: c.a }, false); if (t && !(cur() && cur().yt === c.id)) select(S.list.indexOf(t), true); } });
    yt.ready = true; return true;
  }
  function mountYT(id, autoplay) {
    if (ensureAdapter()) { if (kind === "y") ytLoad(id, autoplay); return; }
    loadYT(function () {
      if (kind !== "y") return;
      if (!yt.p) {
        yt.p = new window.YT.Player("mp-yt", {
          width: "100%", height: "100%", videoId: id,
          playerVars: { controls: 0, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3, fs: 0, disablekb: 1, autoplay: autoplay ? 1 : 0, start: Math.floor(startAt || 0), origin: location.origin },
          events: {
            onReady: function () { startAt = 0; yt.ready = true; applyVol(); if (yt.wanted) { var w = yt.wanted; yt.wanted = null; ytLoad(w.id, w.auto); } tickUI(); },
            onStateChange: ytState, onError: ytError
          }
        });
      } else if (yt.ready) ytLoad(id, autoplay); else yt.wanted = { id: id, auto: autoplay };
    });
  }
  var startAt = 0; // seconds to start the next YouTube load at (hand-off from the Elite Island)
  function ytLoad(id, auto) { var o = { videoId: id, startSeconds: startAt || 0 }; startAt = 0; try { if (auto) yt.p.loadVideoById(o); else yt.p.cueVideoById(o); applyVol(); } catch (e) {} }
  function ytState(e) {
    if (kind !== "y") return;
    var s = e.data, YS = window.YT.PlayerState;
    if (s === YS.PLAYING) { setPlaying(true); root.classList.remove("busy"); startPoll(); fillYTMeta(); }
    else if (s === YS.PAUSED) { setPlaying(false); }
    else if (s === YS.BUFFERING) root.classList.add("busy");
    else if (s === YS.ENDED) { stopPoll(); onEnded(); }
    else if (s === YS.CUED) { setPlaying(false); fillYTMeta(); tickUI(); }
  }
  function ytError(e) {
    var c = e && e.data;
    failed(c === 101 || c === 150 ? "The owner of this video does not allow it to play outside YouTube." : c === 100 ? "This video was removed or is private." : "This video could not be played.");
  }
  function startPoll() { stopPoll(); yt.poll = setInterval(function () { if (!S.dragging) tickUI(); }, 250); }
  function stopPoll() { clearInterval(yt.poll); yt.poll = 0; }
  function fillYTMeta() {
    try {
      var t = cur(); if (!t || !t.yt || !yt.p || !yt.p.getVideoData) return;
      var vd = yt.p.getVideoData(); if (!vd || vd.video_id !== t.yt) return;
      var changed = false;
      if (vd.title && (t.title === "YouTube track" || !t.title)) { t.title = cut(vd.title, 90); changed = true; }
      if (vd.author && !t.artist) { t.artist = cut(vd.author, 70); changed = true; }
      if (changed) { persistMine(); renderMeta(); renderQueue(); }
    } catch (e) {}
  }

  /* ---------- queue / navigation ---------- */
  function cur() { return S.list[S.i] || null; }
  function rebuildList(keepId) {
    S.list = team.concat(mine);
    S.i = keepId ? S.list.findIndex(function (t) { return t.id === keepId; }) : -1;
    makeOrder();
  }
  function makeOrder() {
    S.order = S.list.map(function (_, i) { return i; });
    if (S.shuffle) {
      for (var i = S.order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = S.order[i]; S.order[i] = S.order[j]; S.order[j] = x; }
      var at = S.order.indexOf(S.i); if (at > 0) { var y = S.order[0]; S.order[0] = S.order[at]; S.order[at] = y; }
    }
  }
  function step(dir, auto) {
    if (!S.list.length) return;
    var pos = S.order.indexOf(S.i), n = S.order.length, np;
    if (pos < 0) np = 0;
    else {
      np = pos + dir;
      if (np >= n) { if (S.repeat === 0 && auto) { setPlaying(false); S.i = S.order[0]; select(S.i, false); return; } np = 0; }
      if (np < 0) np = n - 1;
    }
    select(S.order[np], true);
  }
  function onEnded() {
    if (S.sleepEot) { sleepClear(); setPlaying(false); say("Sleep timer: stopped at the end of the track."); return; }
    if (S.repeat === 2) { seek(0); play(); return; }
    step(1, true);
  }
  function failed(m) {
    root.classList.remove("busy"); setPlaying(false); say(m);
    S.fails = (S.fails || 0) + 1;
    // skip to the next track, but never loop forever when every track fails
    if (S.list.length > 1 && S.fails < S.list.length) setTimeout(function () { if (!S.playing) step(1, true); }, 1600);
  }

  function select(i, autoplay) {
    var t = S.list[i]; if (!t) return;
    S.i = i; S.time = 0; S.dur = 0; stopPoll(); root.classList.remove("busy");
    var wasYT = kind === "y";
    if (t.yt) {
      kind = "y"; audio.pause(); audio.removeAttribute("src"); audio.load();
      if (window.IE && IE.adapter) { stage.classList.remove("is-yt"); ytBox.hidden = true; } else { stage.classList.add("is-yt"); ytBox.hidden = false; }
      mountYT(t.yt, autoplay);
    } else {
      kind = "a"; stage.classList.remove("is-yt"); ytBox.hidden = true;
      if (wasYT) { try { yt.p && yt.p.pauseVideo(); } catch (e) {} }
      if (t.local && !t.hyd) {
        setPlaying(false); root.classList.add("busy");
        hydrate(t).then(function () { root.classList.remove("busy"); if (cur() === t) startAudio(t, autoplay); })
          .catch(function () { root.classList.remove("busy"); if (cur() === t) failed("This file is no longer stored in this browser. Remove it and add it again."); });
      } else startAudio(t, autoplay);
    }
    renderMeta(); renderQueue(); tickUI(true); mediaSession(t); saveState();
  }
  function startAudio(t, autoplay) {
    audio.src = t.src; applyVol();
    if (autoplay) { var pr = audio.play(); if (pr && pr.catch) pr.catch(function (e) { if (e && e.name === "NotAllowedError") { setPlaying(false); say("Press play to start."); } }); }
    else setPlaying(false);
  }
  function play() {
    if (!cur()) { if (S.list.length) select(S.order[0], true); return; }
    if (kind === "y") { try { yt.p && yt.ready ? yt.p.playVideo() : (yt.wanted = { id: cur().yt, auto: true }); } catch (e) {} }
    else if (cur().local && !cur().hyd) select(S.i, true);
    else { var pr = audio.play(); if (pr && pr.catch) pr.catch(function () { setPlaying(false); }); }
  }
  function pause() { if (kind === "y") { try { yt.p && yt.p.pauseVideo(); } catch (e) {} } else audio.pause(); }
  function toggle() { S.playing ? pause() : play(); }
  function seek(sec) {
    sec = clamp(sec, 0, engDur() || sec);
    try { if (kind === "y") yt.p.seekTo(sec, true); else audio.currentTime = sec; } catch (e) {}
    S.time = sec; tickUI(true);
  }
  function setPlaying(p) {
    if (S.playing === p) return;
    S.playing = p; root.classList.toggle("playing", p); if (p) S.fails = 0;
    ppBtn.setAttribute("aria-label", p ? "Pause" : "Play");
    renderQueueState(); kick();
    try { if ("mediaSession" in navigator) navigator.mediaSession.playbackState = p ? "playing" : "paused"; } catch (e) {}
  }

  /* ---------- UI ---------- */
  function renderMeta() {
    var t = cur();
    titleEl.textContent = t ? t.title : "Nothing playing";
    artistEl.textContent = t ? (t.artist || (t.yt ? "YouTube" : t.local ? "From your device" : "Audio")) : (S.list.length ? "Pick a track from the playlist" : "Add a track to get started");
    cover.src = t ? t.cover : LOGO;
    cover.onerror = function () { cover.onerror = null; cover.src = LOGO; };
    var art = d.getElementById("lw-art");
    if (art) { var u = t && t.cover ? t.cover : ""; u = u && /^https:\/\/[^\s"'()]+$|^\/[A-Za-z0-9._\-\/]+$/.test(u) ? 'url("' + u + '")' : ""; if (u) art.style.setProperty("--lw-cover", u); else art.style.removeProperty("--lw-cover"); }
    upNext();
    d.title = (t ? t.title + " · " : "") + "Elite Player · Indian Elite";
  }
  function renderQueue() {
    var list = S.tab === "team" ? team : S.tab === "fav" ? S.list.filter(isFav) : mine;
    $("#mp-n2").textContent = S.list.filter(isFav).length; upNext();
    qEl.textContent = "";
    $("#mp-clr").hidden = !(S.tab === "mine" && mine.length > 1);
    $("#mp-n0").textContent = team.length; $("#mp-n1").textContent = mine.length;
    if (!list.length) {
      var li = el("li", "mp-empty");
      li.appendChild(el("b", "", S.tab === "fav" ? "Tap the heart on a track to keep it here" : S.tab === "team" ? "No team tracks yet" : "You have not added any tracks"));
      if (S.tab !== "fav") li.appendChild(el("span", "", S.tab === "team" ? "The team playlist is managed by Indian Elite. Meanwhile, play your own files or links from below." : "Choose audio files from your device, or paste a YouTube or https audio link below."));
      qEl.appendChild(li); return;
    }
    list.forEach(function (t, n) {
      var gi = S.list.indexOf(t), li = el("li", "mp-it" + (gi === S.i ? " cur" : "") + (gi === S.i && S.playing ? " pl" : ""));
      li.setAttribute("data-i", gi);
      var b = el("button", "mp-play"); b.type = "button"; b.setAttribute("aria-label", "Play " + t.title);
      var im = el("img"); im.alt = ""; im.width = 48; im.height = 48; im.loading = "lazy"; im.decoding = "async"; im.src = t.cover; im.onerror = function () { im.onerror = null; im.src = LOGO; };
      var eq = el("span", "mp-eq"); eq.setAttribute("aria-hidden", "true"); eq.innerHTML = "<i></i><i></i><i></i>";
      var tx = el("span", "mp-tx"); tx.appendChild(el("b", "", t.title)); tx.appendChild(el("small", "", t.artist || (t.yt ? "YouTube" : t.local ? "On this device" : "Audio")));
      b.appendChild(im); b.appendChild(eq); b.appendChild(tx); li.appendChild(b);
      var hb = el("button", "mp-fav", isFav(t) ? "\u2665" : "\u2661"); hb.type = "button"; hb.setAttribute("aria-label", "Like " + t.title); hb.setAttribute("aria-pressed", String(isFav(t)));
      hb.addEventListener("click", function (e) { e.stopPropagation(); like(t); }); li.appendChild(hb);
      if (t.mine) {
        var rm = el("button", "mp-rm"); rm.type = "button"; rm.setAttribute("aria-label", "Remove " + t.title); rm.title = "Remove"; rm.textContent = "\u00d7"; rm.setAttribute("data-rm", t.id); li.appendChild(rm);
      }
      qEl.appendChild(li);
    });
  }
  function renderQueueState() {
    [].slice.call(qEl.querySelectorAll(".mp-it")).forEach(function (li) {
      var on = +li.getAttribute("data-i") === S.i;
      li.classList.toggle("cur", on); li.classList.toggle("pl", on && S.playing);
    });
  }
  function tickUI(force) {
    var t = engTime(), du = engDur();
    if (!S.dragging || force) { S.time = t; S.dur = du; }
    $("#mp-t0").textContent = fmt(S.time); $("#mp-t1").textContent = du ? fmt(du) : "0:00";
    wave.setAttribute("aria-valuemax", Math.floor(du)); wave.setAttribute("aria-valuenow", Math.floor(S.time));
    wave.setAttribute("aria-valuetext", fmt(S.time) + " of " + fmt(du));
    if (!raf) draw();
    try { if ("mediaSession" in navigator && navigator.mediaSession.setPositionState && du && isFinite(du)) navigator.mediaSession.setPositionState({ duration: du, playbackRate: S.rate, position: clamp(t, 0, du) }); } catch (e) {}
  }
  function syncButtons() {
    $("#mp-sh").setAttribute("aria-pressed", S.shuffle); $("#mp-sh").classList.toggle("on", S.shuffle);
    var rp = $("#mp-rp"); rp.classList.toggle("on", S.repeat > 0); rp.classList.toggle("one", S.repeat === 2);
    rp.setAttribute("aria-label", "Repeat: " + ["off", "all", "one track"][S.repeat]);
    var mu = $("#mp-mu"); mu.classList.toggle("off", S.muted || S.vol === 0); mu.setAttribute("aria-label", S.muted ? "Unmute" : "Mute");
    $("#mp-vl").value = Math.round((S.muted ? 0 : S.vol) * 100);
  }

  /* ---------- wavy seekbar (three rolling waves, ported from the LastWave app's WavyProgressTrack) ---------- */
  var cx = wave.getContext("2d"), DPR = 1, W = 0, H = 56, raf = 0, last = 0, clock = 0, amp = [13, 10, 7.5], ampNow = [1.2, 1.2, 1.2], colA = "#e0552f", colB = "#f08a5e";
  function readColors() { try { var cs = getComputedStyle(R); colA = (cs.getPropertyValue("--ac") || colA).trim() || colA; colB = (cs.getPropertyValue("--ac2") || colB).trim() || colB; } catch (e) {} }
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(60, Math.round(wave.getBoundingClientRect().width)); wave.width = Math.round(W * DPR); wave.height = Math.round(H * DPR); wave.style.height = H + "px"; draw();
  }
  function smoother(t) { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }
  function rgba(hex, a) {
    var m = String(hex).trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!m) return "rgba(224,85,47," + a + ")";
    var h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1], n = parseInt(h, 16);
    return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }
  function draw() {
    var dur = S.dur || engDur(), frac = dur ? clamp(S.time / dur, 0, 1) : 0, x = frac * W, base = 38;
    cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.clearRect(0, 0, W, H);
    cx.lineCap = "round"; cx.lineJoin = "round";
    cx.strokeStyle = "rgba(255,255,255,.22)"; cx.lineWidth = 4.5; cx.beginPath(); cx.moveTo(0, base); cx.lineTo(W, base); cx.stroke();
    if (x > 0) {
      var tr = Math.min(44, x * .48), inv = tr > 0 ? 1 / tr : 0, tops = base - 2.25;
      var defs = [[160, 2.4, 2.2, 1.0, [rgba("#ffffff", .42), rgba(colB, .3)]], [125, 1.8, 1.2, 1.2, [rgba(colB, .74), rgba(colA, .6)]], [95, 1.3, 0, 1.6, [rgba(colA, .98), rgba(colB, .9)]]];
      cx.save(); cx.beginPath(); cx.rect(-3, 0, x + 6, H); cx.clip();
      defs.forEach(function (df, k) {
        var kk = 2 * Math.PI / df[0], ph = ((clock / df[1]) % 1) * 2 * Math.PI + df[2], g = cx.createLinearGradient(0, 0, Math.max(x, 1), 0);
        g.addColorStop(0, df[4][0]); g.addColorStop(1, df[4][1]);
        cx.strokeStyle = g; cx.lineWidth = df[3]; cx.beginPath(); cx.moveTo(0, tops);
        for (var px = 0; px < x; px += 3) {
          var env = inv ? smoother(px * inv) * smoother((x - px) * inv) : 1;
          cx.lineTo(px, tops - (.5 + .5 * Math.sin(px * kk - ph)) * ampNow[k] * env);
        }
        cx.lineTo(x, tops); cx.stroke();
      });
      var g2 = cx.createLinearGradient(0, 0, Math.max(x, 1), 0); g2.addColorStop(0, colB); g2.addColorStop(1, colA);
      cx.strokeStyle = g2; cx.lineWidth = 4.5; cx.beginPath(); cx.moveTo(0, base); cx.lineTo(x, base); cx.stroke();
      cx.restore();
    }
    var tx = clamp(x, 0, W);
    cx.fillStyle = rgba(colB, .35); cx.beginPath(); cx.arc(tx, base, 11, 0, 6.2832); cx.fill();
    cx.fillStyle = colB; cx.beginPath(); cx.arc(tx, base, 7.5, 0, 6.2832); cx.fill();
    cx.strokeStyle = "rgba(255,255,255,.55)"; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(tx, base, 7.5, 0, 6.2832); cx.stroke();
  }
  function frame(now) {
    raf = 0;
    var run = S.playing && !S.dragging && !d.hidden && !reducedMotion();
    var dt = last ? Math.min((now - last) / 1000, .1) : 0; last = now;
    var target = S.dragging || !run ? [1.2, 1.2, 1.2] : amp, moving = false;
    for (var k = 0; k < 3; k++) { var df = target[k] - ampNow[k]; ampNow[k] += df * Math.min(1, dt * 9); if (Math.abs(df) > .02) moving = true; }
    if (run) clock = (clock + dt) % 93.6;
    if (!S.dragging) { var t = engTime(); if (t !== S.time) S.time = t; }
    draw();
    if (run || moving) { raf = setTimeout(function () { raf = requestAnimationFrame(frame); }, 33); }
    else last = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  // scrubbing
  function fracAt(e) { var r = wave.getBoundingClientRect(); return clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1); }
  wave.addEventListener("pointerdown", function (e) {
    if (!cur() || !engDur() && !S.dur) return;
    S.dragging = true; try { wave.setPointerCapture(e.pointerId); } catch (er) {}
    S.dur = engDur() || S.dur; S.time = fracAt(e) * S.dur; wave.classList.add("drag"); kick(); tickUI(true); e.preventDefault();
  });
  wave.addEventListener("pointermove", function (e) { if (!S.dragging) return; S.time = fracAt(e) * S.dur; tickUI(true); kick(); });
  function endDrag(e) { if (!S.dragging) return; var f = fracAt(e); S.dragging = false; wave.classList.remove("drag"); seek(f * S.dur); kick(); }
  wave.addEventListener("pointerup", endDrag);
  wave.addEventListener("pointercancel", function () { S.dragging = false; wave.classList.remove("drag"); tickUI(true); kick(); });
  wave.addEventListener("keydown", function (e) {
    var du = engDur(); if (!du) return;
    var k = e.key, t = engTime();
    if (k === "ArrowRight" || k === "ArrowUp") seek(t + 5); else if (k === "ArrowLeft" || k === "ArrowDown") seek(t - 5);
    else if (k === "PageUp") seek(t + 30); else if (k === "PageDown") seek(t - 30);
    else if (k === "Home") seek(0); else if (k === "End") seek(du - .5); else return;
    e.preventDefault();
  });
  addEventListener("resize", size);
  d.addEventListener("visibilitychange", function () { if (!d.hidden) kick(); });
  d.addEventListener("ie-accent", function () { setTimeout(function () { readColors(); draw(); }, 30); });

  /* ---------- Media Session (lock screen / headset keys) ---------- */
  function mediaSession(t) {
    try {
      if (!("mediaSession" in navigator) || !window.MediaMetadata) return;
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist || "Indian Elite", album: "Elite Player", artwork: [{ src: t.cover.charAt(0) === "/" ? location.origin + t.cover : t.cover, sizes: "512x512" }] });
    } catch (e) {}
  }
  (function () {
    try {
      if (!("mediaSession" in navigator)) return;
      var ms = navigator.mediaSession;
      ms.setActionHandler("play", play); ms.setActionHandler("pause", pause);
      ms.setActionHandler("previoustrack", function () { prev(); }); ms.setActionHandler("nexttrack", function () { step(1); });
      ms.setActionHandler("seekto", function (e) { if (e && typeof e.seekTime === "number") seek(e.seekTime); });
    } catch (e) {}
  })();
  function prev() { if (engTime() > 4) seek(0); else step(-1); }

  /* ---------- controls ---------- */
  ppBtn.addEventListener("click", toggle);
  $("#mp-nx").addEventListener("click", function () { step(1); });
  $("#mp-pv").addEventListener("click", prev);
  $("#mp-sh").addEventListener("click", function () { S.shuffle = !S.shuffle; makeOrder(); syncButtons(); saveState(); say(S.shuffle ? "Shuffle on" : "Shuffle off"); });
  $("#mp-rp").addEventListener("click", function () { S.repeat = (S.repeat + 1) % 3; syncButtons(); saveState(); say(["Repeat off", "Repeat all", "Repeat this track"][S.repeat]); });
  $("#mp-mu").addEventListener("click", function () { S.muted = !S.muted; applyVol(); syncButtons(); });
  $("#mp-vl").addEventListener("input", function (e) { S.vol = clamp(+e.target.value / 100, 0, 1); S.muted = S.vol === 0 ? S.muted : false; applyVol(); syncButtons(); });
  $("#mp-vl").addEventListener("change", saveState);
  d.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var tg = e.target, k = e.key, ok = true;
    if (tg && tg.closest && tg.closest("input,textarea,select,[contenteditable=true],[role=slider],[role=dialog],dialog")) return;
    if (e.code === "Space") { if (tg && tg.closest && tg.closest("button,a")) return; toggle(); }
    else if (k === "ArrowRight") seek(engTime() + 5);
    else if (k === "ArrowLeft") seek(engTime() - 5);
    else if (k === "ArrowUp" || k === "ArrowDown") { S.vol = clamp(Math.round((S.vol + (k === "ArrowUp" ? .05 : -.05)) * 100) / 100, 0, 1); S.muted = false; applyVol(); syncButtons(); saveState(); say("Volume " + Math.round(S.vol * 100) + "%"); }
    else if (k === "m" || k === "M") $("#mp-mu").click();
    else if (k === "n" || k === "N") step(1);
    else if (k === "p" || k === "P") prev();
    else if (k === "s" || k === "S") $("#mp-sh").click();
    else if (k === "r" || k === "R") $("#mp-rp").click();
    else ok = false;
    if (ok) e.preventDefault();
  });
  qEl.addEventListener("click", function (e) {
    var rm = e.target.closest && e.target.closest("[data-rm]");
    if (rm) { removeMine(rm.getAttribute("data-rm")); return; }
    var li = e.target.closest && e.target.closest(".mp-it"); if (!li) return;
    var i = +li.getAttribute("data-i");
    if (i === S.i) toggle(); else select(i, true);
  });
  $("#mp-tabs").addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button[data-t]"); if (!b) return;
    S.tab = b.getAttribute("data-t");
    [].slice.call(this.children).forEach(function (x) { if (x.tagName === "BUTTON") x.classList.toggle("on", x === b); });
    renderQueue();
  });

  /* ---------- my tracks ---------- */
  function persistMine() { lsSet(LS_MINE, mine.map(function (t) { return t.local ? { id: t.id, title: t.title, artist: t.artist, local: 1, size: t.size || 0 } : { id: t.id, title: t.title, artist: t.artist, yt: t.yt, src: t.src, cover: t.yt ? "" : (t.cover === LOGO ? "" : t.cover) }; })); }
  function removeMine(id) {
    var curId = cur() && cur().id, was = S.playing && curId === id;
    mine.forEach(function (t) { if (t.id === id && t.local) dropFile(t); });
    mine = mine.filter(function (t) { return t.id !== id; }); persistMine();
    if (was) { pause(); }
    rebuildList(curId === id ? null : curId);
    if (curId === id) { kind = ""; S.i = -1; stage.classList.remove("is-yt"); ytBox.hidden = true; try { yt.p && yt.p.stopVideo(); } catch (e) {} audio.removeAttribute("src"); setPlaying(false); S.time = S.dur = 0; tickUI(true); }
    renderMeta(); renderQueue(); say("Removed.");
  }
  $("#mp-add").addEventListener("submit", function (e) {
    e.preventDefault();
    var raw = $("#mp-url").value.trim();
    if (/^http:\/\//i.test(raw)) { say("Use an https link (a secure address)."); return; }
    var t = normTrack({ id: uid(), title: $("#mp-ti").value, artist: $("#mp-ar").value, yt: ytId(raw), src: ytId(raw) ? "" : raw }, true);
    if (!t) { say("That link is not a YouTube link or a secure https audio link."); return; }
    if (S.list.some(function (x) { return (t.yt && x.yt === t.yt) || (t.src && x.src === t.src); })) { say("That track is already in a playlist."); return; }
    if (mine.length >= MAXMINE) { say("You can keep up to " + MAXMINE + " tracks. Remove one first."); return; }
    var curId = cur() && cur().id;
    mine.push(t); persistMine(); rebuildList(curId);
    $("#mp-url").value = ""; $("#mp-ti").value = ""; $("#mp-ar").value = "";
    S.tab = "mine"; [].slice.call($("#mp-tabs").children).forEach(function (x) { if (x.tagName === "BUTTON") x.classList.toggle("on", x.getAttribute("data-t") === "mine"); });
    renderQueue(); say("Added. Press play on it to start.");
    var li = qEl.querySelector('.mp-it[data-i="' + S.list.indexOf(t) + '"]'); if (li) li.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
  });



  /* ---------- song search (YouTube, through /api/yt-search) ---------- */
  var srEl = $("#mp-sr"), srBusy = 0;
  function fmtDur(n) { n = Math.round(+n || 0); if (!n) return ""; var h = Math.floor(n / 3600), m = Math.floor(n % 3600 / 60), s = n % 60; return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (s < 10 ? "0" : "") + s; }
  function srClose() { srEl.hidden = true; srEl.textContent = ""; }
  function srNote(txt, cls) { srEl.hidden = false; srEl.textContent = ""; var p = el("p", "mp-srn" + (cls ? " " + cls : ""), txt); srEl.appendChild(p); }
  function findYt(id) { for (var i = 0; i < S.list.length; i++) if (S.list[i].yt === id) return S.list[i]; return null; }
  function addYt(r, playNow) {
    var ex = findYt(r.id);
    if (!ex) {
      if (mine.length >= MAXMINE) { say("You can keep up to " + MAXMINE + " tracks. Remove one first."); return; }
      ex = normTrack({ id: uid(), title: r.title, artist: r.channel, yt: r.id }, true);
      if (!ex) { say("That result cannot be played here."); return; }
      var curId = cur() && cur().id; mine.push(ex); persistMine(); rebuildList(curId);
      if (S.tab !== "mine") { S.tab = "mine"; [].slice.call($("#mp-tabs").children).forEach(function (x) { if (x.tagName === "BUTTON") x.classList.toggle("on", x.getAttribute("data-t") === "mine"); }); }
      renderQueue(); say(playNow ? "Playing " + r.title : "Added to My tracks.");
    } else if (!playNow) { say("Already in your playlist."); }
    if (playNow) select(S.list.indexOf(ex), true);
    return ex;
  }
  function srShow(items, q) {
    srEl.hidden = false; srEl.textContent = "";
    var head = el("div", "mp-srh"); head.appendChild(el("b", "", items.length + (items.length === 1 ? " result for “" : " results for “") + q + "”"));
    var x = el("button", "mp-srx", "Close"); x.type = "button"; x.addEventListener("click", srClose); head.appendChild(x); srEl.appendChild(head);
    var ol = el("ol", "mp-srl");
    items.forEach(function (r) {
      var li = el("li", "mp-sri"), main = el("button", "mp-srp"); main.type = "button"; main.setAttribute("aria-label", "Play " + r.title);
      var im = document.createElement("img"); im.alt = ""; im.loading = "lazy"; im.decoding = "async"; im.width = 96; im.height = 54;
      if (/^https:\/\/i\.ytimg\.com\//.test(r.thumb || "")) im.src = r.thumb; main.appendChild(im);
      if (r.dur) main.appendChild(el("i", "mp-srd", fmtDur(r.dur)));
      var tx = el("span", "mp-srt"); tx.appendChild(el("b", "", r.title)); tx.appendChild(el("small", "", r.channel)); main.appendChild(tx);
      main.addEventListener("click", function () { addYt(r, true); });
      var add = el("button", "mp-sra", "+"); add.type = "button"; add.title = "Add to My tracks"; add.setAttribute("aria-label", "Add " + r.title + " to My tracks");
      add.addEventListener("click", function () { addYt(r, false); add.textContent = "✓"; add.disabled = true; });
      if (findYt(r.id)) { add.textContent = "✓"; add.disabled = true; }
      li.appendChild(main); li.appendChild(add); ol.appendChild(li);
    });
    srEl.appendChild(ol);
  }
  $("#mp-search").addEventListener("submit", function (e) {
    e.preventDefault();
    var q = $("#mp-sq").value.replace(/\s+/g, " ").trim();
    if (q.length < 2) { say("Type at least 2 letters to search."); return; }
    var id = ytId(q);
    if (id) { addYt({ id: id, title: "YouTube video", channel: "" }, true); $("#mp-sq").value = ""; return; }
    if (srBusy) return; srBusy = 1; $("#mp-sgo").disabled = true; srNote("Searching…", "busy");
    (window.IE && IE.search ? IE.search(q) : Promise.reject(new Error("Search is unavailable. Paste a YouTube link instead.")))
      .then(function (items) {
        items = (items || []).filter(function (r) { return r && /^[A-Za-z0-9_-]{11}$/.test(r.id || ""); });
        if (!items.length) { srNote("No playable songs found for “" + q + "”. Try the artist and song name.", ""); return; }
        srShow(items, q);
      })
      .catch(function (er) { srNote((er && er.message) || "Could not reach search. Check your internet, or paste a YouTube link.", "err"); })
      .then(function () { srBusy = 0; $("#mp-sgo").disabled = false; });
  });

  /* ---------- files from this device (kept in IndexedDB in this browser only) ---------- */
  var DB = null;
  function idb() {
    return new Promise(function (res, rej) {
      if (DB) return res(DB);
      if (!window.indexedDB) return rej(new Error("no indexedDB"));
      var r = indexedDB.open("iemp", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("f"); };
      r.onsuccess = function () { DB = r.result; res(DB); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function idbDo(mode, fn) {
    return idb().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction("f", mode), rq = fn(tx.objectStore("f"));
        tx.oncomplete = function () { res(rq && rq.result); };
        tx.onerror = tx.onabort = function () { rej(tx.error || new Error("idb")); };
      });
    });
  }
  function hydrate(t) {
    if (t.hyd) return Promise.resolve();
    return idbDo("readonly", function (os) { return os.get(t.id); }).then(function (blob) {
      if (!blob) throw new Error("missing");
      t.src = URL.createObjectURL(blob); t.hyd = true;
    });
  }
  function dropFile(t) {
    try { if (t.hyd && t.src) URL.revokeObjectURL(t.src); } catch (e) {}
    idbDo("readwrite", function (os) { return os.delete(t.id); }).catch(function () {});
  }
  function niceName(n) { return cut(String(n || "").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_]+/g, " ").replace(/\s+/g, " "), 90) || "Audio file"; }
  function addFiles(files) {
    var arr = [].slice.call(files || []).filter(function (f) { return /^audio\//.test(f.type) || /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|weba)$/i.test(f.name); });
    if (!arr.length) { say("Choose audio files (mp3, m4a, wav, ogg, flac)."); return; }
    var room = MAXMINE - mine.length;
    if (room <= 0) { say("You can keep up to " + MAXMINE + " tracks. Remove one first."); return; }
    arr = arr.slice(0, room);
    var curId = cur() && cur().id, added = [], bad = 0, chain = Promise.resolve();
    say("Adding " + arr.length + (arr.length === 1 ? " file…" : " files…"), true);
    arr.forEach(function (f) {
      chain = chain.then(function () {
        if (f.size > MAXFILE) { bad++; return; }
        var t = { id: uid(), title: niceName(f.name), artist: "", yt: "", src: "", local: true, hyd: false, cover: LOGO, mine: true, size: f.size };
        return idbDo("readwrite", function (os) { return os.put(f, t.id); }).then(function () { added.push(t); }).catch(function () { bad++; });
      });
    });
    chain.then(function () {
      if (added.length) {
        added.forEach(function (t) { mine.push(t); });
        persistMine(); rebuildList(curId);
        S.tab = "mine"; [].slice.call($("#mp-tabs").children).forEach(function (x) { if (x.tagName === "BUTTON") x.classList.toggle("on", x.getAttribute("data-t") === "mine"); });
        renderQueue();
        try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
        if (!cur()) select(S.list.indexOf(added[0]), false);
      }
      say(added.length ? "Added " + added.length + (added.length === 1 ? " track" : " tracks") + (bad ? " (" + bad + " skipped: too big or storage is full)" : "") + ". Press play." : "Nothing was added. Files must be under 80 MB and your browser must allow storage.");
    });
  }
  $("#mp-file").addEventListener("change", function () { addFiles(this.files); this.value = ""; });
  var dragN = 0;
  function hasFiles(e) { var t = e.dataTransfer && e.dataTransfer.types; return !!t && [].indexOf.call(t, "Files") >= 0; }
  d.addEventListener("dragenter", function (e) { if (!hasFiles(e)) return; dragN++; root.classList.add("drop"); });
  d.addEventListener("dragleave", function (e) { if (!hasFiles(e)) return; dragN = Math.max(0, dragN - 1); if (!dragN) root.classList.remove("drop"); });
  d.addEventListener("dragover", function (e) { if (hasFiles(e)) e.preventDefault(); });
  d.addEventListener("drop", function (e) { if (!hasFiles(e)) return; e.preventDefault(); dragN = 0; root.classList.remove("drop"); addFiles(e.dataTransfer.files); });

  var clrT = 0;
  $("#mp-clr").addEventListener("click", function () {
    var b = this;
    if (!b.classList.contains("sure")) { b.classList.add("sure"); b.textContent = "Tap again to remove all"; clrT = setTimeout(function () { b.classList.remove("sure"); b.textContent = "Remove all my tracks"; }, 3200); return; }
    clearTimeout(clrT); b.classList.remove("sure"); b.textContent = "Remove all my tracks";
    mine.forEach(function (t) { if (t.local) dropFile(t); });
    pause(); mine = []; persistMine(); kind = ""; S.i = -1; stage.classList.remove("is-yt"); ytBox.hidden = true;
    try { yt.p && yt.p.stopVideo(); } catch (e) {} audio.removeAttribute("src"); setPlaying(false); S.time = S.dur = 0;
    rebuildList(null); tickUI(true); renderMeta(); renderQueue(); say("All your tracks were removed.");
  });

  /* ---------- playback speed ---------- */
  function syncRate() { var b = $("#mp-sp"), l = S.rate + "×"; b.textContent = l; b.setAttribute("aria-label", "Playback speed: " + l); b.classList.toggle("on", S.rate !== 1); }
  $("#mp-sp").addEventListener("click", function () { S.rate = RATES[(RATES.indexOf(S.rate) + 1) % RATES.length]; applyRate(); syncRate(); saveState(); say("Speed " + S.rate + "×"); });

  /* ---------- sleep timer: 15 / 30 / 60 min or end of the track, then a 3 s fade-out ---------- */
  var SLEEP = [0, 15, 30, 60, "eot"], sleepI = 0;
  function sleepClear() { clearInterval(S.sleepT); S.sleepT = 0; S.sleepAt = 0; S.sleepEot = false; sleepI = 0; syncSleep(); }
  function syncSleep() {
    var b = $("#mp-sl"), on = !!(S.sleepAt || S.sleepEot), txt = "Sleep: off";
    if (S.sleepEot) txt = "Sleep: end of track";
    else if (S.sleepAt) { var m = Math.max(1, Math.ceil((S.sleepAt - Date.now()) / 60000)); txt = "Sleep: " + m + " min"; }
    b.textContent = txt; b.classList.toggle("on", on); b.setAttribute("aria-label", txt.replace("Sleep:", "Sleep timer:"));
  }
  function fadeOutAndStop() {
    var v0 = S.muted ? 0 : S.vol, n = 0, tm = setInterval(function () {
      n++; var v = Math.max(0, v0 * (1 - n / 12));
      try { audio.volume = v; if (yt.p && yt.p.setVolume) yt.p.setVolume(Math.round(v * 100)); } catch (e) {}
      if (n >= 12) { clearInterval(tm); pause(); applyVol(); say("Sleep timer: stopped."); }
    }, 250);
  }
  $("#mp-sl").addEventListener("click", function () {
    sleepI = (sleepI + 1) % SLEEP.length; var o = SLEEP[sleepI];
    clearInterval(S.sleepT); S.sleepT = 0; S.sleepAt = 0; S.sleepEot = false;
    if (o === "eot") S.sleepEot = true;
    else if (o) {
      S.sleepAt = Date.now() + o * 60000;
      S.sleepT = setInterval(function () {
        if (Date.now() >= S.sleepAt) { var was = S.playing; sleepClear(); if (was) fadeOutAndStop(); } else syncSleep();
      }, 5000);
    }
    syncSleep(); say(o ? (o === "eot" ? "Will stop at the end of this track." : "Will stop in " + o + " minutes.") : "Sleep timer off.");
  });

  function saveState() { lsSet(LS_ST, { i: cur() ? cur().id : "", v: S.vol, sh: S.shuffle ? 1 : 0, rp: S.repeat, r: S.rate }); }

  /* ---------- Elite Island hand-off ----------
     The Island (miniplayer.js, key ie_lwp) plays on every other page. When you leave this page the YouTube queue, current track,
     position and play state are passed to it, so the song carries on there. When you open this page the Island's song comes back here. */
  var LS_ISL = "ie_lwp", handReady = false;
  function islRead() { var o = lsGet(LS_ISL, null); return o && typeof o === "object" ? o : null; }
  function handoff() {
    if (!handReady || !S.list.length || !(window.IE && IE.setQueue)) return;
    var q = [], seen = {};
    S.list.forEach(function (t) { if (t.yt && !seen[t.yt] && q.length < 300) { seen[t.yt] = 1; q.push({ id: t.yt, t: t.title, a: t.artist }); } });
    var c = cur(); IE.setQueue(q, c && c.yt ? c.yt : undefined);
  }
  function adoptIsland() {
    ensureAdapter();
    var o = islRead(); if (!o || !Array.isArray(o.q) || !o.q.length) return;
    var keep = cur() && cur().id, added = 0;
    o.q.forEach(function (x) {
      if (!x || /^IE_THEME_0[12]$/.test(x.id) || !/^[\w-]{11}$/.test(x.id) || findYt(x.id) || mine.length >= MAXMINE) return;
      var t = normTrack({ id: uid(), title: x.t || "YouTube track", artist: x.a || "", yt: x.id }, true); if (t) { mine.push(t); added++; }
    });
    if (added) { persistMine(); rebuildList(keep); }
    ensureAdapter();
    var nw = window.IE && IE.now ? IE.now() : null;
    if (nw && nw.has && nw.playing) { var t = findYt(nw.id); if (t) { S.tab = t.mine ? "mine" : "team"; [].slice.call($("#mp-tabs").children).forEach(function (x) { if (x.tagName === "BUTTON") x.classList.toggle("on", x.getAttribute("data-t") === S.tab); }); select(S.list.indexOf(t), true); } }
    renderQueue();
  }
  addEventListener("pagehide", handoff);
  d.addEventListener("visibilitychange", function () { if (d.hidden) handoff(); });
  setInterval(function () { if (S.playing) handoff(); }, 4000);

  /* ---------- boot ---------- */
  readColors(); size(); syncButtons(); syncRate(); syncSleep(); applyVol(); rebuildList(null); renderMeta(); renderQueue();
  function teamJson(){
  var SBU="https://zmtpzdnwzqoswwvgbdbu.supabase.co",KY="sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5";
  var a=fetch("/playlist.json",{credentials:"same-origin",cache:"no-cache"}).then(function(r){return r.ok?r.json():{tracks:[]}}).catch(function(){return{tracks:[]}});
  var b=fetch(SBU+"/rest/v1/site_data?key=eq.ie_playlist&select=value",{headers:{apikey:KY,Authorization:"Bearer "+KY}}).then(function(r){return r.ok?r.json():[]}).then(function(x){var v=x&&x[0]&&JSON.parse(x[0].value);return v&&Array.isArray(v.tracks)?v:{tracks:[]}}).catch(function(){return{tracks:[]}});
  return Promise.all([a,b]).then(function(r){var seen={},out=[];((r[1].tracks||[]).concat(r[0].tracks||[])).forEach(function(t){var k=t&&(t.yt||t.src);if(!k||seen[k])return;seen[k]=1;out.push(t)});return{tracks:out}});
}
teamJson().then(function (j) {
    team = ((j && j.tracks) || []).slice(0, 300).map(function (t) { return normTrack(t, false); }).filter(Boolean);
    rebuildList(null);
    if (st.i) { var at = S.list.findIndex(function (t) { return t.id === st.i; }); if (at >= 0) { S.tab = S.list[at].mine ? "mine" : "team"; [].slice.call($("#mp-tabs").children).forEach(function (x) { if (x.tagName === "BUTTON") x.classList.toggle("on", x.getAttribute("data-t") === S.tab); }); select(at, false); } }
    if (!team.length && mine.length && S.i < 0) { S.tab = "mine"; [].slice.call($("#mp-tabs").children).forEach(function (x) { if (x.tagName === "BUTTON") x.classList.toggle("on", x.getAttribute("data-t") === "mine"); }); }
    renderMeta(); renderQueue();
    try { adoptIsland(); } catch (e) {}
    handReady = true;
  });
  /* ---------- likes, up next, share ---------- */
  function likes() { var a = lsGet("ie_likes", []); return Array.isArray(a) ? a : []; }
  function isFav(t) { return likes().indexOf(t.id) >= 0; }
  function like(t) {
    if (!t) return;
    var a = likes(), i = a.indexOf(t.id);
    if (i < 0) a.push(t.id); else a.splice(i, 1);
    lsSet("ie_likes", a); renderQueue(); say(i < 0 ? "Added to Liked" : "Removed from Liked");
  }
  function upNext() {
    var n = $("#mp-next"), lk = $("#mp-lk"), t = cur(); if (!n || !lk) return;
    var at = S.order.indexOf(S.i), x = S.repeat === 2 ? t : S.list[S.order[at + 1]] || (S.repeat === 1 ? S.list[S.order[0]] : null);
    n.textContent = t && x ? "Up next: " + x.title : "";
    var on = !!t && isFav(t); lk.textContent = on ? "Liked" : "Like"; lk.setAttribute("aria-pressed", String(on));
  }
  $("#mp-lk").addEventListener("click", function () { like(cur()); });
  ["#mp-sh", "#mp-rp"].forEach(function (q) { $(q).addEventListener("click", upNext); });
  $("#mp-share").addEventListener("click", function () {
    var t = cur(); if (!t) return say("Pick a track first");
    var url = t.yt ? "https://youtu.be/" + t.yt : location.origin + "/player.html";
    var text = t.title + " \u00b7 Indian Elite";
    if (navigator.share) navigator.share({ title: text, url: url }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text + " " + url).then(function () { say("Link copied"); }, function () { say("Could not copy the link"); });
    else say(url, true);
  });
  d.addEventListener("keydown", function (e) {
    if ((e.key === "l" || e.key === "L") && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName)) like(cur());
  });
  window.ieMusic = { play: play, pause: pause, next: function () { step(1); }, prev: prev };
})();
