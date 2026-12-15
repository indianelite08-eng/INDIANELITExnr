(function(){
"use strict";
var $=function(i){return document.getElementById(i)};
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ls(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function toast(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove("on")},2600)}
function cfg(k){try{var o=JSON.parse(lg(k)||"{}");return o&&typeof o==="object"&&!Array.isArray(o)?o:{}}catch(e){return{}}}
var MC=cfg("ie_menu_cfg"),PC={},SEC=MC.sec||{};
[["gp",SEC.gp===false],["pass",PC.on===false||SEC.pass===false]].forEach(function(x){if(x[1]){var e=$(x[0]);if(e&&e.tagName==="SECTION")e.parentNode.removeChild(e)}});
var mx=$("mx"),back=$("mx-back"),cols=$("mx-cols"),tabs=$("mx-tabs"),q=$("mx-q"),oldNl=$("nl");
var mb0=$("mb");if(!mb0||!mx)return;
var mb=mb0.cloneNode(false);mb.id="mb";mb.className=mb0.className.replace(/\bx\b/,"").trim();
mb.setAttribute("aria-haspopup","true");mb.setAttribute("aria-expanded","false");mb.setAttribute("aria-controls","mx");mb.setAttribute("aria-label","Open menu");mb.title="Menu";
var ICM='<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',ICX='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';mb.innerHTML=ICM;
mb0.parentNode.replaceChild(mb,mb0);
document.body.appendChild(mx);
var main=document.querySelector("main");if(main&&!main.id){main.id="main";main.setAttribute("tabindex","-1")}

/* ---- menu data ---- */
var G=[
 {t:"Compete",l:[["Tournaments", "/tournaments.html", "Events, schedule, groups, points table"],["Register team", "/register.html", "Enter a tournament"],["My registration", "/register.html#status", "Approval, group and room"],["Results", "/results.html", "Winners and final tables"],["Live & replays", "#lv", "Streams and replays"]]},
 {t:"Team",l:[["Squads", "/squads.html", "Rosters and player cards"],["Founders", "#f", "The people behind it"],["About us", "#b", "Who we are"],["Our dream", "/dream.html", "Where we are headed"],["Trophy room", "/awards.html", "Awards and certificates"],["Fan zone", "/community.html", "News and fan polls"]]},
 {t:"Play",l:[["Maps", "#mp", "All Free Fire maps"],["Role finder", "#qz", "Which role are you?"],["Game plan", "#gp", "Role tips and callouts"],["Rules & FAQ", "/rules.html", "Fair play and answers"]]},
 {t:"Shop",l:[["Official kit", "#k", "Jerseys and AR try-on"],["Merch store", "#shop", "Hoodies, gear, more"]]},
 {t:"Join",l:[["Join tryouts", "#j", "Apply to play"],["Tryout steps", "#fq", "Before you apply"],["Partner with us", "#spn", "Sponsors and collabs"],["Support", "#support", "Get technical help"]]}
];
var HIDE=MC.hide||[];G.forEach(function(g){g.l=g.l.filter(function(x){return HIDE.indexOf(x[1])<0})});
(MC.extra||[]).forEach(function(e){if(!e||!e.t||!e.u)return;var g=G.filter(function(x){return x.t.toLowerCase()===String(e.g||"").toLowerCase()})[0]||G[G.length-1];g.l.push([String(e.t).slice(0,40),String(e.u).slice(0,400),"",""])});
G.forEach(function(g,gi){
 var d=document.createElement("div");d.className="mxg";d.setAttribute("role","group");d.setAttribute("aria-label",g.t);
 var h='<h5><em>0'+(gi+1)+'</em>'+esc(g.t)+'</h5>';
 g.l.forEach(function(x){
  var inner='<b>'+esc(x[0])+'</b><small>'+esc(x[2])+'</small>';
  h+='<a href="'+esc(x[1])+'"'+(/^https?:/.test(x[1])?' target="_blank" rel="noopener"':'')+(x[3]?' data-'+x[3]:'')+'>'+inner+'</a>'});
 d.innerHTML=h;cols.appendChild(d);
 var b=document.createElement("button");b.type="button";b.textContent=g.t;b.setAttribute("role","tab");tabs.appendChild(b);
 b.addEventListener("click",function(){selTab(gi)})});
var groups=[].slice.call(cols.children),tbs=[].slice.call(tabs.children);
function selTab(i){groups.forEach(function(g,k){g.classList.toggle("on",k===i)});tbs.forEach(function(b,k){b.classList.toggle("on",k===i);b.setAttribute("aria-selected",k===i)})}
selTab(0);

/* ---- which links exist right now ---- */
function refreshLinks(){
 var std=oldNl&&oldNl.querySelector("[data-std]"),reg=oldNl&&oldNl.querySelector("[data-reg]");
 [].slice.call(cols.querySelectorAll("a")).forEach(function(a){
  var h=a.getAttribute("href"),hide=false;
  if(h.charAt(0)==="#"&&h.length>1&&!document.getElementById(h.slice(1)))hide=true;
  if(a.hasAttribute("data-std"))hide=!(std&&!std.hidden);
  if(a.hasAttribute("data-reg"))hide=!(reg&&!reg.hidden);
  a.hidden=hide})}
function markCurrent(){
 var mid=innerHeight*.4,cur=null;
 [].slice.call(cols.querySelectorAll('a[href^="#"]')).forEach(function(a){a.classList.remove("cur");var s=document.getElementById(a.getAttribute("href").slice(1));if(!s||a.hidden)return;var r=s.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid)cur=a});
 if(cur)cur.classList.add("cur")}

