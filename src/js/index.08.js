(function(){
"use strict";
var $=function(i){return document.getElementById(i)};
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ls(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function toast(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove("on")},2600)}
function cfg(k){try{var o=JSON.parse(lg(k)||"{}");return o&&typeof o==="object"&&!Array.isArray(o)?o:{}}catch(e){return{}}}
var MC=cfg("ie_menu_cfg"),PC={},SEC=MC.sec||{},TOOLS_ON=SEC.tools!==false;
[["gp",SEC.gp===false],["tools",SEC.tools===false],["pass",PC.on===false||SEC.pass===false]].forEach(function(x){if(x[1]){var e=$(x[0]);if(e&&e.tagName==="SECTION")e.parentNode.removeChild(e)}});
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
 {t:"Play",l:[["Maps", "#mp", "All Free Fire maps"],["Role finder", "#qz", "Which role are you?"],["Game plan & tools", "#gp", "Tips and 5 player tools"],["Rules & FAQ", "/rules.html", "Fair play and answers"]]},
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
  if(g.tools)h+='<button type="button" class="mxl" data-tool="'+x[1]+'">'+inner+'</button>';
  else h+='<a href="'+esc(x[1])+'"'+(/^https?:/.test(x[1])?' target="_blank" rel="noopener"':'')+(x[3]?' data-'+x[3]:'')+'>'+inner+'</a>'});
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
var TH=[["dark","Dark Tech","#ff7a00"]];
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
 if(e.key==="Escape"){if($("mxt").classList.contains("on")){closeT();return}if(isOpen){closeM()}return}
 if((e.key==="m"||e.key==="M")&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$("mxt").classList.contains("on")){e.preventDefault();isOpen?closeM():openM();return}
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
mx.addEventListener("click",function(e){var t=e.target.closest("[data-tool]");if(t){closeM(false);openT(t.dataset.tool);return}var b=e.target.closest("[data-act]");if(!b)return;var a=b.dataset.act;
 if(a==="find"){closeM(false);setTimeout(function(){var x=$("ie-k");if(x)x.click()},120)}
 else if(a==="share"){var x=$("ixsh");if(x){closeM(false);setTimeout(function(){x.click()},120)}else if(navigator.share){navigator.share({title:document.title,url:location.href}).catch(function(){})}else{try{navigator.clipboard.writeText(location.href);toast("Link copied")}catch(err){toast("Copy the address bar link to share")}}}
 else if(a==="install"&&dip){closeM(false);dip.prompt();dip=null;b.hidden=true}});
var dip=null;addEventListener("beforeinstallprompt",function(e){e.preventDefault();dip=e;var b=mx.querySelector('[data-act="install"]');if(b)b.hidden=false});
setInterval(function(){if(isOpen)paintStrip()},30000);

/* ================= Elite Tools ================= */
var T=$("mxt"),tt=$("mxt-tabs"),TN=[["name","Name styler"],["prize","Prize split"],["check","Checklist"],["draw","Squad draw"],["map","Map picker"],["keys","Shortcuts"]],tIn=null;
TN.forEach(function(n){if(n[0]==="keys")return;var b=document.createElement("button");b.type="button";b.textContent=n[1];b.dataset.k=n[0];b.setAttribute("role","tab");b.addEventListener("click",function(){selT(n[0])});tt.appendChild(b)});
function selT(k){[].slice.call(tt.children).forEach(function(b){var on=b.dataset.k===k;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});[].slice.call(T.querySelectorAll(".mxt-p")).forEach(function(p){p.classList.toggle("on",p.dataset.p===k)});if(k==="name")nameRun();if(k==="prize")prizeRun();if(k==="check")ckPaint();if(k==="map")mapPaint();selX(k)}
function openT(k){if(!TOOLS_ON)return;tIn=document.activeElement;T.classList.add("on");document.documentElement.style.overflow="hidden";selT(k||"home");var f=T.querySelector(".mxt-p.on input");if(f&&innerWidth>760)setTimeout(function(){f.focus()},50)}
function closeT(){T.classList.remove("on");document.documentElement.style.overflow="";if(tIn&&tIn.focus)try{tIn.focus()}catch(e){}}
$("mxt-close").addEventListener("click",closeT);T.addEventListener("click",function(e){if(e.target===T)closeT()});
function copy(s){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(function(){toast("Copied")},function(){fb(s)})}else fb(s)}
function fb(s){var t=document.createElement("textarea");t.value=s;t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();try{document.execCommand("copy");toast("Copied")}catch(e){toast("Press and hold to copy")}t.remove()}

