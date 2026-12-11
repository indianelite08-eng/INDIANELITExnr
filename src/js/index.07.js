(function(){
var T={privacy:["Privacy Policy",'<p>Last updated: November 2026.</p><h4>What we collect</h4><p>When you create an account we store your name, email and a password (hashed by our login provider). If you submit a tryout, tournament entry or support form, we store the details you enter. Your browser also keeps small preferences (such as theme) on your device. We also count anonymous visits (pages and buttons used, device type, country-level referrer) with a random ID that is not linked to your name; it is skipped if your browser sends Do Not Track.</p><h4>How we use it</h4><p>To run your account, manage tournaments and tryouts, contact you about them, and keep the site secure. We do not sell your personal data.</p><h4>Sharing</h4><p>Data is stored with our hosting and database providers. Tournament names or in-game names you submit may be shown publicly on the site.</p><h4>Your choices</h4><p>Email indianelite08@gmail.com to see, correct or delete your data.</p>'],
terms:["Terms of Use",'<p>Last updated: November 2026.</p><h4>Using the site</h4><p>Use Indian Elite Esports responsibly. Do not attempt to break the site, access admin tools without permission, or post abusive or false information.</p><h4>Accounts</h4><p>You are responsible for your account and password. We may suspend accounts that break these terms.</p><h4>Tournaments and tryouts</h4><p>Each event has its own rules, prizes and eligibility. Organisers decide results. Free Fire is a trademark of its owner and is not affiliated with this site.</p><h4>Content</h4><p>Logos, images and text on this site belong to Indian Elite or their respective owners. Do not copy them without permission.</p><h4>Changes</h4><p>We may update these terms. Continuing to use the site means you accept the changes.</p>']};
var m=document.getElementById("lgl");
function open(k){var d=T[k];if(!d)return;document.getElementById("lgt").textContent=d[0];document.getElementById("lgc2").innerHTML=d[1];m.hidden=false}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-lgl]");if(a){e.preventDefault();open(a.getAttribute("data-lgl"));return}if(e.target===m||e.target.id==="lgx")m.hidden=true});
document.addEventListener("keydown",function(e){if(e.key==="Escape")m.hidden=true})})();
;
(function(){
"use strict";
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function TL(){try{return(window.ieTList&&window.ieTList())||[]}catch(e){return[]}}
function lget(k){try{return localStorage.getItem(k)}catch(e){return null}}
function toast(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove("on")},3200)}
function links(){try{var o=JSON.parse(lget("ie_links")||"{}");return o&&typeof o==="object"?o:{}}catch(e){return{}}}
var WA="919064977097";
function debounce(f,ms){var t;return function(){clearTimeout(t);t=setTimeout(f,ms)}}

/* ---------- living background ---------- */
var bg=document.createElement("div");bg.id="ie-bg";bg.setAttribute("aria-hidden","true");bg.innerHTML="<i></i><i></i><i></i>";document.body.insertBefore(bg,document.body.firstChild);

