/* Indian Elite · pre.js — loads first on every page. Records the listeners, timers and animation frames a page's scripts create,
   so the shell can switch pages without reloading (music keeps playing) and still start the next page cleanly. */
(function () {
  if (window.__iePre) return; window.__iePre = 1;
  var A = EventTarget.prototype.addEventListener, T = { ev: [], iv: {}, raf: {} };
  window.__ieTrack = T; window.__ieAdd = function (t, e, f, o) { A.call(t, e, f, o); };
  EventTarget.prototype.addEventListener = function (t, f, o) {
    if (this === document || this === window || this === document.documentElement) {
      if (document.readyState === 'complete' && window.__ieReplay && (t === 'DOMContentLoaded' || t === 'load') && typeof f === 'function') { var s = this, q = window.__ieQ = window.__ieQ || []; q.push([s, t, f]); if (!window.__ieHold) setTimeout(window.__ieFlush, 0); return; }
      T.ev.push([this, t, f, o]);
    }
    return A.call(this, t, f, o);
  };
  var SI = window.setInterval, CI = window.clearInterval;
  window.setInterval = function (f, n) { var a = [].slice.call(arguments), id = SI.apply(window, a); if (!window.__ieKeepIv) T.iv[id] = 1; return id; };
  window.clearInterval = function (id) { delete T.iv[id]; return CI.call(window, id); };
  var RF = window.requestAnimationFrame, CF = window.cancelAnimationFrame;
  window.requestAnimationFrame = function (f) { var id = RF.call(window, function (t) { delete T.raf[id]; f(t); }); T.raf[id] = 1; return id; };
  window.cancelAnimationFrame = function (id) { delete T.raf[id]; return CF.call(window, id); };
  /* teardown: remove everything the finished page registered */
  window.__ieFlush = function () { var q = window.__ieQ || []; window.__ieQ = []; q.forEach(function (x) { try { x[2].call(x[0], new Event(x[1])); } catch (e) { } }); };
  window.__ieTeardown = function () {
    var R = EventTarget.prototype.removeEventListener;
    T.ev.forEach(function (x) { try { R.call(x[0], x[1], x[2], x[3]); } catch (e) { } }); T.ev = [];
    Object.keys(T.iv).forEach(function (id) { CI.call(window, +id); }); T.iv = {};
    Object.keys(T.raf).forEach(function (id) { CF.call(window, +id); }); T.raf = {};
    Object.keys(window).forEach(function (k) { if (/^__ie/.test(k) && !/^__ie(Pre|Track|Add|Teardown|Flush|Q|Hold|Replay|KeepIv|Raf|An)$/.test(k)) { try { delete window[k]; } catch (e) { window[k] = undefined; } } });
  };
})();