/* name styler */
function mapR(s,U,L,D,ex){return Array.from(s).map(function(c){if(ex&&ex[c])return ex[c];var k=c.charCodeAt(0);if(k>=65&&k<=90&&U)return String.fromCodePoint(U+k-65);if(k>=97&&k<=122&&L)return String.fromCodePoint(L+k-97);if(k>=48&&k<=57&&D)return String.fromCodePoint(D+k-48);return c}).join("")}
var SC={a:"ᴀ",b:"ʙ",c:"ᴄ",d:"ᴅ",e:"ᴇ",f:"ꜰ",g:"ɢ",h:"ʜ",i:"ɪ",j:"ᴊ",k:"ᴋ",l:"ʟ",m:"ᴍ",n:"ɴ",o:"ᴏ",p:"ᴘ",q:"ǫ",r:"ʀ",s:"ꜱ",t:"ᴛ",u:"ᴜ",v:"ᴠ",w:"ᴡ",x:"x",y:"ʏ",z:"ᴢ"};
var DS={C:"ℂ",H:"ℍ",N:"ℕ",P:"ℙ",Q:"ℚ",R:"ℝ",Z:"ℤ"};
var STY=[
 ["Bold",function(s){return mapR(s,0x1D5D4,0x1D5EE,0x1D7EC)}],
 ["Script",function(s){return mapR(s,0x1D4D0,0x1D4EA,0)}],
 ["Gothic",function(s){return mapR(s,0x1D56C,0x1D586,0)}],
 ["Double",function(s){return mapR(s,0x1D538,0x1D552,0x1D7D8,DS)}],
 ["Mono",function(s){return mapR(s,0x1D670,0x1D68A,0x1D7F6)}],
 ["Small caps",function(s){return Array.from(s.toLowerCase()).map(function(c){return SC[c]||c}).join("")}],
 ["Circled",function(s){return mapR(s,0x24B6,0x24D0,0,{"0":"⓪","1":"①","2":"②","3":"③","4":"④","5":"⑤","6":"⑥","7":"⑦","8":"⑧","9":"⑨"})}],
 ["Wide",function(s){return mapR(s,0xFF21,0xFF41,0xFF10)}],
 ["Clan tag",function(s){return "IE丶"+s}],
 ["Bolt",function(s){return "⚡"+mapR(s,0x1D5D4,0x1D5EE,0x1D7EC)+"⚡"}],
 ["Brackets",function(s){return "【"+s.toUpperCase()+"】"}],
 ["Royal",function(s){return "꧁"+mapR(s,0x1D4D0,0x1D4EA,0)+"꧂"}]
];
var PSTY=[["Crown",function(s){return"♛ "+STY[0][1](s)+" ♛"}],["Stars",function(s){return"★彡 "+STY[1][1](s)+" 彡★"}],["Dragon",function(s){return"『"+STY[2][1](s)+"』"}],["Gamer",function(s){return"々 "+s.toUpperCase()+" ッ"}],["Sharp",function(s){return"▄︻デ "+s+" ══━一"}],["Bolt mono",function(s){return"ϟ "+STY[4][1](s)+" ϟ"}]];
function nameRun(){var v=$("nm-in").value.trim()||"Elite",o=$("nm-out"),pass=isPass();o.innerHTML="";
 STY.concat(PSTY.map(function(p){return p.concat([1])})).forEach(function(s){var lock=s[2]&&!pass,r=s[1](v),d=document.createElement("div");d.className="mxt-it"+(lock?" mxt-lock":"");d.innerHTML="<span>"+esc(r)+"</span><em>"+esc(s[0])+""+"</em>";var b=document.createElement("button");b.type="button";if(lock){b.textContent="Copy"}else{b.textContent="Copy";b.addEventListener("click",function(){copy(r)})}d.appendChild(b);o.appendChild(d)})}
$("nm-in").addEventListener("input",nameRun);

/* prize split */
function inr(n){return "₹"+Math.round(n).toLocaleString("en-IN")}
function prizeRun(){
 var tot=Math.max(0,+$("pz-t").value||0),pl=Math.max(1,Math.min(10,Math.round(+$("pz-pl").value||1))),cut=Math.max(0,Math.min(50,+$("pz-o").value||0)),sv=$("pz-s").value;
 $("pz-cw").hidden=sv!=="custom";
 var parts=(sv==="custom"?$("pz-c").value:sv).split(",").map(function(x){return Math.max(0,parseFloat(x)||0)}).filter(function(x){return x>0}),sum=parts.reduce(function(a,b){return a+b},0)||1,net=tot*(1-cut/100);
 var h='<table class="mxt-tbl"><tr><th>Place</th><th>Share</th><th>Team</th><th>Per player</th></tr>';
 parts.forEach(function(p,i){var a=net*p/sum;h+="<tr><td>"+(i+1)+"</td><td>"+(p/sum*100).toFixed(p/sum*100%1?1:0)+"%</td><td>"+inr(a)+"</td><td>"+inr(a/pl)+"</td></tr>"});
 h+="</table>";if(cut>0)h+='<p class="n" style="margin:10px 0 0;color:var(--mut);font-size:13px">Organiser cut: '+inr(tot*cut/100)+". Paid out: "+inr(net)+".</p>";
 if(sv==="custom"&&Math.abs(sum-100)>.01)h+='<p class="n" style="margin:8px 0 0;color:var(--mut);font-size:13px">Your custom numbers add up to '+(Math.round(sum*10)/10)+', so they were scaled to 100%.</p>';
 $("pz-out").innerHTML=h}
["pz-t","pz-pl","pz-o","pz-s","pz-c"].forEach(function(i){$(i).addEventListener("input",prizeRun);$(i).addEventListener("change",prizeRun)});

