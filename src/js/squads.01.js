(function(){
var box=document.getElementById('sqd');if(!box||box.dataset.on)return;box.dataset.on=1;
var SB='https://zmtpzdnwzqoswwvgbdbu.supabase.co',KEY='sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5',CK='ie_pl_squads';
var DEF=[{n:'IE Pros',pill:'Pro roster',slots:[{r:'IGL',h:'Ze Deku',nm:'Aryan',ds:'In-game leader. Calls drops, rotations and final-zone plays.'},{r:'Sniper',h:'Pain',nm:'Aditya',ds:'Holds high ground and long angles.'},{r:'Pro',h:'Rage'}]}];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
var H=/squads/.test(location.pathname)?'h1':'h2';
box.innerHTML='<div class="sq2"><'+H+'>Our squads</'+H+'><div class="sq2-l"></div></div>';
var list=box.querySelector('.sq2-l');
function card(x){var open=x.t==='o';if(!open&&!x.h)return'';
 var pic=/^(https:\/\/|data:image\/|\/img\/)/.test(x.ph||'')?'<img src="'+esc(x.ph)+'" alt="" loading="lazy">':'<i aria-hidden="true">'+esc(open?'+':String(x.h).charAt(0))+'</i>';
 return'<li>'+pic+'<div><b>'+esc(open?'Open slot':x.h)+'</b><small>'+esc(x.r||'Player')+(x.nm?', '+esc(x.nm):'')+'</small>'+(x.ds?'<p>'+esc(x.ds)+'</p>':'')+(open?'<a href="/register.html">Apply</a>':'')+'</div></li>'}
function draw(q){var h=q.filter(function(s){return s&&s.live!==false&&!/diva|girls/i.test(s.n)}).sort(function(a,b){return(a.o||0)-(b.o||0)}).map(function(s){var c=(s.slots||[]).filter(Boolean).filter(function(x){return x.t!=='t'}).map(card).join('');return c?'<section><h3>'+esc(s.n)+(s.pill?'<span>'+esc(s.pill)+'</span>':'')+'</h3><ul>'+c+'</ul></section>':''}).join('');if(h)list.innerHTML=h;return h}
function apply(raw){try{var o=JSON.parse(raw);return draw(Object.keys(o).map(function(k){return o[k]}))}catch(e){return''}}
draw(DEF);
try{apply(localStorage.getItem(CK))}catch(e){}
fetch(SB+'/rest/v1/site_data?key=eq.ie_pl_squads&select=value',{cache:'no-store',headers:{apikey:KEY}}).then(function(r){return r.json()}).then(function(r){apply(r[0].value)}).catch(function(){});
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 var last;function rest(){if(last){['--rx','--ry','--y'].forEach(function(k){last.style.removeProperty(k)});last=null}}
 list.addEventListener('pointermove',function(e){var c=e.target.closest('li');if(c!==last)rest();if(!c)return;last=c;var r=c.getBoundingClientRect();
  c.style.setProperty('--rx',((.5-(e.clientY-r.top)/r.height)*8).toFixed(1)+'deg');c.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*10).toFixed(1)+'deg');c.style.setProperty('--y','-6px')});
 list.addEventListener('pointerleave',rest);
}
})();
