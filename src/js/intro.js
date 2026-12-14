/* Indian Elite opening intro: an animated INDIAN ELITE wordmark (instead of the logo) on a floating glass slab.
   Plays once per browser session, tap or key skips it. Off for good on a device: ?intro=0 (back on: ?intro=1). */
(function () {
  var d = document.documentElement, ls, ss;
  try {
    ls = window.localStorage; ss = window.sessionStorage;
    var q = location.search;
    if (/[?&]intro=0/.test(q)) ls.setItem('ie_intro', '0');
    if (/[?&]intro=1/.test(q)) { ls.removeItem('ie_intro'); ss.removeItem('ie_intro_seen'); }
    if (ls.getItem('ie_intro') === '0' || ss.getItem('ie_intro_seen')) return;
  } catch (e) { return; }
  if (/^\/(admin|control-room)/.test(location.pathname)) return;

  var calm = false;
  try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function word(txt, cls, base) {
    var h = '<span class="ii-w ' + cls + '">';
    for (var i = 0; i < txt.length; i++) h += '<span class="ii-l" style="--i:' + (base + i) + '">' + txt.charAt(i) + '</span>';
    return h + '</span>';
  }
  var el = document.createElement('div');
  el.id = 'ie-intro';
  if (calm) el.className = 'calm';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<i class="ii-orb ii-o1"></i><i class="ii-orb ii-o2"></i>' +
    '<div class="ii-card"><div class="ii-mark">' + word('INDIAN', 'ii-a', 0) + word('ELITE', 'ii-b', 6) + '</div>' +
    '<div class="ii-flag"><i></i><i></i><i></i></div></div>';
  d.appendChild(el);
  d.classList.add('ie-intro-on');

  var gone = false;
  function end() {
    if (gone) return; gone = true;
    /* only now counts as seen: the site may reload itself once on a new release, and then the intro must play again */
    try { sessionStorage.setItem('ie_intro_seen', '1'); } catch (e) {}
    el.classList.add('out');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); d.classList.remove('ie-intro-on'); }, 650);
  }
  el.addEventListener('click', end);
  window.addEventListener('keydown', end, { once: true });
  /* count the show time from the first painted frame, so a slow network never eats the animation */
  var started = false;
  function start() { if (started) return; started = true; setTimeout(end, calm ? 1000 : 2900); }
  requestAnimationFrame(function () { requestAnimationFrame(start); });
  setTimeout(function () { start(); }, 9000);
})();
