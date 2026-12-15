/* Indian Elite v87 - LastWave-inspired motion layer (public pages).
   1. Liquid glass selector: a glass pill glides (and squishes) between tabs; drag the active tab to flick to another.
   2. Hover glass in the main nav: a pill follows the item under the pointer.
   3. Wavy scroll progress: a sine-wave line fills as you scroll, ripples while moving, relaxes flat when still.
   4. Rotating artwork background: the team logo, blurred, drifting slowly behind the page.
   5. Smooth motion: spring easing, press squish, staggered page entry (styles in lastwave.css).
   Off switch: add ?lw=0 to any address (back on with ?lw=1). Honours the site's Motion setting and the system "reduce motion". */
(function () {
  "use strict";
  var d = document, R = d.documentElement, K = "ie_lw";

  /* ---- on / off (per device) ---- */
  try {
    var q = location.search.match(/[?&]lw=([01])/);
    if (q) localStorage.setItem(K, q[1]);
    if (localStorage.getItem(K) === "0") { R.classList.add("lw-off"); return; }
  } catch (e) {}

  function reduced() {
    var m = R.getAttribute("data-motion");
    if (R.classList.contains("noanim")) return true; // the site's own "animations off" switch (also set on low-end devices)
    return m === "reduce" || (m !== "full" && matchMedia("(prefers-reduced-motion:reduce)").matches);
  }
  function syncMotion() { R.classList.toggle("lw-motion", !reduced()); }
  syncMotion();
  try { new MutationObserver(syncMotion).observe(R, { attributes: true, attributeFilter: ["data-motion", "class"] }); } catch (e) {}

  var HOME = !!d.getElementById("hd");
  R.classList.add(HOME ? "lw-home" : "lw-inner");

  /* ============ 1. liquid glass selector ============ */
  var TAB_SEL = ".tabs,.trt,.ie-sqtabs", HOV_SEL = ".ie-nav,.pn";

  function active(box) {
    return box.querySelector(":scope>button.on,:scope>button.act,:scope>a.on,:scope>[aria-selected=\"true\"]");
  }

  function setupTabs(box) {
    if (box.__lw) return;
    var pill = d.createElement("i");
    pill.className = "lw-pill";
    pill.setAttribute("aria-hidden", "true");
    box.__lw = { pill: pill, x: null, first: true, drag: null };
    box.classList.add("lw-tabs");
    box.insertBefore(pill, box.firstChild);
    // re-place when the active button changes, or the container is re-rendered
    try {
      new MutationObserver(function (list) {
        var rerender = false, real = false;
        for (var i = 0; i < list.length; i++) {
          if (list[i].target === pill) continue;
          real = true;
          if (list[i].type === "childList") rerender = true;
        }
        if (!real) return;
        if (rerender && !box.contains(pill)) box.insertBefore(pill, box.firstChild);
        place(box);
      }).observe(box, { attributes: true, attributeFilter: ["class", "aria-selected"], subtree: true, childList: true });
    } catch (e) {}
    try { new ResizeObserver(function () { place(box, true); }).observe(box); } catch (e) {}
    box.addEventListener("pointerdown", function (e) { dragStart(box, e); });
    place(box, true);
  }

  function place(box, instant) {
    var st = box.__lw; if (!st) return;
    if (st.drag && st.drag.moved) return;
    var on = active(box), p = st.pill;
    if (!on || !on.offsetWidth) { p.style.opacity = "0"; return; }
    var x = on.offsetLeft, y = on.offsetTop, w = on.offsetWidth, h = on.offsetHeight;
    p.style.opacity = "1";
    try { p.style.borderRadius = getComputedStyle(on).borderRadius; } catch (e) {}
    if (instant || st.first || !R.classList.contains("lw-motion")) {
      p.style.transition = "none";
      p.style.width = w + "px"; p.style.height = h + "px";
      p.style.transform = "translate(" + x + "px," + y + "px)";
      p.offsetWidth; // flush
      p.style.transition = "";
      st.first = false; st.x = x;
      return;
    }
    if (st.x === x && p.style.width === w + "px") return;
    // squish while travelling: stretch along the move, then settle with the spring in CSS
    var dist = Math.abs(x - (st.x == null ? x : st.x));
    p.classList.add("sq");
    p.style.setProperty("--lw-str", (1 + Math.min(dist / 600, .22)).toFixed(3));
    p.style.width = w + "px"; p.style.height = h + "px";
    p.style.transform = "translate(" + x + "px," + y + "px)";
    st.x = x;
    clearTimeout(st.t);
    st.t = setTimeout(function () { p.classList.remove("sq"); }, 190);
    // keep the active tab in view in scrollable rows (phone)
    try { if (box.scrollWidth > box.clientWidth) on.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); } catch (e) {}
  }

  /* drag the glass: press the active tab, slide, release over another tab to switch */
  var SUPPRESS = 0;
  d.addEventListener("click", function (e) {
    if (SUPPRESS && Date.now() - SUPPRESS < 350) { e.stopPropagation(); e.preventDefault(); SUPPRESS = 0; }
  }, true);

  function dragStart(box, e) {
    if (e.button > 0 || !R.classList.contains("lw-motion")) return;
    var on = active(box), st = box.__lw;
    if (!on || !on.contains(e.target)) return;
    st.drag = { id: e.pointerId, x0: e.clientX, moved: false, w: on.offsetWidth, left0: on.offsetLeft };
    function move(ev) {
      var g = st.drag; if (!g || ev.pointerId !== g.id) return;
      var dx = ev.clientX - g.x0;
      if (!g.moved && Math.abs(dx) < 8) return;
      if (!g.moved) { g.moved = true; st.pill.style.transition = "none"; st.pill.classList.add("drag"); try { box.setPointerCapture(g.id); } catch (er) {} }
      var maxX = box.scrollWidth - g.w, nx = Math.max(0, Math.min(maxX, g.left0 + dx));
      var on2 = active(box);
      st.pill.style.transform = "translate(" + nx + "px," + (on2 ? on2.offsetTop : 0) + "px) scale(" + (1 + Math.min(Math.abs(dx) / 500, .12)) + "," + (1 - Math.min(Math.abs(dx) / 900, .08)) + ")";
    }
    function end(ev) {
      var g = st.drag; if (!g || (ev && ev.pointerId !== g.id)) return;
      removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end);
      st.drag = null;
      if (!g.moved) return;
      try { box.releasePointerCapture(g.id); } catch (er) {}
      st.pill.classList.remove("drag"); st.pill.style.transition = "";
      // pick the tab whose centre is nearest the pill centre
      var pr = st.pill.getBoundingClientRect(), c = pr.left + pr.width / 2, best = null, bd = 1e9;
      [].slice.call(box.children).forEach(function (b) {
        if (b === st.pill || b.tagName !== "BUTTON" && b.tagName !== "A") return;
        var r = b.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 2 - c);
        if (dd < bd) { bd = dd; best = b; }
      });
      if (best && best !== active(box)) best.click(); else place(box);
      SUPPRESS = Date.now(); // swallow the click the browser fires after the drag ends
    }
    addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end);
  }

  /* ============ 2. hover glass in nav rows ============ */
  function setupHover(nav) {
    if (nav.__lwh) return;
    var pill = d.createElement("i");
    pill.className = "lw-hov"; pill.setAttribute("aria-hidden", "true");
    nav.__lwh = pill; nav.classList.add("lw-hovnav");
    nav.insertBefore(pill, nav.firstChild);
    function go(el) {
      if (!el || !R.classList.contains("lw-motion")) return hide();
      var nr = nav.getBoundingClientRect(), r = el.getBoundingClientRect();
      pill.style.width = r.width + "px"; pill.style.height = r.height + "px";
      pill.style.transform = "translate(" + (r.left - nr.left) + "px," + (r.top - nr.top) + "px)";
      pill.classList.add("on");
    }
    function hide() { pill.classList.remove("on"); }
    function item(t) { return t.closest && t.closest("a,button") && nav.contains(t.closest("a,button")) ? t.closest("a,button") : null; }
    nav.addEventListener("pointerover", function (e) { var it = item(e.target); if (it && !it.classList.contains("ie-reg")) go(it); });
    nav.addEventListener("pointerleave", hide);
    nav.addEventListener("focusin", function (e) { var it = item(e.target); if (it && !it.closest(".ie-dd-p")) go(it); });
    nav.addEventListener("focusout", hide);
  }

  /* ============ 3. wavy scroll progress ============ */
  var cv, cx, W = 0, H = 14, DPR = 1, amp = 0, ampT = 0, phase = 0, prog = 0, shown = 0, raf = 0, lastScroll = 0, colA = "#e0552f", colB = "#f08a5e";
  function readColors() {
    try {
      var cs = getComputedStyle(R);
      colA = (cs.getPropertyValue("--ac") || colA).trim() || colA;
      colB = (cs.getPropertyValue("--ac2") || colB).trim() || colB;
    } catch (e) {}
  }
  function sizeCanvas() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cv.style.width = W + "px"; cv.style.height = H + "px";
    draw();
  }
  function scrollFrac() {
    var m = Math.max(1, (d.documentElement.scrollHeight || 1) - innerHeight);
    return Math.max(0, Math.min(1, (window.pageYOffset || d.documentElement.scrollTop || 0) / m));
  }
  function draw() {
    if (!cx) return;
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cx.clearRect(0, 0, W, H);
    var mid = 5, endX = Math.max(0, Math.min(W, shown * W));
    // track (flat, faint)
    cx.lineCap = "round"; cx.lineWidth = 2;
    cx.strokeStyle = "rgba(255,255,255,.10)";
    cx.beginPath(); cx.moveTo(endX, mid); cx.lineTo(W, mid); cx.stroke();
    if (endX < 1) return;
    // filled part: sine wave whose amplitude eases with scroll speed
    var g = cx.createLinearGradient(0, 0, Math.max(endX, 1), 0);
    g.addColorStop(0, colA); g.addColorStop(1, colB);
    cx.strokeStyle = g; cx.lineWidth = 3;
    cx.beginPath();
    var wl = 26, k = 2 * Math.PI / wl, step = 3;
    for (var x = 0; x <= endX; x += step) {
      var fade = Math.min(1, x / 24, (endX - x) / 24 + .35); // calm at both ends, like Material wavy progress
      var y = mid + Math.sin(x * k - phase) * amp * Math.max(0, Math.min(1, fade));
      if (x === 0) cx.moveTo(x, y); else cx.lineTo(x, y);
    }
    cx.lineTo(endX, mid + Math.sin(endX * k - phase) * amp * .35);
    cx.stroke();
    // bright head
    cx.fillStyle = colB; cx.beginPath(); cx.arc(endX, mid + Math.sin(endX * k - phase) * amp * .35, 2.6, 0, 6.283); cx.fill();
  }
  function tick(t) {
    raf = 0;
    var idle = (performance.now() - lastScroll) > 900;
    ampT = idle ? 0 : 3.2;
    amp += (ampT - amp) * .12;
    phase += .16 * (.4 + amp / 3.2);
    shown += (prog - shown) * .22;
    draw();
    if (amp > .04 || Math.abs(prog - shown) > .0006 || !idle) raf = requestAnimationFrame(tick);
    else { amp = 0; shown = prog; draw(); }
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  function onScroll() {
    prog = scrollFrac(); lastScroll = performance.now();
    if (!R.classList.contains("lw-motion")) { shown = prog; amp = 0; draw(); return; }
    kick();
  }
  function setupWave() {
    return; /* wavy top bar removed */
    if (d.getElementById("lw-wave")) return;
    cv = d.createElement("canvas"); cv.id = "lw-wave"; cv.setAttribute("aria-hidden", "true");
    d.body.appendChild(cv); cx = cv.getContext("2d");
    readColors(); sizeCanvas();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", function () { sizeCanvas(); onScroll(); });
    addEventListener("load", function () { readColors(); onScroll(); });
    d.addEventListener("ie-accent", function () { setTimeout(function () { readColors(); draw(); }, 30); });
    onScroll();
  }

  /* ============ 4. rotating artwork background ============ */
  function setupArt() {
    if (d.getElementById("lw-art")) return;
    var box = d.createElement("div");
    box.id = "lw-art"; box.setAttribute("aria-hidden", "true");
    box.innerHTML = '<i class="a1"></i>'; // one logo only, centred
    d.body.insertBefore(box, d.body.firstChild);
  }

  /* ============ boot ============ */
  function scan(root) {
    [].slice.call((root || d).querySelectorAll(TAB_SEL)).forEach(setupTabs);
    [].slice.call((root || d).querySelectorAll(HOV_SEL)).forEach(setupHover);
  }
  function boot() {
    if (!d.body) return;
    setupArt(); setupWave(); scan();
    // tab rows and nav built later by other scripts
    var pend = 0;
    try {
      new MutationObserver(function () {
        if (pend) return;
        pend = setTimeout(function () { pend = 0; scan(); }, 60);
      }).observe(d.body, { childList: true, subtree: true });
    } catch (e) {}
    // fonts change button widths
    try { if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { [].slice.call(d.querySelectorAll(".lw-tabs")).forEach(function (b) { place(b, true); }); }); } catch (e) {}
    addEventListener("resize", function () { [].slice.call(d.querySelectorAll(".lw-tabs")).forEach(function (b) { place(b, true); }); });
    addEventListener("load", function () { scan(); });
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();

  window.ieLastWave = {
    off: function () { try { localStorage.setItem(K, "0"); } catch (e) {} location.reload(); },
    on: function () { try { localStorage.setItem(K, "1"); } catch (e) {} location.reload(); }
  };
})();
