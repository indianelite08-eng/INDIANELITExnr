/* Indian Elite - release watcher. Each build writes /version.json and stamps the same id into every page (<meta name="ie-v">)
   and into sw.js. If this open page is older than the live site, a small "Reload" bar appears; nothing reloads by itself,
   so music and forms are never interrupted. Checks: shortly after load, when the tab becomes visible, and every 5 minutes. */
(function () {
  "use strict";
  var m = document.querySelector('meta[name="ie-v"]');
  if (!m || !m.content) return;
  var cur = m.content, shown = false, last = 0;

  function announce() {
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
      .then(function (j) { if (j && j.v && j.v !== cur) announce(); })
      .catch(function () {});
    try { if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }); } catch (e) {}
  }

  window.ieFresh = { check: check, version: cur };
  setTimeout(check, 4000);
  setInterval(check, 300000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) check(); });
})();