/* connection check */
var busy=false;
$("pg-go").addEventListener("click",function(){
 if(busy)return;busy=true;var out=$("pg-out"),btn=$("pg-go");btn.textContent="Testing…";out.innerHTML="";
 var url=location.href.split("#")[0].split("?")[0],n=6,res=[],i=0;
 function done(){busy=false;btn.textContent="Run again";
  if(res.length<3){out.innerHTML='<p class="n" style="margin-top:12px;color:var(--mut)">Couldn\'t complete the test. Check your internet connection and try again.</p>';return}
  res.shift();var min=Math.min.apply(null,res),avg=res.reduce(function(a,b){return a+b},0)/res.length,jit=Math.max.apply(null,res)-min,v,c;
  if(avg<80){v="Excellent";c="Great for ranked and tournaments."}else if(avg<160){v="Good";c="Fine for most matches."}else if(avg<300){v="Fair";c="Consider moving closer to your router or switching networks."}else{v="Weak";c="Switch to a stronger Wi-Fi or mobile data before a match."}
  var cn=navigator.connection||{},ex=cn.effectiveType?" · "+String(cn.effectiveType).toUpperCase():"";
  out.innerHTML='<div class="mxt-big">'+Math.round(avg)+' ms</div><div style="font:800 18px var(--hf);letter-spacing:.08em;text-transform:uppercase">'+v+ex+'</div><p class="n" style="margin:6px 0 0;color:var(--mut);font-size:13px">Best '+Math.round(min)+' ms · jitter '+Math.round(jit)+' ms. '+c+'</p>'}
 (function next(){if(i>=n)return done();var t0=performance.now();i++;
  fetch(url+"?ie_ping="+Date.now()+i,{method:"HEAD",cache:"no-store"}).then(function(){res.push(performance.now()-t0);next()},function(){next()})})()});

/* checklist */
var CK=["Phone charged or plugged in","Game updated to the latest version","Stable Wi-Fi or mobile data checked","Background apps closed, Do Not Disturb on","Enough free storage (2 GB+)","Headset and mic working","Joined the team voice or WhatsApp group","Room ID and password saved"];
if(MC.check&&MC.check.length)CK=MC.check.slice(0,14);
function ckGet(){try{return JSON.parse(lg("ie_mdc")||"[]")}catch(e){return[]}}
function ckPaint(){var s=ckGet(),l=$("ck-list");l.innerHTML="";CK.forEach(function(t,i){var d=document.createElement("label");d.className="mxt-ck"+(s.indexOf(i)>-1?" done":"");d.innerHTML='<input type="checkbox"'+(s.indexOf(i)>-1?" checked":"")+'><span>'+esc(t)+'</span>';d.querySelector("input").addEventListener("change",function(){var c=ckGet().filter(function(x){return x!==i});if(this.checked)c.push(i);ls("ie_mdc",JSON.stringify(c));ckPaint()});l.appendChild(d)});
 $("ck-bar").style.width=(s.length/CK.length*100)+"%";$("ck-sum").textContent=s.length===CK.length?"All set. Good luck, BOOYAH!":s.length+" of "+CK.length+" ready"}
$("ck-reset").addEventListener("click",function(){ls("ie_mdc","[]");ckPaint()});

/* squad draw */
function rnd(n){var a=new Uint32Array(1);if(window.crypto&&crypto.getRandomValues){crypto.getRandomValues(a);return a[0]%n}return Math.floor(Math.random()*n)}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
$("dr-go").addEventListener("click",function(){
 var names=$("dr-in").value.split(/[\n,]+/).map(function(x){return x.trim()}).filter(Boolean),sz=+$("dr-sz").value,o=$("dr-out");
 var seen={};names=names.filter(function(n){var k=n.toLowerCase();if(seen[k])return false;seen[k]=1;return true});
 if(names.length<2){o.innerHTML='<p class="n" style="margin-top:12px;color:var(--mut)">Add at least two players.</p>';return}
 var sh=shuffle(names),teams=[];for(var i=0;i<sh.length;i+=sz)teams.push(sh.slice(i,i+sz));
 if(teams.length>1&&teams[teams.length-1].length===1){var lone=teams.pop()[0];teams[teams.length-1].push(lone)}
 o.innerHTML=teams.map(function(t,i){return '<div class="mxt-team"><b>Team '+(i+1)+'</b>'+t.map(esc).join(" · ")+'</div>'}).join("")+'<button class="mxt-btn ghost" type="button" id="dr-cp">Copy all teams</button>';
 $("dr-cp").addEventListener("click",function(){copy(teams.map(function(t,i){return "Team "+(i+1)+": "+t.join(", ")}).join("\n"))})});
/* map picker */
var MAPS=["Bermuda","Purgatory","Kalahari","Alpine","NeXTerra","Solara"]
,mpBusy=false;if(MC.maps&&MC.maps.length)MAPS=MC.maps.slice(0,12);
function mapPaint(){var l=$("mp-list");if(l.children.length)return;MAPS.forEach(function(m){var d=document.createElement("label");d.innerHTML='<input type="checkbox" checked value="'+m+'">'+m;l.appendChild(d)})}
$("mp-go").addEventListener("click",function(){if(mpBusy)return;var pick=[].slice.call($("mp-list").querySelectorAll("input:checked")).map(function(i){return i.value}),r=$("mp-res");
 if(pick.length<2){r.textContent=pick.length?pick[0]:"Pick maps";return}
 mpBusy=true;var n=0,total=16+rnd(6),win=pick[rnd(pick.length)];
 (function tick(){n++;r.textContent=n>=total?win:pick[rnd(pick.length)];if(n<total)setTimeout(tick,60+n*9);else{mpBusy=false;toast(win+" it is")}})()});
