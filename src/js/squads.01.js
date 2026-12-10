var SB='https://wpcsrbkvfugoahaberci.supabase.co',KEY='sb_publishable_ErzkbvB07oAlk-H7qgAlew_TyFXHvov',$=function(i){return document.getElementById(i)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var ROLES=[['IGL','🧠','In-game leader. Calls drops, rotations and zone plays.'],['Rusher','⚡','Opens fights and sets the pace for the squad.'],['Sniper','🎯','Holds long angles and picks off key players.'],['Support','🛡️','Heals, throws utility and keeps the squad alive.'],['Nader','💣','Breaks enemy cover with grenades.'],['Flanker','🌀','Cuts angles from the side and punishes late rotations.'],['Substitute','🔁','Ready to step in. Trains with the main squad.']];
function rk(r){r=String(r||'').toUpperCase();return/SUB/.test(r)?'Substitute':/IGL|CAPT|LEAD/.test(r)?'IGL':/SNIP/.test(r)?'Sniper':/NAD|GREN/.test(r)?'Nader':/FLANK/.test(r)?'Flanker':/RUSH/.test(r)?'Rusher':/SUPP|HEAL|MEDIC/.test(r)?'Support':'Player'}
function ico(k){for(var i=0;i<ROLES.length;i++)if(ROLES[i][0]===k)return ROLES[i][1];return'🔥'}
var SQ=[],sel='all',role='all',q='';
function load(){return fetch(SB+'/rest/v1/site_data?key=eq.ie_pl_squads&select=value',{headers:{apikey:KEY,Authorization:'Bearer '+KEY}}).then(function(r){return r.json()}).then(function(d){return JSON.parse(d[0].value)}).catch(function(){try{return JSON.parse(localStorage.getItem('ie_pl_squads')||'null')}catch(e){return null}})}
function chips(id,list,cv,fn){$(id).innerHTML=list.map(function(x){return'<button type="button" class="ch'+(x[0]===cv?' on':'')+'" data-v="'+esc(x[0])+'">'+esc(x[1])+'</button>'}).join('');$(id).onclick=function(e){var b=e.target.closest('button');if(b)fn(b.dataset.v)}}
function fill(S){return(S.slots||[]).filter(function(x){return x&&x.t==='p'&&x.h}).length}
function draw(){var pl=0,op=0,h='',shown=0;
 SQ.forEach(function(S){var f=fill(S);pl+=f;op+=(S.slots||[]).filter(function(x){return x&&x.t==='o'}).length});
 $('a1').textContent=SQ.length;$('a2').textContent=pl;$('a3').textContent=op;
 chips('sqc',[['all','All squads']].concat(SQ.map(function(S){return[S.id,'Squad '+S.n]})),sel,function(v){sel=v;draw()});
 var present={};SQ.forEach(function(S){(S.slots||[]).forEach(function(x){if(x&&x.h||x&&x.t==='o')present[rk(x.r)]=1})});
 chips('rc',[['all','All roles']].concat(ROLES.map(function(r){return r[0]}).filter(function(k){return present[k]}).map(function(k){return[k,ico(k)+' '+k]})),role,function(v){role=v;draw()});
 SQ.forEach(function(S){if(sel!=='all'&&S.id!==sel)return;var cards='',n=0;
  (S.slots||[]).forEach(function(x){if(!x||x.t==='t')return;var k=rk(x.r);if(role!=='all'&&k!==role)return;
   if(x.t==='o'){if(q)return;cards+='<article class="pc op" data-k="'+k+'"><span class="rb">'+ico(k)+' '+esc(x.r||'Any role')+'</span><div class="av">+</div><h3>Open slot</h3><div class="nm">'+esc(x.r||'Any role')+'</div><a class="b" href="/#j">Apply now</a></article>';n++;return}
   if(!x.h)return;if(q&&(x.h+' '+(x.nm||'')+' '+(x.r||'')).toLowerCase().indexOf(q)<0)return;
   cards+='<article class="pc" data-k="'+k+'"><span class="rb">'+ico(k)+' '+esc(x.r||k)+'</span><div class="av">'+(/^(https:\/\/|data:image\/)/.test(x.ph||'')?'<img src="'+esc(x.ph)+'" alt="" loading="lazy" decoding="async">':esc(String(x.h).replace(/^IE[.\s_-]*/i,'').charAt(0).toUpperCase()||'?'))+(k==='IGL'?'<span class="cap" title="Leader">👑</span>':'')+'</div><h3>'+esc(x.h)+'</h3><div class="nm">'+esc(x.nm||'')+'</div>'+(x.ds?'<div class="ds">'+esc(x.ds)+'</div>':'')+'</article>';n++});
  if(!n)return;shown++;
  var tot=(S.slots||[]).filter(function(x){return x&&x.t!=='t'}).length,pc=tot?Math.round(fill(S)/tot*100):0;h+='<div class="sq"><span class="ring" style="--p:'+pc+'"><i>'+pc+'%</i></span><h2>Squad '+esc(S.n)+'</h2>'+(S.pill?'<span class="pl">'+esc(S.pill)+'</span>':'')+'<span class="ct">'+fill(S)+' of '+(S.slots||[]).filter(function(x){return x&&x.t!=='t'}).length+' filled</span></div><div class="g">'+cards+'</div>'});
 $('out').innerHTML=h||'<div class="msg">No players match. Try another squad, role or search.</div>'}
$('q').oninput=function(){q=this.value.toLowerCase().trim();draw()};
$('rl').innerHTML=ROLES.map(function(r){return'<div><b>'+r[1]+' '+r[0]+'</b>'+r[2]+'</div>'}).join('');
load().then(function(d){if(!d){$('out').innerHTML='<div class="msg">Could not load squads. Check your internet and refresh.</div>';return}
 SQ=Object.keys(d).map(function(k){return d[k]}).filter(function(S){return S&&typeof S==='object'&&S.live!==false}).sort(function(a,b){return String(a.n).localeCompare(String(b.n),undefined,{numeric:true})});draw()});
