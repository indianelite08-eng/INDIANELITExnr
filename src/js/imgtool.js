/* Indian Elite image resize tool (v71).
   Opens automatically whenever someone picks a PNG / JPEG / WebP in ANY file box on the site
   (admin, registration, home page, dynamically created boxes too). You choose the size,
   whether the picture is kept whole or cropped, the format and the quality; the resized file
   then goes to the original upload code as if you had picked it yourself. */
(function () {
  if (window.__ieImgTool) return;
  window.__ieImgTool = 1;
  var KEY = "ie_imgtool_v1";
  var D = { mode: "keep", side: 1280, w: 1280, h: 720, lock: 1, fmt: "keep", q: 85, kb: 0, bg: "#ffffff", cx: 50, cy: 50, all: 0, auto: 1, custom: 0 };
  try { var s = JSON.parse(localStorage.getItem(KEY) || "{}"); for (var k in s) if (k in D) D[k] = s[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
  function isImg(f) { return /^image\/(png|jpe?g|webp)$/i.test(f.type) || (!f.type && /\.(png|jpe?g|webp)$/i.test(f.name)); }
  function kbs(n) { return n > 1048576 ? (n / 1048576).toFixed(2) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }

  var css = document.createElement("style");
  css.textContent = ".iet{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:12px;font:14px/1.4 system-ui,Segoe UI,Roboto,sans-serif}" +
    ".iet *{box-sizing:border-box}.iet-b{background:#111114;color:#f4f4f5;border:1px solid #3f3f46;border-radius:14px;width:min(760px,100%);max-height:96vh;overflow:auto;padding:16px}" +
    ".iet h3{margin:0 0 4px;font-size:18px;color:#ff7a00}.iet small{color:#a1a1aa}.iet-g{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:10px}@media(max-width:640px){.iet-g{grid-template-columns:1fr}}" +
    ".iet-p{background:#18181b;border:1px solid #27272a;border-radius:10px;display:flex;align-items:center;justify-content:center;min-height:200px;padding:8px;background-image:linear-gradient(45deg,#222 25%,transparent 25%,transparent 75%,#222 75%),linear-gradient(45deg,#222 25%,transparent 25%,transparent 75%,#222 75%);background-size:16px 16px;background-position:0 0,8px 8px}" +
    ".iet-p canvas{max-width:100%;max-height:300px}.iet label{display:block;margin:8px 0 3px;color:#d4d4d8;font-weight:600;font-size:13px}" +
    ".iet select,.iet input[type=number]{width:100%;background:#18181b;color:#fff;border:1px solid #3f3f46;border-radius:8px;padding:8px;font:inherit}.iet input[type=range]{width:100%}" +
    ".iet-r{display:flex;gap:6px;flex-wrap:wrap}.iet-c{background:#18181b;color:#fff;border:1px solid #3f3f46;border-radius:999px;padding:6px 11px;cursor:pointer;font:inherit;font-size:13px}.iet-c.on{background:#ff7a00;border-color:#ff7a00;color:#111}" +
    ".iet-bt{background:#ff7a00;color:#111;border:0;border-radius:10px;padding:11px 16px;font:inherit;font-weight:800;cursor:pointer}.iet-bt.o{background:transparent;color:#fff;border:1px solid #52525b}" +
    ".iet-i{margin-top:8px;padding:8px 10px;border-radius:8px;background:#1c1c20;color:#fdba74;font-weight:600}.iet-w{display:flex;gap:8px;align-items:center}";
  document.head.appendChild(css);

  function load(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { ok({ im: im, url: u }) };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error("unreadable")) };
      im.src = u;
    });
  }

  /* draw according to settings -> canvas */
  function render(im, S) {
    var W = im.naturalWidth, H = im.naturalHeight, tw, th, c = document.createElement("canvas"), x = c.getContext("2d");
    if (S.mode === "keep") {
      var sc = S.custom ? Math.min(S.w / W, S.h / H) : S.side ? Math.min(1, S.side / Math.max(W, H)) : 1;
      if (S.custom && S.lock) { sc = S.w / W; if (S.byH) sc = S.h / H }
      if (S.custom && !S.lock) { tw = S.w; th = S.h } else { tw = Math.max(1, Math.round(W * sc)); th = Math.max(1, Math.round(H * sc)) }
      c.width = tw; c.height = th; x.imageSmoothingQuality = "high";
      if (S.outType === "image/jpeg") { x.fillStyle = S.bg; x.fillRect(0, 0, tw, th) }
      x.drawImage(im, 0, 0, tw, th);
    } else {
      tw = S.w; th = S.h; c.width = tw; c.height = th; x.imageSmoothingQuality = "high";
      if (S.mode === "pad") {
        if (S.bg !== "transparent") { x.fillStyle = S.bg; x.fillRect(0, 0, tw, th) } else if (S.outType === "image/jpeg") { x.fillStyle = "#fff"; x.fillRect(0, 0, tw, th) }
        var f = Math.min(tw / W, th / H), dw = W * f, dh = H * f;
        x.drawImage(im, (tw - dw) / 2, (th - dh) / 2, dw, dh);
      } else {
        var f2 = Math.max(tw / W, th / H), sw = tw / f2, sh = th / f2;
        x.drawImage(im, (W - sw) * S.cx / 100, (H - sh) * S.cy / 100, sw, sh, 0, 0, tw, th);
      }
    }
    return c;
  }

  function encode(c, type, q, maxKb) {
    return new Promise(function (res) {
      function go(cv, qq, tries) {
        cv.toBlob(function (b) {
          if (!b) return res(null);
          if (!maxKb || b.size <= maxKb * 1024 || tries > 14 || type === "image/png" && tries > 6 && cv.width < 120) return res(b);
          if (type !== "image/png" && qq > 0.36) return go(cv, qq - 0.08, tries + 1);
          var n = document.createElement("canvas"); n.width = Math.max(32, Math.round(cv.width * 0.85)); n.height = Math.max(32, Math.round(cv.height * 0.85));
          var g = n.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(cv, 0, 0, n.width, n.height); go(n, type === "image/png" ? 1 : Math.max(qq, 0.6), tries + 1);
        }, type, type === "image/png" ? undefined : qq);
      }
      go(c, q / 100, 0);
    });
  }

  function ask(file, idx, total, loaded) {
    return new Promise(function (done) {
      var im = loaded.im, W = im.naturalWidth, H = im.naturalHeight, ov = document.createElement("div"), timer;
      ov.className = "iet"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
      var origType = /png/i.test(file.type) || /\.png$/i.test(file.name) ? "image/png" : /webp/i.test(file.type) ? "image/webp" : "image/jpeg";
      var S = { mode: D.mode, side: D.side, w: D.w || W, h: D.h || H, lock: D.lock, fmt: D.fmt, q: D.q, kb: D.kb, bg: D.bg, cx: D.cx, cy: D.cy, custom: !!D.custom };
      var sides = [[0, "Original size"], [2560, "2560"], [1920, "1920"], [1280, "1280"], [1024, "1024"], [800, "800"], [512, "512"], [256, "256"], [128, "128"]];
      ov.innerHTML = '<div class="iet-b"><h3>Resize picture' + (total > 1 ? " (" + (idx + 1) + " of " + total + ")" : "") + '</h3><small>' + file.name.replace(/</g, "&lt;") + " · " + W + "×" + H + " · " + kbs(file.size) + '</small>' +
        '<div class="iet-g"><div><div class="iet-p"><canvas></canvas></div><div class="iet-i" data-o></div></div><div>' +
        '<label>How to fit the picture</label><select data-mode><option value="keep">Keep the whole picture (never cuts)</option><option value="pad">Exact size, add empty space around (never cuts)</option><option value="crop">Exact size, crop to fill (you choose what is cut)</option></select>' +
        '<div data-keep><label>Longest side (pixels)</label><div class="iet-r" data-sides></div></div>' +
        '<div data-wh><label>Width × Height (pixels)</label><div class="iet-w"><input type="number" min="16" max="8000" data-w> <b>×</b> <input type="number" min="16" max="8000" data-h></div><label class="iet-w" style="font-weight:400"><input type="checkbox" data-lock> Keep proportions</label></div>' +
        '<div data-bgbox><label>Empty space colour</label><select data-bg><option value="transparent">Transparent (PNG)</option><option value="#ffffff">White</option><option value="#000000">Black</option><option value="#09090b">Near black</option><option value="#ff7a00">Orange</option></select></div>' +
        '<div data-cropbox><label>Crop position: left–right</label><input type="range" min="0" max="100" data-cx><label>Crop position: top–bottom</label><input type="range" min="0" max="100" data-cy></div>' +
        '<label>Save as</label><select data-fmt><option value="keep">Same as original</option><option value="image/jpeg">JPEG (smaller)</option><option value="image/png">PNG (sharp, transparent)</option><option value="image/webp">WebP (smallest)</option></select>' +
        '<div data-qbox><label>Quality: <b data-qv></b>%</label><input type="range" min="30" max="100" data-q></div>' +
        '<label>Maximum file size in KB (0 = no limit)</label><input type="number" min="0" max="20000" data-kb></div></div>' +
        (total > 1 ? '<label class="iet-w" style="font-weight:400;margin-top:10px"><input type="checkbox" data-all> Use these settings for the remaining pictures too</label>' : "") +
        '<label class="iet-w" style="font-weight:400;margin-top:10px"><input type="checkbox" data-auto> Adjust every picture automatically with these settings from now on (do not ask again)</label>' +
        '<div class="iet-w" style="margin-top:14px;flex-wrap:wrap"><button class="iet-bt" data-ok type="button">Use resized picture</button><button class="iet-bt o" data-orig type="button">Use original</button><button class="iet-bt o" data-no type="button">Cancel</button></div></div>';
      document.body.appendChild(ov);
      var q = function (s) { return ov.querySelector(s) }, cv = q("canvas"), last = null;
      var sd = q("[data-sides]");
      sides.forEach(function (a) { var b = document.createElement("button"); b.type = "button"; b.className = "iet-c"; b.textContent = a[1]; b.dataset.s = a[0]; sd.appendChild(b) });
      var cu = document.createElement("button"); cu.type = "button"; cu.className = "iet-c"; cu.textContent = "Custom"; cu.dataset.s = "c"; sd.appendChild(cu);
      function outType() { return S.fmt === "keep" ? origType : S.fmt }
      function sync() {
        q("[data-mode]").value = S.mode; q("[data-fmt]").value = S.fmt; q("[data-q]").value = S.q; q("[data-qv]").textContent = S.q; q("[data-kb]").value = S.kb || 0; q("[data-bg]").value = S.bg;
        q("[data-cx]").value = S.cx; q("[data-cy]").value = S.cy; q("[data-auto]").checked = !!D.auto; q("[data-lock]").checked = !!S.lock; q("[data-w]").value = S.w; q("[data-h]").value = S.h;
        var keep = S.mode === "keep", cust = keep && S.custom;
        q("[data-keep]").style.display = keep ? "" : "none"; q("[data-wh]").style.display = !keep || cust ? "" : "none";
        q("[data-bgbox]").style.display = S.mode === "pad" ? "" : "none"; q("[data-cropbox]").style.display = S.mode === "crop" ? "" : "none";
        q("[data-qbox]").style.display = outType() === "image/png" ? "none" : "";
        [].forEach.call(sd.children, function (b) { b.classList.toggle("on", b.dataset.s === "c" ? cust : !S.custom && +b.dataset.s === S.side) });
      }
      function draw() {
        clearTimeout(timer); timer = setTimeout(function () {
          S.outType = outType(); var c = render(im, S); cv.width = c.width; cv.height = c.height; cv.getContext("2d").drawImage(c, 0, 0);
          encode(c, S.outType, S.q, S.kb).then(function (b) { last = b; if (b) q("[data-o]").textContent = c.width + "×" + c.height + " · " + kbs(b.size) + " (was " + kbs(file.size) + ")" });
        }, 90);
      }
      function upd() { sync(); draw() }
      sd.onclick = function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.s === "c") { S.custom = true; S.lock = 1; S.w = Math.min(W, S.w || W); S.h = Math.round(S.w * H / W) } else { S.custom = false; S.side = +b.dataset.s }
        upd();
      };
      q("[data-mode]").onchange = function () { S.mode = this.value; if (S.mode !== "keep" && (!S.w || !S.h)) { S.w = 800; S.h = 600 } if (S.mode !== "keep") S.custom = true; else if (!S.side && !S.custom) S.side = 1280; upd() };
      q("[data-fmt]").onchange = function () { S.fmt = this.value; if (S.fmt === "image/jpeg" && S.bg === "transparent") S.bg = "#ffffff"; upd() };
      q("[data-bg]").onchange = function () { S.bg = this.value; upd() };
      q("[data-q]").oninput = function () { S.q = +this.value; q("[data-qv]").textContent = S.q; draw() };
      q("[data-kb]").oninput = function () { S.kb = Math.max(0, +this.value || 0); draw() };
      q("[data-cx]").oninput = function () { S.cx = +this.value; draw() };
      q("[data-cy]").oninput = function () { S.cy = +this.value; draw() };
      q("[data-lock]").onchange = function () { S.lock = this.checked ? 1 : 0; if (S.lock) { S.h = Math.round(S.w * H / W) } upd() };
      q("[data-w]").oninput = function () { S.w = Math.max(16, Math.min(8000, +this.value || 16)); S.byH = 0; if (S.mode === "keep" && S.lock) S.h = Math.round(S.w * H / W); q("[data-h]").value = S.h; draw() };
      q("[data-h]").oninput = function () { S.h = Math.max(16, Math.min(8000, +this.value || 16)); S.byH = 1; if (S.mode === "keep" && S.lock) { S.w = Math.round(S.h * W / H); q("[data-w]").value = S.w } draw() };
      function close(v) { clearTimeout(timer); document.removeEventListener("keydown", key, true); ov.remove(); done(v) }
      function key(e) { if (e.key === "Escape") { e.stopPropagation(); close({ cancel: 1 }) } }
      document.addEventListener("keydown", key, true);
      q("[data-no]").onclick = function () { close({ cancel: 1 }) };
      q("[data-orig]").onclick = function () { close({ file: file }) };
      q("[data-ok]").onclick = function () {
        this.disabled = true; this.textContent = "Working…";
        S.outType = outType();
        encode(render(im, S), S.outType, S.q, S.kb).then(function (b) {
          if (!b) return close({ file: file });
          var ext = S.outType === "image/png" ? ".png" : S.outType === "image/webp" ? ".webp" : ".jpg";
          var nf = new File([b], file.name.replace(/\.[^.]+$/, "") + ext, { type: S.outType, lastModified: Date.now() });
          D.mode = S.mode; D.side = S.side; D.custom = S.custom ? 1 : 0; D.w = S.w; D.h = S.h; D.lock = S.lock; D.fmt = S.fmt; D.q = S.q; D.kb = S.kb; D.bg = S.bg; D.cx = S.cx; D.cy = S.cy;
          var al = q("[data-all]"); D.auto = q("[data-auto]").checked ? 1 : 0; save();
          close({ file: nf, all: al && al.checked ? Object.assign({}, S) : null });
        });
      };
      upd(); q("[data-ok]").focus();
    });
  }

  document.addEventListener("change", function (ev) {
    var inp = ev.target;
    if (!inp || inp.tagName !== "INPUT" || inp.type !== "file" || inp.__ieSkip || inp.dataset.noresize != null) return;
    var files = [].slice.call(inp.files || []);
    if (!files.some(isImg)) return;
    ev.stopImmediatePropagation();
    ev.preventDefault();
    var out = [], i = 0, rest = null, auto = !!D.auto;
    if (auto) rest = { mode: D.mode, side: D.side, w: D.w, h: D.h, lock: D.lock, fmt: D.fmt, q: D.q, kb: D.kb, bg: D.bg, cx: D.cx, cy: D.cy, custom: !!D.custom };
    function next() {
      if (i >= files.length) return finish();
      var f = files[i], n = i++;
      if (!isImg(f)) { out.push(f); return next() }
     
      load(f).then(function (ld) {
        if (rest) {
          S2(ld.im, f, rest).then(function (nf) { URL.revokeObjectURL(ld.url); out.push(nf); next() });
          return;
        }
        ask(f, n, files.length, ld).then(function (r) {
          URL.revokeObjectURL(ld.url);
          if (r.cancel) { try { inp.value = "" } catch (e) {} return }
          out.push(r.file); if (r.all) rest = r.all; next();
        });
      }, function () { out.push(f); next() });
    }
    function S2(im, f, S) {
      S.outType = S.fmt === "keep" ? (/png/i.test(f.type) ? "image/png" : /webp/i.test(f.type) ? "image/webp" : "image/jpeg") : S.fmt;
      return encode(render(im, S), S.outType, S.q, S.kb).then(function (b) {
        if (!b) return f;
        return new File([b], f.name.replace(/\.[^.]+$/, "") + (S.outType === "image/png" ? ".png" : S.outType === "image/webp" ? ".webp" : ".jpg"), { type: S.outType });
      });
    }
    function note() {
      if (!auto) return;
      var b = document.createElement("div");
      b.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483001;background:#111114;color:#fff;border:1px solid #ff7a00;border-radius:12px;padding:10px 14px;font:14px system-ui,sans-serif;display:flex;gap:10px;align-items:center;max-width:94vw";
      var t = out.map(function (f, k) { return (files[k] ? kbs(files[k].size) : "") + " → " + kbs(f.size) }).slice(0, 3).join(", ");
      b.innerHTML = "<span>Picture adjusted automatically (" + t + ")</span>";
      var c = document.createElement("button"); c.type = "button"; c.textContent = "Ask me each time"; c.style.cssText = "background:#ff7a00;color:#111;border:0;border-radius:8px;padding:6px 10px;font-weight:700;cursor:pointer";
      c.onclick = function () { D.auto = 0; save(); b.innerHTML = "<span>OK. Next picture will open the resize window.</span>"; setTimeout(function () { b.remove() }, 2500) };
      b.appendChild(c); document.body.appendChild(b); setTimeout(function () { b.remove() }, 6000);
    }
    function finish() {
      note();
      try {
        var dt = new DataTransfer(); out.forEach(function (f) { dt.items.add(f) });
        inp.files = dt.files; inp.__ieSkip = 1;
        inp.dispatchEvent(new Event("change", { bubbles: true }));
      } catch (e) { inp.__ieSkip = 1; inp.dispatchEvent(new Event("change", { bubbles: true })) }
      setTimeout(function () { inp.__ieSkip = 0 }, 50);
    }
    next();
  }, true);
})();