/* login streak */
(function(){function day(d){return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
 var now=new Date(),t=day(now),y=day(new Date(now.getTime()-864e5)),st;try{st=JSON.parse(lg("ie_streak")||"null")}catch(e){st=null}
 if(!st||typeof st.n!=="number")st={d:t,n:1};else if(st.d===t){}else if(st.d===y)st={d:t,n:st.n+1};else st={d:t,n:1};
 ls("ie_streak",JSON.stringify(st));var c=$("mx-streak");c.hidden=false;c.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.2 1 2 2 2 0-3-1-5 1-8z"/></svg>'+st.n+(st.n===1?" day":"-day streak");c.title="Come back tomorrow to keep your streak going"})();
/* ? opens shortcuts */
document.addEventListener("keydown",function(e){var ty=/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName);if(e.key==="?"&&!ty&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(isOpen)closeM(false);openT("keys")}if((e.key==="t"||e.key==="T")&&!ty&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!T.classList.contains("on")){e.preventDefault();if(isOpen)closeM(false);openT("home")}});
/* ===== tool hub ===== */
var TOOLS_ALL=[["name","Name styler","Stylish in-game names, ready to copy"],["prize","Prize split","Share a prize pool across places and players"],["bracket","Bracket maker","Knockout bracket for custom tournaments"],["points","Points calculator","Placement and kill points across matches"],["time","Match time converter","One match time, every time zone"],["kd","K/D and stats","K/D, win rate and kills per match"],["plan","Training planner","A 7-day plan for your role and goal"],["card","Challenger card","Make a shareable player card image"],["draw","Squad draw","Random teams for custom rooms"],["map","Map picker","Let luck choose the map"],["ping","Connection check","Test your network before a match"],["check","Match-day checklist","Be ready to drop"],["log","Match log","Track placement and kills, see your trends"],["qual","Qualify calculator","Points you need to reach the cutoff"],["scout","Scouting notes","Notes on rival teams, saved on your device"],["drops","Drop assigner","Fair random drop spots for every team"],["calls","Callout guide","Info calls, IGL commands and a drill"],["warm","Warm-up timer","A guided 10 to 20 minute warm-up"],["set","Settings profile","Save and share your sensitivity and controls"],["rt","Reaction test","How fast can you react?"],["aim","Aim trainer","20 second aim warm-up"],["cps","Click speed test","Taps per second for fast fire"],["clock","Clock-call drill","Train your direction callouts"],["lineup","Lineup builder","Roles and balance check for your squad"],["phase","Phase timer","Custom countdown phases"],["rank","Rank climb planner","Matches needed to reach your rank goal"],["scrim","Scrim planner","Timetable you can paste into WhatsApp"],["anno","Announcement maker","Event post for WhatsApp and Instagram"],["room","Room message","Clear lobby message with room ID"],["grp","Group draw","Random fair groups for tournaments"],["fix","Fixtures","Round-robin match list"],["tab","Points table maker","Live ranking for your own tournament"],["rate","Player rating","Simple team guide score out of 10"],["load","Loadout cards","Role loadouts saved for your squad"],["goal","Goal tracker","Season goals with progress bars"],["breath","Tilt breaker","One-minute breathing reset"],["drill","Drill library","Practice drills by skill"],["acc","Accuracy calculator","Hit rate and headshot rate"]];
var OFF=MC.toolsOff||[],KEEP5=["points","bracket","draw","time","name"],TOOLS=TOOLS_ALL.filter(function(t){return OFF.indexOf(t[0])<0&&KEEP5.indexOf(t[0])>-1});
[].slice.call($("mx-tools").querySelectorAll("[data-tool]")).forEach(function(b){if(b.dataset.tool!=="home"&&(OFF.indexOf(b.dataset.tool)>-1||KEEP5.indexOf(b.dataset.tool)<0))b.hidden=true});
if(!TOOLS_ON)$("mx-tools").hidden=true;
function tiles(el){if(!el)return;el.innerHTML=TOOLS.map(function(t,i){return '<button type="button" data-tool="'+t[0]+'"><em>'+(i<9?"0":"")+(i+1)+'</em><b>'+esc(t[1])+'</b><small>'+esc(t[2])+'</small></button>'}).join("")}
function selX(k){var h=$("mxt-back"),ti=$("mxt-title"),nm="Elite Tools";if(k==="keys")nm="Shortcuts";else TOOLS.forEach(function(t){if(t[0]===k)nm=t[1]});ti.textContent=nm;h.hidden=(k==="home");
 if(k==="home")tiles($("th-grid"));
 if(k==="bracket")bkInit();if(k==="points")ptInit();if(k==="time")tmInit();if(k==="kd")kdRun();if(k==="plan")plRun();if(k==="card")cdInit();if(window.ieEsp)ieEsp.init(k)}
$("mxt-back").addEventListener("click",function(){selT("home")});
T.addEventListener("click",function(e){var t=e.target.closest("[data-tool]");if(t&&T.contains(t))selT(t.dataset.tool)});
tiles($("tl-grid"));
var pg=$("tl-grid");if(pg)pg.addEventListener("click",function(e){var t=e.target.closest("[data-tool]");if(t)openT(t.dataset.tool)});

/* ===== bracket maker ===== */
var BYE="§BYE",bk=null;
try{bk=JSON.parse(lg("ie_bracket")||"null")}catch(e){bk=null}
function bkSave(){ls("ie_bracket",JSON.stringify(bk))}
function bkNew(names,sh){var n=names.length,size=2;while(size<n)size*=2;var L=sh?shuffle(names):names.slice(),s=[],i,ev=size/2;for(i=0;i<size;i++)s.push(BYE);
 for(i=0;i<n;i++){if(i<ev)s[2*i]=L[i];else s[2*(i-ev)+1]=L[i]}
 var R=[s];for(var m=size/2;m>=1;m/=2){var a=[];for(i=0;i<m;i++)a.push(null);R.push(a)}
 for(i=0;i<size/2;i++){var x=s[2*i],y=s[2*i+1];if(y===BYE&&x!==BYE)R[1][i]=x;else if(x===BYE&&y!==BYE)R[1][i]=y}
 return{r:R,t:n}}
function bkPick(r,i,sd){var R=bk.r,w=R[r][2*i+sd];if(!w||w===BYE)return;var rr=r+1,idx=i,old=R[rr][idx];if(old===w)return;R[rr][idx]=w;
 while(old&&rr+1<R.length){idx>>=1;rr++;if(R[rr][idx]===old){R[rr][idx]=null}else break}
 bkSave();bkPaint()}
function bkPaint(){var o=$("bk-out");if(!bk){o.innerHTML="";return}var R=bk.r,h='<div class="bk-wrap">';
 for(var r=0;r<R.length-1;r++){var cnt=R[r].length/2,nm=cnt===1?"Final":cnt===2?"Semi-finals":cnt===4?"Quarter-finals":"Round of "+R[r].length;h+='<div class="bk-col"><div class="bk-h">'+nm+'</div>';
  for(var i=0;i<cnt;i++){h+='<div class="bk-m">';for(var sd=0;sd<2;sd++){var t=R[r][2*i+sd],w=R[r+1][i],ok=t&&t!==BYE,c="bk-t"+(t===BYE?" bye":"")+(ok&&w===t?" win":"")+(ok&&w&&w!==t?" lose":"");
   h+='<button type="button" class="'+c+'" data-r="'+r+'" data-i="'+i+'" data-s="'+sd+'"'+(ok?"":" disabled")+'>'+(t===BYE?"BYE":t?esc(t):"TBD")+'</button>'}h+='</div>'}h+='</div>'}
 h+='</div>';var ch=R[R.length-1][0];if(ch)h+='<div class="bk-champ">Champion: <b>'+esc(ch)+'</b></div>';
 h+='<div class="mxt-acts"><button class="mxt-btn ghost" type="button" id="bk-cp">Copy bracket</button><button class="mxt-btn ghost" type="button" id="bk-rs">Clear</button></div>';o.innerHTML=h}
function bkInit(){if(bk&&!$("bk-in").value)$("bk-in").value=bk.r[0].filter(function(x){return x!==BYE}).join("\n");bkPaint()}
$("bk-go").addEventListener("click",function(){var seen={},n=$("bk-in").value.split(/\n+/).map(function(x){return x.trim()}).filter(function(x){var k=x.toLowerCase();if(!x||seen[k])return false;seen[k]=1;return true}).slice(0,40);
 var lim=32;if(n.length>lim){$("bk-out").innerHTML='<p class="mxt-note">Brackets hold up to 32 teams.</p>';return}
 if(n.length<2){$("bk-out").innerHTML='<p class="mxt-note">Add at least two teams.</p>';return}bk=bkNew(n,$("bk-sh").checked);bkSave();bkPaint()});
$("bk-out").addEventListener("click",function(e){var b=e.target.closest(".bk-t");if(b&&bk){bkPick(+b.dataset.r,+b.dataset.i,+b.dataset.s);return}
 if(e.target.id==="bk-rs"){bk=null;ls("ie_bracket","null");bkPaint();return}
 if(e.target.id==="bk-cp"&&bk){var R=bk.r,out=[];for(var r=0;r<R.length-1;r++){var cnt=R[r].length/2;out.push((cnt===1?"Final":cnt===2?"Semi-finals":cnt===4?"Quarter-finals":"Round of "+R[r].length)+":");for(var i=0;i<cnt;i++){var a=R[r][2*i],b2=R[r][2*i+1];out.push("  "+(a===BYE?"BYE":a||"TBD")+" vs "+(b2===BYE?"BYE":b2||"TBD"))}}copy(out.join("\n"))}});

/* ===== points calculator ===== */
var ptN=0;
function ptRow(){var tb=$("pt-tbl").querySelector("tbody"),tr=document.createElement("tr");ptN++;tr.innerHTML='<td>'+ptN+'</td><td><input type="number" min="1" max="50" inputmode="numeric" aria-label="Placement, match '+ptN+'"></td><td><input type="number" min="0" inputmode="numeric" aria-label="Kills, match '+ptN+'"></td><td class="pt">0</td>';tb.appendChild(tr);[].slice.call(tr.querySelectorAll("input")).forEach(function(i){i.addEventListener("input",ptCalc)})}
function ptInit(){if(!ptN){for(var i=0;i<6;i++)ptRow();ptCalc()}}
function ptTable(){var m={};String($("pt-t").value).split(",").forEach(function(x){var p=x.split(":");if(p.length===2){var a=parseInt(p[0],10),b=parseFloat(p[1]);if(a>0&&!isNaN(b))m[a]=b}});return m}
function ptCalc(){var kp=parseFloat($("pt-k").value);if(isNaN(kp))kp=0;var tb=ptTable(),tot=0,kills=0,pl=0,played=0;
 [].slice.call($("pt-tbl").querySelectorAll("tbody tr")).forEach(function(tr){var i=tr.querySelectorAll("input"),p=parseInt(i[0].value,10),k=parseInt(i[1].value,10)||0;if(isNaN(p)&&!k){tr.querySelector(".pt").textContent="0";return}
  var a=(tb[p]||0),b=k*kp,t=a+b;tr.querySelector(".pt").textContent=(Math.round(t*10)/10);tot+=t;kills+=k;pl+=a;played++});
 $("pt-sum").innerHTML='<div class="mxt-stat"><div><b>'+(Math.round(tot*10)/10)+'</b><span>Total</span></div><div><b>'+(Math.round(pl*10)/10)+'</b><span>Placement</span></div><div><b>'+(Math.round(kills*kp*10)/10)+'</b><span>Kill pts</span></div></div>'+(played?'<p class="mxt-note">'+played+' match'+(played>1?"es":"")+' · '+(Math.round(tot/played*10)/10)+' points per match · '+kills+' kills.</p>':'<p class="mxt-note">Enter each match\'s placement and kills to see your total.</p>')}
$("pt-add").addEventListener("click",function(){if(ptN<20){ptRow();ptCalc()}});
$("pt-rm").addEventListener("click",function(){var tb=$("pt-tbl").querySelector("tbody");if(tb.lastChild&&ptN>1){tb.removeChild(tb.lastChild);ptN--;ptCalc()}});
$("pt-k").addEventListener("input",ptCalc);$("pt-t").addEventListener("input",ptCalc);

/* ===== match time converter ===== */
var ZN=[["Asia/Kolkata","India (IST)"],["UTC","UTC"],["Asia/Dubai","Dubai"],["Asia/Dhaka","Dhaka"],["Asia/Singapore","Singapore"],["Europe/London","London"],["America/New_York","New York"],["America/Los_Angeles","Los Angeles"],["local","My device"]];
function zoneOff(tz,ms){var o={};new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",second:"numeric"}).formatToParts(new Date(ms)).forEach(function(p){o[p.type]=+p.value});return Date.UTC(o.year,o.month-1,o.day,o.hour%24,o.minute,o.second)-ms}
function toUTC(v,tz){var m=String(v).match(/^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/);if(!m)return NaN;if(tz==="local")return new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]).getTime();var g=Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5]),r=g-zoneOff(tz,g);return g-zoneOff(tz,r)}
function p2(n){return(n<10?"0":"")+n}
var tmDone=false;
function tmInit(){if(tmDone)return;tmDone=true;var z=$("tm-z");ZN.forEach(function(x){var o=document.createElement("option");o.value=x[0];o.textContent=x[1];z.appendChild(o)});
 var d=new Date(Date.now()+864e5);$("tm-d").value=d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())+"T20:00";tmRun()}
