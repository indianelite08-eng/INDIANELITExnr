/* Indian Elite scroll story (home page): four scenes pinned in one stage, played by scroll position.
   Numbers are read from the hero's own stat tiles, never typed here. Off for reduced motion / lite mode (scenes just stack). */
(function () {
  var d = document, s = d.getElementById('story');
  if (!s) return;
  var html = d.documentElement, stg = s.querySelector('.sty-stage');
  var scenes = [].slice.call(s.querySelectorAll('.sty-s')), N = scenes.length;
  var calm = false; try { calm = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* fill the stat tiles from the hero (founders / squads / players announced / prize pool) */
  var tiles = [].slice.call(d.querySelectorAll('#a .hm > div'));
  function tileVal(t) {
    var b = t.querySelector('b'), e = t.querySelector('[data-n]'), n = e ? e.getAttribute('data-n') : '';
    var cur = b ? b.textContent.trim().charAt(0) === '\u20B9' ? '\u20B9' : '' : '';
    return { n: n, cur: cur, label: (t.querySelector('span') || {}).textContent || '' };
  }
  function fill(host, list) {
    host.textContent = '';
    list.forEach(function (t) {
      var v = tileVal(t); if (v.n === '' || !v.label) return;
      var row = d.createElement('div'); row.className = 'sty-stat';
      var b = d.createElement('b'); b.setAttribute('data-to', v.n); b.setAttribute('data-cur', v.cur); b.textContent = v.cur + v.n;
      var sp = d.createElement('span'); sp.textContent = v.label;
      row.appendChild(b); row.appendChild(sp); host.appendChild(row);
    });
  }
  var h1 = s.querySelector('[data-stats]'), h2 = s.querySelector('[data-prize]');
  if (h1) fill(h1, tiles.slice(0, 3));
  if (h2) fill(h2, tiles.slice(3, 4));
  if (h1 && !h1.children.length) { var sc = h1.closest('.sty-s'); if (sc && sc.parentNode) { sc.parentNode.removeChild(sc); scenes = [].slice.call(s.querySelectorAll('.sty-s')); N = scenes.length; } }
  if (h2 && !h2.children.length) h2.style.display = 'none';

  /* count the numbers up once, the first time their scene shows */
  var counted = {};
  function countUp(sc, i) {
    if (counted[i]) return; counted[i] = 1;
    [].forEach.call(sc.querySelectorAll('b[data-to]'), function (b) {
      var to = parseFloat(b.getAttribute('data-to')) || 0, cur = b.getAttribute('data-cur') || '', t0 = performance.now();
      if (calm) return;
      (function tick(now) {
        var k = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - k, 3);
        b.textContent = cur + Math.round(to * e);
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }

  var lite = html.classList.contains('ie-lite');
  if (calm || lite || N < 2) return;                  /* stacked, static */
  s.classList.add('story-on'); s.style.setProperty('--n', N);

  /* side dots + bottom progress bar */
  var nav = d.createElement('div'); nav.className = 'sty-nav'; nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', 'Story scenes');
  var dots = scenes.map(function (_, i) {
    var b = d.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Scene ' + (i + 1) + ' of ' + N);
    b.addEventListener('click', function () { window.scrollTo({ top: s.getBoundingClientRect().top + window.pageYOffset + (i + 0.5) / N * (s.offsetHeight - innerHeight) + (i === 0 ? -s.offsetHeight / N * 0.4 : 0), behavior: 'smooth' }); });
    nav.appendChild(b); return b;
  });
  stg.appendChild(nav);
  var bar = d.createElement('div'); bar.className = 'sty-bar'; bar.setAttribute('aria-hidden', 'true'); bar.appendChild(d.createElement('i')); stg.appendChild(bar);

  var o1 = s.querySelector('.sty-o1'), o2 = s.querySelector('.sty-o2');
  var px = 0, py = 0, tx = 0, ty = 0, live = false, queued = false, last = -1;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function render() {
    queued = false;
    var r = s.getBoundingClientRect(), total = r.height - innerHeight;
    var p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
    var t = p * N;
    s.style.setProperty('--p', p.toFixed(4));
    var act = Math.min(N - 1, Math.floor(t));
    scenes.forEach(function (sc, i) {
      var u = t - i;                                   /* 0..1 while this scene is the current one */
      var enter = i === 0 ? 1 : clamp(u / 0.28, 0, 1);
      var exit = i === N - 1 ? 0 : clamp((u - 0.72) / 0.28, 0, 1);
      var op = enter * (1 - exit);
      var vis = u > -0.05 && u < 1.05;
      sc.classList.toggle('on', vis && op > 0.01);
      sc.classList.toggle('hit', op > 0.6);
      sc.style.opacity = op.toFixed(3);
      sc.style.transform = 'translate3d(0,' + ((1 - enter) * 70 - exit * 70).toFixed(1) + 'px,0) scale(' + (0.94 + 0.06 * (1 - (1 - enter) - exit)).toFixed(4) + ')';
      var v = sc.querySelector('.sty-logo,.sty-kit');
      if (v) {
        var k = clamp(u, 0, 1) - 0.5;
        v.style.setProperty('--ry', (k * -26 + px * 10).toFixed(2) + 'deg');
        v.style.setProperty('--rx', (6 + py * -8).toFixed(2) + 'deg');
        v.style.setProperty('--vs', (0.9 + clamp(u, 0, 1) * 0.16).toFixed(3));
        v.style.setProperty('--vy', (k * -40).toFixed(1) + 'px');
      }
      [].forEach.call(sc.querySelectorAll('.sty-stat'), function (row, j) {
        row.style.setProperty('--sx', ((1 - enter) * (j % 2 ? 40 : -40) + exit * (j % 2 ? 40 : -40)).toFixed(1) + 'px');
        row.style.setProperty('--sz', (30 - j * 14).toFixed(0));
      });
      if (op > 0.5) countUp(sc, i);
    });
    if (act !== last) { last = act; dots.forEach(function (b, i) { b.classList.toggle('on', i === act); }); }
    if (o1) o1.style.transform = 'translate3d(' + (p * 160 + px * 20).toFixed(1) + 'px,' + (p * -120).toFixed(1) + 'px,0)';
    if (o2) o2.style.transform = 'translate3d(' + (p * -140 + px * -20).toFixed(1) + 'px,' + (p * 90).toFixed(1) + 'px,0)';
  }
  function ask() { if (!queued && live) { queued = true; requestAnimationFrame(render); } }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    s.addEventListener('pointermove', function (e) {
      var r = s.getBoundingClientRect(); tx = (e.clientX / innerWidth - 0.5) * 2; ty = ((e.clientY - r.top) / innerHeight - 0.5) * 2;
      px += (tx - px) * 0.25; py += (ty - py) * 0.25; ask();
    }, { passive: true });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { live = en[0].isIntersecting; if (live) ask(); }, { rootMargin: '100px 0px' }).observe(s);
  } else { live = true; }
  render();
})();
