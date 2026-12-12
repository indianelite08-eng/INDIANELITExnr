/* Indian Elite v99 - island lane + squad rings. Plain JS, no libraries.
   1. The shared island group (#ie-isl, created by island.js / miniplayer.js) is moved INTO the page header, so it hangs in a lane that
      belongs to the header: page content never slides under it, it follows the header, and it never disappears on scroll.
   2. Island gestures (phone-island feel): press and hold the compact island to open it, swipe it down to open it, swipe up to close.
   3. Home squads: adds the same progress ring the Squads page shows, from the "X of Y slots filled" text.
   Off switch for the lane: add ?lane=0 to any address (?lane=1 back on). */
(function () {
  "use strict";
  var d = document, R = d.documentElement;
  try { var q = location.search.match(/[?&]lane=([01])/); if (q) localStorage.setItem("ie_lane", q[1]); } catch (e) { }
  function laneOn() { try { return localStorage.getItem("ie_lane") !== "0"; } catch (e) { return true; } }
  if (/admin\.html|control-room/.test(location.pathname)) return;

  /* ambience + scrim layers are real elements: the site's "animations off" switch hides body/html pseudo-elements */
  function layers() {
    if (!d.body || d.getElementById("v99-amb")) return;
    var a = d.createElement("i"), c = d.createElement("i");
    a.id = "v99-amb"; c.id = "v99-scrim"; a.setAttribute("aria-hidden", "true"); c.setAttribute("aria-hidden", "true");
    d.body.insertBefore(c, d.body.firstChild); d.body.insertBefore(a, d.body.firstChild);
  }
  if (d.body) layers(); else d.addEventListener("DOMContentLoaded", layers);

  /* ---------- 1. dock the island group in the header ---------- */
  var hdr = null, isl = null;
  function dock() {
    if (!laneOn()) return;
    hdr = hdr || d.querySelector("header.bh, #hd, header");
    isl = d.getElementById("ie-isl");
    if (!hdr || !isl) return;
    if (isl.parentNode !== hdr) hdr.appendChild(isl);
    R.classList.add("v99-lane");
    sync();
    try { if (window.ResizeObserver && !hdr.__v99ro) { hdr.__v99ro = 1; new ResizeObserver(hh).observe(hdr); } } catch (e) { }
    hh();
  }
  function hh() { if (hdr) R.style.setProperty("--v99-hh", Math.round(hdr.getBoundingClientRect().height) + "px"); }
  function sync() {
    if (!isl) return;
    var any = false, k = isl.children;
    for (var i = 0; i < k.length; i++) if (!k[i].hidden) any = true;
    R.classList.toggle("v99-nolane", !any);
  }
  dock();
  var tries = 0, t = setInterval(function () { dock(); if (isl || ++tries > 40) { clearInterval(t); if (isl) watch(); } }, 150);
  function watch() {
    try { new MutationObserver(function () { sync(); if (isl && isl.parentNode !== hdr) dock(); }).observe(isl, { childList: true, subtree: false, attributes: true, attributeFilter: ["hidden"] }); } catch (e) { }
    d.addEventListener("DOMContentLoaded", dock);
    addEventListener("load", dock);
  }

  /* ---------- 2. island gestures ---------- */
  var press = 0, sy = null, sx = 0, held = false;
  d.addEventListener("pointerdown", function (e) {
    var m = e.target.closest && e.target.closest(".lwp-mini:not(.x)");
    if (!m) return;
    held = false; sy = e.clientY; sx = e.clientX;
    clearTimeout(press);
    press = setTimeout(function () { held = true; m.classList.add("v99-held"); try { navigator.vibrate && navigator.vibrate(12); } catch (x) { } openIsland(m); }, 420);
  }, true);
  function openIsland(m) { var ic = m.querySelector(".lwp-ic"); if (ic) ic.click(); }
  function end() { clearTimeout(press); setTimeout(function () { held = false; }, 350); var h = d.querySelector(".lwp-mini.v99-held"); if (h) setTimeout(function () { h.classList.remove("v99-held"); }, 200); sy = null; }
  d.addEventListener("pointerup", end, true);
  d.addEventListener("pointercancel", end, true);
  d.addEventListener("pointermove", function (e) {
    if (sy == null) return;
    var dy = e.clientY - sy, dx = Math.abs(e.clientX - sx);
    if (dx > 14) { clearTimeout(press); }
    if (dy > 22 && dx < 40) { /* swipe down opens the compact island */
      clearTimeout(press);
      var m = d.querySelector(".lwp-mini:not(.x)");
      sy = null;
      if (m && !held) { held = true; openIsland(m); setTimeout(function () { held = false; }, 400); }
    }
  }, true);
  /* a click that follows a long press must not toggle it shut again */
  d.addEventListener("click", function (e) {
    if (e.isTrusted && held && e.target.closest && e.target.closest(".lwp-mini")) { held = false; e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  /* ---------- 3. squad rings on the home page ---------- */
  function rings() {
    var boxes = d.querySelectorAll("#r .lu .lh");
    for (var i = 0; i < boxes.length; i++) {
      var h = boxes[i], c = h.querySelector(".cnt"); if (!c) continue;
      var m = c.textContent.match(/(\d+)\s+of\s+(\d+)/); if (!m) continue;
      var tot = +m[2], p = tot ? Math.round(+m[1] / tot * 100) : 0, rg = h.querySelector(".v99-ring");
      if (!rg) { rg = d.createElement("span"); rg.className = "v99-ring"; rg.setAttribute("aria-hidden", "true"); rg.innerHTML = "<i></i>"; var f = h.firstChild; if (f) f.insertBefore(rg, f.firstChild); }
      var tx = p + "%"; if (rg.style.getPropertyValue("--p") !== String(p)) rg.style.setProperty("--p", p); if (rg.firstChild.textContent !== tx) rg.firstChild.textContent = tx;
    }
  }
  function watchSquads() {
    var r = d.getElementById("r"); if (!r) return;
    rings();
    var pend = 0;
    try { new MutationObserver(function () { if (pend) return; pend = setTimeout(function () { pend = 0; rings(); }, 60); }).observe(r, { childList: true, subtree: true, characterData: true }); } catch (e) { }
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", watchSquads); else watchSquads();
})();