function tmRun(){var ms=toUTC($("tm-d").value,$("tm-z").value),o=$("tm-out");if(isNaN(ms)){o.innerHTML='<p class="mxt-note">Pick a date and time.</p>';return}
 var rows=ZN.map(function(x){var f=x[0]==="local"?{}:{timeZone:x[0]};f.weekday="short";f.day="numeric";f.month="short";f.hour="numeric";f.minute="2-digit";f.hour12=true;return[x[1],new Date(ms).toLocaleString("en-IN",f)]});
 var diff=ms-Date.now(),cd=diff<=0?"This time has already passed.":"Starts in "+(diff>864e5?Math.floor(diff/864e5)+"d ":"")+Math.floor(diff%864e5/36e5)+"h "+Math.floor(diff%36e5/6e4)+"m.";
 o.innerHTML='<p class="mxt-note" style="color:var(--ac);font-weight:700">'+cd+'</p><table class="mxt-tbl">'+rows.map(function(r){return"<tr><td>"+esc(r[0])+"</td><td>"+esc(r[1])+"</td></tr>"}).join("")+'</table><div class="mxt-acts"><button class="mxt-btn ghost" type="button" id="tm-cp">Copy times</button><a class="mxt-btn ghost" id="tm-gc" target="_blank" rel="noopener" style="text-decoration:none;display:inline-grid;place-items:center">Add to Google Calendar</a></div>';
 function z(d){return new Date(d).toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"")}
 $("tm-gc").href="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent($("tm-n").value||"Match")+"&dates="+z(ms)+"/"+z(ms+36e5);
 $("tm-cp").addEventListener("click",function(){copy(($("tm-n").value||"Match")+"\n"+rows.map(function(r){return r[0]+": "+r[1]}).join("\n"))})}
