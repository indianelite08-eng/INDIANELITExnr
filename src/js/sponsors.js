/* Sponsors & partners strip (v87). Shows the logos saved in Elite HQ > Gallery & sponsors.
   Put <div id="ie-sponsors"></div> anywhere to place it; on pages without one it goes above the footer.
   Nothing is drawn when there are no sponsors, so an empty site stays clean. */
(function () {
  if (window.__ieSponsors || /admin\.html|control-room/.test(location.pathname)) return;
  window.__ieSponsors = 1;
  var SB = 'https://zmtpzdnwzqoswwvgbdbu.supabase.co', KEY = 'sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  function okImg(u) { return /^(https:\/\/|\/img\/|data:image\/(png|jpeg|webp);base64,)/.test(String(u || '')) }
  function okLink(u) { return /^https:\/\//i.test(String(u || '')) }
  var TIER = { title: 0, gold: 1, partner: 2 };
  function draw(list) {
    list = (Array.isArray(list) ? list : []).filter(function (s) { return s && s.n && s.on !== false && okImg(s.logo) });
    var host = document.getElementById('ie-sponsors');
    if (!list.length) { if (host) host.hidden = true; return }
    if (!host) {
      var f = document.querySelector('footer'); if (!f) return;
      host = document.createElement('div'); host.id = 'ie-sponsors'; f.parentNode.insertBefore(host, f);
    }
    list.sort(function (a, b) { return (TIER[a.tier] != null ? TIER[a.tier] : 2) - (TIER[b.tier] != null ? TIER[b.tier] : 2) });
    host.hidden = false; host.className = 'sp';
    host.innerHTML = '<div class="sp-w"><p class="sp-k">Backed by</p><ul class="sp-l">' +
      list.map(function (s) {
        var img = '<img src="' + esc(s.logo) + '" alt="' + esc(s.n) + '" loading="lazy" decoding="async" height="44">';
        var inner = okLink(s.u) ? '<a href="' + esc(s.u) + '" target="_blank" rel="sponsored noopener" title="' + esc(s.n) + '">' + img + '</a>' : img;
        return '<li class="sp-' + esc(s.tier || 'partner') + '">' + inner + '</li>';
      }).join('') + '</ul><a class="sp-cta" href="/#spn">Become a partner</a></div>';
  }
  var cached = null; try { cached = JSON.parse(localStorage.getItem('ie_sponsors') || 'null') } catch (e) { }
  function go() {
    if (cached) draw(cached);
    fetch(SB + '/rest/v1/site_data?key=eq.ie_sponsors&select=value', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
      .then(function (r) { return r.json() }).then(function (a) {
        var v = a && a[0] && JSON.parse(a[0].value); if (Array.isArray(v)) { try { localStorage.setItem('ie_sponsors', JSON.stringify(v)) } catch (e) { } draw(v) }
      }).catch(function () { });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
