/* Indian Elite · Jersey shop (shop.html). Plain JS, no libraries except the vendored QR generator.
   Catalogue  : site_data key "ie_shop" (edited in Control Room > Jersey shop). Falls back to the two official jerseys.
   Orders     : Supabase functions shop_place_order / shop_pay / shop_track / shop_cancel (supabase/04-shop.sql).
                Prices are re-calculated in the database, so the browser can never set its own price.
   Payment    : UPI deep link (opens GPay / PhonePe / Paytm ...) and a QR code made right here, plus the UPI ID to copy.
                The buyer pastes the UTR (payment reference); the owner verifies it and confirms the order.
   Privacy    : the cart and the last order code live in this browser's localStorage only. No inline code: strict CSP safe. */
(function () {
  "use strict";
  var d = document, SB = "https://zmtpzdnwzqoswwvgbdbu.supabase.co", KEY = "sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5";
  var $ = function (i) { return d.getElementById(i); };
  var LS_CART = "ie_jcart", LS_ORD = "ie_jorder";

  /* same default catalogue as supabase/04-shop.sql shop_catalog() */
  var SIZES = ["S", "M", "L", "XL", "XXL"];
  var DEFAULT = {
    open: true, print_price: 0, ship: { flat: 0, free_over: 0 }, upi: "7827488064-u0ff@axl", upn: "Indian Elite", wa: "919064977097", note: "",
    items: [
      { id: "jersey-white", name: "First Jersey (White)", price: 600, active: true, custom: true, sizes: SIZES, soldout: [], mrp: 0, tag: "", limited: true, pieces: 100, tone: "dark", img: "/img/p-95231e6217.webp", img2: "/img/p-f6f89a46dc.webp", desc: "Official tricolour jersey. Breathable match-day fabric." },
      { id: "jersey-black", name: "Second Jersey (Black)", price: 600, active: true, custom: true, sizes: SIZES, soldout: [], mrp: 0, tag: "", limited: true, pieces: 100, tone: "light", img: "/img/p-9a139f6735.webp", img2: "/img/p-c6bbff9bc3.webp", desc: "The black away kit with the tricolour trim." }
    ]
  };
  var QR_IMG = "/img/upi-qr.jpg";
  var CFG = DEFAULT, cart = [], ORD = null, FOCUS = null;

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function inr(n) { return "₹" + (Math.round(+n || 0)).toLocaleString("en-IN"); }
  function lsGet(k, f) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch (e) { return f; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function digits(s) { var n = String(s || "").replace(/\D/g, ""); return n.length > 10 ? n.slice(-10) : n; }
  function safeImg(u) { u = String(u || ""); return /^(\/[^\/]|https:\/\/)/.test(u) ? u : ""; }
  function find(id) { for (var i = 0; i < CFG.items.length; i++) if (CFG.items[i].id === id) return CFG.items[i]; return null; }
  function unit(it, line) { return (+it.price || 0) + ((line.pname || line.pnum) && it.custom ? (+CFG.print_price || 0) : 0); }
  function totals() {
    var sub = 0; cart.forEach(function (l) { var it = find(l.id); if (it) sub += unit(it, l) * l.qty; });
    var fl = +(CFG.ship && CFG.ship.flat) || 0, fo = +(CFG.ship && CFG.ship.free_over) || 0;
    var ship = !cart.length ? 0 : (fo > 0 && sub >= fo ? 0 : fl);
    return { sub: sub, ship: ship, total: sub + ship };
  }
  function toast(m) { var t = $("toast"); if (!t) { t = d.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); t.style.cssText = "position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:400;background:#15161b;color:#fff;border:1px solid rgba(255,255,255,.16);padding:12px 18px;border-radius:14px;font:600 14px system-ui;max-width:90vw;opacity:0;transition:opacity .25s"; d.body.appendChild(t); } t.textContent = m; t.style.opacity = "1"; clearTimeout(toast._t); toast._t = setTimeout(function () { t.style.opacity = "0"; }, 3200); }

  var ERR = {
    shop_closed: "The shop is closed for new orders right now.", bad_name: "Enter your full name.", bad_phone: "Enter a valid 10-digit Indian mobile number.",
    bad_email: "That email does not look right. Leave it empty or fix it.", bad_address: "Enter your full address, city and state.", bad_pin: "Enter a valid 6-digit PIN code.",
    bad_items: "Something in your cart is no longer available. Remove it and try again.", bad_size: "Choose a valid size.", sold_out: "That size just sold out. Choose another size.", no_stock: "Limited edition: not enough pieces left. Lower the quantity or choose another jersey.",
    bad_print: "Name can use letters, numbers, space and dot (12 max). Number can be 0 to 99.", too_many: "Too many orders from this number in the last hour. Try again later.",
    bad_utr: "Enter the UTR / reference number from your UPI app (8 to 22 letters or digits).", utr_used: "That payment reference is already used on another order. Check it and try again.",
    not_found: "We could not find an order with that code and phone number.", locked: "This order can no longer be changed.", try_again: "Please try again."
  };
  function rpc(name, body) {
    return fetch(SB + "/rest/v1/rpc/" + name, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .catch(function () { throw new Error("Could not reach the shop. Check your connection and try again. Your order was not placed."); })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.ok) return j;
        var m = String(j && j.message || "").replace(/^.*?(\b[a-z_]{4,20}\b)\s*$/, "$1");
        if (/PGRST202|42883|does not exist/.test(JSON.stringify(j))) throw new Error("The shop database is not set up yet. The owner needs to run supabase/04-shop.sql.");
        throw new Error(ERR[m] || ERR[j && j.message] || "Something went wrong. Please try again.");
      }); });
  }

  /* ---------- catalogue ---------- */
  function normCfg(j) {
    if (!j || typeof j !== "object" || !Array.isArray(j.items)) return DEFAULT;
    var o = { open: j.open !== false, print_price: Math.max(0, +j.print_price || 0), ship: { flat: 0, free_over: 0 }, /* jersey delivery is always free */
      upi: /^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(String(j.upi || "")) ? j.upi : DEFAULT.upi, upn: String(j.upn || "Indian Elite").slice(0, 40), wa: digits(j.wa) ? String(j.wa).replace(/\D/g, "").slice(0, 15) : DEFAULT.wa, note: String(j.note || "").slice(0, 400), items: [] };
    j.items.forEach(function (x) {
      if (!x || !x.id || x.active === false) return;
      o.items.push({ id: String(x.id).slice(0, 40), name: String(x.name || "Jersey").slice(0, 80), price: Math.max(0, Math.round(+x.price || 0)), mrp: Math.max(0, Math.round(+x.mrp || 0)),
        custom: x.custom !== false, sizes: Array.isArray(x.sizes) ? x.sizes.map(String).slice(0, 12) : [], soldout: Array.isArray(x.soldout) ? x.soldout.map(String) : [],
        tone: x.tone === "light" ? "light" : (x.tone === "dark" ? "dark" : (/black/i.test(x.id + x.name) ? "light" : "dark")),
        img: safeImg(x.img), img2: safeImg(x.img2), desc: String(x.desc || "").slice(0, 240), tag: String(x.tag || "").slice(0, 20), limited: x.limited === true, pieces: Math.max(0, Math.round(+x.pieces || 0)), left: null, active: true });
    });
    return o;
  }
  function loadCfg() {
    return fetch(SB + "/rest/v1/site_data?key=eq.ie_shop&select=value", { cache: "no-store", headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (a) { if (!a || !a[0]) return DEFAULT; return normCfg(JSON.parse(a[0].value)); })
      .catch(function () { return DEFAULT; });
  }

  /* ---------- limited pieces ---------- */
  /* pieces left per limited jersey, counted in the database (supabase shop_stock). null = unlimited / unknown. */
  function loadStock() {
    return fetch(SB + "/rest/v1/rpc/shop_stock", { method: "POST", cache: "no-store", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: "{}" })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (m) { CFG.items.forEach(function (it) { it.left = (it.pieces > 0 && m && typeof m[it.id] === "number") ? Math.max(0, m[it.id]) : (it.pieces > 0 ? it.pieces : null); }); })
      .catch(function () { CFG.items.forEach(function (it) { it.left = it.pieces > 0 ? it.pieces : null; }); });
  }
  function inCart(id) { var n = 0; cart.forEach(function (l) { if (l.id === id) n += l.qty; }); return n; }
  function maxQty(it) { return it.left == null ? 10 : Math.max(0, Math.min(10, it.left - inCart(it.id))); }
  function leftTxt(it) { return it.left == null ? "" : (it.left <= 0 ? "Sold out" : "Only " + it.left + " left"); }

  /* ---------- catalogue view ---------- */
  function renderCat() {
    $("closed").hidden = CFG.open;
    var box = $("cat"); box.textContent = "";
    if (!CFG.items.length) { var m = d.createElement("div"); m.className = "msg"; m.textContent = "No jerseys are on sale right now. Please check back soon."; box.appendChild(m); }
    CFG.items.forEach(function (it) {
      var out = (it.sizes.length && it.sizes.every(function (s) { return it.soldout.indexOf(s) >= 0; })) || (it.left != null && it.left <= 0);
      var c = d.createElement("article"); c.className = "jc" + (out ? " off" : "");
      var im = d.createElement("button"); im.type = "button"; im.className = "jim"; im.setAttribute("aria-label", "Choose size for " + it.name);
      if (it.img) im.insertAdjacentHTML("beforeend", '<img class="fr" src="' + esc(it.img) + '" alt="' + esc(it.name) + ' front" loading="lazy" decoding="async">');
      if (it.img2) im.insertAdjacentHTML("beforeend", '<img class="bk" src="' + esc(it.img2) + '" alt="" loading="lazy" decoding="async">');
      if (it.tag || out || it.limited) im.insertAdjacentHTML("beforeend", '<span class="tg">' + esc(out ? "Sold out" : (it.limited ? "Limited edition" : it.tag)) + "</span>");
      var b = d.createElement("div"); b.className = "jb";
      b.insertAdjacentHTML("beforeend", "<h3>" + esc(it.name) + "</h3>" + (it.desc ? "<p>" + esc(it.desc) + "</p>" : "") +
        '<div class="pr"><b>' + inr(it.price) + "</b>" + (it.mrp > it.price ? "<s>" + inr(it.mrp) + "</s>" : "") + '<span class="fd">Free delivery</span></div>' + (it.limited || it.left != null ? '<p class="lt">' + (it.limited ? "Limited edition" : "") + (it.limited && it.left != null ? " · " : "") + esc(leftTxt(it)) + "</p>" : ""));
      var btn = d.createElement("button"); btn.type = "button"; btn.className = "b"; btn.textContent = out ? "Sold out" : "Choose size"; btn.disabled = out || !CFG.open;
      b.appendChild(btn); c.appendChild(im); c.appendChild(b); box.appendChild(c);
      var open = function () { if (!out && CFG.open) productSheet(it); };
      im.addEventListener("click", open); btn.addEventListener("click", open);
    });
    fab();
  }
  function fab() {
    var n = 0; cart.forEach(function (l) { n += l.qty; });
    var f = $("cartfab"); f.hidden = !n; $("cartn").textContent = n; $("cartt").textContent = inr(totals().total);
  }
  function saveCart() { lsSet(LS_CART, cart); fab(); }

  /* ---------- sheet (modal) ---------- */
  var ov = $("ov"), sh = $("sh"), sheet = $("sheet");
  function openSheet() {
    FOCUS = d.activeElement; ov.hidden = false; d.body.style.overflow = "hidden";
    requestAnimationFrame(function () { ov.classList.add("on"); sheet.focus({ preventScroll: true }); });
  }
  function closeSheet() {
    ov.classList.remove("on"); d.body.style.overflow = "";
    setTimeout(function () { ov.hidden = true; sh.textContent = ""; }, 250);
    if (FOCUS && FOCUS.focus) try { FOCUS.focus({ preventScroll: true }); } catch (e) {}
  }
  $("sx").addEventListener("click", closeSheet);
  ov.addEventListener("click", function (e) { if (e.target === ov) closeSheet(); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !ov.hidden) closeSheet(); });
  function steps(n) { var h = '<ol class="steps" aria-hidden="true">'; for (var i = 1; i <= 4; i++) h += '<li class="' + (i <= n ? "on" : "") + '"></li>'; return h + "</ol>"; }
  function setSheet(html) { sh.innerHTML = html; sheet.scrollTop = 0; }

  /* ---------- product sheet ---------- */
  function productSheet(it) {
    var qs0 = new URLSearchParams(location.search), q0 = +qs0.get("qty") || 1, s0 = qs0.get("size") || "", n0 = (qs0.get("name") || "").toUpperCase().replace(/[^A-Z0-9 .]/g, "").slice(0, 12);
    var st = { size: it.sizes.length === 1 ? it.sizes[0] : (it.sizes.indexOf(s0) >= 0 && it.soldout.indexOf(s0) < 0 ? s0 : ""), qty: Math.max(1, Math.min(Math.max(1, maxQty(it)), q0)), pname: it.custom ? n0 : "", pnum: "" };
    var pp = +CFG.print_price || 0;
    var html = '<h2 id="sh-t">' + esc(it.name) + "</h2><p class=\"sub\">" + inr(it.price) + " each · Free delivery" + (it.custom && pp ? " · name and number +" + inr(pp) : "") + "</p>" + (it.limited || it.left != null ? '<p class="lt">' + (it.limited ? "Limited edition" : "") + (it.limited && it.left != null ? " · " : "") + esc(leftTxt(it)) + "</p>" : "") +
      '<div class="pv"><div class="pvi">' + (it.img2 || it.img ? '<img src="' + esc(it.img2 || it.img) + '" alt="">' : "") +
      '<div class="pvp" id="pvp" style="color:' + (it.tone === "light" ? "#f4f4f4" : "#16181f") + '"><span id="pvn"></span><em id="pvm"></em></div></div>' +
      "<div>" + (it.sizes.length ? '<span class="lbl" id="szl">Size</span><div class="chips" role="group" aria-labelledby="szl" id="szc"></div>' : "") +
      '<span class="lbl">Quantity</span><div class="qty"><button type="button" id="qm" aria-label="Less">−</button><output id="qv" aria-live="polite">1</output><button type="button" id="qp" aria-label="More">+</button></div></div></div>' +
      (it.custom ? '<span class="lbl">Print on the back (optional)</span><div class="two"><input id="jb-name" type="text" maxlength="12" placeholder="NAME e.g. RAHUL" autocomplete="off" aria-label="Name on back"><input id="jb-num" type="text" inputmode="numeric" maxlength="2" placeholder="No." autocomplete="off" aria-label="Number on back"></div>' : "") +
      '<p class="err" id="pe" role="alert"></p><button type="button" class="cta" id="add"></button>';
    setSheet(html);
    var szc = $("szc");
    if (szc) it.sizes.forEach(function (s) {
      var b = d.createElement("button"); b.type = "button"; b.className = "chp"; b.textContent = s; b.dataset.s = s;
      var so = it.soldout.indexOf(s) >= 0; b.disabled = so; if (so) b.title = "Sold out";
      b.setAttribute("aria-pressed", "false"); szc.appendChild(b);
    });
    function paint() {
      if (szc) [].forEach.call(szc.children, function (b) { var on = b.dataset.s === st.size; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
      $("qv").textContent = st.qty;
      var u = it.price + (it.custom && (st.pname || st.pnum) ? pp : 0);
      $("add").textContent = "Add to cart · " + inr(u * st.qty);
      if ($("pvn")) { $("pvn").textContent = st.pname.toUpperCase(); $("pvm").textContent = st.pnum; }
    }
    if (szc) szc.addEventListener("click", function (e) { var b = e.target.closest("button[data-s]"); if (!b || b.disabled) return; st.size = b.dataset.s; $("pe").textContent = ""; paint(); });
    $("qm").addEventListener("click", function () { if (st.qty > 1) { st.qty--; paint(); } });
    $("qp").addEventListener("click", function () { if (st.qty < maxQty(it)) { st.qty++; paint(); } else if (it.left != null && st.qty >= it.left) { $("pe").textContent = "Only " + it.left + " pieces left of this limited edition."; } });
    if ($("jb-name")) {
      $("jb-name").addEventListener("input", function () { this.value = this.value.replace(/[^A-Za-z0-9 .]/g, "").toUpperCase(); st.pname = this.value.trim(); paint(); });
      $("jb-num").addEventListener("input", function () { this.value = this.value.replace(/\D/g, "").slice(0, 2); st.pnum = this.value; paint(); });
    }
    $("add").addEventListener("click", function () {
      if (it.sizes.length && !st.size) { $("pe").textContent = "Please choose a size first."; return; }
      if (maxQty(it) < 1) { $("pe").textContent = "No pieces left of this limited edition."; return; }
      if (st.qty > maxQty(it)) st.qty = maxQty(it);
      var key = function (l) { return [l.id, l.size, l.pname, l.pnum].join("|"); }, nl = { id: it.id, size: st.size, qty: st.qty, pname: st.pname, pnum: st.pnum }, hit = null;
      cart.forEach(function (l) { if (key(l) === key(nl)) hit = l; });
      if (hit) hit.qty = Math.min(10, hit.qty + nl.qty); else cart.push(nl);
      saveCart(); cartSheet();
    });
    if ($("jb-name") && st.pname) $("jb-name").value = st.pname;
    paint(); openSheet();
  }

  /* ---------- cart ---------- */
  function lineHtml(l, i) {
    var it = find(l.id); if (!it) return "";
    var pr = (l.pname || l.pnum) && it.custom ? "Back: " + esc((l.pname + " " + l.pnum).trim()) : "";
    return '<div class="ln">' + (it.img ? '<img src="' + esc(it.img) + '" alt="">' : "<span></span>") + "<div><b>" + esc(it.name) + "</b><small>" + (l.size ? "Size " + esc(l.size) + " · " : "") + "Qty " + l.qty + "</small>" + (pr ? "<small>" + pr + "</small>" : "") +
      '<button type="button" class="rm" data-rm="' + i + '">Remove</button></div><b>' + inr(unit(it, l) * l.qty) + "</b></div>";
  }
  function sumHtml() {
    var t = totals(), fo = +(CFG.ship && CFG.ship.free_over) || 0;
    return '<div class="sum"><div><span>Items</span><span>' + inr(t.sub) + "</span></div><div><span>Delivery</span><span>" + (t.ship ? inr(t.ship) : "Free") + "</span></div>" +
      (fo > 0 && t.ship && t.sub < fo ? '<div style="font-size:13px;color:#98a2b8"><span>Add ' + inr(fo - t.sub) + " more for free delivery</span></div>" : "") +
      '<div class="tt"><span>Total</span><span>' + inr(t.total) + "</span></div></div>";
  }
  function cartSheet() {
    cart = cart.filter(function (l) { return find(l.id); });
    if (!cart.length) { setSheet('<h2 id="sh-t">Your cart</h2><p class="empty">Your cart is empty.</p><button type="button" class="cta o" id="keep">Browse jerseys</button>'); $("keep").addEventListener("click", closeSheet); if (ov.hidden) openSheet(); fab(); return; }
    setSheet(steps(1) + '<h2 id="sh-t">Your cart</h2><div>' + cart.map(lineHtml).join("") + "</div>" + sumHtml() +
      '<button type="button" class="cta" id="go">Continue to delivery</button><button type="button" class="cta o" id="more">Add another jersey</button>');
    sh.querySelectorAll("[data-rm]").forEach(function (b) { b.addEventListener("click", function () { cart.splice(+b.dataset.rm, 1); saveCart(); cartSheet(); renderCat(); }); });
    $("more").addEventListener("click", closeSheet);
    $("go").addEventListener("click", function () { if (!CFG.open) { toast("The shop is closed for new orders right now."); return; } formSheet(); });
    if (ov.hidden) openSheet();
  }
  $("cartfab").addEventListener("click", cartSheet);

  /* ---------- delivery form ---------- */
  var BUYER = lsGet("ie_jbuyer", {});
  function formSheet() {
    var b = BUYER || {};
    setSheet(steps(2) + '<h2 id="sh-t">Delivery details</h2><p class="sub">We use these only to deliver your order and to find it when you track it.</p>' +
      '<form class="f" id="of" novalidate autocomplete="on"><label>Full name<input id="o-n" name="name" autocomplete="name" maxlength="60" value="' + esc(b.name) + '" required></label>' +
      '<div class="g2"><label>Mobile number<input id="o-p" name="tel" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="14" placeholder="10-digit mobile" value="' + esc(b.phone) + '" required></label>' +
      '<label>Email (optional)<input id="o-e" name="email" type="email" autocomplete="email" maxlength="120" value="' + esc(b.email) + '"></label></div>' +
      '<label>Address<textarea id="o-a" name="address" autocomplete="street-address" maxlength="200" placeholder="House no, street, area, landmark" required>' + esc(b.address) + "</textarea></label>" +
      '<div class="g2"><label>City<input id="o-c" name="city" autocomplete="address-level2" maxlength="60" value="' + esc(b.city) + '" required></label><label>State<input id="o-s" name="state" autocomplete="address-level1" maxlength="40" value="' + esc(b.state) + '" required></label></div>' +
      '<label>PIN code<input id="o-z" name="pin" inputmode="numeric" autocomplete="postal-code" maxlength="6" placeholder="6 digits" value="' + esc(b.pin) + '" required></label>' +
      '<label>Note for us (optional)<input id="o-m" maxlength="200" placeholder="Anything we should know"></label>' +
      '<p class="err" id="oe" role="alert"></p><button type="submit" class="cta" id="po">Place order · ' + inr(totals().total) + '</button><button type="button" class="cta o" id="bk">Back to cart</button></form>');
    $("bk").addEventListener("click", cartSheet);
    $("of").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (i) { return $(i).value.trim(); }, er = $("oe");
      var o = { name: v("o-n"), phone: digits(v("o-p")), email: v("o-e"), address: v("o-a"), city: v("o-c"), state: v("o-s"), pincode: v("o-z"), note: v("o-m") };
      var msg = o.name.length < 2 ? ERR.bad_name : !/^[6-9]\d{9}$/.test(o.phone) ? ERR.bad_phone : o.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.email) ? ERR.bad_email : o.address.length < 8 || o.city.length < 2 || o.state.length < 2 ? ERR.bad_address : !/^[1-9]\d{5}$/.test(o.pincode) ? ERR.bad_pin : "";
      if (msg) { er.textContent = msg; return; }
      er.textContent = ""; var btn = $("po"); btn.disabled = true; btn.textContent = "Placing your order…";
      o.items = cart.map(function (l) { return { id: l.id, size: l.size, qty: l.qty, pname: l.pname, pnum: l.pnum }; });
      lsSet("ie_jbuyer", { name: o.name, phone: o.phone, email: o.email, address: o.address, city: o.city, state: o.state, pin: o.pincode }); BUYER = lsGet("ie_jbuyer", {});
      rpc("shop_place_order", { p: o }).then(function (r) {
        ORD = { code: r.code, phone: o.phone, total: r.total, at: Date.now() }; lsSet(LS_ORD, ORD);
        cart = []; saveCart(); renderCat(); paySheet();
      }).catch(function (x) { er.textContent = x.message; btn.disabled = false; btn.textContent = "Place order · " + inr(totals().total); });
    });
  }

  /* ---------- pay by UPI ---------- */
  function upiLink(o) { return "upi://pay?pa=" + encodeURIComponent(CFG.upi) + "&pn=" + encodeURIComponent(CFG.upn) + "&am=" + (+o.total).toFixed(2) + "&mam=" + (+o.total).toFixed(2) + "&cu=INR&tn=" + encodeURIComponent("Order " + o.code); }
  function qrSvg(text) {
    try { var q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch (e) { return ""; }
  }
  function mobile() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (matchMedia && matchMedia("(pointer:coarse)").matches); }
  function paySheet() {
    var o = ORD; if (!o) return;
    var upi = CFG.upi ? upiLink(o) : "", help = "https://wa.me/" + CFG.wa + "?text=" + encodeURIComponent("Hi Indian Elite, my jersey order is " + o.code + " (" + inr(o.total) + ").");
    var h = steps(3) + '<h2 id="sh-t">Pay ' + inr(o.total) + " by UPI</h2><p class=\"sub\">Order <span class=\"ocode\">" + esc(o.code) + "</span> is saved. It is confirmed after we verify your payment.</p>";
    if (CFG.upi) {
      h += '<div class="paybox"><div class="amt">' + inr(o.total) + "</div>" +
        (mobile() ? '<a class="cta" style="text-decoration:none;display:grid;place-items:center;margin:0" id="upl" href="' + esc(upi) + '">Pay with your UPI app</a>' : "") +
        '<div class="qrw" id="qr" aria-label="UPI QR code. Scan with any UPI app."></div><p style="margin:0;font-size:13px;color:#98a2b8">' + (mobile() ? "Or scan this QR from another phone." : "Scan with GPay, PhonePe, Paytm or any UPI app.") + "</p>" +
        '<div class="upr"><span>UPI ID</span><b id="upid">' + esc(CFG.upi) + '</b><button type="button" class="mini" id="cpy">Copy</button></div></div>' +
        '<ol class="ol"><li>Pay exactly <b>' + inr(o.total) + "</b> (the amount is fixed for this order; a different amount will not be accepted). Put <b>" + esc(o.code) + "</b> in the note if your app asks.</li><li>Open the payment in your UPI app and copy the <b>UTR / reference number</b>.</li><li>Paste it below and press <b>I have paid</b>.</li></ol>";
    } else {
      h += '<div class="noupi">Online payment is being set up. Your order is saved. Message us on WhatsApp with your order code and we will send the payment details.</div>';
    }
    h += '<form class="f" id="pf" autocomplete="off" style="margin-top:14px"><label>UTR / payment reference<input id="utr" maxlength="26" placeholder="e.g. 4091 2345 6789" inputmode="text" autocapitalize="characters"></label><p class="err" id="pe" role="alert"></p>' +
      '<button type="submit" class="cta" id="paid">I have paid</button></form><a class="cta o" style="text-decoration:none;display:grid;place-items:center" href="' + esc(help) + '" target="_blank" rel="noopener">Need help? WhatsApp us</a>';
    setSheet(h);
    if (CFG.upi) {
      var qs = qrSvg(upi); if (qs) $("qr").innerHTML = qs; else $("qr").parentNode.removeChild($("qr"));
      $("cpy").addEventListener("click", function () { var t = CFG.upi, b = this; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "Copied"; }, function () { var r = d.createRange(); r.selectNodeContents($("upid")); var g = getSelection(); g.removeAllRanges(); g.addRange(r); b.textContent = "Select and copy"; }); });
    }
    $("pf").addEventListener("submit", function (e) {
      e.preventDefault(); var u = $("utr").value.replace(/[^A-Za-z0-9]/g, "");
      if (u.length < 8 || u.length > 22) { $("pe").textContent = ERR.bad_utr; return; }
      $("pe").textContent = ""; var b = $("paid"); b.disabled = true; b.textContent = "Sending…";
      rpc("shop_pay", { p_code: o.code, p_phone: o.phone, p_utr: u }).then(function () { doneSheet(o, u); lsSet(LS_ORD, null); ORD = null; resumeBar(); })
        .catch(function (x) { $("pe").textContent = x.message; b.disabled = false; b.textContent = "I have paid"; });
    });
    if (ov.hidden) openSheet();
  }
  function doneSheet(o, utr) {
    var wa = "https://wa.me/" + CFG.wa + "?text=" + encodeURIComponent("Hi Indian Elite, I paid " + inr(o.total) + " for order " + o.code + ". UTR: " + utr);
    setSheet(steps(4) + '<div class="ok"><div class="tick">✓</div><h2 id="sh-t" style="margin:0 0 6px">Payment sent for checking</h2><p class="sub" style="margin:0 auto 14px">Order <span class="ocode">' + esc(o.code) + "</span><br>We verify the payment and confirm your order, usually within a few hours. Save this code. You need it, with your phone number, to track the order.</p></div>" +
      '<button type="button" class="cta" id="trk">Track this order</button><a class="cta o" style="text-decoration:none;display:grid;place-items:center" href="' + esc(wa) + '" target="_blank" rel="noopener">Tell us on WhatsApp</a>');
    $("trk").addEventListener("click", function () { closeSheet(); $("tc").value = o.code; $("tp").value = o.phone; $("track").scrollIntoView({ behavior: "smooth", block: "start" }); doTrack(o.code, o.phone); });
  }

  /* ---------- resume an unpaid order ---------- */
  function resumeBar() {
    var r = $("resume"); r.textContent = "";
    if (!ORD) { r.hidden = true; return; }
    r.hidden = false;
    var s = d.createElement("span"); s.textContent = "You have an order waiting for payment: " + ORD.code + " (" + inr(ORD.total) + ")."; r.appendChild(s);
    var b = d.createElement("button"); b.type = "button"; b.className = "b"; b.textContent = "Pay now"; b.addEventListener("click", paySheet); r.appendChild(b);
    var c = d.createElement("button"); c.type = "button"; c.className = "b o"; c.textContent = "Cancel order";
    c.addEventListener("click", function () { c.disabled = true; rpc("shop_cancel", { p_code: ORD.code, p_phone: ORD.phone }).then(function () { toast("Order cancelled."); }, function (x) { toast(x.message); }).then(function () { ORD = null; lsSet(LS_ORD, null); resumeBar(); }); });
    r.appendChild(c);
  }

  /* ---------- track ---------- */
  var FLOW = [["pending", "Order placed", "Waiting for your payment"], ["paid_submitted", "Payment received", "We are verifying your UTR"], ["confirmed", "Order confirmed", "Your jersey is being prepared"], ["shipped", "Shipped", "On its way to you"], ["delivered", "Delivered", "Enjoy the colours"]];
  function doTrack(code, phone) {
    var box = $("tr"); box.innerHTML = '<p class="sub">Looking up your order…</p>';
    rpc("shop_track", { p_code: code, p_phone: phone }).then(function (o) {
      var idx = 0; FLOW.forEach(function (f, i) { if (f[0] === o.status) idx = i; });
      var dead = o.status === "cancelled" || o.status === "refunded";
      var h = '<p><span class="badge' + (dead ? " bad" : "") + '">' + esc(o.status.replace("_", " ")) + "</span> &nbsp; <b class=\"ocode\">" + esc(o.code) + "</b></p><p class=\"sub\">" +
        (o.items || []).map(function (l) { return esc(l.name) + (l.size ? " (" + esc(l.size) + ")" : "") + " × " + l.qty + (l.pname || l.pnum ? " · back: " + esc((l.pname + " " + l.pnum).trim()) : ""); }).join("<br>") + "<br><b>Total " + inr(o.total) + "</b></p>";
      if (!dead) {
        h += '<ol class="tl">' + FLOW.map(function (f, i) { return '<li class="' + (i <= idx ? "done" : "") + (i === idx ? " cur" : "") + '"><b>' + f[1] + "</b><small>" + (i === idx ? f[2] : "") + "</small></li>"; }).join("") + "</ol>";
        if (o.status === "shipped" && (o.courier || o.tracking)) h += '<p class="sub"><b>Courier:</b> ' + esc(o.courier || "-") + " &nbsp; <b>Tracking:</b> " + esc(o.tracking || "-") + "</p>";
        if (o.status === "pending") h += '<button type="button" class="b" id="tpay">Pay now</button>';
      } else h += '<p class="sub">This order is ' + esc(o.status) + ". Message us on WhatsApp if you have a question.</p>";
      box.innerHTML = h;
      var tp = $("tpay"); if (tp) tp.addEventListener("click", function () { ORD = { code: o.code, phone: digits(phone), total: o.total }; lsSet(LS_ORD, ORD); paySheet(); });
    }).catch(function (x) { box.innerHTML = '<p class="err">' + esc(x.message) + "</p>"; });
  }
  $("tf").addEventListener("submit", function (e) { e.preventDefault(); var c = $("tc").value.trim().toUpperCase(), p = digits($("tp").value); if (c.length < 4 || p.length !== 10) { $("tr").innerHTML = '<p class="err">Enter your order code and 10-digit phone number.</p>'; return; } doTrack(c, p); });
  $("tc").addEventListener("input", function () { this.value = this.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""); });

  /* ---------- boot ---------- */
  cart = (lsGet(LS_CART, []) || []).filter(function (l) { return l && typeof l.id === "string" && l.qty > 0 && l.qty <= 10; }).map(function (l) { return { id: l.id, size: String(l.size || ""), qty: l.qty | 0, pname: String(l.pname || ""), pnum: String(l.pnum || "") }; });
  ORD = lsGet(LS_ORD, null); if (ORD && (!ORD.code || Date.now() - (ORD.at || 0) > 3 * 864e5)) { ORD = null; lsSet(LS_ORD, null); }
  loadCfg().then(function (c) { CFG = c; return loadStock(); }).then(function () {
    var c = CFG; $("fine").textContent = CFG.note || "Prices are in Indian rupees. Name and number printing is made to order. Questions? Message us on WhatsApp with your order code.";
    renderCat(); resumeBar();
    /* live stock: every 30 s (tab visible, no sheet open) re-read the pieces left and redraw the catalogue only if a number changed */
    setInterval(function () {
      if (d.hidden || !ov.hidden || !CFG.items.some(function (i) { return i.pieces > 0; })) return;
      var sig = function () { return CFG.items.map(function (i) { return i.left; }).join(","); }, before = sig();
      loadStock().then(function () { if (ov.hidden && sig() !== before) renderCat(); });
    }, 30000);
    var qs = new URLSearchParams(location.search), want = qs.get("item");
    if (want && CFG.open) { var it = find(want); if (it) {
      var sz0 = qs.get("size") || "";
      if (qs.get("checkout") === "1" && sz0 && it.sizes.indexOf(sz0) >= 0 && it.soldout.indexOf(sz0) < 0) {
        var nm0 = (qs.get("name") || "").toUpperCase().replace(/[^A-Z0-9 .]/g, "").slice(0, 12);
        cart = [{ id: it.id, size: sz0, qty: Math.max(1, Math.min(10, +qs.get("qty") || 1)), pname: it.custom ? nm0 : "", pnum: "" }]; saveCart(); formSheet(); openSheet();
      } else productSheet(it);
    } }
    else if (ORD && qs.get("pay") === "1") paySheet();
  });
})();
