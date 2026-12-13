/* Indian Elite v1 - ONE island. Plain JS, no libraries; sits on top of island.js (status) and miniplayer.js (music) and v99.js (header lane).
   The status pill and the music island are joined into a single capsule inside the shared group (#ie-isl) and behave as one island:
   1. Joined look: one capsule, one centre, no gap (CSS: v1.css).
   2. One open surface: opening the status panel closes the music card, and opening the music card closes the status panel.
   3. Smart priority: while music plays and nothing urgent is happening, the status side shrinks to a dot; a live match, a Room ID alert,
      or your team status brings its full text back. Tap the dot to open it.
   Nothing is removed or rewritten; both scripts keep working on their own. Off switch for a device: add ?one=0 to any address (?one=1 back on). */
(function () {
  "use strict";
  var d = document, g = null, busy = 0, tries = 0;
  try { var q = location.search.match(/[?&]one=([01])/); if (q) localStorage.setItem("ie_one", q[1]); } catch (e) { }
  function on() { try { return localStorage.getItem("ie_one") !== "0"; } catch (e) { return true; } }
  if (/admin\.html|control-room/.test(location.pathname) || !on()) return;

  function parts() { return g ? { oi: g.querySelector(".oi"), lw: g.querySelector("#lwp") } : {}; }
  function sync() {
    var p = parts(), oi = p.oi, lw = p.lw;
    if (!g) return;
    var both = !!(oi && lw && !oi.hidden);
    g.classList.toggle("v1-one", both);
    if (!both) { g.removeAttribute("data-one"); return; }
    var k = (oi.querySelector(".oi-pill") || {}).getAttribute ? oi.querySelector(".oi-pill").getAttribute("data-k") : "";
    var playing = lw.classList.contains("is-play"), urgent = k === "room" || k === "live" || oi.classList.contains("ping");
    var pl0 = oi.querySelector(".oi-pill"), ab = pl0 && pl0.querySelector(".oi-ab");
    if (pl0 && !ab) { ab = d.createElement("span"); ab.className = "oi-ab"; ab.setAttribute("aria-hidden", "true"); pl0.insertBefore(ab, pl0.querySelector(".oi-txt")); }
    if (ab) ab.textContent = k === "live" ? "Live" : k === "room" ? "Room ID" : k === "mine" ? "My team" : ((pl0.querySelector(".oi-txt") || {}).textContent || "").slice(0, 12);
    /* music + alert: the alert rides along as a leading dot and a short trailing label next to the music bars (not the full sentence) */
    g.setAttribute("data-one", playing ? (urgent ? "alert" : "music") : "status");
    /* one open surface */
    var card = lw.querySelector(".lwp-mini.x"), panel = oi.classList.contains("on");
    if (card && panel && !busy) {
      busy = 1;
      /* whichever opened last wins: the music card is the newer one unless the panel just got a Room ID alert */
      var which = g.getAttribute("data-open");
      if (which === "status") { var h = lw.querySelector(".lwp-hide"); if (h) h.click(); }
      else { var pl = oi.querySelector(".oi-pill"); if (pl) pl.click(); }
      setTimeout(function () { busy = 0; }, 450);
    }
    if (card && !panel) g.setAttribute("data-open", "music");
    else if (panel && !card) g.setAttribute("data-open", "status");
    else if (!card && !panel) g.removeAttribute("data-open");
  }
  /* remember which one the person touched last, so the other one closes */
  d.addEventListener("click", function (e) {
    if (!g || !e.target.closest) return;
    if (e.target.closest(".oi-pill")) g.setAttribute("data-open", "status");
    else if (e.target.closest(".lwp-ic")) g.setAttribute("data-open", "music");
  }, true);

  var pend = 0;
  function later() { if (pend) return; pend = setTimeout(function () { pend = 0; sync(); }, 40); }
  function init() {
    g = d.getElementById("ie-isl");
    if (!g) { if (++tries < 60) setTimeout(init, 150); return; }
    try {
      new MutationObserver(later).observe(g, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden", "data-k"] });
    } catch (e) { }
    sync();
    setTimeout(sync, 1200);
    skinInit();
  }
  /* one surface: a single shape behind the pill, the music card and the status panel that springs from one size to the next */
  function skinInit() {
    try { var q = location.search.match(/[?&]skin=([01])/); if (q) localStorage.setItem("ie_skin", q[1]); if (localStorage.getItem("ie_skin") === "0") return; } catch (e) { }
    var sk = d.createElement("div"), cur = null, raf = 0, until = 0; sk.className = "ie-skin"; sk.setAttribute("aria-hidden", "true");
    g.insertBefore(sk, g.firstChild); g.classList.add("one-skin");
    var still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    var vel = [0, 0, 0, 0, 0];
    function box() {
      var u = null, r0 = 0;
      [].forEach.call(g.querySelectorAll(".oi-pill,.lwp-mini,.oi.on .oi-panel"), function (n) {
        var r = n.getBoundingClientRect(), c = getComputedStyle(n);
        if (r.width < 2 || r.height < 2 || c.visibility === "hidden" || +c.opacity < .05) return;
        r0 = Math.max(r0, Math.min(parseFloat(c.borderTopLeftRadius) || parseFloat(c.borderTopRightRadius) || 0, r.height / 2));
        u = u ? [Math.min(u[0], r.left), Math.min(u[1], r.top), Math.max(u[2], r.right), Math.max(u[3], r.bottom)] : [r.left, r.top, r.right, r.bottom];
      });
      if (!u) return null;
      var o = (sk.offsetParent || d.body).getBoundingClientRect();
      return [u[0] - o.left, u[1] - o.top, u[2] - u[0], u[3] - u[1], r0];
    }
    function frame() {
      var t = box(), far = 0; raf = 0;
      sk.style.opacity = t ? "1" : "0";
      if (t) {
        if (!cur || still) cur = t.slice();
        else cur = cur.map(function (v, i) { vel[i] = (vel[i] + (t[i] - v) * .13) * .74; var n = v + vel[i]; far = Math.max(far, Math.abs(t[i] - n), Math.abs(vel[i])); return i > 1 ? Math.max(0, n) : n; });
        sk.style.transform = "translate(" + cur[0] + "px," + cur[1] + "px)"; sk.style.width = cur[2] + "px"; sk.style.height = cur[3] + "px"; sk.style.borderRadius = cur[4] + "px";
      }
      if (far > .4 || Date.now() < until) raf = requestAnimationFrame(frame);
    }
    function wake() { until = Date.now() + 900; if (!raf) raf = requestAnimationFrame(frame); }
    new MutationObserver(function (m) { if (m.some(function (x) { return x.target !== sk; })) wake(); }).observe(g, { subtree: true, childList: true, attributes: true });
    ["resize", "scroll"].forEach(function (n) { addEventListener(n, wake, { passive: true }); });
    g.addEventListener("transitionend", wake); g.addEventListener("pointerover", wake); g.addEventListener("pointerout", wake);
    wake();
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
})();

/* ===== Elite Island = Dynamic Island parity. Gestures + feel on top of miniplayer.js (nothing there is changed):
   swipe down on the small pill opens the card; hold the small pill to open Now playing; swipe left / right on the card = next / previous;
   the card follows your finger when you swipe it up to close; new track = little bounce; light haptic tick where the phone supports it.
   Off switch for a device: ?di=0 in any address (?di=1 back on). */
(function () {
  "use strict";
  var d = document, tries = 0;
  try { var q = location.search.match(/[?&]di=([01])/); if (q) localStorage.setItem("ie_di", q[1]); } catch (e) { }
  try { if (localStorage.getItem("ie_di") === "0") return; } catch (e) { }
  if (/admin\.html|control-room|player(\.html)?$/.test(location.pathname)) return;
  /* a very quiet "tick" sound + haptic on gestures. ?ds=0 in any address turns the sound off on that device (?ds=1 back on). */
  try { var qs = location.search.match(/[?&]ds=([01])/); if (qs) localStorage.setItem("ie_ds", qs[1]); } catch (e) { }
  var ac = null;
  function blip(ms) {
    try {
      if (localStorage.getItem("ie_ds") === "0") return;
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      if (!ac) ac = new AC(); if (ac.state === "suspended") ac.resume();
      var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(ms > 10 ? 1250 : 1650, t); o.frequency.exponentialRampToValueAtTime(700, t + .035);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + .004); g.gain.exponentialRampToValueAtTime(0.0001, t + .05);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .06);
    } catch (e) { }
  }
  function tick(ms) { try { navigator.vibrate && navigator.vibrate(ms || 8); } catch (e) { } blip(ms || 8); }
  window.ieIslandTick = tick;
  function init() {
    var mini = d.querySelector("#lwp .lwp-mini"), ic = mini && mini.querySelector(".lwp-ic"), ix = mini && mini.querySelector(".lwp-ix");
    if (!mini) { if (++tries < 60) setTimeout(init, 150); return; }
    var sup = false, supT = 0;
    function supClick() { sup = true; clearTimeout(supT); supT = setTimeout(function () { sup = false; }, 450); }
    ic.addEventListener("click", function (e) { if (sup) { sup = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);

    /* compact pill: swipe down = expand, hold = Now playing */
    var sx = 0, sy = 0, hold = 0, held = false, on = false;
    ic.addEventListener("pointerdown", function (e) {
      if (mini.classList.contains("x") || e.button > 0) return;
      on = true; held = false; sx = e.clientX; sy = e.clientY;
      clearTimeout(hold);
      hold = setTimeout(function () { if (!on) return; held = true; on = false; supClick(); tick(14); var b = mini.querySelector(".lwp-open"); if (b) b.click(); }, 520);
    });
    ic.addEventListener("pointermove", function (e) {
      if (!on) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) clearTimeout(hold);
      if (dy > 16 && dy > Math.abs(dx)) { on = false; clearTimeout(hold); supClick(); tick(); ic.click(); }
    });
    function endC() { on = false; clearTimeout(hold); }
    ic.addEventListener("pointerup", endC); ic.addEventListener("pointercancel", endC); ic.addEventListener("pointerleave", endC);

    /* expanded card: swipe left / right = next / previous, swipe up follows the finger */
    var ex = 0, ey = 0, down = false, axis = "";
    ix.addEventListener("pointerdown", function (e) {
      if (!mini.classList.contains("x") || e.button > 0 || e.target.closest(".lwp-ms,input,button.lwp-playm")) { down = false; return; }
      down = true; axis = ""; ex = e.clientX; ey = e.clientY;
    });
    ix.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - ex, dy = e.clientY - ey;
      if (!axis && (Math.abs(dx) > 9 || Math.abs(dy) > 9)) axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (axis === "y" && dy < 0) { mini.classList.add("drag"); mini.style.setProperty("--dy", (dy / 3).toFixed(1) + "px"); mini.style.setProperty("--ds", (1 + dy / 1400).toFixed(3)); }
    });
    function endX(e) {
      if (!down) return; down = false;
      var dx = (e.clientX || ex) - ex;
      mini.classList.remove("drag"); mini.style.removeProperty("--dy"); mini.style.removeProperty("--ds");
      if (axis === "x" && Math.abs(dx) > 60) { tick(); var b = mini.querySelector(dx < 0 ? ".lwp-nextm" : ".lwp-pv"); if (b) b.click(); }
    }
    ix.addEventListener("pointerup", endX);
    ix.addEventListener("pointercancel", function () { down = false; mini.classList.remove("drag"); mini.style.removeProperty("--dy"); mini.style.removeProperty("--ds"); });

    /* feel: bounce on a new track, tick on open / close */
    var wasPk = false, wasX = false;
    new MutationObserver(function () {
      var pk = mini.classList.contains("pk"), x = mini.classList.contains("x");
      if (pk && !wasPk) { mini.classList.remove("ping"); void mini.offsetWidth; mini.classList.add("ping"); setTimeout(function () { mini.classList.remove("ping"); }, 950); }
      if (x !== wasX) { tick(x ? 8 : 5); }
      wasPk = pk; wasX = x;
    }).observe(mini, { attributes: true, attributeFilter: ["class"] });
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
})();