/* ---------- reveal for new blocks ---------- */
var io=("IntersectionObserver"in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12}):null;
function reveal(root){[].forEach.call(root.querySelectorAll(".ie-rv"),function(e){if(io)io.observe(e);else e.classList.add("in")})}
document.addEventListener("pointermove",function(e){var c=e.target.closest&&e.target.closest(".ie-card");if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px")},{passive:true});

/* ---------- inject sections ---------- */
var main=document.querySelector("main");
function mkSec(id,html,before){if(id==="hof"||id==="faq")return document.createElement("div");var s=document.createElement("section");s.id=id;s.className="ie-sec";s.innerHTML=html;if(before&&before.parentNode)before.parentNode.insertBefore(s,before);else if(main)main.appendChild(s);reveal(s);return s}

/* next match / live now */
var qk=document.querySelector(".qk");
var nxt=document.createElement("section");nxt.id="nxt";nxt.className="ie-sec";nxt.hidden=true;
if(qk&&qk.parentNode)qk.parentNode.insertBefore(nxt,qk.nextSibling);else if(main)main.insertBefore(nxt,main.firstChild);

function pickNext(){
  var A=TL(),live=A.filter(function(t){return t.s==="live"})[0];
  if(live)return{k:"live",t:live};
  var up=A.filter(function(t){return t.s==="up"}).sort(function(a,b){return(new Date(a.start)||9e15)-(new Date(b.start)||9e15)})[0];
  return up?{k:"up",t:up}:null}
function paintNext(){
  var n=pickNext();if(!n){nxt.hidden=true;nxt.innerHTML="";return}
  var t=n.t,has=t.start&&!isNaN(new Date(t.start));
  nxt.hidden=false;
  if(!nxt.firstChild||nxt.dataset.id!==t.id+n.k){
    nxt.dataset.id=t.id+n.k;
    nxt.innerHTML='<div class="w"><div class="nx ie-rv'+(n.k==="live"?" lv":"")+'"><div><small>'+(n.k==="live"?"● Live now":"Next tournament")+'</small><h3>'+esc(t.n)+'</h3><p>'+esc([t.g,t.d,t.pz?"Prize "+t.pz:"",t.en?"Entry "+t.en:""].filter(Boolean).join(" · "))+'</p><div class="row" style="margin-top:18px"><a class="btn sm" href="#'+(n.k==="live"?"lv":"tr")+'">'+(n.k==="live"?"Watch now":"See details")+'</a><a class="btn o sm" href="/register.html?t='+encodeURIComponent(t.id)+'">Register team</a></div></div>'+
      (n.k==="up"&&has?'<div class="tm" id="nxtm"><div><b data-u="d">0</b><span>Days</span></div><div><b data-u="h">0</b><span>Hours</span></div><div><b data-u="m">0</b><span>Mins</span></div><div><b data-u="s">0</b><span>Secs</span></div></div>':'')+'</div></div>';
    reveal(nxt)}
  tickNext()}
function tickNext(){var n=pickNext();if(!n||n.k!=="up")return;var d=new Date(n.t.start)-Date.now(),el=$("nxtm");if(!el||isNaN(d))return;if(d<0)d=0;
  var v={d:Math.floor(d/864e5),h:Math.floor(d%864e5/36e5),m:Math.floor(d%36e5/6e4),s:Math.floor(d%6e4/1e3)};
  [].forEach.call(el.querySelectorAll("[data-u]"),function(b){var x=String(v[b.dataset.u]);b.textContent=b.dataset.u==="d"?x:("0"+x).slice(-2)})}
setInterval(tickNext,1000);

/* hall of fame (built from ended tournaments) */
var lvSec=$("lv");
var hof=mkSec("hof",'<div class="w"><div class="kk ie-rv">Legends</div><h2 class="ie-rv">Trophy room</h2><p class="lead ie-rv">Every tournament we have finished, with the champions who took the trophy home.</p><div id="hofp"></div></div>',lvSec?lvSec.nextSibling:null);
function paintHof(){
  var past=TL().filter(function(t){return t.s==="past"}).reverse(),p=$("hofp");if(!p)return;
  if(!past.length){p.innerHTML='<div class="hofe ie-rv in"><b>The first trophy is still waiting</b>Finished tournaments and their winners appear here automatically.<div class="row" style="justify-content:center"><a class="btn dc sm" data-dc href="#" target="_blank" rel="noopener">Join Discord</a></div></div>';return}
  p.innerHTML='<div class="hof">'+past.map(function(t){return'<div class="ie-card ie-rv in"><div class="tr">'+(t.w?"🏆":"🏁")+'</div><h4>'+esc(t.n)+'</h4>'+(t.w?'<div class="wn">'+esc(t.w)+'</div>':'<span class="tag2">Ended</span>')+'<dl>'+[["Runner-up",t.ru],["Prize pool",t.pz],["Date",t.d],["Result",t.res]].filter(function(r){return r[1]}).map(function(r){return"<dt>"+r[0]+"</dt><dd>"+esc(r[1])+"</dd>"}).join("")+'</dl></div>'}).join("")+'</div>'}

/* FAQ */
var jSec=$("j");
mkSec("faq",'<div class="w"><div class="kk ie-rv">Good to know</div><h2 class="ie-rv">Questions</h2><p class="lead ie-rv">Quick answers before you message us.</p><div class="faq ie-rv">'+
 [["How do I join Indian Elite?","Fill the tryout form in the Join section, or message us on WhatsApp with your in-game name, UID, role and best achievement. We review applications and invite shortlisted players to a tryout."],
  ["How do I enter a tournament?","Open the Tournaments section, pick an upcoming event and press Register on WhatsApp. Entry fee, prize pool and schedule are shown on each card. Join our Discord for room IDs and passwords on match day."],
  ["Where can I watch matches live?","Live matches play right on this website in the Live section (YouTube or Kick). Finished matches appear as replays. Turn on notifications on our YouTube channel so you never miss a stream."],
  ["How do I know if a tournament has ended?","Ended tournaments get a red ENDED ribbon and move to the Ended tab. Winners are listed in the Trophy room."],
  ["Can I buy the official jersey?","Yes. Go to the Kit and Shop sections, choose your size and press Buy on WhatsApp. You can also try the jersey on with the AR try-on."],
  ["Do you take partners and sponsors?","We do. Open Partner with us in the menu or email indianelite08@gmail.com."]
 ].map(function(q,i){return'<details'+(i===0?" open":"")+'><summary>'+q[0]+'</summary><p>'+q[1]+'</p></details>'}).join("")+'</div></div>',jSec||null);

/* menu links */
(function(){var nl=$("nl");if(!nl)return;function add(sel,href,txt){var a=nl.querySelector('a[href="'+sel+'"]');if(!a||!a.parentNode)return;var n=document.createElement("a");n.href=href;n.textContent=txt;a.parentNode.insertBefore(n,a.nextSibling)}
 add("#lv","#hof","Trophy room");add("#j","#faq","FAQ")})();

/* ---------- tournament cards: ended ribbon, calendar, share, search ---------- */
function find(name){return TL().filter(function(t){return t.n===name})[0]}
function ics(t){
  var s=new Date(t.start);if(isNaN(s))return;var e=new Date(s.getTime()+2*36e5);
  function f(d){return d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"")}
  var body=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Indian Elite//Tournaments//EN","BEGIN:VEVENT","UID:"+t.id+"@indianelite","DTSTAMP:"+f(new Date()),"DTSTART:"+f(s),"DTEND:"+f(e),"SUMMARY:"+String(t.n).replace(/[,;\n]/g," "),"DESCRIPTION:Indian Elite "+(t.g||"Free Fire")+" tournament. "+(t.pz?"Prize pool "+t.pz+".":""),"URL:"+location.href.split("#")[0]+"#tr","END:VEVENT","END:VCALENDAR"].join("\r\n");
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([body],{type:"text/calendar"}));a.download=String(t.n).replace(/[^a-z0-9]+/gi,"-").toLowerCase()+".ics";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);toast("Added. Open the downloaded file to save it to your calendar.")}
function share(t){var u=location.href.split("#")[0]+"#tr",x={title:t.n+" · Indian Elite",text:t.n+" on Indian Elite Esports",url:u};
  if(navigator.share){navigator.share(x).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){toast("Link copied")})}else prompt("Copy link",u)}
