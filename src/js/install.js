/* "Install the app" button in the footer + a how-to sheet for iPhone and for browsers that do not offer the install prompt. Hidden once the app is installed. */
(function () {
  var d = document;
  function standalone() { try { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) { return false; } }
  if (standalone()) return;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function el(t, c, h) { var n = d.createElement(t); if (c) n.className = c; if (h) n.innerHTML = h; return n; }
  function sheet() {
    if (d.getElementById('ie-isheet')) return;
    var steps = ios
      ? ['Tap the <b>Share</b> button at the bottom of Safari.', 'Scroll down and tap <b>Add to Home Screen</b>.', 'Tap <b>Add</b>. Indian Elite opens full screen from your home screen.']
      : ['Open your browser menu (the <b>\u22EE</b> or <b>\u2026</b> button).', 'Tap <b>Install app</b> or <b>Add to Home screen</b>.', 'Tap <b>Install</b>. Indian Elite opens full screen from your home screen.'];
    var o = el('div', 'ie-isheet'); o.id = 'ie-isheet'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Install the Indian Elite app');
    o.innerHTML = '<div class="ie-isb"><h3>Install the Indian Elite app</h3><ol>' + steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol><button type="button" class="ie-ix">Got it</button></div>';
    function close() { if (o.parentNode) o.parentNode.removeChild(o); d.removeEventListener('keydown', key, true); }
    function key(e) { if (e.key === 'Escape') close(); }
    o.addEventListener('click', function (e) { if (e.target === o || e.target.classList.contains('ie-ix')) close(); });
    d.addEventListener('keydown', key, true); d.body.appendChild(o);
    var b = o.querySelector('.ie-ix'); if (b) b.focus();
  }
  function mk() {
    var f = d.querySelector('footer'); if (!f || d.getElementById('ie-ibtn')) return;
    var b = el('button', 'ie-ibtn', 'Install the app'); b.type = 'button'; b.id = 'ie-ibtn';
    b.addEventListener('click', function () { if (!ios && window.ieCanInstall && typeof window.ieInstall === 'function') window.ieInstall(); else sheet(); });
    f.appendChild(b);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', mk); else mk();
  addEventListener('appinstalled', function () { var b = d.getElementById('ie-ibtn'); if (b) b.remove(); });
})();