/* ---- live / next event strip ---- */
function tourneys(){var raw=lg("ie_tourneys");if(!raw){try{var d=JSON.parse(document.getElementById("sd-data").textContent);raw=d.k.ie_tourneys}catch(e){}}try{return JSON.parse(raw||"[]")}catch(e){return[]}}
var strip=$("mx-live");
function paintStrip(){
 var t=tourneys(),live=t.filter(function(x){return x.s==="live"})[0],up=t.filter(function(x){return x.s==="up"}).sort(function(a,b){return(new Date(a.start)||9e15)-(new Date(b.start)||9e15)})[0],sp=strip.querySelector("span");
 strip.classList.remove("on","up");
 if(live){sp.textContent="Live now · "+live.n;strip.classList.add("on")}
 else if(up){var d=new Date(up.start)-Date.now(),cd="";if(up.start&&!isNaN(d)&&d>0)cd=" · in "+(d>864e5?Math.floor(d/864e5)+"d "+Math.floor(d%864e5/36e5)+"h":Math.floor(d/36e5)+"h "+Math.floor(d%36e5/6e4)+"m");sp.textContent="Next · "+up.n+cd;strip.classList.add("on","up")}}

/* ---- theme swatches ---- */
var TH=[["dark","Dark Tech","#e0552f"]];
var sw=$("mx-sw");
function paintSw(){var cur=(window.ieTheme&&ieTheme.get&&ieTheme.get())||"dark";sw.innerHTML="";TH.forEach(function(t){var b=document.createElement("button");b.type="button";b.title=t[1];b.setAttribute("aria-label","Theme: "+t[1]);b.style.background=t[2];if(cur===t[0])b.className="on";b.addEventListener("click",function(){if(window.ieTheme)ieTheme.set(t[0],false);paintSw()});sw.appendChild(b)})}

/* ---- socials from the footer ---- */
function paintSoc(){var s=$("mx-soc");s.innerHTML="";
 [["Instagram",'footer a[href*="instagram"]'],["YouTube",'footer a[href*="youtube"]'],["Discord","footer a[data-dc]"],["Kick","footer a[data-kc]"]].forEach(function(p){var a=document.querySelector(p[1]);if(!a)return;var h=a.getAttribute("href");if(!h||h==="#")return;var c=document.createElement("a");c.className="mx-chip";c.href=h;c.target="_blank";c.rel="noopener";c.textContent=p[0];s.appendChild(c)})}

