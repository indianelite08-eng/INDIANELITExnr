(function () {
  var box = document.getElementById('sqd'); if (!box || box.dataset.on) return; box.dataset.on = 1;
  var SB = 'https://zmtpzdnwzqoswwvgbdbu.supabase.co', KEY = 'sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5', CK = 'ie_pl_squads', VK = 'ie_sq_view';
  var DEF = [
    { n: 'IE Pros', pill: 'Pro roster', live: true, o: 1, slots: [{ r: 'IGL', h: 'Ze Deku', nm: 'Aryan', ds: 'In-game leader. Calls drops, rotations and final-zone plays.', t: 'p' }, { r: 'Sniper', h: 'Pain', nm: 'Aditya', ds: 'Holds high ground and long angles.', t: 'p' }, { r: 'Pro', h: 'Rage', nm: 'IE Pro', t: 'p' }] },
    { n: 'Main Roster', pill: 'Announcing soon', live: false, o: 2, slots: [{ r: 'IGL', t: 't' }, { r: 'Rusher', t: 't' }, { r: 'Sniper', t: 't' }, { r: 'Support', t: 't' }, { r: 'Flanker', t: 't' }] }
  ];
  var ROLE = { igl: '#e0552f', rusher: '#f08a5e', sniper: '#f4cdbd', support: '#d96a4a', flanker: '#c24b2c', pro: '#e0552f' };
  var data = DEF, cur = 0, view = 'cards', lastRaw = '';
  try { view = localStorage.getItem(VK) === 'list' ? 'list' : 'cards'; } catch (e) {}
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function pic(x) { return /^(https:\/\/|data:image\/|\/img\/)/.test(x.ph || '') ? '<img src="' + esc(x.ph) + '" alt="" loading="lazy">' : ''; }
  function isOpen(x) { return !x.h || x.t === 'o' || x.t === 't'; }
  function card(x, i) {
    var no = ('0' + (i + 1)).slice(-2), col = ROLE[String(x.r || '').toLowerCase()] || '#e0552f';
    if (isOpen(x)) { var tba = x.t === 't' || (!x.h && x.t !== 'o'); return '<li class="sq3c open" style="--rc:' + col + '"><span class="no">' + no + '</span><span class="rl">' + esc(x.r || 'Player') + '</span><div class="ph"><i aria-hidden="true">+</i></div><b>' + (tba ? 'To be announced' : 'Open slot') + '</b><small>' + (tba ? 'Roster not revealed yet' : 'We are looking for this role') + '</small><a href="/#j">Apply for this role</a></li>'; }
    return '<li class="sq3c" style="--rc:' + col + '"><span class="no">' + no + '</span><span class="rl">' + esc(x.r || 'Player') + '</span><div class="ph">' + (pic(x) || '<i aria-hidden="true">' + esc(String(x.h).charAt(0).toUpperCase()) + '</i>') + '</div><b>' + esc(x.h) + '</b><small>' + (x.nm ? esc(x.nm) : 'Indian Elite') + '</small>' + (x.ds ? '<p>' + esc(x.ds) + '</p>' : '') + '</li>';
  }
  function filled(s) { return (s.slots || []).filter(function (x) { return x && !isOpen(x); }).length; }
  function render() {
    var sq = data, players = 0, open = 0;
    sq.forEach(function (s) { players += filled(s); open += (s.slots || []).filter(function (x) { return x && isOpen(x); }).length; });
    if (cur >= sq.length) cur = 0;
    var s = sq[cur] || { slots: [] }, slots = (s.slots || []).filter(Boolean);
    box.innerHTML = '<div class="sq3"><div class="sq3h"><p class="kick">Free Fire India Esports</p><h1>Our squads</h1><p class="sub">Meet the players wearing the Indian Elite badge. Open slots are roles we want you to try out for.</p>' +
      '<div class="sq3s"><div><b>' + sq.length + '</b><span>Squads</span></div><div><b>' + players + '</b><span>Players</span></div><div><b>' + open + '</b><span>Open slots</span></div></div></div>' +
      '<div class="sq3bar"><div class="sq3t" role="tablist">' + sq.map(function (x, i) { return '<button type="button" role="tab" aria-selected="' + (i === cur) + '" data-i="' + i + '" class="' + (i === cur ? 'on' : '') + '">' + esc(x.n) + (x.live === false ? '<em>Soon</em>' : '') + '</button>'; }).join('') + '</div>' +
      '<div class="sq3v" role="group" aria-label="Squad view"><button type="button" data-v="cards" class="' + (view === 'cards' ? 'on' : '') + '" aria-pressed="' + (view === 'cards') + '">Roster cards</button><button type="button" data-v="list" class="' + (view === 'list' ? 'on' : '') + '" aria-pressed="' + (view === 'list') + '">List</button></div></div>' +
      '<section class="sq3p"><div class="sq3ph"><h2>' + esc(s.n || '') + '</h2>' + (s.pill ? '<span class="pill">' + esc(s.pill) + '</span>' : '') + '<span class="cnt">' + filled(s) + ' of ' + slots.length + ' slots filled</span></div>' +
      '<ul class="sq3g ' + view + '">' + slots.map(card).join('') + '</ul></section>' +
      '<div class="sq3cta"><div><h3>Think you belong here?</h3><p>Send your tryout. We review every application.</p></div><a class="btn" href="/#j">Join tryouts</a></div></div>';
  }
  box.addEventListener('click', function (e) {
    var t = e.target.closest('.sq3t button'), v = e.target.closest('.sq3v button');
    if (t) { cur = +t.dataset.i; render(); var b = box.querySelector('.sq3t button.on'); if (b) b.focus({ preventScroll: true }); }
    if (v) { view = v.dataset.v; try { localStorage.setItem(VK, view); } catch (x) {} render(); var c = box.querySelector('.sq3v button.on'); if (c) c.focus({ preventScroll: true }); }
  });
  function apply(raw) {
    try {
      var o = JSON.parse(raw), a = (Array.isArray(o) ? o : Object.keys(o).map(function (k) { return o[k]; })).filter(function (s) { return s && !/diva|girls/i.test(s.n || ''); }).sort(function (a, b) { return (a.o || 0) - (b.o || 0); });
      if (a.length) { data = a; render(); }
    } catch (e) {}
  }
  function pull() { return fetch(SB + '/rest/v1/site_data?key=eq.' + CK + '&select=value', { cache: 'no-store', headers: { apikey: KEY } }).then(function (r) { return r.json(); }).then(function (r) { var v = r[0].value; if (v !== lastRaw) { lastRaw = v; apply(v); } }).catch(function () {}); }
  render();
  try { apply(localStorage.getItem(CK)); } catch (e) {}
  pull(); setInterval(function () { if (!document.hidden) pull(); }, 45000);
})();
