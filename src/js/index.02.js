(function(){if(window.__ieAn)return;window.__ieAn=1;try{var q=location.search.match(/[?&]anim=([01])/);if(q)localStorage.setItem("ie_anim",q[1]);var a=localStorage.getItem("ie_anim");if(a===null)try{var c=JSON.parse(localStorage.getItem("ie_ctl")||"{}");a=c.anim==="off"?"0":c.anim==="on"?"1":((window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)?"0":"1")}catch(e){a="1"}/*DEFAULT comes from Control Room > Site control; falls back to off*/;var oj=0;try{oj=(JSON.parse(localStorage.getItem("ie_ctl")||"{}").animOn||{}).js}catch(e){}if(a==="0"||!oj){if(a==="0")document.documentElement.classList.add("noanim");var mm=window.matchMedia.bind(window);window.matchMedia=function(s){var r=mm(s);if(/prefers-reduced-motion/.test(s)){return{matches:!/no-preference/.test(s),media:s,onchange:null,addEventListener:function(){},removeEventListener:function(){},addListener:function(){},removeListener:function(){}}}return r}}}catch(e){}})();
;
(function(){if(window.__ieRaf)return;window.__ieRaf=1;var r=window.requestAnimationFrame.bind(window),c=window.cancelAnimationFrame.bind(window),lt=0,n=0,m={};window.requestAnimationFrame=function(cb){var id=++n;function go(){m[id]=r(function(t){if(t!==lt&&t-lt<13)return go();lt=t;delete m[id];cb(t)})}go();return id};window.cancelAnimationFrame=function(id){if(m[id]!=null){c(m[id]);delete m[id]}else c(id)}})();
;
try{if(sessionStorage.getItem("ie_spl"))document.documentElement.className+=" nospl"}catch(e){}
;
/* Indian Elite – Supabase sync (no libraries needed)
   Put this as the FIRST <script> in <head> of index.html, after filling the 2 values below.
   - Visitors: site content is loaded from the database.
   - Admin (signed in): every change saved in the admin panel is pushed to the database. */
(function () {
  var SB_URL = "https://zmtpzdnwzqoswwvgbdbu.supabase.co";   // Supabase > Project Settings > API > Project URL
  var SB_KEY = "sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5";               // same page > anon public key (safe to expose)

  // Only these keys are shared. Secrets (ie_access, ie_ak) are NEVER synced.
  var SHARED = /^ie_(tourneys|links|banner|staff|roles|streams|live|merch|spl|cfg|menu_cfg|map_.*|pl_.*)$/;

  var LS = window.localStorage, setRaw = Storage.prototype.setItem, delRaw = Storage.prototype.removeItem;
  var H = { apikey: SB_KEY, "Content-Type": "application/json" };

  function token() { try { return JSON.parse(sessionStorage.getItem("ie_admin_session") || LS.getItem("ie_sb_auth") || "null"); } catch (e) { return null; } }
  function authH() { var t = token(); var h = Object.assign({}, H); if (t) h.Authorization = "Bearer " + t.access_token; return h; }

  // ---------- Admin sign in:  ieAdminLogin("you@mail.com","password") in the browser console ----------
  window.ieAdminLogin = function (email, password) {
    return fetch(SB_URL + "/auth/v1/token?grant_type=password", { method: "POST", headers: H, body: JSON.stringify({ email: email, password: password }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.access_token) throw new Error(j.error_description || "Login failed"); setRaw.call(LS, "ie_sb_auth", JSON.stringify({ access_token: j.access_token, refresh_token: j.refresh_token, exp: Date.now() + j.expires_in * 1000 })); alert("Database admin connected."); });
  };
  function refresh() {
    var t = token(); if (!t || Date.now() < t.exp - 60000) return Promise.resolve();
    return fetch(SB_URL + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: H, body: JSON.stringify({ refresh_token: t.refresh_token }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j.access_token) setRaw.call(LS, "ie_sb_auth", JSON.stringify({ access_token: j.access_token, refresh_token: j.refresh_token, exp: Date.now() + j.expires_in * 1000 })); });
  }

  // ---------- Push changes (admin only) ----------
  Storage.prototype.setItem = function (k, v) {
    setRaw.call(this, k, v);
    if (this === LS && SHARED.test(k) && token()) {
      refresh().then(function () {
        var h = authH(); h.Prefer = "resolution=merge-duplicates";
        fetch(SB_URL + "/rest/v1/site_data", { method: "POST", headers: h, body: JSON.stringify({ key: k, value: String(v), updated_at: new Date().toISOString() }) });
      });
    }
  };
  Storage.prototype.removeItem = function (k) {
    delRaw.call(this, k);
    if (this === LS && SHARED.test(k) && token()) {
      refresh().then(function () { fetch(SB_URL + "/rest/v1/site_data?key=eq." + encodeURIComponent(k), { method: "DELETE", headers: authH() }); });
    }
  };

  // ---------- Pull content (everyone) – runs synchronously-ish before the page boots ----------
  // v74: asynchronous. The page paints at once from the built-in copy / last visit; fresh rows are applied
  // when they arrive and the page reloads at most ONCE per tab if something really changed.
  try {
    var x = new XMLHttpRequest();
    x.open("GET", SB_URL + "/rest/v1/site_data?select=key,value", true);
    x.setRequestHeader("apikey", SB_KEY);
    x.timeout = 8000;
    x.onload = function () {
      if (x.status !== 200) return;
      var rows = JSON.parse(x.responseText), changed = false;
      window.__ieDb = {};
      rows.forEach(function (r) {
        window.__ieDb[r.key] = 1;
        if (SHARED.test(r.key) && LS.getItem(r.key) !== r.value) { setRaw.call(LS, r.key, r.value); changed = true; }
      });
      if (changed) { try { if (!sessionStorage.getItem("ie_dbr")) { sessionStorage.setItem("ie_dbr", "1"); location.reload(); } } catch (e) {} }
    };
    x.send();
  } catch (e) { /* offline: site keeps working from local data */ }

  // ---------- Optional: send a registration entry ----------
  window.ieSendEntry = function (obj) {
    return fetch(SB_URL + "/rest/v1/entries", { method: "POST", headers: H, body: JSON.stringify({ payload: obj }) });
  };

  // ---------- Visitor login (Supabase Auth). Used by the sign-in page. ----------
  function saveTok(j) { setRaw.call(LS, "ie_sb_auth", JSON.stringify({ access_token: j.access_token, refresh_token: j.refresh_token, exp: Date.now() + j.expires_in * 1000 })); }
  function errMsg(j) { return j.error_description || j.msg || j.message || j.error || "Something went wrong"; }
  window.ieAuth = {
    signIn: function (email, pw) {
      return fetch(SB_URL + "/auth/v1/token?grant_type=password", { method: "POST", headers: H, body: JSON.stringify({ email: email, password: pw }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.access_token) throw new Error(/not confirmed/i.test(errMsg(j)) ? "Please confirm your email first, then sign in." : "Wrong email or password.");
          saveTok(j); var m = (j.user && j.user.user_metadata) || {}; return m.name || email.split("@")[0];
        });
    },
    signUp: function (name, email, pw) {
      return fetch(SB_URL + "/auth/v1/signup", { method: "POST", headers: H, body: JSON.stringify({ email: email, password: pw, data: { name: name } }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j.access_token) { saveTok(j); return { name: name, session: true }; }
          if (j.error || j.error_description || j.msg) throw new Error(errMsg(j));
          return { name: name, session: false };
        });
    }
  };
})();