["tm-d","tm-z","tm-n"].forEach(function(i){$(i).addEventListener("input",function(){if(tmDone)tmRun()});$(i).addEventListener("change",function(){if(tmDone)tmRun()})});

/* ===== K/D and stats ===== */
function kdRun(){var m=+$("kd-m").value||0,w=+$("kd-w").value||0,k=+$("kd-k").value||0,dv=$("kd-d").value,d=dv===""?Math.max(0,m-w):+dv||0,o=$("kd-out");
 if(m<=0){o.innerHTML='<p class="mxt-note">Enter how many matches you have played.</p>';return}
 var kd=k/Math.max(d,1),wr=Math.min(100,w/m*100),av=k/m,tier,adv;
 if(kd<1){tier="Warming up";adv="Focus on survival first: better landing spots, early cover and fewer risky solo fights."}else if(kd<2){tier="Solid";adv="You win more fights than you lose. Work on positioning and finishing the circle."}else if(kd<3){tier="Dangerous";adv="Strong fighter. Turn kills into wins by rotating early and playing the late circle."}else if(kd<5){tier="Elite";adv="Top-tier fighting. Tournament play rewards placement too, so practise end-game decisions."}else{tier="Legend";adv="Outstanding numbers. Consider a tryout and show how you play with a squad."}
 o.innerHTML='<div class="mxt-stat"><div><b>'+kd.toFixed(2)+'</b><span>K/D</span></div><div><b>'+wr.toFixed(1)+'%</b><span>Win rate</span></div><div><b>'+av.toFixed(2)+'</b><span>Kills / match</span></div></div><div class="mxt-day"><b>'+tier+'</b><p>'+adv+'</p></div><p class="mxt-note">K/D means kills divided by deaths. If you leave Deaths empty, it is estimated as matches minus wins.</p>';
 var c=$("cd-kd");if(c&&!c.value)c.value=kd.toFixed(1)}