function decorate(){
  [].forEach.call(document.querySelectorAll("#trp .trc:not([data-ie])"),function(c){c.setAttribute("data-ie","1");var h=c.querySelector("h4"),t=h&&find(h.textContent);if(!t)return;
    c.dataset.tid=t.id;
    if(t.s==="past"){c.classList.add("ie-ended");var r=document.createElement("i");r.className="ie-rib";r.textContent="Ended";c.appendChild(r)}
    var row=c.querySelector(".row");if(!row)return;
    var b='';
    if(t.s==="up"&&t.start&&!isNaN(new Date(t.start)))b+='<button type="button" class="ie-ghost" data-ics="'+esc(t.id)+'">📅 Calendar</button>';
    b+='<button type="button" class="ie-ghost" data-shr="'+esc(t.id)+'">↗ Share</button>';
    row.insertAdjacentHTML("beforeend",b)});
  applyFind()}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-ics],[data-shr]");if(!a)return;var id=a.dataset.ics||a.dataset.shr,t=TL().filter(function(x){return x.id===id})[0];if(!t)return;if(a.dataset.ics)ics(t);else share(t)});
var trt=$("trt"),find_=document.createElement("input");find_.className="ie-find";find_.type="search";find_.placeholder="Search tournaments…";find_.setAttribute("aria-label","Search tournaments");
if(trt&&trt.parentNode)trt.parentNode.insertBefore(find_,trt.nextSibling);
function applyFind(){var q=find_.value.trim().toLowerCase();[].forEach.call(document.querySelectorAll("#trp .trc"),function(c){c.style.display=!q||c.textContent.toLowerCase().indexOf(q)>-1?"":"none"})}
find_.addEventListener("input",applyFind);

var refresh=debounce(function(){decorate();paintNext();paintHof()},40);
["trp","lvp"].forEach(function(id){var el=$(id);if(el)new MutationObserver(refresh).observe(el,{childList:true})});
if(window.ieRender){var rr=window.ieRender;window.ieRender=function(){rr();refresh()}}
refresh();setTimeout(refresh,600);

