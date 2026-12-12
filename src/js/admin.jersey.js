/* Elite HQ · Jersey shop & orders (readable source, loaded after admin.01.js through window.__hq)
     Orders     verify the UTR, confirm, ship with courier + tracking, deliver, cancel / refund, WhatsApp the buyer, export CSV
     Shop       UPI ID and payee name, delivery charge, name+number printing price, open/closed switch, jerseys with photos and sizes
   Orders live in the shop_orders table (supabase/04-shop.sql). The catalogue lives in site_data key "ie_shop" and is live
   for visitors the moment you press Save: no rebuild or deploy needed. */
(function () {
  var Q = window.__hq; if (!Q) return;
  var $ = Q.$, esc = Q.esc, jf = Q.jf, toast = Q.toast;
  var SQLMSG = 'Run supabase/04-shop.sql in the Supabase SQL editor first (it is also inside 00-ALL-IN-ONE.sql).';
  var ST = [['paid_submitted', 'Check payment'], ['pending', 'Awaiting payment'], ['confirmed', 'Confirmed'], ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled'], ['refunded', 'Refunded']];
  var LBL = {}; ST.forEach(function (s) { LBL[s[0]] = s[1]; });
  var DEF = { open: true, upi: '7827488064-u0ff@axl', upn: 'Indian Elite', wa: '919064977097', print_price: 0, ship: { flat: 0, free_over: 0 }, note: '', items: [] };
  var tab = 'orders', filt = 'paid_submitted', qtxt = '', ORD = [], CFG = null, loaded = 0, busy = 0;

  function inr(n) { return '₹' + Math.round(+n || 0).toLocaleString('en-IN'); }
  function ago(iso) { var s = (Date.now() - new Date(iso)) / 1000; return s < 90 ? 'just now' : s < 5400 ? Math.round(s / 60) + ' min ago' : s < 129600 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'jersey'; }
  function wa(phone, text) { return 'https://wa.me/91' + String(phone).replace(/\D/g, '').slice(-10) + '?text=' + encodeURIComponent(text); }
  function fail(e) { var m = String(e && e.message || e); toast(/PGRST205|42P01|does not exist|404/.test(m) ? SQLMSG : m.slice(0, 160), 1); }

  /* ---------- image upload (same storage bucket the gallery uses) ---------- */
  function shrink(file, max) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { var s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { b ? ok(b) : no(new Error('Could not convert the picture')); }, 'image/webp', .86); };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('That file is not a readable image')); }; im.src = u;
    });
  }
  function upload(path, blob) {
    return Q.token().then(function (t) { return fetch(Q.SB_URL + '/storage/v1/object/media/' + path, { method: 'POST', headers: { apikey: Q.KEY, Authorization: 'Bearer ' + t, 'Content-Type': blob.type, 'x-upsert': 'true' }, body: blob }); })
      .then(function (r) { if (!r.ok) return r.text().then(function (t) { throw new Error('Upload failed (' + t.slice(0, 80) + '). Check that the "media" storage bucket exists.'); }); return Q.SB_URL + '/storage/v1/object/public/media/' + path; });
  }

  /* ---------- data ---------- */
  function loadCfg() {
    return jf('site_data?key=eq.ie_shop&select=value').then(function (a) {
      var j = null; try { j = a && a[0] && JSON.parse(a[0].value); } catch (e) {}
      CFG = Object.assign({}, DEF, j || {}); CFG.ship = Object.assign({ flat: 0, free_over: 0 }, CFG.ship || {});
      if (!Array.isArray(CFG.items) || !CFG.items.length) CFG.items = [
        { id: 'jersey-white', name: 'First Jersey (White)', price: 600, active: true, custom: true, limited: true, pieces: 100, sizes: ['S', 'M', 'L', 'XL', 'XXL'], soldout: [], tone: 'dark', img: '/img/p-95231e6217.webp', img2: '/img/p-f6f89a46dc.webp', desc: 'Official tricolour jersey. Breathable match-day fabric.' },
        { id: 'jersey-black', name: 'Second Jersey (Black)', price: 600, active: true, custom: true, limited: true, pieces: 100, sizes: ['S', 'M', 'L', 'XL', 'XXL'], soldout: [], tone: 'light', img: '/img/p-9a139f6735.webp', img2: '/img/p-c6bbff9bc3.webp', desc: 'The black away kit with the tricolour trim.' }];
    });
  }
  function loadOrders() { return jf('shop_orders?select=*&order=created_at.desc&limit=400').then(function (r) { ORD = r || []; }); }

  /* ---------- panel ---------- */
  function pJersey() {
    var el = $('p-jersey');
    el.innerHTML = '<div class="card hero"><h3>Jersey shop</h3><p class="muted" style="margin:6px 0 12px">Visitors order at <b>/shop.html</b> and pay by UPI. Their payment reference (UTR) appears under <b>Check payment</b>. Compare it with your UPI app, then press <b>Confirm payment</b>.</p>' +
      '<div class="row"><button class="btn' + (tab === 'orders' ? '' : ' o') + '" data-jy="tab" data-t="orders" type="button">Orders</button><button class="btn' + (tab === 'shop' ? '' : ' o') + '" data-jy="tab" data-t="shop" type="button">Shop settings &amp; jerseys</button><a class="btn o" href="/shop.html" target="_blank" rel="noopener">Open shop ↗</a></div></div><div id="jy-body"><div class="card muted">Loading…</div></div>';
    var p = tab === 'orders' ? Promise.all([loadOrders(), CFG ? 0 : loadCfg()]) : (CFG ? Promise.resolve() : loadCfg());
    p.then(function () { loaded = 1; draw(); }).catch(function (e) { $('jy-body').innerHTML = '<div class="card"><b>Could not load.</b><p class="muted">' + esc(/PGRST205|42P01|does not exist|404/.test(String(e.message)) ? SQLMSG : e.message) + '</p></div>'; });
  }
  function draw() { if (tab === 'orders') drawOrders(); else drawShop(); }

  /* ---------- orders ---------- */
  function drawOrders() {
    var cnt = {}, rev = 0; ORD.forEach(function (o) { cnt[o.status] = (cnt[o.status] || 0) + 1; if (/^(confirmed|shipped|delivered)$/.test(o.status)) rev += o.total; });
    var h = '<div class="card"><div class="row" style="gap:10px;flex-wrap:wrap"><span class="chip ok">Sales ' + inr(rev) + '</span><span class="chip">' + ORD.length + ' orders</span>' + (cnt.paid_submitted ? '<span class="chip warn">' + cnt.paid_submitted + ' to check</span>' : '') +
      '<span style="flex:1"></span><button class="btn o sm" data-jy="refresh" type="button">Refresh</button><button class="btn o sm" data-jy="csv" type="button">Export CSV</button></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px">' + [['all', 'All']].concat(ST).map(function (s) { var n = s[0] === 'all' ? ORD.length : (cnt[s[0]] || 0); return '<button class="btn sm' + (filt === s[0] ? '' : ' o') + '" data-jy="f" data-f="' + s[0] + '" type="button">' + esc(s[1]) + ' ' + n + '</button>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:12px"><input id="jy-q" type="search" placeholder="Search code, name, phone or UTR" value="' + esc(qtxt) + '" style="max-width:340px"></div></div>';
    var L = ORD.filter(function (o) { return (filt === 'all' || o.status === filt) && (!qtxt || (o.code + ' ' + o.name + ' ' + o.phone + ' ' + o.utr).toLowerCase().indexOf(qtxt.toLowerCase()) >= 0); });
    h += L.length ? L.map(orderCard).join('') : '<div class="card muted">No orders here.</div>';
    $('jy-body').innerHTML = h;
    var q = $('jy-q'); q.oninput = function () { qtxt = this.value; var pos = this.selectionStart; drawOrders(); var n = $('jy-q'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} };
  }
  function orderCard(o) {
    var items = (o.items || []).map(function (l) { return esc(l.name) + (l.size ? ' (' + esc(l.size) + ')' : '') + ' × ' + l.qty + (l.pname || l.pnum ? ' · back: <b>' + esc((l.pname + ' ' + l.pnum).trim()) + '</b>' : ''); }).join('<br>');
    var b = '', s = o.status;
    if (s === 'paid_submitted') b += '<button class="btn gr sm" data-jy="st" data-id="' + o.id + '" data-s="confirmed" type="button">Confirm payment</button><button class="btn o sm" data-jy="st" data-id="' + o.id + '" data-s="pending" data-clr="1" type="button">Wrong UTR, ask again</button>';
    if (s === 'pending') b += '<button class="btn gr sm" data-jy="manual" data-id="' + o.id + '" type="button">Mark paid</button>';
    if (s === 'confirmed') b += '<button class="btn sm" data-jy="ship" data-id="' + o.id + '" type="button">Mark shipped</button>';
    if (s === 'shipped') b += '<button class="btn gr sm" data-jy="st" data-id="' + o.id + '" data-s="delivered" type="button">Mark delivered</button>';
    if (/^(pending|paid_submitted|confirmed)$/.test(s)) b += '<button class="btn r sm" data-jy="st" data-id="' + o.id + '" data-s="cancelled" type="button">Cancel</button>';
    if (/^(confirmed|shipped|delivered)$/.test(s)) b += '<button class="btn o sm" data-jy="st" data-id="' + o.id + '" data-s="refunded" type="button">Refunded</button>';
    var msg = s === 'confirmed' ? 'Hi ' + o.name.split(' ')[0] + ', your Indian Elite jersey order ' + o.code + ' is confirmed. Payment of ' + inr(o.total) + ' received. We will message you when it ships.' :
      s === 'shipped' ? 'Hi ' + o.name.split(' ')[0] + ', your order ' + o.code + ' has shipped' + (o.courier ? ' with ' + o.courier : '') + (o.tracking ? '. Tracking: ' + o.tracking : '') + '.' :
        s === 'pending' ? 'Hi ' + o.name.split(' ')[0] + ', your Indian Elite jersey order ' + o.code + ' (' + inr(o.total) + ') is waiting for payment. Pay on indianelite.vercel.app/shop.html and add your UTR.' : 'Hi ' + o.name.split(' ')[0] + ', about your Indian Elite order ' + o.code + '.';
    return '<div class="card" style="margin-top:12px" id="jo-' + o.id + '"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><b style="font:800 16px ui-monospace,monospace;letter-spacing:.08em">' + esc(o.code) + '</b><span class="chip ' + (s === 'paid_submitted' ? 'warn' : /^(confirmed|shipped|delivered)$/.test(s) ? 'ok' : /^(cancelled|refunded)$/.test(s) ? 'bad' : '') + '">' + esc(LBL[s] || s) + '</span><span class="muted sm-t">' + ago(o.created_at) + '</span><span style="flex:1"></span><b>' + inr(o.total) + '</b></div>' +
      '<div class="grid" style="margin-top:10px;gap:14px"><div><b>' + esc(o.name) + '</b><br><a href="tel:+91' + esc(o.phone) + '">' + esc(o.phone) + '</a>' + (o.email ? '<br>' + esc(o.email) : '') + '<div class="muted sm-t" style="margin-top:6px">' + esc(o.address) + ', ' + esc(o.city) + ', ' + esc(o.state) + ' ' + esc(o.pincode) + '</div>' + (o.buyer_note ? '<div class="sm-t" style="margin-top:6px">Note: ' + esc(o.buyer_note) + '</div>' : '') + '</div>' +
      '<div>' + items + '<div class="muted sm-t" style="margin-top:6px">Items ' + inr(o.subtotal) + ' + delivery ' + inr(o.shipping) + '</div>' + (o.utr ? '<div style="margin-top:6px">UTR <b style="font-family:ui-monospace,monospace">' + esc(o.utr) + '</b> <button class="btn o sm" data-jy="cp" data-v="' + esc(o.utr) + '" type="button">Copy</button></div>' : '<div class="muted sm-t" style="margin-top:6px">No UTR yet</div>') + (o.tracking || o.courier ? '<div class="sm-t" style="margin-top:6px">' + esc(o.courier) + ' ' + esc(o.tracking) + '</div>' : '') + '</div></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px">' + b + '<a class="btn o sm" target="_blank" rel="noopener" href="' + esc(wa(o.phone, msg)) + '">WhatsApp buyer</a><button class="btn o sm" data-jy="note" data-id="' + o.id + '" type="button">' + (o.owner_note ? 'Edit note' : 'Add note') + '</button><button class="btn o sm" data-jy="del" data-id="' + o.id + '" type="button">Delete</button></div>' +
      (o.owner_note ? '<div class="muted sm-t" style="margin-top:8px">Your note: ' + esc(o.owner_note) + '</div>' : '') + '<div id="jx-' + o.id + '"></div></div>';
  }
  function patch(id, body, okMsg) {
    if (busy) return; busy = 1;
    return jf('shop_orders?id=eq.' + encodeURIComponent(id), { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(body) }).then(function (r) {
      if (!r || !r.length) throw new Error('The database refused this change. Is your email in site_owners?');
      for (var i = 0; i < ORD.length; i++) if (ORD[i].id === id) ORD[i] = r[0];
      toast(okMsg || 'Saved.'); drawOrders();
    }).catch(fail).then(function () { busy = 0; });
  }
  function csv() {
    var rows = [['Code', 'Date', 'Status', 'Name', 'Phone', 'Email', 'Address', 'City', 'State', 'PIN', 'Items', 'Items total', 'Delivery', 'Total', 'UTR', 'Courier', 'Tracking', 'Buyer note', 'Owner note']];
    ORD.forEach(function (o) { rows.push([o.code, o.created_at, o.status, o.name, o.phone, o.email, o.address, o.city, o.state, o.pincode, (o.items || []).map(function (l) { return l.name + (l.size ? ' ' + l.size : '') + ' x' + l.qty + (l.pname || l.pnum ? ' [' + (l.pname + ' ' + l.pnum).trim() + ']' : ''); }).join('; '), o.subtotal, o.shipping, o.total, o.utr, o.courier, o.tracking, o.buyer_note, o.owner_note]); });
    var t = rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + t], { type: 'text/csv' })); a.download = 'jersey-orders-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function inline(id, html) { var x = $('jx-' + id); x.innerHTML = '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px;align-items:end">' + html + '</div>'; var f = x.querySelector('input'); if (f) f.focus(); return x; }

  /* ---------- shop settings ---------- */
  function drawShop() {
    var c = CFG, h = '<div class="card"><h3>Payment and delivery</h3><div class="grid" style="gap:12px;margin-top:10px">' +
      '<div><label for="s-upi">Your UPI ID</label><input id="s-upi" value="' + esc(c.upi) + '" placeholder="name@okaxis" autocomplete="off"><div class="muted sm-t">Buyers pay to this ID. Check it twice: money goes here.</div></div>' +
      '<div><label for="s-upn">Name shown in the UPI app</label><input id="s-upn" value="' + esc(c.upn) + '" maxlength="40"></div>' +
      '<div><label for="s-wa">WhatsApp number for help</label><input id="s-wa" value="' + esc(c.wa) + '" inputmode="numeric" placeholder="919064977097"></div>' +
      '<div><label for="s-fl">Delivery charge (₹)</label><input id="s-fl" type="number" min="0" value="' + (+c.ship.flat || 0) + '"></div>' +
      '<div><label for="s-fo">Free delivery above (₹, 0 = never)</label><input id="s-fo" type="number" min="0" value="' + (+c.ship.free_over || 0) + '"></div>' +
      '<div><label for="s-pp">Name and number printing, extra per jersey (₹)</label><input id="s-pp" type="number" min="0" value="' + (+c.print_price || 0) + '"></div></div>' +
      '<div style="margin-top:12px"><label for="s-nt">Small print under the shop (delivery time, returns...)</label><input id="s-nt" maxlength="400" value="' + esc(c.note) + '" placeholder="Delivery in 5 to 8 days. Custom prints cannot be returned."></div>' +
      '<label style="display:flex;gap:10px;align-items:center;margin-top:14px"><input type="checkbox" id="s-op"' + (c.open !== false ? ' checked' : '') + ' style="width:auto"> Shop is open for new orders</label></div>';
    h += '<div class="card" style="margin-top:12px"><div class="row" style="align-items:center"><h3 style="margin:0">Jerseys on sale</h3><span style="flex:1"></span><button class="btn sm" data-jy="additem" type="button">+ Add jersey</button></div><div id="jy-items">' + c.items.map(itemRow).join('') + '</div></div>';
    h += '<div class="row" style="margin-top:12px"><button class="btn" data-jy="savecfg" type="button">Save shop</button><span class="muted sm-t">Live for visitors the moment you save. No deploy needed.</span></div>';
    $('jy-body').innerHTML = h;
  }
  function piecesNote(it) {
    var n = +it.pieces || 0; if (!n) return 'No limit. Buyers see no “pieces left” count.';
    var used = 0; try { (typeof ORD !== 'undefined' && ORD || []).forEach(function (o) { if (['paid_submitted', 'confirmed', 'shipped', 'delivered'].indexOf(o.status) < 0) return; (o.items || []).forEach(function (l) { if (l.id === it.id) used += +l.qty || 0; }); }); } catch (e) {}
    return 'Sold or paid so far: ' + used + ' · about ' + Math.max(0, n - used) + ' left. When the pieces run out the jersey shows “Sold out” and the database refuses more orders. Cancel or refund an order to free its pieces.';
  }
  function itemRow(it, i) {
    var sizes = (it.sizes || []).join(', ');
    return '<div class="card" style="margin-top:12px;background:rgba(255,255,255,.03)" data-i="' + i + '"><div class="grid" style="gap:12px">' +
      '<div><label>Name</label><input data-k="name" value="' + esc(it.name) + '" maxlength="80"></div><div><label>Price (₹)</label><input data-k="price" type="number" min="0" value="' + (+it.price || 0) + '"></div>' +
      '<div><label>Old price to strike out (optional)</label><input data-k="mrp" type="number" min="0" value="' + (+it.mrp || 0) + '"></div><div><label>Badge (optional)</label><input data-k="tag" maxlength="20" value="' + esc(it.tag || '') + '" placeholder="New"></div>' +
      '<div><label>Sizes (comma separated)</label><input data-k="sizes" value="' + esc(sizes) + '" placeholder="S, M, L, XL, XXL"><div class="muted sm-t">Leave empty for one-size items.</div></div>' +
      '<div><label>Sold-out sizes</label><input data-k="soldout" value="' + esc((it.soldout || []).join(', ')) + '" placeholder="XL, XXL"></div>' +
      '<div><label>Limited edition</label><label style="display:flex;gap:8px;align-items:center;margin:0"><input type="checkbox" data-k="limited"' + (it.limited ? ' checked' : '') + ' style="width:auto"> Show the “Limited edition” badge</label></div>' +
      '<div><label>Limited pieces (total made, 0 = no limit)</label><input data-k="pieces" type="number" min="0" value="' + (+it.pieces || 0) + '"><div class="muted sm-t">' + piecesNote(it) + '</div></div></div>' +
      '<div style="margin-top:12px"><label>Description</label><input data-k="desc" maxlength="240" value="' + esc(it.desc || '') + '"></div>' +
      '<div class="grid" style="gap:12px;margin-top:12px"><div><label>Front photo</label><div class="row" style="gap:8px"><input data-k="img" value="' + esc(it.img || '') + '" placeholder="https://… or /img/…"><label class="btn o sm" style="margin:0;cursor:pointer">Upload<input type="file" accept="image/*" data-up="img" hidden></label></div></div>' +
      '<div><label>Back photo</label><div class="row" style="gap:8px"><input data-k="img2" value="' + esc(it.img2 || '') + '" placeholder="https://… or /img/…"><label class="btn o sm" style="margin:0;cursor:pointer">Upload<input type="file" accept="image/*" data-up="img2" hidden></label></div></div></div>' +
      '<div class="row" style="gap:16px;flex-wrap:wrap;margin-top:12px;align-items:center"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-k="custom"' + (it.custom !== false ? ' checked' : '') + ' style="width:auto"> Allow name and number</label>' +
      '<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-k="active"' + (it.active !== false ? ' checked' : '') + ' style="width:auto"> Show in shop</label>' +
      '<label style="display:flex;gap:8px;align-items:center">Print colour <select data-k="tone"><option value="dark"' + (it.tone !== 'light' ? ' selected' : '') + '>Dark text (light jersey)</option><option value="light"' + (it.tone === 'light' ? ' selected' : '') + '>Light text (dark jersey)</option></select></label>' +
      '<span style="flex:1"></span><button class="btn r sm" data-jy="rmitem" data-i="' + i + '" type="button">Remove</button></div></div>';
  }
  function readItems() {
    var out = [];
    document.querySelectorAll('#jy-items [data-i]').forEach(function (r) {
      var v = function (k) { var e = r.querySelector('[data-k="' + k + '"]'); return e ? (e.type === 'checkbox' ? e.checked : e.value.trim()) : ''; };
      var list = function (s) { return String(s).split(',').map(function (x) { return x.trim().toUpperCase(); }).filter(Boolean).slice(0, 12); };
      var i = +r.getAttribute('data-i'), old = CFG.items[i] || {}, name = v('name') || 'Jersey';
      out.push({ id: old.id || slug(name) + '-' + Math.random().toString(36).slice(2, 5), name: name, price: Math.max(0, Math.round(+v('price') || 0)), mrp: Math.max(0, Math.round(+v('mrp') || 0)), tag: v('tag'),
        sizes: list(v('sizes')), soldout: list(v('soldout')), desc: v('desc'), img: v('img'), img2: v('img2'), custom: !!v('custom'), active: !!v('active'), limited: !!v('limited') || (+v('pieces') > 0), pieces: Math.max(0, Math.round(+v('pieces') || 0)), tone: v('tone') === 'light' ? 'light' : 'dark' });
    });
    return out;
  }
  function saveCfg() {
    var upi = $('s-upi').value.trim();
    if (upi && !/^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(upi)) { toast('That UPI ID does not look right. It should look like name@okaxis.', 1); return; }
    var items = readItems();
    for (var i = 0; i < items.length; i++) { if (!items[i].price) { toast('Set a price for "' + items[i].name + '".', 1); return; } [items[i].img, items[i].img2].forEach(function (u) { }); if ((items[i].img && !/^(\/[^\/]|https:\/\/)/.test(items[i].img)) || (items[i].img2 && !/^(\/[^\/]|https:\/\/)/.test(items[i].img2))) { toast('Photo links must start with https:// or /', 1); return; } }
    var ids = {}; items.forEach(function (it) { ids[it.id] = 1; }); if (Object.keys(ids).length !== items.length) { toast('Two jerseys share an id. Remove and re-add one.', 1); return; }
    var cfg = { open: $('s-op').checked, upi: upi, upn: $('s-upn').value.trim() || 'Indian Elite', wa: $('s-wa').value.replace(/\D/g, ''), print_price: Math.max(0, Math.round(+$('s-pp').value || 0)),
      ship: { flat: Math.max(0, Math.round(+$('s-fl').value || 0)), free_over: Math.max(0, Math.round(+$('s-fo').value || 0)) }, note: $('s-nt').value.trim(), items: items };
    Q.api('site_data', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([{ key: 'ie_shop', value: JSON.stringify(cfg), updated_at: new Date().toISOString() }]) }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(r.status === 401 || r.status === 403 ? 'The database refused this change. Is your email in site_owners?' : 'Save failed (' + r.status + ') ' + t.slice(0, 100)); });
      CFG = Object.assign({}, DEF, cfg); toast('Shop saved. It is live now.'); drawShop();
    }).catch(fail);
  }

  /* ---------- clicks ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-jy]'); if (!b) return; var a = b.getAttribute('data-jy'), id = b.getAttribute('data-id');
    if (a === 'tab') { tab = b.getAttribute('data-t'); pJersey(); }
    else if (a === 'refresh') loadOrders().then(function () { toast('Updated.'); drawOrders(); }).catch(fail);
    else if (a === 'f') { filt = b.getAttribute('data-f'); drawOrders(); }
    else if (a === 'csv') csv();
    else if (a === 'cp') { if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute('data-v')).then(function () { toast('Copied.'); }); }
    else if (a === 'st') { var s = b.getAttribute('data-s'); if (/^(cancelled|refunded)$/.test(s) && !confirm('Mark this order as ' + s + '?')) return;
      if (s === 'confirmed') { var oc = ORD.filter(function (x) { return String(x.id) === String(id); })[0]; if (oc && !confirm('Confirm ONLY if your UPI app shows exactly ' + inr(oc.total) + ' received' + (oc.utr ? ' with reference ' + oc.utr : '') + '.\n\nNothing is prepared or shipped until you confirm. Continue?')) return; } patch(id, b.getAttribute('data-clr') ? { status: s, utr: '' } : { status: s }, 'Order ' + (LBL[s] || s).toLowerCase() + '.'); }
    else if (a === 'manual') { inline(id, '<div><label>UTR (optional)</label><input id="jm-u" placeholder="payment reference"></div><button class="btn gr sm" data-jy="manual-ok" data-id="' + id + '" type="button">Mark paid and confirm</button>'); }
    else if (a === 'manual-ok') { var u = ($('jm-u').value || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase(); patch(id, u ? { status: 'confirmed', utr: u } : { status: 'confirmed' }, 'Order confirmed.'); }
    else if (a === 'ship') { inline(id, '<div><label>Courier</label><input id="js-c" placeholder="DTDC, India Post…" maxlength="40"></div><div><label>Tracking number</label><input id="js-t" maxlength="40"></div><button class="btn sm" data-jy="ship-ok" data-id="' + id + '" type="button">Save and mark shipped</button>'); }
    else if (a === 'ship-ok') patch(id, { status: 'shipped', courier: $('js-c').value.trim(), tracking: $('js-t').value.trim() }, 'Marked shipped.');
    else if (a === 'note') { var o = ORD.filter(function (x) { return x.id === id; })[0]; inline(id, '<div style="flex:1;min-width:220px"><label>Private note (only you see it)</label><input id="jn-t" maxlength="300" value="' + esc(o && o.owner_note || '') + '"></div><button class="btn sm" data-jy="note-ok" data-id="' + id + '" type="button">Save note</button>'); }
    else if (a === 'note-ok') patch(id, { owner_note: $('jn-t').value.trim() }, 'Note saved.');
    else if (a === 'del') { if (!confirm('Delete this order permanently? This cannot be undone.')) return; jf('shop_orders?id=eq.' + encodeURIComponent(id), { method: 'DELETE' }).then(function () { ORD = ORD.filter(function (x) { return x.id !== id; }); toast('Deleted.'); drawOrders(); }).catch(fail); }
    else if (a === 'additem') { CFG.items = readItems().concat([{ id: 'jersey-' + Math.random().toString(36).slice(2, 6), name: 'New jersey', price: 0, sizes: ['S', 'M', 'L', 'XL', 'XXL'], soldout: [], custom: true, active: true, tone: 'dark', img: '', img2: '', desc: '' }]); drawShop(); }
    else if (a === 'rmitem') { if (!confirm('Remove this jersey from the shop?')) return; var all = readItems(); all.splice(+b.getAttribute('data-i'), 1); CFG.items = all; drawShop(); }
    else if (a === 'savecfg') saveCfg();
  });
  document.addEventListener('change', function (e) {
    var f = e.target.closest && e.target.closest('input[data-up]'); if (!f || !f.files[0]) return;
    var row = f.closest('[data-i]'), key = f.getAttribute('data-up'), id = (CFG.items[+row.getAttribute('data-i')] || {}).id || 'item';
    toast('Uploading…'); shrink(f.files[0], 1400).then(function (bl) { return upload('shop/' + id + '-' + key + '-' + Date.now().toString(36) + '.webp', bl); })
      .then(function (url) { row.querySelector('[data-k="' + key + '"]').value = url; toast('Photo added. Press Save shop.'); }).catch(fail);
  });

  Q.PANES.jersey = pJersey;
})();
