/* Share cards (v87): hand-sketched posters players can post on Instagram / WhatsApp status.
     ieShare.team(entry)      "We are registered" squad card
     ieShare.winners(tourney) winner poster (top 3 from the points table)
     ieShare.show(canvasMaker, fileName)  preview + download / share
   Drawn on a canvas at 1080 x 1350 and exported at 2x (2160 x 2700) by default; computers can also
   export "Ultra" (4320 x 5400). Nothing is uploaded: the picture is made on the device. */
(function () {
  if (window.ieShare) return;
  var W = 1080, H = 1350, F = '"Barlow Condensed","Arial Narrow",Impact,sans-serif', BODY = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';

  function css(v, d) { try { return (getComputedStyle(document.documentElement).getPropertyValue(v) || '').trim() || d } catch (e) { return d } }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  function loadImg(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i) }; i.onerror = function () { ok(null) }; i.src = src }) }
  function fonts() { try { return Promise.all([document.fonts.load('800 100px "Barlow Condensed"'), document.fonts.load('600 40px "Barlow Condensed"')]).catch(function () { }) } catch (e) { return Promise.resolve() } }

  /* ---- pencil-like drawing helpers (wobbly double strokes) ---- */
  function Pen(ctx, seed, color) {
    var r = rng(seed);
    this.line = function (x1, y1, x2, y2, w, j) {
      j = j == null ? 3 : j; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineWidth = w || 3;
      for (var k = 0; k < 2; k++) {
        ctx.globalAlpha = k ? .45 : .9; ctx.beginPath(); ctx.moveTo(x1 + (r() - .5) * j, y1 + (r() - .5) * j);
        var mx = (x1 + x2) / 2 + (r() - .5) * j * 2, my = (y1 + y2) / 2 + (r() - .5) * j * 2;
        ctx.quadraticCurveTo(mx, my, x2 + (r() - .5) * j, y2 + (r() - .5) * j); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    this.rect = function (x, y, w, h, lw, j) { this.line(x, y, x + w, y, lw, j); this.line(x + w, y, x + w, y + h, lw, j); this.line(x + w, y + h, x, y + h, lw, j); this.line(x, y + h, x, y, lw, j) };
    this.circle = function (cx, cy, rad, lw, j) {
      j = j == null ? 4 : j; ctx.strokeStyle = color; ctx.lineWidth = lw || 3; ctx.lineCap = 'round';
      for (var k = 0; k < 2; k++) { ctx.globalAlpha = k ? .45 : .9; ctx.beginPath(); var a0 = r() * 6.28; for (var a = 0; a <= 6.5; a += .2) { var rr = rad + (r() - .5) * j, x = cx + Math.cos(a0 + a) * rr, y = cy + Math.sin(a0 + a) * rr; a ? ctx.lineTo(x, y) : ctx.moveTo(x, y) } ctx.stroke() }
      ctx.globalAlpha = 1;
    };
    this.scribble = function (x1, x2, y, lw) { for (var i = 0; i < 3; i++) this.line(x1 + r() * 14, y + i * 7 + (r() - .5) * 4, x2 - r() * 14, y + i * 7 + (r() - .5) * 4 - 2, lw || 4, 4) };
    this.cross = function (cx, cy, s, lw) { this.circle(cx, cy, s, lw); this.circle(cx, cy, s * .45, lw * .8, 2); this.line(cx - s * 1.4, cy, cx - s * .6, cy, lw); this.line(cx + s * .6, cy, cx + s * 1.4, cy, lw); this.line(cx, cy - s * 1.4, cx, cy - s * .6, lw); this.line(cx, cy + s * .6, cx, cy + s * 1.4, lw) };
    this.star = function (cx, cy, s, lw) { for (var i = 0; i < 4; i++) { var a = i * Math.PI / 4; this.line(cx - Math.cos(a) * s, cy - Math.sin(a) * s, cx + Math.cos(a) * s, cy + Math.sin(a) * s, lw, 1.5) } };
    this.trophy = function (cx, top, s, lw) {
      var w = 150 * s, h = 170 * s; this.line(cx - w, top, cx + w, top, lw); this.line(cx - w, top, cx - w * .8, top + h, lw); this.line(cx + w, top, cx + w * .8, top + h, lw);
      this.line(cx - w * .8, top + h, cx - w * .3, top + h + 40 * s, lw); this.line(cx + w * .8, top + h, cx + w * .3, top + h + 40 * s, lw);
      this.line(cx - 22 * s, top + h + 40 * s, cx - 22 * s, top + h + 120 * s, lw); this.line(cx + 22 * s, top + h + 40 * s, cx + 22 * s, top + h + 120 * s, lw);
      this.line(cx - 90 * s, top + h + 120 * s, cx + 90 * s, top + h + 120 * s, lw); this.line(cx - 90 * s, top + h + 120 * s, cx - 90 * s, top + h + 160 * s, lw); this.line(cx + 90 * s, top + h + 120 * s, cx + 90 * s, top + h + 160 * s, lw); this.line(cx - 90 * s, top + h + 160 * s, cx + 90 * s, top + h + 160 * s, lw);
      this.circle(cx - w - 30 * s, top + 70 * s, 42 * s, lw, 4); this.circle(cx + w + 30 * s, top + 70 * s, 42 * s, lw, 4);
      this.star(cx, top + h * .45, 34 * s, lw);
    };
  }

  function fit(ctx, text, maxW, size, weight) { var s = size; do { ctx.font = weight + ' ' + s + 'px ' + F; s -= 4 } while (ctx.measureText(text).width > maxW && s > 40); return s + 4 }
  function backdrop(ctx, ac, ac2, seed) {
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#07060a'); g.addColorStop(.6, '#12090a'); g.addColorStop(1, '#060608'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var rg = ctx.createRadialGradient(W * .85, 120, 10, W * .85, 120, 700); rg.addColorStop(0, ac + '55'); rg.addColorStop(1, 'transparent'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    var r = rng(seed); ctx.fillStyle = '#ffffff'; for (var i = 0; i < 120; i++) { ctx.globalAlpha = .03 + r() * .06; ctx.fillRect(r() * W, r() * H, 2, 2) } ctx.globalAlpha = 1;   /* paper grain */
    ctx.save(); ctx.globalAlpha = .1; ctx.fillStyle = ac2; for (var k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(W - 90 - k * 130, 0); ctx.lineTo(W - k * 130, 0); ctx.lineTo(W - 330 - k * 130, H); ctx.lineTo(W - 420 - k * 130, H); ctx.closePath(); ctx.fill() } ctx.restore();
  }
  function header(ctx, logo, ac2, pen) {
    if (logo) ctx.drawImage(logo, 64, 62, 92, 92);
    ctx.fillStyle = '#fff'; ctx.font = '800 54px ' + F; ctx.textAlign = 'left'; ctx.fillText('INDIAN', 174, 112); ctx.fillStyle = ac2; ctx.fillText('ELITE', 174 + ctx.measureText('INDIAN ').width, 112);
    ctx.fillStyle = '#9aa0ad'; ctx.font = '600 24px ' + F; ctx.fillText('ESPORTS · FREE FIRE', 176, 146);
    pen.cross(W - 118, 120, 38, 3);
  }
  function footer(ctx, ac, ac2, pen) {
    pen.line(64, H - 130, W - 64, H - 130, 3, 3);
    ctx.fillStyle = '#fff'; ctx.font = '700 40px ' + F; ctx.textAlign = 'left'; ctx.fillText('#IndianElite', 64, H - 70);
    ctx.fillStyle = '#9aa0ad'; ctx.font = '600 30px ' + F; ctx.textAlign = 'right'; ctx.fillText((location.host || 'indianelite.in').toUpperCase(), W - 64, H - 70); ctx.textAlign = 'left';
  }

  /* ---- the two designs ---- */
  function teamCard(p, scale) {
    return Promise.all([fonts(), loadImg('/icon-512.png')]).then(function (a) {
      var logo = a[1], c = document.createElement('canvas'); c.width = W * scale; c.height = H * scale; var ctx = c.getContext('2d'); ctx.scale(scale, scale);
      var ac = css('--ac', '#fc840c'), ac2 = css('--ac2', '#f5b335'), pen = new Pen(ctx, 7, ac);
      backdrop(ctx, ac, ac2, 11); pen.rect(36, 36, W - 72, H - 72, 4, 4); header(ctx, logo, ac2, pen);
      ctx.fillStyle = ac; ctx.font = '700 40px ' + F; ctx.fillText('WE ARE REGISTERED', 64, 330);
      var name = String(p.team || 'YOUR TEAM').toUpperCase(), sz = fit(ctx, name, W - 128, 200, 800); ctx.fillStyle = '#fff'; ctx.fillText(name, 64, 330 + sz * .95);
      var y = 330 + sz * .95 + 22; pen.scribble(64, Math.min(W - 64, 64 + ctx.measureText(name).width), y, 5);
      if (p.tag) { ctx.fillStyle = ac2; ctx.font = '700 56px ' + F; ctx.fillText('[' + String(p.tag).toUpperCase() + ']', 64, y + 90) }
      ctx.fillStyle = '#e8ebf3'; ctx.font = '700 58px ' + F; var tn = String(p.tournament || '').toUpperCase(); fit(ctx, tn, W - 128, 58, 700); ctx.fillText(tn, 64, y + 175);
      if (p.slot) { pen.circle(W - 190, y + 120, 92, 4); ctx.fillStyle = '#9aa0ad'; ctx.font = '600 26px ' + F; ctx.textAlign = 'center'; ctx.fillText('SLOT', W - 190, y + 98); ctx.fillStyle = '#fff'; ctx.font = '800 80px ' + F; ctx.fillText(String(p.slot).padStart(2, '0'), W - 190, y + 168); ctx.textAlign = 'left' }
      var ros = (p.roster || []).filter(function (r) { return r && r.ign }).slice(0, 6), top = y + 250;
      if (ros.length) {
        ctx.fillStyle = ac; ctx.font = '700 32px ' + F; ctx.fillText('THE LINE-UP', 64, top); pen.line(64, top + 14, 330, top + 14, 3);
        ros.forEach(function (r, i) { var col = i % 2, row = Math.floor(i / 2), x = 64 + col * 490, yy = top + 90 + row * 92; pen.circle(x + 22, yy - 14, 21, 3, 3); ctx.fillStyle = ac2; ctx.font = '800 30px ' + F; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), x + 22, yy - 3); ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '700 52px ' + F; var ig = (r.role === 'captain' ? '♛ ' : '') + String(r.ign).toUpperCase(); fit(ctx, ig, 410, 52, 700); ctx.fillText(ig, x + 60, yy) });
      }
      if (p.verified) { ctx.save(); ctx.translate(W - 230, H - 330); ctx.rotate(-.2); pen.circle(0, 0, 96, 5); pen.circle(0, 0, 80, 2); ctx.fillStyle = '#35d07f'; ctx.font = '800 38px ' + F; ctx.textAlign = 'center'; ctx.fillText('VERIFIED', 0, 12); ctx.restore(); ctx.textAlign = 'left' }
      footer(ctx, ac, ac2, pen); return c;
    });
  }
  function winnersCard(t, scale) {
    return Promise.all([fonts(), loadImg('/icon-512.png')]).then(function (a) {
      var logo = a[1], c = document.createElement('canvas'); c.width = W * scale; c.height = H * scale; var ctx = c.getContext('2d'); ctx.scale(scale, scale);
      var ac = css('--ac', '#fc840c'), ac2 = css('--ac2', '#f5b335'), pen = new Pen(ctx, 21, ac2);
      var rows = (t.lb || []).slice().sort(function (x, y) { return (+y.p || 0) - (+x.p || 0) || (+y.k || 0) - (+x.k || 0) }).slice(0, 3);
      backdrop(ctx, ac, ac2, 5); pen.rect(36, 36, W - 72, H - 72, 4, 4); header(ctx, logo, ac2, pen);
      ctx.fillStyle = ac; ctx.font = '700 44px ' + F; ctx.textAlign = 'center'; ctx.fillText('CHAMPIONS', W / 2, 250);
      var tn = String(t.n || 'TOURNAMENT').toUpperCase(); fit(ctx, tn, W - 160, 84, 800); ctx.fillStyle = '#fff'; ctx.fillText(tn, W / 2, 330);
      pen.trophy(W / 2, 380, 1.15, 4);
      var champ = rows[0], y0 = 830;
      if (champ) { ctx.fillStyle = ac2; ctx.font = '700 34px ' + F; ctx.fillText('1ST PLACE', W / 2, y0); var nm = String(champ.team).toUpperCase(), s = fit(ctx, nm, W - 140, 150, 800); ctx.fillStyle = '#fff'; ctx.fillText(nm, W / 2, y0 + s * .9); pen.scribble(W / 2 - 220, W / 2 + 220, y0 + s * .9 + 18, 4); ctx.fillStyle = '#c9cfdb'; ctx.font = '600 34px ' + F; ctx.fillText((champ.p || 0) + ' POINTS  ·  ' + (champ.k || 0) + ' KILLS  ·  ' + (champ.w || 0) + ' BOOYAH', W / 2, y0 + s * .9 + 70) }
      ctx.textAlign = 'left'; var y2 = 1130;
      rows.slice(1).forEach(function (r, i) { var x = 64 + i * 500; ctx.fillStyle = ac; ctx.font = '700 28px ' + F; ctx.fillText(i ? '3RD' : '2ND', x, y2); ctx.fillStyle = '#fff'; var nm2 = String(r.team).toUpperCase(); fit(ctx, nm2, 440, 56, 700); ctx.fillText(nm2, x, y2 + 52); ctx.fillStyle = '#9aa0ad'; ctx.font = '600 28px ' + F; ctx.fillText((r.p || 0) + ' pts · ' + (r.k || 0) + ' kills', x, y2 + 92) });
      if (t.pz) { ctx.save(); ctx.translate(W - 180, 560); ctx.rotate(.14); pen.circle(0, 0, 110, 4); ctx.fillStyle = ac2; ctx.textAlign = 'center'; ctx.font = '600 26px ' + F; ctx.fillText('PRIZE POOL', 0, -16); ctx.fillStyle = '#fff'; ctx.font = '800 54px ' + F; ctx.fillText(String(t.pz).slice(0, 10), 0, 40); ctx.restore() }
      ctx.textAlign = 'left'; footer(ctx, ac, ac2, pen); return c;
    });
  }

  /* ---- preview window ---- */
  function injectCss() {
    if (document.getElementById('ie-share-css')) return; var s = document.createElement('style'); s.id = 'ie-share-css';
    s.textContent = '.ies{position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:12px;font-family:' + BODY + '}.ies-b{background:#0f0f12;color:#f4f4f5;border:1px solid #3f3f46;border-radius:18px;width:min(520px,100%);max-height:96vh;overflow:auto;padding:14px}.ies-b h3{margin:0 0 8px;font-size:17px}.ies-p{display:block;text-align:center;background:#18181b;border-radius:12px;min-height:200px;padding:8px}.ies-p canvas{display:inline-block;width:min(100%,49vh);height:auto;aspect-ratio:4/5;border-radius:8px;vertical-align:top}.ies-r{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center}.ies-r select{background:#18181b;color:#fff;border:1px solid #3f3f46;border-radius:10px;padding:10px;font:inherit}.ies-btn{border:0;border-radius:12px;min-height:44px;padding:0 18px;font:800 14px ' + BODY + ';cursor:pointer;background:linear-gradient(120deg,#fc840c,#f5b335);color:#14100a}.ies-btn.o{background:#27272a;color:#fff}.ies small{color:#a1a1aa;display:block;margin-top:8px}';
    document.head.appendChild(s);
  }
  function ultraOk() { return innerWidth > 900 && !/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) }
  function show(maker, name) {
    injectCss(); var o = document.createElement('div'); o.className = 'ies'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = '<div class="ies-b"><h3>Your share card</h3><div class="ies-p"><span>Drawing…</span></div><div class="ies-r"><select aria-label="Quality"><option value="2">HD · 2160 × 2700</option><option value="1">Standard · 1080 × 1350</option>' + (ultraOk() ? '<option value="4">Ultra · 4320 × 5400</option>' : '') + '</select><button class="ies-btn" data-a="dl" type="button">Download PNG</button><button class="ies-btn o" data-a="sh" type="button" hidden>Share</button><button class="ies-btn o" data-a="x" type="button">Close</button></div><small>Made on your device. Nothing is uploaded.</small></div>';
    document.body.appendChild(o);
    var box = o.querySelector('.ies-p'), sel = o.querySelector('select'), cv = null, busy = 0;
    function draw() { var my = ++busy; box.innerHTML = '<span>Drawing…</span>'; maker(+sel.value).then(function (c) { if (my !== busy) return; cv = c; box.innerHTML = ''; box.appendChild(c) }).catch(function () { box.innerHTML = '<span>Could not draw the card.</span>' }) }
    function blob(cb) { cv && cv.toBlob(cb, 'image/png') }
    if (navigator.canShare && navigator.share) o.querySelector('[data-a=sh]').hidden = false;
    o.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (e.target === o || (b && b.dataset.a === 'x')) { o.remove(); return } if (!b || !cv) return;
      if (b.dataset.a === 'dl') blob(function (bl) { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = name || 'indian-elite-card.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove() }, 500) });
      if (b.dataset.a === 'sh') blob(function (bl) { var f = new File([bl], name || 'indian-elite-card.png', { type: 'image/png' }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'Indian Elite' }).catch(function () { }) });
    });
    sel.addEventListener('change', draw); addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { o.remove(); removeEventListener('keydown', esc) } });
    draw();
  }

  window.ieShare = {
    team: function (p) { var nm = 'indian-elite-' + String(p.team || 'team').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png'; show(function (s) { return teamCard(p, s) }, nm) },
    winners: function (t) { var nm = 'indian-elite-winners-' + String(t.n || 'event').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png'; show(function (s) { return winnersCard(t, s) }, nm) },
    draw: { team: teamCard, winners: winnersCard }, show: show
  };
})();