/* ---------- quick-find button ---------- */
var kb=document.createElement("button");kb.id="ie-k";kb.className="ie-fab";kb.type="button";kb.innerHTML='🔎<em style="font-style:normal">Quick find</em><kbd>Ctrl K</kbd>';kb.setAttribute("aria-label","Open quick find");document.body.appendChild(kb);

/* ---------- command palette ---------- */
var cmd=document.createElement("div");cmd.id="ie-cmd";cmd.setAttribute("role","dialog");cmd.setAttribute("aria-label","Quick find");
cmd.innerHTML='<div class="box"><input id="ie-ci" type="text" placeholder="Jump to a section or run an action…" autocomplete="off"><ul id="ie-cl"></ul><div class="hint">↑ ↓ to move · Enter to open · Esc to close</div></div>';document.body.appendChild(cmd);
function go(h){return function(){location.hash=h;var el=$(h.slice(1));if(el)el.scrollIntoView({behavior:"smooth"})}}
function ext(u){return function(){window.open(u,"_blank","noopener")}}
var ITEMS=[["🏠","Home",go("#a")],["ℹ️","About us",go("#b")],["🏆","Tournaments",go("#tr")],["🔴","Live & replays",go("#lv")],["🥇","Trophy room",go("/awards.html")],["🛡️","Squads",go("#r")],["🗺️","Maps",go("#mp")],["👕","Official kit",go("#k")],["🛒","Merch shop",go("#shop")],["🎮","Join tryouts",go("#j")],["❓","FAQ",go("#fq")],["🤝","Partner with us",go("#spn")],
 ["🎨","Change theme",function(){var b=$("thb");if(b)b.click()}],["💬","Join Discord",function(){var u=links().dc;if(u)window.open(u,"_blank","noopener");else toast("Discord link coming soon")}],["📲","WhatsApp us",ext("https://wa.me/"+WA)],["▶️","YouTube channel",ext(links().yt||"https://www.youtube.com/@indianelite_in")],["🔗","Copy site link",function(){if(navigator.clipboard)navigator.clipboard.writeText(location.href.split("#")[0]).then(function(){toast("Site link copied")})}]];
var sel=0,shown=[];
function drawCmd(){var q=$("ie-ci").value.trim().toLowerCase();shown=ITEMS.filter(function(i){return!q||i[1].toLowerCase().indexOf(q)>-1});if(sel>=shown.length)sel=0;
  $("ie-cl").innerHTML=shown.length?shown.map(function(i,n){return'<li data-n="'+n+'" class="'+(n===sel?"on":"")+'"><span>'+i[0]+'</span>'+esc(i[1])+'<small>'+(ITEMS.indexOf(i)>=13?"action":"go to")+'</small></li>'}).join(""):'<li>No match</li>'}