/* ===== Origin Island: swipe up on the open panel to close it; the panel follows the finger ===== */
(function () {
  "use strict";
  var d = document, tries = 0;
  if (/admin\.html|control-room/.test(location.pathname)) return;
  try { if (localStorage.getItem("ie_di") === "0") return; } catch (e) { }
  function init() {
    var root = d.querySelector(".oi"), p = root && root.querySelector(".oi-panel"), pill = root && root.querySelector(".oi-pill");
    if (!p || !pill) { if (++tries < 60) setTimeout(init, 200); return; }
    var sy = 0, dy = 0, on = false;
    new MutationObserver(function () { if (root.classList.contains("on")) setTimeout(function () { p.classList.toggle("oi-fit", p.scrollHeight <= p.clientHeight + 1); }, 80); }).observe(root, { attributes: true, attributeFilter: ["class"] });
    function reset() { p.classList.remove("drag"); p.style.removeProperty("--dy"); p.style.removeProperty("--ds"); }
    p.addEventListener("pointerdown", function (e) {
      if (e.button > 0 || !root.classList.contains("on") || e.target.closest("button,a,input")) return;
      if (p.scrollHeight - p.clientHeight - p.scrollTop > 1) return; // still scrollable downwards: let it scroll
      on = true; sy = e.clientY; dy = 0;
    });
    p.addEventListener("pointermove", function (e) {
      if (!on) return; dy = e.clientY - sy;
      if (dy < -6) { p.classList.add("drag"); p.style.setProperty("--dy", (dy / 2.5).toFixed(1) + "px"); p.style.setProperty("--ds", (1 + dy / 1500).toFixed(3)); }
    });
    function end() { if (!on) return; on = false; var close = dy < -50; if (close) { if (window.ieIslandTick) window.ieIslandTick(6); pill.click(); } requestAnimationFrame(reset); }
    p.addEventListener("pointerup", end); p.addEventListener("pointercancel", end);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
})();