["kd-m","kd-w","kd-k","kd-d"].forEach(function(i){$(i).addEventListener("input",kdRun)});

/* ===== training planner ===== */
var DR={IGL:"Practise calling a plan for three different landing spots and the rotation after each.",Rusher:"Close-range drills in training mode: peek, swing and finish a fight, then reset.",Sniper:"Long-range tracking and quick scope-in drills. Practise moving after every shot.",Support:"Practise reviving and healing under pressure, and passing utility fast.",Flanker:"Practise timing a flank with a teammate in a custom room."};
var GO={rank:["Play matches in sets of three and stop after two losses in a row.","Note where you died in each match. Look for a pattern."],tourn:["Run a full practice session: same format, same timing, same callouts.","Practise end-game circles, since tournament points reward placement."],try:["Record your best session and pick 3 clips that show your role.","Practise explaining your decisions out loud, like you would to a coach."]};
function plRun(){var role=$("pl-r").value,hrs=+$("pl-h").value,goal=$("pl-g").value,wk=+$("pl-w").value,pass=isPass();function r5(n){return Math.max(5,Math.round(n/5)*5)}
 var WK=[["Foundations","Build the habit. Keep sessions short and clean.",0],["Consistency","Same plan with a slightly longer main session.",5],["Pressure","Add timed scrims and play under pressure.",10],["Peak and test","Test yourself and compare with week 1.",5]],n=(wk>1&&pass)?4:1,h="",txt=[];
 
 for(var w=0;w<n;w++){var tot=hrs*60,wu=r5(tot*.2),rv=r5(tot*.2),mn=tot-wu-rv+WK[w][2];
  var D=[["Mon","Aim and control","Training mode: recoil control and target tracking. Then play two matches and only focus on your first fight."],["Tue","Zones and rotations","Play matches and think only about circle reading: where will the next zone land, and when do you move?"],["Wed","Role drills",DR[role]],["Thu","Squad comms","Play with your squad using short callouts. Use the callouts from the Game plan section."],["Fri","Review day","Watch two of your lost fights back. Write down three fixes and use them tomorrow."],["Sat","Match day",GO[goal][0]+(w===3?" Then compare your K/D and placement with week 1.":"")],["Sun","Rest and reset","Light day. Stretch, rest your eyes, and plan next week. Review for 30 minutes at most."]];
  if(n>1){h+='<div class="gp-k" style="margin-top:18px">Week '+(w+1)+' · '+WK[w][0]+'</div><p class="mxt-note" style="margin:4px 0 0">'+WK[w][1]+'</p>';txt.push("WEEK "+(w+1)+" · "+WK[w][0])}
  h+=D.map(function(d,i){var t=i===6?"30 min total":"Warm-up "+wu+" min · Main "+mn+" min · Review "+rv+" min";txt.push(d[0]+" · "+d[1]+": "+d[2]+" ("+(i===6?"30 min":wu+"/"+mn+"/"+rv+" min")+")");return'<div class="mxt-day"><b><i>'+d[0]+'</i> · '+d[1]+'</b><p>'+esc(d[2])+'</p><small>'+t+'</small></div>'}).join("")}
 h+='<p class="mxt-note">Goal tip: '+esc(GO[goal][1])+'</p><button class="mxt-btn ghost" type="button" id="pl-cp">Copy plan</button>';$("pl-out").innerHTML=h;
 $("pl-cp").addEventListener("click",function(){copy("Training plan ("+role+", "+hrs+"h/day)\n"+txt.join("\n"))})}
["pl-r","pl-h","pl-g","pl-w"].forEach(function(i){$(i).addEventListener("change",plRun)});

