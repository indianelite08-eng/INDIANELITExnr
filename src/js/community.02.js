var SB='https://zmtpzdnwzqoswwvgbdbu.supabase.co',KEY='sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5',$=function(i){return document.getElementById(i)},TOK=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function hdr(j){var h={apikey:KEY,Authorization:'Bearer '+(TOK||KEY)};if(j)h['Content-Type']='application/json';return h}
function sd(k){return fetch(SB+'/rest/v1/site_data?key=eq.'+k+'&select=value',{headers:hdr()}).then(function(r){return r.json()}).then(function(d){return d[0]?JSON.parse(d[0].value):[]}).catch(function(){return[]})}
function rpc(n,b){return fetch(SB+'/rest/v1/rpc/'+n,{method:'POST',headers:hdr(1),body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function ago(t){var s=(Date.now()-new Date(t))/1000;return isNaN(s)?'':s<3600?Math.max(1,Math.round(s/60))+' min ago':s<86400?Math.round(s/3600)+' h ago':Math.round(s/86400)+' days ago'}

var VK='ie_voted',V={};try{V=JSON.parse(localStorage.getItem(VK)||'{}')}catch(e){}
document.querySelectorAll('#tb button').forEach(function(b){b.onclick=function(){document.querySelectorAll('#tb button').forEach(function(x){x.className=x===b?'on':''});$('nw').style.display=b.dataset.v==='nw'?'':'none';$('pl').style.display=b.dataset.v==='pl'?'':'none'}});
sd('ie_news').then(function(N){N=(N||[]).slice().sort(function(a,b){return (b.pin?1:0)-(a.pin?1:0)||new Date(b.d)-new Date(a.d)});$('nw').innerHTML=N.length?N.map(function(n){return'<div class="post'+(n.pin?' pin':'')+'"><span class="tg">'+(n.pin?'📌 ':'')+esc(n.tag||'Update')+'</span> <small class="hint">'+ago(n.d)+'</small><h3>'+esc(n.t)+'</h3><p>'+esc(n.b)+'</p></div>'}).join(''):'<p class="hint">No news yet. Check back soon.</p>'});
function bars(P,t,mine){var tot=0,k;for(k in t)tot+=t[k];return P.o.map(function(o){var c=t[o]||0,p=tot?Math.round(c/tot*100):0;return'<button type="button" class="opt'+(mine===o?' me':'')+'" data-p="'+esc(P.id)+'" data-o="'+esc(o)+'"><i style="width:'+p+'%"></i><span><b>'+esc(o)+(mine===o?' ✓':'')+'</b><em>'+p+'% · '+c+'</em></span></button>'}).join('')+'<p class="hint">'+tot+' vote'+(tot==1?'':'s')+'</p>'}
function show(P,t){$('pb_'+P.id).innerHTML=bars(P,t||{},V[P.id])}
sd('ie_polls').then(function(L){L=L||[];if(!L.length){$('pl').innerHTML='<p class="hint">No polls running right now.</p>';return}
 $('pl').innerHTML=L.map(function(P){return'<div class="card" style="margin-top:12px"><h3 style="margin:0 0 4px">'+esc(P.q)+'</h3>'+(P.end?'<small class="hint">Ends '+esc(P.end)+'</small>':'')+'<div id="pb_'+esc(P.id)+'"></div></div>'}).join('');
 L.forEach(function(P){rpc('vote_tally',{p_poll:P.id}).then(function(t){show(P,t)}).catch(function(){show(P,{})})});
 $('pl').onclick=function(e){var b=e.target.closest('.opt');if(!b)return;var P=L.filter(function(x){return x.id===b.dataset.p})[0];if(!P)return;
  if(V[P.id])return;if(P.end&&new Date(P.end+'T23:59:59')<new Date()){(window.toast?toast('This poll has ended.'):0);return}
  var dev=localStorage.getItem('ie_vote_dev'); if(!dev){ dev='d'+Math.random().toString(36).slice(2)+Date.now().toString(36); try{localStorage.setItem('ie_vote_dev',dev)}catch(e){} }
  rpc('cast_vote',{p_poll:P.id,p_choice:b.dataset.o,p_device:dev}).then(function(r){if(!r.ok)throw 0;V[P.id]=b.dataset.o;try{localStorage.setItem(VK,JSON.stringify(V))}catch(e){}if(!r.counted)(window.toast?toast('A vote from this device/network was already counted for this poll.'):0);show(P,r.tally)}).catch(function(){(window.toast?toast('Could not send your vote. Try again in a moment.'):0)})}});
