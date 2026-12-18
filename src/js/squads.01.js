(function(){
var box=document.getElementById('sqd');if(!box||box.dataset.on)return;box.dataset.on=1;
var SB='https://zmtpzdnwzqoswwvgbdbu.supabase.co',KEY='sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5',CK='ie_pl_squads';
var DEF=[{"id":"lu2","n":"IE Main Squad","pill":"Main roster","live":true,"slots":[{"r":"","h":"IE.SHIV","nm":"","ds":"","uid":"2433224777","ph":"/img/main-shiv.webp","t":"p"},{"r":"","h":"IE.DEEPX","nm":"","ds":"","uid":"1980097488","ph":"/img/main-deepx.webp","t":"p"},{"r":"","h":"IE.SYPHER","nm":"","ds":"","uid":"1794385528","ph":"/img/main-sypher.webp","t":"p"},{"r":"","h":"IE.WHITE","nm":"","ds":"","uid":"1787348584","ph":"/img/main-white.webp","t":"p"},{"r":"","h":"IE.AIMGHOST","nm":"","ds":"","uid":"946724553","ph":"/img/main-aimghost.webp","t":"p"}],"o":0},{n:'IE Pros',pill:'Pro roster',o:1,slots:[{r:'IGL',h:'IE.DEKU',nm:'Aryan',ph:'/img/deku.webp',ds:'In-game leader. Calls drops, rotations and final-zone plays.'},{r:'Sniper',h:'Pain',nm:'Aditya',ds:'Holds high ground and long angles.'},{r:'Pro',h:'Rage'}]},{id:'lu3',n:'IE Ultimate',pill:'Announcing soon',o:2,slots:[{r:'IGL',t:'t'},{r:'Rusher',t:'t'},{r:'Sniper',t:'t'},{r:'Support',t:'t'},{r:'Flanker',t:'t'}]}];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
var H=/squads/.test(location.pathname)?'h1':'h2';
box.innerHTML='<div class="sq2"><p class="sq2-k">Rosters</p><'+H+'>Our squads</'+H+'><p class="sq2-sub">Tall cards, one squad at a time. Open slots are where you can join.</p><div class="sq2-tabs" role="tablist" aria-label="Squads"></div><div class="sq2-strip" aria-hidden="true"></div><div class="sq2-l"></div></div>';
var list=box.querySelector('.sq2-l'),tabs=box.querySelector('.sq2-tabs'),strip=box.querySelector('.sq2-strip');
var DATA=[],cur=0;
function card(x,i){var open=x.t==='o'||x.t==='t'||!x.h;
 if(open)return'<li class="open" style="--i:'+i+'"><div class="ph"><span class="plus">+</span></div><div class="meta"><b>Open slot</b><small>'+esc(x.r||'Player')+'</small><a class="btn sm" href="/register.html">Apply</a></div></li>';
 if(!x.ph&&/deku/i.test(x.h||''))x.ph='/img/deku.webp';
 var photo=/^(https:\/\/|data:image\/|\/img\/)/.test(x.ph||'');
 return'<li style="--i:'+i+'"><div class="ph">'+(photo?'<img src="'+esc(x.ph)+'" alt="'+esc(x.h)+'" loading="lazy">':'<span class="mono">'+esc(String(x.h).charAt(0).toUpperCase())+'</span>')+'<span class="no">'+String(i+1).padStart(2,'0')+'</span></div><div class="meta"><b>'+esc(x.h)+'</b><small>'+esc(x.r||'Player')+(x.nm?' · '+esc(x.nm):'')+'</small>'+(x.uid?'<small class="uid">UID '+esc(x.uid)+'</small>':'')+(x.ds?'<p>'+esc(x.ds)+'</p>':'')+'</div></li>'}
function paint(){var S=DATA[cur];if(!S)return;
 var slots=(S.slots||[]).filter(Boolean);
 list.innerHTML='<div class="sq2-h">'+(S.pill?'<span class="tag">'+esc(S.pill)+'</span>':'')+'<span class="cnt">'+S.f+' of '+slots.length+' filled</span></div><ul>'+slots.map(card).join('')+'</ul>';
 strip.innerHTML=slots.map(function(x,i){var f=!(x.t==='o'||x.t==='t'||!x.h);return'<i class="'+(f?'on':'')+'" style="--i:'+i+'"></i>'}).join('');
 [].forEach.call(tabs.children,function(b,i){b.classList.toggle('on',i===cur);b.setAttribute('aria-selected',i===cur)})}
function draw(q){DATA=q.filter(function(s){return s&&typeof s==='object'}).sort(function(a,b){return(a.o||0)-(b.o||0)}).map(function(s){var sl=(s.slots||[]).filter(Boolean);s.f=sl.filter(function(x){return !(x.t==='o'||x.t==='t'||!x.h)}).length;return s}).filter(function(s){return (s.slots||[]).filter(Boolean).length});
 if(!DATA.length)return'';
 if(cur>=DATA.length)cur=0;
 tabs.innerHTML=DATA.map(function(s,i){return'<button type="button" role="tab" data-i="'+i+'">'+esc(s.n)+'<small>'+s.f+'/'+(s.slots||[]).filter(Boolean).length+'</small></button>'}).join('');
 paint();return'1'}
tabs.addEventListener('click',function(e){var b=e.target.closest('button[data-i]');if(!b)return;cur=+b.dataset.i;paint()});
function apply(raw){try{var o=JSON.parse(raw);return draw(Object.keys(o).map(function(k){return o[k]}))}catch(e){return''}}
draw(DEF);
try{apply(localStorage.getItem(CK))}catch(e){}
fetch(SB+'/rest/v1/site_data?key=eq.ie_pl_squads&select=value',{cache:'no-store',headers:{apikey:KEY}}).then(function(r){return r.json()}).then(function(r){apply(r[0].value)}).catch(function(){});
})();
