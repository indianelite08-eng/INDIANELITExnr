var SB='https://zmtpzdnwzqoswwvgbdbu.supabase.co',KEY='sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5',$=function(i){return document.getElementById(i)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var ROLES=[['IGL','🧠','In-game leader. Calls drops, rotations and zone plays.'],['Rusher','⚡','Opens fights and sets the pace for the squad.'],['Sniper','🎯','Holds long angles and picks off key players.'],['Support','🛡️','Heals, throws utility and keeps the squad alive.'],['Nader','💣','Breaks enemy cover with grenades.'],['Flanker','🌀','Cuts angles from the side and punishes late rotations.'],['Substitute','🔁','Ready to step in. Trains with the main squad.']];
function rk(r){r=String(r||'').toUpperCase();return/SUB/.test(r)?'Substitute':/IGL|CAPT|LEAD/.test(r)?'IGL':/SNIP/.test(r)?'Sniper':/NAD|GREN/.test(r)?'Nader':/FLANK/.test(r)?'Flanker':/RUSH/.test(r)?'Rusher':/SUPP|HEAL|MEDIC/.test(r)?'Support':'Player'}
function ico(k){for(var i=0;i<ROLES.length;i++)if(ROLES[i][0]===k)return ROLES[i][1];return'🔥'}
var SQ=[],sel='all',role='all',q='';
function sqn(n){n=String(n==null?'':n).trim();return /^\d+$/.test(n)?'Squad '+n:n}
var CK='ie_pl_squads',RAW='',STAMP='';
function parse(v){try{var d=JSON.parse(v);return d&&typeof d==='object'?d:null}catch(e){return null}}
function cached(){try{return localStorage.getItem(CK)}catch(e){return null}}
/* always ask the database, never an HTTP-cached copy; the saved copy is only used for the first paint or when offline */
function live(){return fetch(SB+'/rest/v1/site_data?key=eq.ie_pl_squads&select=value,updated_at',{cache:'no-store',headers:{apikey:KEY,Authorization:'Bearer '+KEY}}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(d){if(!d||!d[0]||!parse(d[0].value))throw new Error('empty');try{localStorage.setItem(CK,d[0].value)}catch(e){}return{raw:d[0].value,at:d[0].updated_at||''}})}
function photo(u){if(!STAMP||!/^https:\/\//.test(u))return u;return u+(u.indexOf('?')<0?'?':'&')+'v='+STAMP}
function apply(raw,at,note){var d=parse(raw);if(!d)return false;RAW=raw;STAMP=at?String(new Date(at).getTime()||''):'';
 SQ=Object.keys(d).map(function(k){return d[k]}).filter(function(S){return S&&typeof S==='object'&&S.live!==false}).sort(function(a,b){var x=a.o==null?1e9:+a.o,y=b.o==null?1e9:+b.o;return x-y||String(a.n).localeCompare(String(b.n),undefined,{numeric:true})});draw();stamp(at,note);return true}
function stamp(at,note){var e=$('upd');if(!e){e=document.createElement('p');e.id='upd';e.setAttribute('role','status');e.style.cssText='margin:10px 0 0;font-size:13px;opacity:.7';$('out').parentNode.insertBefore(e,$('out'))}
 e.textContent=note||(at?'Live from the team desk. Last updated '+new Date(at).toLocaleString([],{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'.':'')}
var busy=0;
function refresh(first){if(busy)return;busy=1;return live().then(function(r){busy=0;if(r.raw!==RAW||first)apply(r.raw,r.at)}).catch(function(){busy=0;if(!RAW){var c=cached();if(c&&apply(c,'', 'Showing the last saved copy. Could not reach the live list.'))return;$('out').innerHTML='<div class="msg">Could not load squads. Check your internet and refresh.</div>'}else stamp('','Showing the last loaded list. Could not reach the live list.')})}
function chips(id,list,cv,fn){$(id).innerHTML=list.map(function(x){return'<button type="button" class="ch'+(x[0]===cv?' on':'')+'" data-v="'+esc(x[0])+'">'+esc(x[1])+'</button>'}).join('');$(id).onclick=function(e){var b=e.target.closest('button');if(b)fn(b.dataset.v)}}
function fill(S){return(S.slots||[]).filter(function(x){return x&&x.t==='p'&&x.h}).length}
function draw(){var pl=0,op=0,h='',shown=0;
 SQ.forEach(function(S){var f=fill(S);pl+=f;op+=(S.slots||[]).filter(function(x){return x&&x.t==='o'}).length});
 $('a1').textContent=SQ.length;$('a2').textContent=pl;$('a3').textContent=op;
 chips('sqc',[['all','All squads']].concat(SQ.map(function(S){return[S.id,sqn(S.n)]})),sel,function(v){sel=v;draw()});
 var present={};SQ.forEach(function(S){(S.slots||[]).forEach(function(x){if(x&&x.h||x&&x.t==='o')present[rk(x.r)]=1})});
 chips('rc',[['all','All roles']].concat(ROLES.map(function(r){return r[0]}).filter(function(k){return present[k]}).map(function(k){return[k,ico(k)+' '+k]})),role,function(v){role=v;draw()});
 SQ.forEach(function(S){if(sel!=='all'&&S.id!==sel)return;var cards='',n=0;
  (S.slots||[]).forEach(function(x){if(!x||x.t==='t')return;var k=rk(x.r);if(role!=='all'&&k!==role)return;
   if(x.t==='o'){if(q)return;cards+='<article class="pc op" data-k="'+k+'"><span class="rb">'+ico(k)+' '+esc(x.r||'Any role')+'</span><div class="av">+</div><h3>Open slot</h3><div class="nm">'+esc(x.r||'Any role')+'</div><a class="b" href="/#j">Apply now</a></article>';n++;return}
   if(!x.h)return;if(q&&(x.h+' '+(x.nm||'')+' '+(x.r||'')).toLowerCase().indexOf(q)<0)return;
   cards+='<article class="pc" data-k="'+k+'"><span class="rb">'+ico(k)+' '+esc(x.r||k)+'</span><div class="av">'+(/^(https:\/\/|data:image\/)/.test(x.ph||'')?'<img src="'+esc(photo(x.ph))+'" alt="" loading="lazy" decoding="async">':esc(String(x.h).replace(/^IE[.\s_-]*/i,'').charAt(0).toUpperCase()||'?'))+(k==='IGL'?'<span class="cap" title="Leader">👑</span>':'')+'</div><h3>'+esc(x.h)+'</h3><div class="nm">'+esc(x.nm||'')+'</div>'+(x.ds?'<div class="ds">'+esc(x.ds)+'</div>':'')+'</article>';n++});
  if(!n)return;shown++;
  var tot=(S.slots||[]).filter(function(x){return x&&x.t!=='t'}).length,pc=tot?Math.round(fill(S)/tot*100):0;h+='<div class="sq"><span class="ring" style="--p:'+pc+'"><i>'+pc+'%</i></span><h2>'+esc(sqn(S.n))+'</h2>'+(S.pill?'<span class="pl">'+esc(S.pill)+'</span>':'')+'<span class="ct">'+fill(S)+' of '+(S.slots||[]).filter(function(x){return x&&x.t!=='t'}).length+' filled</span></div><div class="g">'+cards+'</div>'});
 $('out').innerHTML=h||'<div class="msg">No players match. Try another squad, role or search.</div>'}
$('q').oninput=function(){q=this.value.toLowerCase().trim();draw()};
$('rl').innerHTML=ROLES.map(function(r){return'<div><b>'+r[1]+' '+r[0]+'</b>'+r[2]+'</div>'}).join('');
var c0=cached();if(c0)apply(c0,'','Checking for the latest list…');
refresh(true);
setInterval(function(){if(!document.hidden)refresh()},45000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)refresh()});
addEventListener('online',function(){refresh()});
