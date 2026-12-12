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
    g.setAttribute("data-one", playing && !urgent ? "music" : "status");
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
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
})();
