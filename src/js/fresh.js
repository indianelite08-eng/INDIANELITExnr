/* Indian Elite - release watcher. Each build writes /version.json and stamps the same id into every page (<meta name="ie-v">)
   and into sw.js. If this open page is older than the live site, a small "Reload" bar appears; nothing reloads by itself,
   so music and forms are never interrupted (v2.0: reloads by itself unless a song is playing). Checks: shortly after load, when the tab becomes visible, and every 5 minutes. */
(function () {
  "use strict";
  var m = document.querySelector('meta[name="ie-v"]');
  if (!m || !m.content) return;
  var cur = m.content, shown = false, last = 0;

  function playing() { try { var o = JSON.parse(localStorage.getItem("ie_lwp") || "{}"); return !!o.play; } catch (e) { return false; } }
  function announce(nv) {
    /* v2.0: the page reloads itself when a new version is live; if a song is playing it waits and asks instead, so music is never cut off */
    try { if (!playing() && sessionStorage.getItem("ie_rl") !== String(nv)) { sessionStorage.setItem("ie_rl", String(nv)); location.reload(); return; } } catch (e) {}
    if (shown || document.getElementById("ie-upd")) return;
    shown = true;
    var b = document.createElement("div");
    b.id = "ie-upd"; b.setAttribute("role", "status");
    var t = document.createElement("span"); t.textContent = "A new version of the site is ready.";
    var go = document.createElement("button"); go.type = "button"; go.className = "go"; go.textContent = "Reload";
    var x = document.createElement("button"); x.type = "button"; x.className = "x"; x.setAttribute("aria-label", "Dismiss"); x.textContent = "×";
    go.onclick = function () { location.reload(); };
    x.onclick = function () { b.classList.remove("on"); setTimeout(function () { b.remove(); }, 400); };
    b.appendChild(t); b.appendChild(go); b.appendChild(x);
    document.body.appendChild(b);
    requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.add("on"); }); });
  }

  function check() {
    var now = Date.now();
    if (now - last < 30000) return;
    last = now;
    fetch("/version.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.v && j.v !== cur) announce(j.v); })
      .catch(function () {});
    try { if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }); } catch (e) {}
  }

  window.ieFresh = { check: check, version: cur };
  setTimeout(check, 4000);
  setInterval(check, 300000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) check(); });
})();

/* Live content sync: anything saved in the Control Room (site_data) reaches open pages within ~20 s without a deploy.
   If the visitor is idle the page refreshes itself; if they are typing, in a form, or have a sheet open, a Refresh bar is shown instead. */
(function () {
  "use strict";
  if (/(^|\/)(admin|control-room)(\.html)?$/.test(location.pathname)) return;
  var SB = "https://zmtpzdnwzqoswwvgbdbu.supabase.co", KEY = "sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5", base = null, busy = false, bar = null;
  function latest() {
    return fetch(SB + "/rest/v1/site_data?select=updated_at&key=neq.ie_ping&order=updated_at.desc&limit=1", { cache: "no-store", headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (a) { return a && a[0] ? a[0].updated_at : null; }).catch(function () { return null; });
  }
  function typing() {
    var a = document.activeElement, t = a && a.tagName;
    if (t === "INPUT" || t === "TEXTAREA" || t === "SELECT") return true;
    var ov = document.getElementById("ov"); if (ov && !ov.hidden) return true;
    return !!document.querySelector("dialog[open], .lwp-full.on, #md.on");
  }
  function show() {
    if (bar) return; bar = document.createElement("div"); bar.id = "ie-upd"; bar.setAttribute("role", "status");
    var t = document.createElement("span"); t.textContent = "The site was just updated.";
    var go = document.createElement("button"); go.type = "button"; go.className = "go"; go.textContent = "Refresh"; go.onclick = function () { location.reload(); };
    bar.appendChild(t); bar.appendChild(go); document.body.appendChild(bar);
    requestAnimationFrame(function () { requestAnimationFrame(function () { bar.classList.add("on"); }); });
  }
  function tick() {
    if (document.hidden || busy) return; busy = true;
    latest().then(function (v) {
      busy = false; if (!v) return;
      if (base === null) { base = v; return; }
      if (v > base) { if (typing() || /(^|\/)(register|shop)(\.html)?$/.test(location.pathname)) show(); else location.reload(); }
    });
  }
  setTimeout(tick, 2500); setInterval(tick, 20000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
})();