function openCmd(){cmd.classList.add("on");$("ie-ci").value="";sel=0;drawCmd();setTimeout(function(){$("ie-ci").focus()},20)}
function closeCmd(){cmd.classList.remove("on")}
function run(n){var i=shown[n];if(!i)return;closeCmd();i[2]()}
kb.onclick=openCmd;cmd.addEventListener("click",function(e){if(e.target===cmd)closeCmd();var li=e.target.closest("li[data-n]");if(li)run(+li.dataset.n)});
$("ie-ci").addEventListener("input",function(){sel=0;drawCmd()});
$("ie-ci").addEventListener("keydown",function(e){if(e.key==="ArrowDown"){e.preventDefault();sel=Math.min(sel+1,shown.length-1);drawCmd()}else if(e.key==="ArrowUp"){e.preventDefault();sel=Math.max(sel-1,0);drawCmd()}else if(e.key==="Enter"){e.preventDefault();run(sel)}});
addEventListener("keydown",function(e){var typing=/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||"");
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();cmd.classList.contains("on")?closeCmd():openCmd()}
  else if(e.key==="/"&&!typing){e.preventDefault();openCmd()}
  else if(e.key==="Escape")closeCmd()});
})();
;
/* Indian Elite v20 · motion extras, scrims, support, AI assistant, merch upgrade, analytics hooks */
(function(){
"use strict";
var $=function(i){return document.getElementById(i)},R=document.documentElement;
var CFG=window.IE_CFG||{},MO=R.getAttribute("data-motion")||"max";
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ls(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function T(ev,p){try{window.ieTrack&&window.ieTrack(ev,p)}catch(e){}}
function jget(k,d){try{var o=JSON.parse(lg(k)||"null");return o==null?d:o}catch(e){return d}}
var SUP=String(CFG.support||"916263771810").replace(/\D/g,""),SUPFMT="+"+SUP.slice(0,2)+" "+SUP.slice(2,7)+" "+SUP.slice(7);

/* embedded in Elite HQ: open the Site manager automatically */
if(R.classList.contains("ie-embed")){var tv0_=$("tv");if(tv0_)tv0_.classList.remove("locked");var n_=0,iv_=setInterval(function(){var tv=$("tv"),b=$("ntb");if(tv&&b&&!tv.classList.contains("locked")){if(!tv.classList.contains("tpo"))b.click();clearInterval(iv_)}else if(++n_>50)clearInterval(iv_)},300);
  /* tournaments, streams and merch have their own HQ sections: hide the duplicate tabs here */
  var HID={"Tournaments":1,"Streams":1,"Merch":1,"Share & download":1},did_=false,pan_=$("tpan");
  if(pan_)new MutationObserver(function(){var bs=[].slice.call(pan_.querySelectorAll("button")),ban=null;bs.forEach(function(b){var t=b.textContent.trim();if(t==="Banner")ban=b;if(HID[t]&&b.parentNode.children.length>=6&&b.parentNode.textContent.indexOf("Banner")>-1)b.style.display="none"});if(!did_&&ban){did_=true;if(!/[?&]sec=/.test(location.search))ban.click()}}).observe(pan_,{childList:true,subtree:true})}
/* ================= 1. REVEAL VARIANTS, CURSOR GLOW, CLICK SPARKS ================= */
(function(){
  var k=["l","r","z","f"],i=0;
  document.querySelectorAll(".rv").forEach(function(e){if(e.dataset.an||e.dataset.rvk||e.matches(".tile,.dc,.fc,.pc,.buy,.jc,.jt"))return;e.dataset.rvk=k[i++%4]});
  return;
  var c=document.createElement("div");c.id="ie-cur";c.setAttribute("aria-hidden","true");document.body.appendChild(c);
  var x=0,y=0,t=0;addEventListener("pointermove",function(e){if(e.pointerType==="touch")return;x=e.clientX;y=e.clientY;c.classList.add("on");if(!t){t=1;requestAnimationFrame(function(){c.style.transform="translate("+x+"px,"+y+"px)";t=0})}},{passive:true});
  document.addEventListener("mouseleave",function(){c.classList.remove("on")});
  document.addEventListener("pointerdown",function(e){
    if(!e.target.closest||!e.target.closest(".btn,.cta,button,.opt,.shp-c,.qk a"))return;
    var n=9;for(var j=0;j<n;j++){var s=document.createElement("i");s.className="ie-sp";var a=Math.PI*2*j/n+Math.random()*.5,d=28+Math.random()*34;
      s.style.cssText="left:"+e.clientX+"px;top:"+e.clientY+"px;--sx:"+Math.cos(a)*d+"px;--sy:"+Math.sin(a)*d+"px";document.body.appendChild(s);setTimeout(function(el){el.remove()},750,s)}
  },{passive:true});
})();

/* ================= 2. MOTION SWITCH inside the theme panel ================= */
(function(){
  var pop=$("thp");if(!pop)return;
  var OPT=[["max","Maximum"],["normal","Balanced"],["reduce","Reduced"],["system","Follow device"]];
  function add(){if(pop.querySelector(".mo"))return;var d=document.createElement("div");d.className="mo";
    d.innerHTML="<h5>Animations</h5><div>"+OPT.map(function(o){return'<button type="button" data-mo="'+o[0]+'" class="'+(MO===o[0]?"on":"")+'">'+o[1]+"</button>"}).join("")+"</div>";pop.appendChild(d)}
  new MutationObserver(add).observe(pop,{childList:true});add();
  pop.addEventListener("click",function(e){var b=e.target.closest("[data-mo]");if(b){T("motion",{m:b.dataset.mo});window.ieMotion(b.dataset.mo)}});
})();


/* ================= 4. SUPPORT NUMBER ================= */
(function(){
  document.querySelectorAll("[data-sup-tel]").forEach(function(a){a.href="tel:+"+SUP});
  document.querySelectorAll("[data-sup-wa]").forEach(function(a){a.href="https://wa.me/"+SUP+"?text="+encodeURIComponent("Hi Indian Elite, I need technical support with the website.")});
  document.querySelectorAll("[data-sup-txt]").forEach(function(a){a.textContent=SUPFMT});
})();

/* ================= 5. FLOATING ACTIONS + AI ASSISTANT ================= */
(function(){
  var fab=document.createElement("div");fab.id="ie-fab";
  fab.innerHTML=
    '<a class="wa" data-team-wa data-track="whatsapp" target="_blank" rel="noopener" aria-label="Chat with Indian Elite on WhatsApp">💬<span class="tip">WhatsApp us</span></a>'+
    '<a class="sup" data-sup-wa data-track="support" target="_blank" rel="noopener" aria-label="Technical support on WhatsApp">🛠<span class="tip">Tech support</span></a>';
  document.querySelectorAll("[data-team-wa]").forEach(function(a){a.href="https://wa.me/919064977097?text="+encodeURIComponent("Hi Indian Elite, I have a question.")});
  document.body.appendChild(fab);
  document.querySelectorAll("[data-sup-wa]").forEach(function(a){a.href="https://wa.me/"+SUP+"?text="+encodeURIComponent("Hi Indian Elite, I need technical support with the website.")});
})();

/* ================= 6. MERCH UPGRADE ================= */
(function(){
  var shg=$("shg");if(!shg)return;
  var host=shg.parentNode,wish=jget("ie_wish",[]),onlyW=false,q="",sort="def";
  var strip=document.createElement("div");strip.className="shx rv in";
  strip.innerHTML='<div><i>🏷</i><span>Official gear<small>Indian Elite logo on everything</small></span></div><div><i>💬</i><span>Order on WhatsApp<small>We confirm stock and delivery</small></span></div><div><i>₹</i><span>Prices in INR<small>₹600 per jersey, free delivery</small></span></div><div><i>🇮🇳</i><span>Made for India<small>Tricolour trims and flag patch</small></span></div>';
  var tool=document.createElement("div");tool.className="shtool rv in";
  tool.innerHTML='<input id="shq" type="search" placeholder="Search hoodies, caps, cases…" aria-label="Search merch"><select id="shs" aria-label="Sort"><option value="def">Featured</option><option value="avail">Available first</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option><option value="az">Name A–Z</option></select><button class="btn o sm" id="shw" type="button">♡ Saved</button>';
  host.insertBefore(strip,$("shb"));host.insertBefore(tool,shg);
  function price(c){var m=(c.querySelector(".shp-pr")||{}).textContent||"";var n=m.replace(/[^\d₹]/g,"").split("₹").filter(Boolean);return n.length?+n[n.length-1]:0}
  function apply(){var cards=[].slice.call(shg.querySelectorAll(".shp-c"));
    cards.forEach(function(c,i){var id=c.dataset.id,txt=c.textContent.toLowerCase(),hide=(q&&txt.indexOf(q)<0)||(onlyW&&wish.indexOf(id)<0);c.style.display=hide?"none":"";
      var o=i;if(sort==="lo")o=price(c);else if(sort==="hi")o=100000-price(c);else if(sort==="az")o=(c.querySelector("h4")||{}).textContent.toLowerCase().charCodeAt(0)||0;else if(sort==="avail")o=c.classList.contains("is-soon")?1000+i:i;c.style.order=o})}
  function enhance(){shg.querySelectorAll(".shp-c:not([data-enh])").forEach(function(c){c.dataset.enh=1;var a=c.querySelector(".shp-a");if(!a)return;
    var f=document.createElement("button");f.type="button";f.className="shp-fav"+(wish.indexOf(c.dataset.id)>-1?" on":"");f.setAttribute("aria-label","Save item");f.textContent=f.classList.contains("on")?"♥":"♡";a.appendChild(f);
    var v=document.createElement("button");v.type="button";v.className="shp-qv";v.textContent="Quick view";a.appendChild(v)});apply()}
  new MutationObserver(function(){enhance()}).observe(shg,{childList:true});enhance();
  $("shq").oninput=function(){q=this.value.trim().toLowerCase();apply()};$("shs").onchange=function(){sort=this.value;apply()};
  $("shw").onclick=function(){onlyW=!onlyW;this.classList.toggle("o",!onlyW);this.textContent=onlyW?"♥ Saved only":"♡ Saved";apply()};
  var qv=document.createElement("div");qv.id="ie-qv";qv.setAttribute("role","dialog");qv.setAttribute("aria-modal","true");document.body.appendChild(qv);
  function closeQ(){qv.classList.remove("on");qv.innerHTML=""}
  qv.addEventListener("click",function(e){if(e.target===qv||e.target.closest(".x"))closeQ()});addEventListener("keydown",function(e){if(e.key==="Escape")closeQ()});
  shg.addEventListener("click",function(e){var c=e.target.closest(".shp-c");if(!c)return;
    var fv=e.target.closest(".shp-fav");if(fv){e.stopPropagation();var id=c.dataset.id,i=wish.indexOf(id);if(i<0){wish.push(id);T("merch_save",{id:id})}else wish.splice(i,1);ls("ie_wish",JSON.stringify(wish));fv.classList.toggle("on",i<0);fv.textContent=i<0?"♥":"♡";if(onlyW)apply();return}
    if(e.target.closest(".shp-qv")){e.stopPropagation();T("merch_view",{id:c.dataset.id});
      var name=c.querySelector("h4").textContent,desc=(c.querySelector("p")||{}).textContent||"",pr=(c.querySelector(".shp-pr")||{}).innerHTML||"",pic=c.querySelector(".shp-a").cloneNode(true);pic.querySelectorAll("button,.soonb").forEach(function(n){n.remove()});
      var soon=c.classList.contains("is-soon"),sz=c.querySelectorAll(".sz button"),tx=c.querySelector(".shp-t");
      qv.innerHTML='<div class="bx"><div class="pic">'+pic.innerHTML+'</div><div><button class="x" type="button" aria-label="Close">✕</button><h3>'+esc(name)+'</h3><p>'+esc(desc)+'</p><div class="pr">'+pr+'</div>'+
        (soon?'<a class="btn" target="_blank" rel="noopener" href="https://wa.me/919064977097?text='+encodeURIComponent("Hi Indian Elite, please tell me when "+name+" is available.")+'">Notify me on WhatsApp</a>':
        (sz.length?'<div class="lb" style="font-weight:700;margin-bottom:6px">Size</div><div class="sz" id="qvz" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">'+[].map.call(sz,function(b,i){return'<button type="button" class="btn o sm" data-i="'+i+'">'+esc(b.textContent)+"</button>"}).join("")+"</div>":"")+
        (tx?'<input id="qvt" class="shp-t" placeholder="'+esc(tx.placeholder)+'" style="width:100%;margin-bottom:14px;padding:11px;border-radius:10px;border:1px solid var(--ln);background:var(--bg2);color:var(--tx)">':"")+'<button class="btn" id="qvadd" type="button">Add to cart</button>')+'</div></div>';
      qv.classList.add("on");
      var z=$("qvz");if(z)z.onclick=function(ev){var b=ev.target.closest("button");if(!b)return;[].forEach.call(z.children,function(x){x.classList.toggle("o",x!==b)});sz[+b.dataset.i].click()};
      var ad=$("qvadd");if(ad)ad.onclick=function(){if(tx){tx.value=$("qvt").value}var btn=c.querySelector(".shp-add");if(btn){btn.click();if(!(sz.length&&!c.querySelector(".sz .on"))&&!(tx&&!tx.value.trim()))closeQ()}}}
  },true);
})();

/* ================= 7. ANALYTICS HOOKS ================= */
(function(){
  if(!window.IntersectionObserver)return;var seen={};
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!seen[e.target.id]){seen[e.target.id]=1;T("section",{id:e.target.id})}})},{threshold:.35});
  document.querySelectorAll("main section[id],#support").forEach(function(s){io.observe(s)});
  document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href],button");if(!a)return;
    var h=a.getAttribute("href")||"",lbl=(a.textContent||"").trim().slice(0,40);
    if(a.id==="cartgo")return T("merch_checkout");
    if(a.classList&&a.classList.contains("shp-add"))return T("merch_add");
    if(a.closest&&a.closest(".tho")){return T("theme",{t:a.closest(".tho").dataset.th})}
    if(/wa\.me/.test(h))return T("click_whatsapp",{l:lbl});if(/^tel:/.test(h))return T("click_call");if(/^mailto:/.test(h))return T("click_email");
    if(/discord/.test(h)||a.hasAttribute&&a.hasAttribute("data-dc"))return T("click_discord");
    if(/youtube|kick\.com|youtu\.be/.test(h)||a.hasAttribute&&a.hasAttribute("data-kc"))return T("click_stream");
    if(/instagram/.test(h))return T("click_instagram")},true);
  var fm=$("fm");if(fm){var send=function(){window.ieSend&&window.ieSend("tryout",{ign:($("n")||{}).value,uid:($("u")||{}).value,role:($("ro")||{}).value,city:($("ci")||{}).value,note:($("ab")||{}).value})};
    fm.addEventListener("submit",send,true);var fe=$("fme");if(fe)fe.addEventListener("click",send,true)}
})();
})();
;
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(function(){});
;
(function(){var SB='https://zmtpzdnwzqoswwvgbdbu.supabase.co',K='sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5';
function apply(l){var o=false,v=false;(l||[]).forEach(function(t){if(t.s==='live')v=true;if(t.s==='up'&&!/registration\s*-?\s*closed/i.test(t.stg||''))o=true});
document.querySelectorAll('[data-reg]').forEach(function(e){e.hidden=!o});document.querySelectorAll('[data-std]').forEach(function(e){e.hidden=!v});document.querySelectorAll('[data-row]').forEach(function(e){e.hidden=!(o||v)})}
function snap(){try{return JSON.parse(JSON.parse(document.getElementById('sd-data').textContent).k.ie_tourneys)}catch(e){return[]}}
apply(snap());
fetch(SB+'/rest/v1/site_data?key=eq.ie_tourneys&select=value',{headers:{apikey:K,Authorization:'Bearer '+K}}).then(function(r){return r.json()}).then(function(d){apply(JSON.parse(d[0].value))}).catch(function(){})})();
;
/* ===== FINAL · three-dots menu extras + main-tab highlight ===== */
(function(){
  var nl=document.getElementById("nl"),pn=document.getElementById("pn");if(!nl)return;
  function xi(label,fn,href){var a=document.createElement("a");a.className="xi";a.href=href||"#";a.textContent=label;if(fn)a.addEventListener("click",function(e){e.preventDefault();setTimeout(fn,60)});return a}
  var q=xi("Quick find",function(){var b=document.getElementById("ie-k");if(b)b.click()});
  var sh=xi("Share this site",function(){var b=document.getElementById("ixsh");if(b)b.click();else if(navigator.share)navigator.share({title:document.title,url:location.href}).catch(function(){})});
  var ts=xi("Technical support",null,"#support");
  q.classList.add("first");[q,sh,ts].forEach(function(a){nl.appendChild(a)});
  if(!pn)return;var L=[].slice.call(pn.querySelectorAll("a")),raf=0;
  function spy(){raf=0;var mid=innerHeight*.4,cur=null;L.forEach(function(a){var s=document.getElementById(a.getAttribute("href").slice(1));if(!s)return;var r=s.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid)cur=a});L.forEach(function(a){a.classList.toggle("on",a===cur)})}
  addEventListener("scroll",function(){if(!raf)raf=requestAnimationFrame(spy)},{passive:true});spy();
})();
/* emoji -> silver (keeps every icon inside the logo palette) */
(function(){
  var RX=/\p{Extended_Pictographic}|\p{Regional_Indicator}/u,SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,SELECT:1,OPTION:1,TITLE:1};
  function wrap(root){
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentNode;if(!p||SKIP[p.nodeName]||(p.classList&&p.classList.contains("em"))||p.id==="mb")return NodeFilter.FILTER_REJECT;return RX.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}}),list=[],n;
    while((n=w.nextNode()))list.push(n);
    list.forEach(function(t){var f=document.createDocumentFragment(),parts=t.nodeValue.split(/(\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*️?)/u);
      parts.forEach(function(s){if(!s)return;if(RX.test(s)){var e=document.createElement("span");e.className="em";e.textContent=s;f.appendChild(e)}else f.appendChild(document.createTextNode(s))});
      t.parentNode.replaceChild(f,t)})}
  var busy=0;function run(){busy=0;try{mo.disconnect();wrap(document.body)}catch(e){}mo.observe(document.body,{childList:true,subtree:true,characterData:true})}
  var mo=new MutationObserver(function(){if(!busy){busy=1;setTimeout(run,250)}});
  run();
})();
;
(function(){var nl=document.getElementById("nl"),t=document.getElementById("mtools"),mb=document.getElementById("mb");if(!nl||!t)return;
function mv(){[].slice.call(nl.children).forEach(function(c){if(c.tagName==="A"){c.classList.remove("first");t.appendChild(c)}})}
mv();new MutationObserver(mv).observe(nl,{childList:true});
var x=nl.querySelector(".mx");if(x&&mb)x.addEventListener("click",function(){mb.click()});
nl.addEventListener("click",function(e){var a=e.target.closest("a");if(a&&nl.classList.contains("open")&&mb)setTimeout(function(){if(nl.classList.contains("open"))mb.click()},40)});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&nl.classList.contains("open")&&mb)mb.click()})})();