/* ---- open / close ---- */
var isOpen=false,lastFocus=null;
function place(){var r=mb.getBoundingClientRect(),hd=$("hd"),b=Math.round(Math.max(hd?hd.getBoundingClientRect().bottom:0,0)||r.bottom);mx.style.top=b+"px";mx.style.maxHeight="calc(100dvh - "+b+"px)"}
function openM(){if(isOpen)return;isOpen=true;lastFocus=document.activeElement;refreshLinks();markCurrent();paintStrip();paintSw();paintSoc();place();
 mx.classList.add("on");back.classList.add("on");mb.classList.add("x");mb.innerHTML=ICX;mb.setAttribute("aria-expanded","true");mb.setAttribute("aria-label","Close menu");
 var cur=cols.querySelector("a.cur");if(cur&&innerWidth<=760){var gi=groups.indexOf(cur.closest(".mxg"));if(gi>-1)selTab(gi)}
 setTimeout(function(){try{mx.focus({preventScroll:true})}catch(e){}},30)}
function closeM(ret){if(!isOpen)return;isOpen=false;mx.classList.remove("on");back.classList.remove("on");mb.classList.remove("x");mb.innerHTML=ICM;mb.setAttribute("aria-expanded","false");mb.setAttribute("aria-label","Open menu");q.value="";filter();if(ret!==false&&lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}}
mb.addEventListener("click",function(e){e.stopPropagation();isOpen?closeM():openM()});
$("mx-close").addEventListener("click",function(){closeM()});
back.addEventListener("click",function(){closeM(false)});
mx.addEventListener("click",function(e){var a=e.target.closest("a[href]");if(a&&a.closest(".mxg,.mx-home,.mx-live"))setTimeout(function(){closeM(false)},30)});
addEventListener("resize",function(){if(isOpen)place()});
addEventListener("scroll",function(){if(isOpen)place()},{passive:true});
document.addEventListener("keydown",function(e){
 var typing=/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName)||(document.activeElement&&document.activeElement.isContentEditable);
 if(e.key==="Escape"){if(isOpen){closeM()}return}
 if((e.key==="m"||e.key==="M")&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();isOpen?closeM():openM();return}
 if(e.key==="Tab"&&isOpen){var f=[].slice.call(mx.querySelectorAll("a[href],button,input")).filter(function(x){return !x.hidden&&x.offsetParent!==null});if(!f.length)return;var a=f[0],z=f[f.length-1];
  if(e.shiftKey&&(document.activeElement===a||!mx.contains(document.activeElement))){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
 if(e.key==="ArrowDown"&&isOpen&&document.activeElement===q){var f1=cols.querySelector("a:not([hidden]),button.mxl:not([hidden])");if(f1){e.preventDefault();f1.focus()}}
});
/* search */
function filter(){var v=q.value.trim().toLowerCase(),any=false;mx.classList.toggle("srch",!!v);
 groups.forEach(function(g){var n=0;[].slice.call(g.querySelectorAll("a,button.mxl")).forEach(function(a){var hit=!v||a.textContent.toLowerCase().indexOf(v)>-1;a.style.display=hit?"":"none";if(hit&&!a.hidden)n++});
  g.style.display=(v&&!n)?"none":"";if(n)any=true});
 $("mx-empty").style.display=(v&&!any)?"block":"none"}
q.addEventListener("input",filter);
q.addEventListener("keydown",function(e){if(e.key==="Enter"){var f=[].slice.call(cols.querySelectorAll("a,button.mxl")).filter(function(a){return !a.hidden&&a.style.display!=="none"&&a.offsetParent!==null})[0];if(f)f.click()}});
/* chips */
mx.addEventListener("click",function(e){var b=e.target.closest("[data-act]");if(!b)return;var a=b.dataset.act;
 if(a==="find"){closeM(false);setTimeout(function(){var x=$("ie-k");if(x)x.click()},120)}
 else if(a==="share"){var x=$("ixsh");if(x){closeM(false);setTimeout(function(){x.click()},120)}else if(navigator.share){navigator.share({title:document.title,url:location.href}).catch(function(){})}else{try{navigator.clipboard.writeText(location.href);toast("Link copied")}catch(err){toast("Copy the address bar link to share")}}}
 else if(a==="install"&&dip){closeM(false);dip.prompt();dip=null;b.hidden=true}});
var dip=null;addEventListener("beforeinstallprompt",function(e){e.preventDefault();dip=e;var b=mx.querySelector('[data-act="install"]');if(b)b.hidden=false});
setInterval(function(){if(isOpen)paintStrip()},30000);

function copy(s){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(function(){toast("Copied")},function(){fb(s)})}else fb(s)}
function fb(s){var t=document.createElement("textarea");t.value=s;t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();try{document.execCommand("copy");toast("Copied")}catch(e){toast("Press and hold to copy")}t.remove()}
/* login streak */
(function(){function day(d){return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
 var now=new Date(),t=day(now),y=day(new Date(now.getTime()-864e5)),st;try{st=JSON.parse(lg("ie_streak")||"null")}catch(e){st=null}
 if(!st||typeof st.n!=="number")st={d:t,n:1};else if(st.d===t){}else if(st.d===y)st={d:t,n:st.n+1};else st={d:t,n:1};
 ls("ie_streak",JSON.stringify(st));var c=$("mx-streak");c.hidden=false;c.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2 0-3-1-5 1-8z"/></svg>'+st.n+(st.n===1?" day":"-day streak");c.title="Come back tomorrow to keep your streak going"})();
/* game plan section */
(function(){var R=[
 {n:"IGL",job:"The in-game leader. Reads the circle, picks the fights and keeps the squad on one plan.",d:["Agree a landing spot and a fallback before the drop","Call rotations early, not when the zone is already closing","Keep comms short: one voice at a time"],a:["Taking every fight you can see","Going quiet when the plan falls apart"],p:"Support, Rusher"},
 {n:"Rusher",job:"The entry player. Opens fights, takes space fast and creates the opening for the squad.",d:["Push when a teammate can trade with you","Use grenades and cover to take space","Reset after a fight and heal before the next push"],a:["Rushing alone, out of teammates' reach","Chasing a kill into open ground"],p:"IGL, Flanker"},
 {n:"Sniper",job:"Long-range cover. Wins fights before they start and calls what the squad can't see.",d:["Hold an angle with cover behind you","Call enemy positions the moment you see them","Move after a few shots so you aren't pre-aimed"],a:["Staying on one spot after you're spotted","Sniping when the squad needs you close"],p:"IGL, Support"},
 {n:"Support",job:"The glue. Keeps teammates alive with heals, revives and utility, and watches the back.",d:["Carry spare heals and share them","Revive behind cover, not in the open","Watch the flanks while teammates fight"],a:["Pushing ahead of the entry player","Healing yourself first when a teammate is down"],p:"Rusher, Sniper"},
 {n:"Flanker",job:"The angle finder. Cuts off rotations and punishes teams that are busy fighting someone else.",d:["Stay within reach of the squad","Listen for fights and arrive from the side","Tell the squad before you swing wide"],a:["Disappearing for the whole match","Taking a fight with no escape route"],p:"Rusher, IGL"}],
 TIPS=["Land with a plan. Agree on a landing spot and a fallback before the drop.","Heal behind cover. Never heal in the open after a fight.","Talk in short callouts. “Two on the roof” beats a long story.","Check the zone before you loot the next building.","Don't fight on the edge of the zone unless you have to. Be the team that rotates early.","Keep one teammate watching your back while you revive.","If you lose a fight, reset first. Heal, reload, regroup, then push.","Sound is information. Listen for footsteps and gunshots before you peek.","Share loot. A teammate with ammo is worth more than a full backpack.","Don't chase a low-HP enemy into an unknown position.","Decide who calls the shots before the match starts.","Practise one thing per session: aim, rotations or comms.","Review one lost fight after every session. Ask what you'd change.","A calm squad beats a fast squad. Slow down before big fights.","Sleep and water matter. Tired hands miss shots.","Warm up in training mode before a tournament match."],
 CO={"Enemy":["Enemy at 12 o'clock","Enemy at 3 o'clock","Enemy at 6 o'clock","Enemy at 9 o'clock","Two on the roof","Enemy low HP, push now","Sniper on the ridge"],"Move":["Rotate now","Hold this angle","Push on my call","Fall back to cover","Zone closing, move","I'm flanking left","I'm flanking right"],"Status":["Heal up, I'll cover","Reviving, cover me","Out of ammo","Need a med kit","Gloo wall is up","Vehicle ready, get in"]};
 var tabs=$("gp-tabs");if(!tabs)return;if(MC.tips&&MC.tips.length)TIPS=MC.tips.slice(0,40);var cur=0,tip=((new Date().getTime()/864e5)|0)%TIPS.length,ck=Object.keys(CO)[0];
 function paintRole(){var r=R[cur];$("gp-role").innerHTML='<div><h3>'+r.n+'</h3><p class="job">'+esc(r.job)+'</p><div class="pair">Pairs well with <b>'+esc(r.p)+'</b></div></div><div class="gp-cols"><div><h4>Do</h4><ul>'+r.d.map(function(x){return"<li>"+esc(x)+"</li>"}).join("")+'</ul></div><div class="av"><h4>Avoid</h4><ul>'+r.a.map(function(x){return"<li>"+esc(x)+"</li>"}).join("")+'</ul></div></div>';[].slice.call(tabs.children).forEach(function(b,i){b.classList.toggle("on",i===cur);b.setAttribute("aria-selected",i===cur)})}
 R.forEach(function(r,i){var b=document.createElement("button");b.type="button";b.textContent=r.n;b.setAttribute("role","tab");b.addEventListener("click",function(){cur=i;paintRole()});tabs.appendChild(b)});
 function paintTip(){$("gp-tip").textContent=TIPS[tip]}
 $("gp-next").addEventListener("click",function(){tip=(tip+1)%TIPS.length;paintTip()});
 $("gp-sh").addEventListener("click",function(){var t="Indian Elite tip: "+TIPS[tip]+" "+location.href.split("#")[0];if(navigator.share)navigator.share({text:t}).catch(function(){});else copy(t)});
 var ct=$("gp-ctabs");Object.keys(CO).forEach(function(k){var b=document.createElement("button");b.type="button";b.textContent=k;b.addEventListener("click",function(){ck=k;paintCo()});ct.appendChild(b)});
 function paintCo(){[].slice.call(ct.children).forEach(function(b){b.classList.toggle("on",b.textContent===ck)});var c=$("gp-chips");c.innerHTML="";CO[ck].forEach(function(t){var b=document.createElement("button");b.type="button";b.textContent=t;b.addEventListener("click",function(){copy(t)});c.appendChild(b)})}
 
 paintRole();paintTip();paintCo()})();
paintSw();
})();

/* scroll story: swap the active step as the pinned section scrolls */
(function(){var s=document.getElementById("story");if(!s||matchMedia("(prefers-reduced-motion:reduce)").matches)return;var P=[].slice.call(s.querySelectorAll(".sp")),D=[].slice.call(s.querySelectorAll(".stdots i")),cur=-1,tick=0;
function upd(){tick=0;var r=s.getBoundingClientRect(),span=Math.max(1,r.height-innerHeight),p=Math.min(.999,Math.max(0,-r.top/span)),i=Math.floor(p*P.length);if(i===cur)return;cur=i;P.forEach(function(e,k){e.classList.toggle("on",k===i)});D.forEach(function(e,k){e.classList.toggle("on",k===i)})}
addEventListener("scroll",function(){if(!tick)tick=requestAnimationFrame(upd)},{passive:true});addEventListener("resize",upd);upd()})();
