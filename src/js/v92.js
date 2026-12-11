/* Indian Elite v92 - refined motion layer (public pages). Plain JS, no libraries.
   Pairs with css/v92.css. Everything is gated on html.v92 (and the Control Room "Animations, one by one" switches):
   1. Scroll reveals: headings, paragraphs and cards rise 20px + fade, once, via IntersectionObserver.
      Elements that come into view together are staggered 80ms apart (max 6 steps). No re-animation on scroll back.
   2. Header: html.v92-hs is set after 50px of scroll; the CSS fades in a blurred glass layer (opacity only).
   3. Hero: html.v92-hero-off pauses the floating decorations while the hero is off screen.
   Only transform / translate / opacity are ever animated, so layout never shifts (CLS stays 0).
   Off: ?v92=0 in any address (?v92=1 turns it back on). Honours reduce-motion, the site Motion setting and the Control Room switches. */
(function () {
  "use strict";
  var d = document, R = d.documentElement, K = "ie_v92";

  try { var q = location.search.match(/[?&]v92=([01])/); if (q) localStorage.setItem(K, q[1]); } catch (e) {}
  function pref() { try { return localStorage.getItem(K) !== "0"; } catch (e) { return true; } }
  function has(c) { return R.classList.contains(c); }
  /* the OS "reduce motion" setting is read straight from CSS (v92.css .v92-probe), because the site patches matchMedia */
  var probe = null;
  function osReduced() {
    try {
      if (!probe) { probe = d.createElement("i"); probe.className = "v92-probe"; probe.setAttribute("aria-hidden", "true"); (d.body || R).appendChild(probe); }
      return getComputedStyle(probe).width === "1px";
    } catch (e) { return false; }
  }
  function reduced() {
    if (has("noanim") || R.getAttribute("data-motion") === "reduce") return true;
    return osReduced();
  }

  var io = null, mo = null, hs = false, tick = 0, heroIO = null;
  var STEP = 80, MAXSTEP = 6;
  /* never animate inside these (own motion, fixed UI, or already staggered by v90) */
  var SKIP = "header,footer,nav,dialog,[role=dialog],#a,#ie-isl,#nl,.v92-skip,.lwp,.mp,#mp,#v,#trp,#lvp,#out";
  var AUTO = "main h2,main .kk,main .lead,section h2,section .kk,section .lead,.card,.tile,.gp-card,.pc,.gl,.fc,.dc";

  function revealsOn() { return R.classList.contains("v92") && !has("na-rv") && !!window.IntersectionObserver; }

  /* ---------- 1. scroll reveals ---------- */
  function order(a, b) { var p = a.compareDocumentPosition(b); return p & 4 ? -1 : p & 2 ? 1 : 0; }

  function onHit(es) {
    var hit = [], i;
    for (i = 0; i < es.length; i++) if (es[i].isIntersecting) hit.push(es[i].target);
    if (!hit.length) return;
    hit.sort(order);
    for (i = 0; i < hit.length; i++) {
      var el = hit[i];
      io.unobserve(el);
      el.style.setProperty("--v92-d", Math.min(i, MAXSTEP) * STEP + "ms");
      el.classList.add("v92-in");
    }
  }

  function tag(el) {
    if (el.__v92 || !io) return;
    el.__v92 = 1;
    el.classList.add("v92-rv");
    io.observe(el);
  }

  function scan(root) {
    if (!io || !root || root.nodeType !== 1 && root.nodeType !== 9) return;
    var list = [], n = 0, i, el;
    if (root.nodeType === 1 && root.matches && (root.matches(".rv") || root.matches(AUTO))) list.push(root);
    var found = root.querySelectorAll(".rv," + AUTO);
    for (i = 0; i < found.length; i++) list.push(found[i]);
    for (i = 0; i < list.length && n < 120; i++) {
      el = list[i];
      if (el.__v92) continue;
      if (el.closest(SKIP)) continue;
      /* a plain (non-.rv) element inside an animated .rv parent rides along with the parent */
      if (!el.classList.contains("rv") && el.parentElement && el.parentElement.closest(".rv")) continue;
      tag(el); n++;
    }
  }

  function startReveals() {
    if (io || !revealsOn()) return;
    io = new IntersectionObserver(onHit, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    scan(d);
    try {
      mo = new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) {
          var a = ms[i].addedNodes;
          for (var j = 0; j < a.length; j++) if (a[j].nodeType === 1) scan(a[j]);
        }
      });
      mo.observe(d.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  function stopReveals() {
    if (io) { io.disconnect(); io = null; }
    if (mo) { mo.disconnect(); mo = null; }
    var all = d.querySelectorAll(".v92-rv");
    for (var i = 0; i < all.length; i++) { all[i].classList.remove("v92-rv", "v92-in"); all[i].__v92 = 0; }
  }

  /* make sure printing / "save as PDF" never captures hidden content */
  addEventListener("beforeprint", function () {
    var all = d.querySelectorAll(".v92-rv:not(.v92-in)");
    for (var i = 0; i < all.length; i++) all[i].classList.add("v92-in");
  });

  /* ---------- 2. header scroll state ---------- */
  function onScroll() {
    if (tick) return;
    tick = requestAnimationFrame(function () {
      tick = 0;
      var s = (window.pageYOffset || 0) > 50;
      if (s !== hs) { hs = s; R.classList.toggle("v92-hs", s); }
    });
  }
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------- 3. pause hero floats while off screen ---------- */
  function watchHero() {
    var h = d.getElementById("a");
    if (heroIO || !h || !window.IntersectionObserver) return;
    heroIO = new IntersectionObserver(function (es) {
      R.classList.toggle("v92-hero-off", !es[es.length - 1].isIntersecting);
    }, { threshold: 0 });
    heroIO.observe(h);
  }

  /* ---------- on / off ---------- */
  function sync() {
    var s = pref() && !reduced();
    if (s !== has("v92")) R.classList.toggle("v92", s);
    if (s) { startReveals(); watchHero(); onScroll(); }
    else if (io || mo) stopReveals();
  }
  try { new MutationObserver(sync).observe(R, { attributes: true, attributeFilter: ["data-motion", "class"] }); } catch (e) {}
  sync();
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", sync);
})();
