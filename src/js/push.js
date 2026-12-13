/* Indian Elite v1 - Room ID alerts (push notifications), visitor side. Plain JS, no libraries.
   A team that registered on this device gets a button in the status island: "Get Room ID alerts". It subscribes this browser and stores
   the subscription through the database function push_subscribe (needs the team's registration ID + last 4 digits, like the Room ID lookup).
   The button only appears when the owner has set the VAPID keys on the host (see Control Room > Notifications). Nothing happens otherwise. */
(function () {
  "use strict";
  var d = document;
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window) || /admin\.html|control-room/.test(location.pathname)) return;
  var SB = "https://zmtpzdnwzqoswwvgbdbu.supabase.co", KEY = "sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5", pub = null;
  var H = { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" };
  function mine() { try { var m = JSON.parse(localStorage.getItem("ie_reg_mine")); return m && m.id && m.w ? m : null; } catch (e) { return null; } }
  function u8(s) { var p = "=".repeat((4 - s.length % 4) % 4), b = (s + p).replace(/-/g, "+").replace(/_/g, "/"), r = atob(b), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  function getKey() {
    if (pub !== null) return Promise.resolve(pub);
    return fetch("/api/push?key=1").then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { return (pub = j && j.pub || ""); }).catch(function () { return (pub = ""); });
  }
  function on(b) { b.textContent = "Room ID alerts on ✓"; b.disabled = true; }
  function subscribe(b) {
    var m = mine(); if (!m) return;
    b.disabled = true; b.textContent = "Turning on…";
    Notification.requestPermission().then(function (p) {
      if (p !== "granted") throw new Error("denied");
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(pub) }); });
    }).then(function (sub) {
      var j = sub.toJSON();
      return fetch(SB + "/rest/v1/rpc/push_subscribe", { method: "POST", headers: H, body: JSON.stringify({ p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_id: m.id, p_wa: m.w }) }).then(function (r) { return r.ok ? r.json() : false; });
    }).then(function (ok) { if (ok === true) on(b); else { b.disabled = false; b.textContent = "Could not turn on. Try again"; } })
      .catch(function (e) { b.disabled = false; b.textContent = e && e.message === "denied" ? "Alerts blocked in browser settings" : "Could not turn on. Try again"; });
  }
  function inject() {
    var f = d.querySelector("#ie-notch .n-f"); if (!f || f.querySelector(".v1-push") || !mine()) return;
    getKey().then(function (k) {
      if (!k || f.querySelector(".v1-push")) return;
      var b = d.createElement("button"); b.type = "button"; b.className = "n-btn sm v1-push"; b.textContent = "Get Room ID alerts";
      b.addEventListener("click", function () { subscribe(b); });
      f.insertBefore(b, f.firstChild);
      navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) { if (s && Notification.permission === "granted") on(b); }).catch(function () { });
    });
  }
  var t = 0;
  function watch() {
    var g = d.getElementById("ie-notch"); if (!g) { if (++t < 60) setTimeout(watch, 200); return; }
    try { new MutationObserver(function () { inject(); }).observe(g, { childList: true, subtree: true }); } catch (e) { }
    inject();
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", watch); else watch();
})();
