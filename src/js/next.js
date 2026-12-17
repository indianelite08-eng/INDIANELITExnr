// Next tournament block at the top of the home page. Data comes from the Control Room (ie_tourneys).
(function(){
var hero=document.getElementById('a');if(!hero)return;
var SB='https://zmtpzdnwzqoswwvgbdbu.supabase.co',KEY='sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5';
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
var box=el('div','nx');hero.parentNode.insertBefore(box,hero);
function link(href,text,cls){var a=el('a',cls,text);a.href=href;return a}
function draw(t){
  box.textContent='';
  var main=el('div','nx-main');box.appendChild(main);
  main.appendChild(el('small','nx-tag',t&&t.s==='live'?'Live now':'Next tournament'));
  main.appendChild(el('strong','nx-name',t?t.n:'To be announced'));
  if(t){
    var facts=el('div','nx-facts');box.appendChild(facts);
    [['Date',t.d],['Prize',t.pz],['Entry',t.fee>0?'₹'+t.fee:(t.en||'Free')],['Slots',parseInt(t.sl,10)||'']].forEach(function(f){
      if(!f[1])return;var s=el('span',null,f[0]);s.appendChild(el('b',null,String(f[1])));facts.appendChild(s)});
    var at=t.s==='up'&&t.start?new Date(t.start).getTime():0;
    if(at>Date.now()){var c=el('span',null,'Starts in'),b=el('b');c.appendChild(b);facts.appendChild(c);
      var tick=function(){var m=Math.max(0,Math.floor((at-Date.now())/60000));b.textContent=Math.floor(m/1440)+'d '+Math.floor(m%1440/60)+'h '+m%60+'m'};tick();setInterval(tick,30000)}
  }
  box.appendChild(t&&t.s==='up'?link('/register.html','Register team','nx-go'):link('/tournaments.html','View tournaments','nx-go'));
}
fetch(SB+'/rest/v1/site_data?key=eq.ie_tourneys&select=value',{headers:{apikey:KEY,Authorization:'Bearer '+KEY}})
.then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
  var all=JSON.parse(d[0].value)||[];
  var when=function(t){return t.start?new Date(t.start).getTime():9e15};
  var list=all.filter(function(t){return t.s==='live'||t.s==='up'}).sort(function(a,b){return (b.s==='live')-(a.s==='live')||when(a)-when(b)});
  var t=list[0];draw(t);
  if(!t||t.s!=='up')return;
  var sl=parseInt(t.sl,10)||0;
  function close(label){var a=box.querySelector('.nx-go');a.href='/tournaments.html';a.textContent=label}
  if(t.rg===false||/registration\s*-?\s*closed/i.test(t.stg||'')){close('Registration closed');return}
  if(!sl)return;
  return fetch(SB+'/rest/v1/rpc/reg_check',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_tournament:t.n,p_team:'',p_uids:[]})})
  .then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(r){
    if(typeof r.count!=='number')return;
    var left=Math.max(0,sl-r.count);
    [].forEach.call(box.querySelectorAll('.nx-facts span'),function(s){if(s.firstChild.textContent==='Slots'){s.firstChild.textContent='Slots left';s.querySelector('b').textContent=left+' of '+sl}});
    if(!left)close('Slots full');
  }).catch(function(){});
}).catch(function(){draw(null)});
})();
// Register button that stays at the bottom of phone screens.
(function(){if(!document.getElementById('a'))return;var a=document.createElement('a');a.className='nx-stick';a.href='/register.html';a.textContent='Register team';document.body.appendChild(a)})();
