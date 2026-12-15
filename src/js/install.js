/* Indian Elite v3.3 - installable app. ONE place for: service worker, "Add to home screen" (Android/desktop prompt,
   iPhone step-by-step sheet), a polite home-screen banner, and every Install button on the site.
   Off switch for the banner on a device: localStorage ie_a2hs_off = 1. */
(function () {
  'use strict';
  var d = document, w = window, ua = navigator.userAgent || '';
  if (/admin\.html|control-room/.test(location.pathname)) return;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } return null; }
  var standalone = (w.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var iosOther = ios && /crios|fxios|edgios|gsa\//i.test(ua);
  var android = /android/i.test(ua);
  var deferred = null, bar = null, sheet = null;
  d.documentElement.classList.toggle('ie-standalone', standalone);

  /* service worker on every page (it used to register on the home page only, so other entry pages could not install) */
  if ('serviceWorker' in navigator) {
    var reg = function () { navigator.serviceWorker.register('/sw.js').catch(function () { }); };
    if (d.readyState === 'complete') reg(); else addEventListener('load', reg);
  }

  /* visit counter (a banner is only offered from the second visit) */
  var visits = +ls('ie_visits') || 0;
  try { if (!sessionStorage.getItem('ie_seen')) { sessionStorage.setItem('ie_seen', '1'); ls('ie_visits', String(++visits)); } } catch (e) { }

  function canOffer() { return !standalone && (!!deferred || ios); }
  function flag() { w.ieCanInstall = canOffer() ? 1 : 0; d.dispatchEvent(new Event('ie-install')); var b = d.querySelectorAll('[data-act="install"],[data-install]'); for (var i = 0; i < b.length; i++) b[i].hidden = standalone; if (standalone) killBar(); }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; flag(); schedule(); });
  addEventListener('appinstalled', function () { deferred = null; standalone = true; ls('ie_a2hs_off', '1'); killBar(); closeSheet(); flag(); toast('Installed. Open Indian Elite from your home screen.'); });
  if (ios) flag();

  function toast(t) { var el = d.getElementById('toast'); if (el) { el.textContent = t; el.classList.add('on'); setTimeout(function () { el.classList.remove('on'); }, 2600); return; } var x = d.createElement('div'); x.className = 'ie-ts'; x.textContent = t; d.body.appendChild(x); setTimeout(function () { x.remove(); }, 2600); }

  /* ---------------- the one install action ---------------- */
  w.ieInstall = function () {
    if (standalone) { toast('Already installed. You are using the app.'); return; }
    if (deferred) { var p = deferred; deferred = null; try { p.prompt(); p.userChoice.then(function (c) { if (c && c.outcome === 'accepted') ls('ie_a2hs_off', '1'); }); } catch (e) { } killBar(); flag(); return; }
    openSheet();
  };

  /* ---------------- how-to sheet (iPhone has no install prompt) ---------------- */
  function el(t, c, h) { var e = d.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  var SHARE = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var PLUS = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function steps() {
    if (ios) return (iosOther ? '<p class="ie-a2-note">Tip: on iPhone, Safari is the most reliable browser for this. If you do not see the steps below, open this page in Safari.</p>' : '') +
      '<ol class="ie-a2-steps"><li><i>' + SHARE + '</i><span>Tap the <b>Share</b> button in the browser bar.</span></li><li><i>' + PLUS + '</i><span>Scroll down and tap <b>Add to Home Screen</b>.</span></li><li><i>✓</i><span>Tap <b>Add</b>. Indian Elite opens full screen, like an app.</span></li></ol>';
    if (android) return '<ol class="ie-a2-steps"><li><i>⋮</i><span>Open the browser menu (three dots).</span></li><li><i>' + PLUS + '</i><span>Tap <b>Install app</b> or <b>Add to Home screen</b>.</span></li><li><i>✓</i><span>Confirm. Indian Elite opens full screen, like an app.</span></li></ol>';
    return '<ol class="ie-a2-steps"><li><i>⊕</i><span>In Chrome or Edge, click the <b>install</b> icon at the right end of the address bar.</span></li><li><i>✓</i><span>Confirm. Indian Elite opens in its own window.</span></li></ol>';
  }
  function openSheet() {
    if (sheet) return;
    sheet = el('div', 'ie-a2-ov'); sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Add to home screen');
    sheet.innerHTML = '<div class="ie-a2-sh"><button type="button" class="ie-a2-x" aria-label="Close">×</button><img src="/icon-192.png" alt="" width="64" height="64"><h2>Add Indian Elite to your home screen</h2><p>Room IDs, results, squads and the jersey shop, one tap away.</p>' + steps() + '<button type="button" class="ie-a2-ok">Got it</button></div>';
    d.body.appendChild(sheet);
    requestAnimationFrame(function () { sheet && sheet.classList.add('on'); });
    sheet.addEventListener('click', function (e) { if (e.target === sheet || e.target.closest('.ie-a2-x,.ie-a2-ok')) closeSheet(); });
    var ok = sheet.querySelector('.ie-a2-ok'); try { ok.focus(); } catch (e) { }
  }
  function closeSheet() { if (!sheet) return; var s = sheet; sheet = null; s.classList.remove('on'); setTimeout(function () { s.remove(); }, 260); }
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

  /* ---------------- polite banner ---------------- */
  function killBar() { if (bar) { var b = bar; bar = null; b.classList.remove('on'); setTimeout(function () { b.remove(); }, 260); } }
  function dismissed() { var t = +ls('ie_a2hs_off'); return t === 1 || (t > 1 && Date.now() - t < 14 * 864e5); }
  function showBar() {
    if (bar || standalone || !canOffer() || dismissed() || visits < 2 || d.hidden) return;
    if (d.querySelector('.ie-md,.ie-a2-ov,#cartd.on,.sheet.on')) return;
    bar = el('div', 'ie-a2-bar'); bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Install the app');
    bar.innerHTML = '<img src="/icon-192.png" alt="" width="40" height="40"><div><b>Add Indian Elite to your home screen</b><small>Full screen, faster, one tap to room IDs.</small></div><button type="button" class="ie-a2-add">' + (deferred ? 'Install' : 'How') + '</button><button type="button" class="ie-a2-no" aria-label="Not now">×</button>';
    d.body.appendChild(bar);
    requestAnimationFrame(function () { bar && bar.classList.add('on'); });
    bar.querySelector('.ie-a2-add').onclick = function () { killBar(); w.ieInstall(); };
    bar.querySelector('.ie-a2-no').onclick = function () { ls('ie_a2hs_off', String(Date.now())); killBar(); };
  }
  var timer = 0;
  function schedule() { if (timer || standalone || dismissed() || visits < 2) return; timer = setTimeout(function () { timer = 0; showBar(); }, 18000); }
  schedule();

  /* every Install button on the site: hero button, menu row, footer links */
  d.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-install]'); if (b) { e.preventDefault(); w.ieInstall(); } });
  function init() { flag(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