/* ===== challenger card ===== */
var cdLogo=null,cdTried=false;
function cdInit(){if(!cdTried){cdTried=true;var sel=$("cd-map");sel.innerHTML=MAPS.map(function(m){return"<option>"+esc(m)+"</option>"}).join("");var s=document.querySelector("#hd .br img");if(s){var im=new Image();im.onload=function(){cdLogo=im;cdDraw()};im.src=s.src}}cdDraw()}
var CT={gold:["#120d02","#2a1d05","#ffd88a","#ff9a00"],crimson:["#120406","#2a0a0e","#ff4a2b","#ffb21e"],neon:["#07061a","#14103a","#a855f7","#22d3ee"],carbon:["#0b0c0e","#1b1e23","#d5dce9","#ff9a1f"]};
function cdDraw(c){c=c||$("cd-cv");var x=c.getContext("2d"),W=1080,H=1350,pass=isPass(),tn=$("cd-th").value,locked=(tn!=="orange"&&!pass),cs=getComputedStyle(document.documentElement),
 th=(!locked&&CT[tn])?CT[tn]:["#0a0a0c","#1c1006",(cs.getPropertyValue("--ac")||"").trim()||"#ff8a00",(cs.getPropertyValue("--ac2")||"").trim()||(cs.getPropertyValue("--ac")||"").trim()||"#ff8a00"],ac=th[2],ac2=th[3],
 ig=($("cd-ign").value.trim()||"YOURNAME").toUpperCase(),role=$("cd-role").value.toUpperCase(),kd=$("cd-kd").value.trim()||"—",mp=$("cd-map").value.toUpperCase(),F='"Barlow Condensed","Arial Narrow",Impact,sans-serif';
 var nt=$("cd-note");if(nt&&c.id==="cd-cv")nt.textContent="HD download (2160 × 2700), no watermark.";
 x.setTransform(c.width/W,0,0,c.width/W,0,0);
 var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,th[0]);g.addColorStop(1,th[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
 x.save();x.globalAlpha=.16;x.fillStyle=ac;for(var i=0;i<6;i++){x.beginPath();x.moveTo(W-120-i*150,0);x.lineTo(W-i*150,0);x.lineTo(W-420-i*150,H);x.lineTo(W-540-i*150,H);x.closePath();x.fill()}x.restore();
 x.fillStyle=ac;x.fillRect(0,0,W,14);x.fillRect(0,H-14,W,14);
 if(cdLogo){var lh=150,lw=cdLogo.width/cdLogo.height*lh;x.drawImage(cdLogo,70,70,lw,lh)}
 x.fillStyle="#fff";x.textBaseline="alphabetic";x.font="800 54px "+F;x.fillText("INDIAN ELITE",cdLogo?260:70,150);x.fillStyle=ac;x.font="700 30px "+F;x.fillText("CHALLENGER CARD",cdLogo?262:72,196);
 if(pass){var rg=x.createLinearGradient(W-400,0,W-70,0);rg.addColorStop(0,ac);rg.addColorStop(1,ac2);x.fillStyle=rg;x.fillRect(W-400,70,330,64);x.fillStyle="#000";x.font="800 36px "+F;x.textAlign="center";x.fillText("ELITE MEMBER",W-235,116);x.textAlign="left"}
 x.fillStyle="#fff";var fs=250;do{x.font="800 "+fs+"px "+F;fs-=8}while(x.measureText(ig).width>W-140&&fs>60);x.fillText(ig,70,640);
 var gr=x.createLinearGradient(70,0,500,0);gr.addColorStop(0,ac);gr.addColorStop(1,ac2);x.fillStyle=gr;x.fillRect(70,672,380,10);
 x.fillStyle="#9a9a9a";x.font="700 38px "+F;x.fillText("ROLE",70,790);x.fillStyle="#fff";x.font="800 110px "+F;x.fillText(role,70,890);
 x.fillStyle="#9a9a9a";x.font="700 38px "+F;x.fillText("K/D",70,1010);x.fillStyle=ac;x.font="800 150px "+F;x.fillText(kd,70,1140);
 x.fillStyle="#9a9a9a";x.font="700 38px "+F;x.fillText("FAVOURITE MAP",560,1010);x.fillStyle="#fff";x.font="800 80px "+F;x.fillText(mp,560,1110);
 x.fillStyle="#7a7a7a";x.font="600 30px "+F;x.fillText("#BORNTODOMINATE",70,1290);
 if(!pass){x.save();x.globalAlpha=.55;x.textAlign="right";x.font="600 26px "+F;x.fillText("FREE CARD · INDIAN ELITE TOOLS",W-70,1290);x.restore()}}
["cd-ign","cd-role","cd-kd","cd-map","cd-th"].forEach(function(i){$(i).addEventListener("input",function(){cdDraw()});$(i).addEventListener("change",function(){cdDraw()})});
function cdBlob(cb){if(isPass()){var o=document.createElement("canvas");o.width=2160;o.height=2700;cdDraw(o);o.toBlob(cb,"image/png")}else $("cd-cv").toBlob(cb,"image/png")}
$("cd-dl").addEventListener("click",function(){cdDraw();cdBlob(function(b){if(!b){toast("Couldn't make the image");return}var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="indian-elite-card.png";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)})});
$("cd-sh").addEventListener("click",function(){cdDraw();cdBlob(function(b){if(!b)return;var f=new File([b],"indian-elite-card.png",{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],text:"My Indian Elite challenger card"}).catch(function(){});else{var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="indian-elite-card.png";document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500);toast("Sharing isn't available here, so the image was saved")}})});
/* Elite Pass removed in v87: every card style, 32-team bracket, 4-week plan and HD download are free. */
function isPass(){return true}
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
 $("gp-tools").addEventListener("click",function(){openT("home")});
 paintRole();paintTip();paintCo()})();
paintSw();
})();
