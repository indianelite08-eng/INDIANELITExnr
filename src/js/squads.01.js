(function(){
var box=document.getElementById('sqd');if(!box)return;
var SB='https://zmtpzdnwzqoswwvgbdbu.supabase.co',KEY='sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5',CK='ie_pl_squads',SQ=[],sel='all',q='';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function name(s){return /^\d+$/.test(String(s.n).trim())?'Squad '+s.n:String(s.n||'Squad')}
box.innerHTML='<p class="sqd-k">The roster</p>'+(/squads/.test(location.pathname)?'<h1>Meet the squads</h1>':'<h2>Our squads</h2>')+'<input type="search" placeholder="Search player or role" aria-label="Search players"><div class="sqd-t"></div><div class="sqd-l" aria-live="polite">Loading squads…</div>';
var tabs=box.querySelector('.sqd-t'),list=box.querySelector('.sqd-l');
function row(x){var open=x.t==='o';if(!open&&!x.h)return'';if(q&&(open||(x.h+' '+(x.nm||'')+' '+(x.r||'')).toLowerCase().indexOf(q)<0))return'';
 var pic=/^(https:\/\/|data:image\/)/.test(x.ph||'')?'<img src="'+esc(x.ph)+'" alt="" loading="lazy">':open?'+':esc(String(x.h).replace(/^IE[.\s_-]*/i,'').charAt(0).toUpperCase());
 return'<li><i>'+pic+'</i><span><b>'+esc(open?'Open slot':x.h)+'</b><small>'+esc(x.r||'Player')+(x.nm?' · '+esc(x.nm):'')+'</small></span>'+(open?'<a href="/register.html">Apply</a>':'')+'</li>'}
function draw(){
 tabs.innerHTML=[{id:'all',n:'All'}].concat(SQ).map(function(s){return'<button type="button" data-v="'+esc(s.id)+'" aria-pressed="'+(String(s.id)===sel)+'">'+esc(s.id==='all'?'All':name(s))+'</button>'}).join('');
 list.innerHTML=SQ.filter(function(s){return sel==='all'||String(s.id)===sel}).map(function(s){var r=(s.slots||[]).filter(Boolean).filter(function(x){return x.t!=='t'}).map(row).join('');return r?'<section><h3>'+esc(name(s))+(s.pill?' <em>'+esc(s.pill)+'</em>':'')+'</h3><ul>'+r+'</ul></section>':''}).join('')||'<p>No players to show.</p>'}
function apply(raw){try{var d=JSON.parse(raw);SQ=Object.keys(d).map(function(k){var s=d[k];if(s&&s.id==null)s.id=k;return s}).filter(function(s){return s&&s.live!==false}).sort(function(a,b){return(a.o==null?1e9:a.o)-(b.o==null?1e9:b.o)});draw();return true}catch(e){return false}}
tabs.onclick=function(e){var b=e.target.closest('button');if(b){sel=b.dataset.v;draw()}};
box.querySelector('input').oninput=function(){q=this.value.trim().toLowerCase();draw()};
var old;try{old=localStorage.getItem(CK)}catch(e){}
if(old)apply(old);
fetch(SB+'/rest/v1/site_data?key=eq.ie_pl_squads&select=value',{cache:'no-store',headers:{apikey:KEY}}).then(function(r){return r.json()}).then(function(r){apply(r[0].value)}).catch(function(){if(!SQ.length)list.textContent='Could not load squads. Check your internet and refresh.'});
})();
