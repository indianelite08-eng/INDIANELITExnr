/* Indian Elite v90 - premium motion layer (public pages). Plain JS, no libraries.
   Adds on top of v88 (does not replace it):
   1. Cursor spotlight (mouse only)                 5. Headline reveal: words slide up through a mask (inner pages)
   2. Cards: 3D tilt + 6px lift + glow + press       6. Count-up numbers on inner pages (squads, stats)
   3. Magnetic buttons (lerped) + shine sweep        7. Live badge ping, compact header on scroll
   4. Hero parallax (background slower than content) 8. A Motion on/off toggle (bottom-left bolt button)
   Rules kept: only transform / opacity / translate / scale are moved; will-change is set only while an element moves and removed after.
   Off: tap the bolt button, or add ?v90=0 to any address (?v90=1 turns it back on). Honours the site Motion setting and "reduce motion". */
(function () {
  "use strict";
  var d = document, R = d.documentElement, K = "ie_v90";

  try { var q = location.search.match(/[?&]v90=([01])/); if (q) localStorage.setItem(K, q[1]); } catch (e) {}
  function pref() { try { return localStorage.getItem(K) !== "0"; } catch (e) { return true; } }
  function sysReduced() {
    var m = R.getAttribute("data-motion");
    if (R.classList.contains("noanim")) return true;
    return m === "reduce" || (m !== "full" && matchMedia("(prefers-reduced-motion:reduce)").matches);
  }
  function on() { return R.classList.contains("v90"); }
  function lite() { return R.classList.contains("ie-lite"); }
  var FINE = matchMedia("(hover:hover) and (pointer:fine)");
  var HOME = !!d.getElementById("hd");
  var tg = null;
  var raf = 0, mx = -1, my = -1, spot = null, spX = 0, spY = 0, spShown = false;
  var tilts = [], tcur = null, mags = [], mcur = null, pressed = false;
  var PX = [], pxDirty = true, pxOn = false;

  function sync() {
    var s = pref() && !sysReduced();
    R.classList.toggle("v90", s);
    if (!s) reset();
    if (tg) {
      var blocked = sysReduced();
      tg.setAttribute("aria-pressed", s ? "true" : "false");
      tg.disabled = blocked;
      tg.title = blocked ? "Motion is off in your device or site settings" : (s ? "Motion effects: on (tap to turn off)" : "Motion effects: off (tap to turn on)");
      tg.classList.toggle("off", !s);
    }
  }
  try { new MutationObserver(sync).observe(R, { attributes: true, attributeFilter: ["data-motion", "class"] }); } catch (e) {}
  sync();

  /* ---------------- shared animation loop ---------------- */
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }

  function tick() {
    raf = 0;
    var busy = false, i;
    /* spotlight */
    if (spot && spShown) {
      var dx = mx - spX, dy = my - spY;
      spX += dx * .16; spY += dy * .16;
      spot.style.transform = "translate3d(" + spX.toFixed(1) + "px," + spY.toFixed(1) + "px,0)";
      if (Math.abs(dx) > .4 || Math.abs(dy) > .4) busy = true;
    }
    /* card tilt (lerped) */
    for (i = tilts.length - 1; i >= 0; i--) {
      var t = tilts[i];
      t.rx += (t.trx - t.rx) * .14; t.ry += (t.try_ - t.ry) * .14;
      t.l += (t.tl - t.l) * .16; t.p += (t.tp - t.p) * .3;
      var near = Math.abs(t.rx - t.trx) + Math.abs(t.ry - t.try_) + Math.abs(t.l - t.tl) + Math.abs(t.p - t.tp);
      if (!t.on && near < .02) {
        t.el.style.transform = ""; t.el.style.willChange = ""; t.el.classList.remove("v90-t");
        tilts.splice(i, 1); continue;
      }
      t.el.style.transform = "perspective(900px) translate3d(0," + t.l.toFixed(2) + "px,0) rotateX(" + t.rx.toFixed(2) + "deg) rotateY(" + t.ry.toFixed(2) + "deg) scale(" + (1 - t.p * .018).toFixed(4) + ")";
      busy = true;
    }
    /* magnetic buttons (lerped, via the translate property so they never fight press-scale) */
    for (i = mags.length - 1; i >= 0; i--) {
      var m = mags[i];
      m.x += (m.tx - m.x) * .2; m.y += (m.ty - m.y) * .2;
      if (!m.on && Math.abs(m.x) + Math.abs(m.y) < .05) {
        m.el.style.translate = ""; m.el.style.willChange = "";
        mags.splice(i, 1); continue;
      }
      m.el.style.translate = m.x.toFixed(2) + "px " + m.y.toFixed(2) + "px";
      busy = true;
    }
    /* parallax */
    if (pxDirty) { pxDirty = false; parallax(); }
    if (busy) kick();
  }

  function reset() {
    var i;
    for (i = 0; i < tilts.length; i++) { tilts[i].on = false; tilts[i].trx = tilts[i].try_ = tilts[i].tl = tilts[i].tp = 0; tilts[i].el.classList.remove("v90-g"); }
    for (i = 0; i < mags.length; i++) { mags[i].on = false; mags[i].tx = mags[i].ty = 0; }
    tcur = mcur = null; spShown = false;
    if (spot) spot.classList.remove("on");
    pxDirty = true; kick();
  }

  /* ---------------- 1. spotlight, 2. tilt, 3. magnet ---------------- */
  var TSEL = ".card,.tile,.pc,.gp-card,[data-tilt]";
  var MSEL = ".btn:not(.mg),.cta,.ie-reg";

  function okCard(el) {
    var w = el.offsetWidth, h = el.offsetHeight;
    if (w < 120 || w > 780 || h < 70 || h > 620) return false;
    if (el.closest("#nl,.ie-dd,.ie-modal,dialog,.lw-tabs,#mx")) return false;
    if (el.querySelector("input,textarea,select,video,iframe")) return false;
    return true;
  }
  function findT(el) { for (var i = 0; i < tilts.length; i++) if (tilts[i].el === el) return tilts[i]; return null; }
  function findM(el) { for (var i = 0; i < mags.length; i++) if (mags[i].el === el) return mags[i]; return null; }

  function relTilt() {
    if (!tcur) return;
    var t = findT(tcur);
    if (t) { t.on = false; t.trx = t.try_ = t.tl = t.tp = 0; tcur.classList.remove("v90-g"); }
    tcur = null;
  }
  function relMag() {
    if (!mcur) return;
    var m = findM(mcur);
    if (m) { m.on = false; m.tx = m.ty = 0; }
    mcur = null;
  }

  function hoverCard(target) {
    var el = target.closest(TSEL);
    if (el && !okCard(el)) el = null;
    if (el !== tcur) {
      relTilt();
      if (el) {
        var t = findT(el);
        if (!t) {
          t = { el: el, rx: 0, ry: 0, trx: 0, try_: 0, l: 0, tl: 0, p: 0, tp: 0, on: true, r: null };
          tilts.push(t); el.classList.add("v90-t"); el.style.willChange = "transform";
        }
        t.on = true; t.tl = -6; t.r = el.getBoundingClientRect();
        el.classList.add("v90-g");
        tcur = el;
      }
    }
    if (tcur) {
      var tt = findT(tcur);
      if (tt) {
        if (!tt.r) tt.r = tcur.getBoundingClientRect();
        var nx = (mx - tt.r.left) / tt.r.width - .5, ny = (my - tt.r.top) / tt.r.height - .5;
        nx = Math.max(-.5, Math.min(.5, nx)); ny = Math.max(-.5, Math.min(.5, ny));
        tt.try_ = nx * 8; tt.trx = -ny * 8;
      }
    }
  }

  function hoverMag(target) {
    var el = target.closest(MSEL);
    if (el && (el.disabled || el.closest("#nl,.lw-tabs,.ie-dd"))) el = null;
    if (el !== mcur) {
      relMag();
      if (el) {
        var m = findM(el);
        if (!m) { m = { el: el, x: 0, y: 0, tx: 0, ty: 0, on: true }; mags.push(m); el.style.willChange = "translate"; }
        m.on = true; mcur = el;
      }
    }
    if (mcur) {
      var mm = findM(mcur), r = mcur.getBoundingClientRect();
      // r includes the current offset, so measure from the un-shifted centre
      var cx = r.left + r.width / 2 - mm.x, cy = r.top + r.height / 2 - mm.y;
      mm.tx = Math.max(-9, Math.min(9, (mx - cx) * .26));
      mm.ty = Math.max(-7, Math.min(7, (my - cy) * .26));
    }
  }

  function setupSpot() {
    if (spot || !d.body) return;
    spot = d.createElement("div"); spot.id = "v90-spot"; spot.setAttribute("aria-hidden", "true");
    d.body.appendChild(spot);
  }

  d.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || !on() || !FINE.matches || lite()) return;
    mx = e.clientX; my = e.clientY;
    if (!spShown) { setupSpot(); spShown = true; spX = mx; spY = my; if (spot) spot.classList.add("on"); }
    var t = e.target;
    if (t && t.closest) { hoverCard(t); hoverMag(t); }
    kick();
  }, { passive: true });
  d.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse" && tcur && tcur.contains(e.target)) { var t = findT(tcur); if (t) { t.tp = 1; kick(); } }
  }, { passive: true });
  function up() { if (tcur) { var t = findT(tcur); if (t) { t.tp = 0; kick(); } } }
  d.addEventListener("pointerup", up, { passive: true });
  d.addEventListener("pointercancel", up, { passive: true });
  R.addEventListener("mouseleave", function () { relTilt(); relMag(); spShown = false; if (spot) spot.classList.remove("on"); kick(); });
  addEventListener("scroll", function () { for (var i = 0; i < tilts.length; i++) tilts[i].r = null; }, { passive: true });

  /* button shine sweep: one small element per button, played on hover / focus / tap (home buttons already have their own shine) */
  function arm(b) {
    if (b.__sh || (HOME && b.closest("#a,section"))) return;
    b.__sh = 1; b.classList.add("v90-hs");
    var s = d.createElement("i"); s.className = "v90-sh"; s.setAttribute("aria-hidden", "true"); b.appendChild(s);
  }
  d.addEventListener("pointerover", function (e) { if (!on()) return; var b = e.target.closest && e.target.closest(".btn,.cta,.ie-reg"); if (b) arm(b); }, { passive: true });
  d.addEventListener("focusin", function (e) { if (!on()) return; var b = e.target.closest && e.target.closest(".btn,.cta,.ie-reg"); if (b) arm(b); });
  d.addEventListener("pointerdown", function (e) {
    if (!on()) return;
    var b = e.target.closest && e.target.closest(".btn,.cta,.ie-reg");
    if (!b) return;
    arm(b); b.classList.remove("v90-go"); void b.offsetWidth; b.classList.add("v90-go");
    clearTimeout(b.__gt); b.__gt = setTimeout(function () { b.classList.remove("v90-go"); }, 700);
  }, { passive: true });

  /* ---------------- 4. hero parallax ---------------- */
  var PXDEF = [["#a .aur", .3], ["#a .hgrid", .2], ["#a .hv", .06], [".hero>svg", .1]];
  function scanPx() {
    PX = [];
    PXDEF.forEach(function (p) { var el = d.querySelector(p[0]); if (el) PX.push({ el: el, f: p[1] }); });
  }
  function parallax() {
    if (!PX.length) return;
    var y = window.pageYOffset || 0, go = on() && !lite() && y < innerHeight * 1.5;
    if (go) {
      for (var i = 0; i < PX.length; i++) { PX[i].el.style.translate = "0 " + (y * PX[i].f).toFixed(1) + "px"; }
      pxOn = true;
    } else if (pxOn) {
      for (var j = 0; j < PX.length; j++) PX[j].el.style.translate = "";
      pxOn = false;
    }
  }

  /* ---------------- 7. compact header on scroll ---------------- */
  var sc = false;
  function onScroll() {
    var s = (window.pageYOffset || 0) > 48;
    if (s !== sc) { sc = s; R.classList.toggle("v90-sc", s); }
    pxDirty = true; kick();
  }
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- 5. headline reveal (inner pages) ---------------- */
  function splitHeads() {
    if (HOME || !on()) return;
    [].slice.call(d.querySelectorAll("main h1")).forEach(function (h) {
      if (h.__v90 || h.children.length || h.closest(".ln")) return;
      var txt = (h.textContent || "").trim();
      if (!txt || txt.length > 70) return;
      try { var cs = getComputedStyle(h); if ((cs.webkitBackgroundClip || cs.backgroundClip) === "text") return; } catch (e) {}
      h.__v90 = 1;
      h.setAttribute("aria-label", txt);
      h.textContent = "";
      txt.split(/\s+/).forEach(function (w, i, a) {
        var o = d.createElement("span"), n = d.createElement("span");
        o.className = "v90-w"; o.setAttribute("aria-hidden", "true");
        n.textContent = w; n.style.setProperty("--i", i);
        o.appendChild(n); h.appendChild(o);
        if (i < a.length - 1) h.appendChild(d.createTextNode(" "));
      });
    });
  }

  /* ---------------- 6. count-up on inner pages ---------------- */
  function cuRun(el) {
    if (el.__busy || !on()) return;
    var t = (el.textContent || "").trim();
    if (!/^\d[\d,]*$/.test(t) || el.__done === t) return;
    var n = parseInt(t.replace(/,/g, ""), 10);
    if (!isFinite(n) || n < 1) { el.__done = t; return; }
    var from = el.__v || 0, cm = t.indexOf(",") > -1, t0 = performance.now(), D = 700;
    el.__done = t; el.__busy = 1;
    (function step(now) {
      var p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 4), v = Math.round(from + (n - from) * e);
      el.textContent = cm ? v.toLocaleString("en-IN") : String(v);
      if (p < 1) requestAnimationFrame(step); else { el.textContent = t; el.__v = n; el.__busy = 0; }
    })(t0);
  }
  function cuScan(root) {
    [].slice.call((root || d).querySelectorAll(".st b,[data-cu]")).forEach(function (el) {
      if (el.__cu) return; el.__cu = 1;
      try { new MutationObserver(function () { cuRun(el); }).observe(el, { childList: true, characterData: true, subtree: true }); } catch (e) {}
      cuRun(el);
    });
  }

  /* ---------------- 7b. live badge ping ---------------- */
  function pingScan() {
    [].slice.call(d.querySelectorAll(".live,.stb,[data-live]")).forEach(function (el) {
      if (el.__ping || el.hidden) return;
      var w = el.offsetWidth, h = el.offsetHeight;
      if (!w || w > 220 || h > 60) return;
      el.__ping = 1; el.classList.add("v90-lv");
      var i = d.createElement("i"); i.className = "v90-ping"; i.setAttribute("aria-hidden", "true"); el.appendChild(i);
    });
  }

  /* ---------------- 8. toggle button ---------------- */
  function mkToggle() {
    if (tg || !d.body) return;
    tg = d.createElement("button"); tg.id = "v90-tg"; tg.type = "button";
    tg.setAttribute("aria-label", "Motion effects on or off");
    tg.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 4.5 13.5H11L10 22l9-12h-6.5z"/></svg>';
    tg.addEventListener("click", function () {
      try { localStorage.setItem(K, pref() ? "0" : "1"); } catch (e) {}
      sync();
      if (on()) { splitHeads(); cuScan(); pingScan(); }
      var t = d.getElementById("toast");
      if (t) { t.textContent = on() ? "Motion effects on" : "Motion effects off"; t.classList.add("on"); clearTimeout(t.__v); t.__v = setTimeout(function () { t.classList.remove("on"); }, 1600); }
    });
    /* v91: the round motion button is no longer shown (it was a floating button); ?v90=0 / ?v90=1 still switch the layer */
    sync();
  }

  /* ---------------- boot ---------------- */
  function boot() {
    if (!d.body) return;
    mkToggle(); scanPx(); splitHeads(); cuScan(); pingScan(); onScroll();
    var pend = 0;
    try {
      new MutationObserver(function () {
        if (pend) return;
        pend = setTimeout(function () { pend = 0; if (!PX.length) scanPx(); cuScan(); pingScan(); }, 120);
      }).observe(d.body, { childList: true, subtree: true });
    } catch (e) {}
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
  d.addEventListener("visibilitychange", function () { if (d.hidden) reset(); });
})();

/* page-load fade: cards, buttons and chips fade only; other content also slides up */
(function(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var still="button,.btn,.card,[class*=chip],[class*=card],.jc,.fc";
  (function walk(el){[].forEach.call(el.children,function(c){
    if(c.matches("script,style,template,header,nav,dialog,[hidden],[aria-hidden=true]"))return;
    var p=getComputedStyle(c).position;if(p==="fixed"||p==="sticky")return;
    if(c.matches(still))c.classList.add("ie-fade");
    else if(c.querySelector(still+",header,nav"))walk(c);
    else c.classList.add("ie-rise");
  })})(document.body);
  document.addEventListener("animationend",function(e){if(/^ie-(rise|fade)$/.test(e.animationName))e.target.classList.remove("ie-rise","ie-fade")});
})();
