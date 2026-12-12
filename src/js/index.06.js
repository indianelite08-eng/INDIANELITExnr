(function(){var K="ie_roles",BI=["IGL","Rusher","Sniper","Support","Flanker"],ST=["Coach","Manager","Caster","Partner","Crew","Founder"],
BD={igl:"In-game leader. Calls the drops, rotations and final-zone plays.",rusher:"Opens fights and sets the pace for the squad.",sniper:"Holds long angles and picks off key players.",support:"Keeps the squad alive and backs up every push.",flanker:"Cuts around the enemy and hits from the side.",coach:"Strategy, VOD reviews and practice for every squad.",manager:"Schedules, tournaments and day-to-day team operations.",caster:"Commentary for our matches and community events.",partner:"Brands and creators who back Indian Elite.",crew:"Editors, designers and helpers behind the scenes.",founder:"Started Indian Elite and leads the team."},added=[];
function lc(x){return String(x||"").trim().toLowerCase()}
function clean(x,m){return String(x||"").replace(/\s+/g," ").trim().slice(0,m)}
function get(){try{var o=JSON.parse(localStorage.getItem(K)||"null");if(o&&typeof o==="object"){o.c=Array.isArray(o.c)?o.c:[];o.d=o.d&&typeof o.d==="object"?o.d:{};return o}}catch(e){}return{c:[],d:{}}}
function put(o){try{localStorage.setItem(K,JSON.stringify(o));return true}catch(e){return false}}
function fire(){try{document.dispatchEvent(new Event("ie-roles"))}catch(e){}}
function repl(a,b){try{var q=JSON.parse(localStorage.getItem("ie_pl_squads")||"{}");for(var id in q)(q[id].slots||[]).forEach(function(x){if(x.r===a)x.r=b});localStorage.setItem("ie_pl_squads",JSON.stringify(q))}catch(e){}
 try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^ie_pl_[a-z]\d+$/.test(k)){var o=JSON.parse(localStorage.getItem(k));if(o&&o.role===a){o.role=b;localStorage.setItem(k,JSON.stringify(o))}}}}catch(e){}
 try{var c=JSON.parse(localStorage.getItem("ie_pl_custom")||"[]");c.forEach(function(x){if(x.role===a)x.role=b});localStorage.setItem("ie_pl_custom",JSON.stringify(c))}catch(e){}}
var R={builtin:BI,
 custom:function(){return get().c.map(function(x){return x.n})},
 all:function(){return BI.concat(R.custom())},
 isBuiltin:function(n){return BI.concat(ST).some(function(x){return lc(x)===lc(n)})},
 desc:function(n){var o=get(),k=lc(n);if(o.d[n])return o.d[n];for(var i=0;i<o.c.length;i++)if(lc(o.c[i].n)===k)return o.c[i].d||"Custom Indian Elite role.";return BD[k]||""},
 def:function(n){return BD[lc(n)]||""},
 add:function(n,d){n=clean(n,24);if(!n)return"";var ex=BI.concat(ST,R.custom());for(var i=0;i<ex.length;i++)if(lc(ex[i])===lc(n))return ex[i];var o=get();o.c.push({n:n,d:clean(d,160)});put(o);fire();return n},
 setDesc:function(n,d){var o=get(),c=o.c.filter(function(x){return x.n===n})[0];d=clean(d,160);if(c)c.d=d;else{if(d&&d!==BD[lc(n)])o.d[n]=d;else delete o.d[n]}put(o)},
 rename:function(a,b){b=clean(b,24);if(!b||a===b)return false;var o=get(),c=o.c.filter(function(x){return x.n===a})[0];if(!c)return false;if(R.all().concat(ST).some(function(x){return lc(x)===lc(b)&&x!==a}))return false;c.n=b;put(o);repl(a,b);return true},
 del:function(n){var o=get();o.c=o.c.filter(function(x){return x.n!==n});put(o)},
 fire:fire,
 sync:function(r){added.forEach(function(k){delete r.NAME[k];delete r.DESC[k]});added=[];get().c.forEach(function(c){var k=lc(c.n);r.NAME[k]=c.n;r.DESC[k]=c.d||"Custom Indian Elite role.";added.push(k)});Object.keys(r.NAME).forEach(function(k){var v=R.desc(r.NAME[k]);if(v)r.DESC[k]=v})},
 fill:function(sel){if(!sel)return;var g=sel.querySelector("optgroup[data-c]");if(g)g.remove();var c=R.custom();if(!c.length)return;g=document.createElement("optgroup");g.label="Custom roles";g.setAttribute("data-c","1");c.forEach(function(n){var op=document.createElement("option");op.textContent=n;g.appendChild(op)});sel.insertBefore(g,sel.firstChild)}};
window.ieR=R})();
;
var ENC={it:1,salt:"AAAAAAAAAAAAAAAAAAAAAA==",iv:"AAAAAAAAAAAAAAAA",ct:"AAAAAAAAAAAAAAAAAAAAAA=="};
(function(){
function $(i){return document.getElementById(i)}
var RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
function toast(m){var t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove("on")},3500)}
(function(){var s=$("spl"),d=RM?0:750;try{if(sessionStorage.getItem("ie_spl")){d=0}else sessionStorage.setItem("ie_spl","1")}catch(e){}setTimeout(function(){s.classList.add("out");setTimeout(function(){s.remove()},900)},d)})();
// header + menu + active link
var hd=$("hd"),nl=$("nl"),links=[].slice.call(nl.querySelectorAll("a"));
$("mb").onclick=function(){nl.classList.toggle("open")};links.forEach(function(a){a.addEventListener("click",function(){nl.classList.remove("open")})});
// reveal + counters
function count(el){if(el._d)return;el._d=1;var n=+el.dataset.n,t0=performance.now();(function f(t){var p=Math.min((t-t0)/1500,1);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;e.target.classList.add("in");e.target.querySelectorAll("[data-n]").forEach(count);io.unobserve(e.target)})},{threshold:.15});
document.querySelectorAll(".rv").forEach(function(e){io.observe(e)});
setTimeout(function(){document.querySelectorAll(".hm [data-n]").forEach(count)},700);
// pointer effects
var mxn=0,myn=0;addEventListener("pointermove",function(e){mxn=e.clientX/innerWidth-.5;myn=e.clientY/innerHeight-.5});
document.querySelectorAll(".mg").forEach(function(b){b.addEventListener("pointermove",function(e){var r=b.getBoundingClientRect();b.style.transform="translate("+((e.clientX-r.left-r.width/2)*.2)+"px,"+((e.clientY-r.top-r.height/2)*.3)+"px)"});b.addEventListener("pointerleave",function(){b.style.transform=""})});
document.querySelectorAll(".pc").forEach(function(c){c.addEventListener("pointermove",function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform="rotateY("+x*12+"deg) rotateX("+-y*12+"deg) translateZ(8px)";c.style.transitionDuration=".1s"});c.addEventListener("pointerleave",function(){c.style.transform="";c.style.transitionDuration=".5s"})});
var jc=$("jc"),jt=$("jt");jc.onclick=function(){jc.classList.toggle("flip")};$("jfr").onclick=function(){jc.classList.remove("flip")};$("jbk").onclick=function(){jc.classList.add("flip")};
[[jt,12]].forEach(function(a){var el=a[0];el.addEventListener("pointermove",function(e){var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform="rotateY("+x*a[1]+"deg) rotateX("+-y*a[1]+"deg)"});el.addEventListener("pointerleave",function(){el.style.transform=""})});
// tools view
var f=$("hub"),tv=$("tv"),curT="teams",SK="ie_ak";
function mark(t){curT=t;document.querySelectorAll(".sd button[data-t]").forEach(function(b){b.classList.toggle("on",b.dataset.t===t)})}
function goTab(t){try{var b=f.contentDocument.querySelector('.tabs button[data-t="'+t+'"]');if(b)b.click()}catch(e){}}
function u8(s){var r=atob(s),a=new Uint8Array(r.length);for(var i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a}
function b64(buf){var a=new Uint8Array(buf),s="";for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)}
function sub(){if(!window.crypto||!crypto.subtle)throw new Error("nocrypto");return crypto.subtle}
function decrypt(key){return sub().decrypt({name:"AES-GCM",iv:u8(ENC.iv)},key,u8(ENC.ct)).then(function(b){return new TextDecoder().decode(b)})}
function unlock(html){tv.classList.remove("locked");f.onload=function(){try{var g=f.contentDocument.getElementById("ag");if(g&&g.offsetParent!==null)g.click()}catch(e){}goTab(curT);try{f.contentDocument.querySelectorAll(".tabs button").forEach(function(b){new MutationObserver(function(){if(b.classList.contains("on"))mark(b.dataset.t)}).observe(b,{attributes:true,attributeFilter:["class"]})})}catch(e){}};f.srcdoc=html}
function lock(){try{sessionStorage.removeItem(SK);sessionStorage.removeItem("ie_role")}catch(e){}f.onload=null;f.srcdoc="";tv.classList.add("locked");$("lp").value=""}
function restore(){if(!tv.classList.contains("locked"))return;var k;try{k=sessionStorage.getItem(SK)}catch(e){}if(!k)return;
 try{sub().importKey("raw",u8(k),"AES-GCM",false,["decrypt"]).then(decrypt).then(unlock).catch(function(){lock()})}catch(e){}}
$("lf").onsubmit=function(e){e.preventDefault();var er=$("le"),bt=$("lb");er.textContent="";bt.disabled=true;bt.textContent="Checking…";
 var enc=new TextEncoder(),key;
 function fail(m){setTimeout(function(){er.textContent=m;bt.disabled=false;bt.textContent="Unlock"},600)}
 try{sub().importKey("raw",enc.encode($("lp").value),"PBKDF2",false,["deriveKey"]).then(function(km){
  return sub().deriveKey({name:"PBKDF2",salt:u8(ENC.salt),iterations:ENC.it,hash:"SHA-256"},km,{name:"AES-GCM",length:256},true,["decrypt"])}).then(function(k){key=k;return decrypt(k)}).then(function(html){
  return sub().exportKey("raw",key).then(function(raw){try{sessionStorage.setItem(SK,b64(raw));sessionStorage.setItem("ie_role","owner")}catch(e){}$("lp").value="";bt.disabled=false;bt.textContent="Unlock";unlock(html)})}).catch(function(){guestLogin($("lp").value,fail,bt)})
 }catch(x){fail("This browser cannot unlock here. Open the site over https.")}};

/* shared access: the owner gives a person their own password; it unlocks the same admin tools */
function acc(){try{var a=JSON.parse(localStorage.getItem("ie_access")||"[]");return Array.isArray(a)?a:[]}catch(e){return[]}}
function guestLogin(pw,fail,bt){var list=acc();if(!pw||!list.length){fail("Wrong password. Try again.");return}
 try{sub().importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]).then(function(km){var i=0;
  function next(){if(i>=list.length)return Promise.reject(new Error("none"));var a=list[i++];
   return sub().deriveKey({name:"PBKDF2",salt:u8(a.s),iterations:a.it||200000,hash:"SHA-256"},km,{name:"AES-GCM",length:256},false,["decrypt"]).then(function(k){return sub().decrypt({name:"AES-GCM",iv:u8(a.iv)},k,u8(a.ct))}).then(function(raw){return{raw:raw,id:a.id}},next)}
  return next()}).then(function(r){return sub().importKey("raw",r.raw,"AES-GCM",false,["decrypt"]).then(decrypt).then(function(html){
   try{sessionStorage.setItem(SK,b64(r.raw));sessionStorage.setItem("ie_role","guest:"+r.id)}catch(e){}$("lp").value="";bt.disabled=false;bt.textContent="Unlock";unlock(html)})}).catch(function(){fail("Wrong password. Try again.")})
 }catch(x){fail("This browser cannot unlock here. Open the site over https.")}}
$("lo").onclick=function(){lock();toast("Logged out.")};
document.querySelectorAll(".sd button[data-t]").forEach(function(b){b.onclick=function(){mark(b.dataset.t);goTab(b.dataset.t)}});
function route(){var h=location.hash;if(h==="#tools"||h==="#admin"){location.replace("admin.html");return}var on=false;document.body.classList.toggle("tools",on);document.body.classList.toggle("sup",h==="#support");if(on){restore();scrollTo(0,0)}else if(h.length>1){var el=$(h.slice(1));if(el)setTimeout(function(){el.scrollIntoView()},30)}}
addEventListener("hashchange",route);route();
document.querySelectorAll("[data-role]").forEach(function(a){a.addEventListener("click",function(){$("ro").value=a.dataset.role})});
// jersey order
(function(){var sz="",q=1,P=600,bs=[].slice.call(document.querySelectorAll("#sz button")),qv=$("qv");
bs.forEach(function(b){b.onclick=function(){sz=b.textContent;bs.forEach(function(x){x.classList.toggle("on",x===b)})}});
var ST=null;function cid(){return /second|black/i.test(window.ieKitName||"")?"jersey-black":"jersey-white"}
function left(){return ST&&typeof ST[cid()]==="number"?ST[cid()]:null}
function lim(){var l=left(),e=$("ltd");if(!e)return;if(l==null){e.hidden=true;return}e.hidden=false;e.textContent=l<=0?"Limited edition · Sold out":"Limited edition · only "+l+" pieces left";if(l>0&&q>l)q=l;up()}
function up(){qv.textContent=q;$("buyb").textContent="Order with UPI · ₹"+(P*q)}
$("qm").onclick=function(){if(q>1){q--;up()}};$("qp").onclick=function(){var l=left();if(q<(l==null?10:Math.min(10,l))){q++;up()}else if(l!=null&&q>=l)toast("Only "+l+" pieces left of this limited edition.")};
try{fetch("https://zmtpzdnwzqoswwvgbdbu.supabase.co/rest/v1/rpc/shop_stock",{method:"POST",cache:"no-store",headers:{apikey:"sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5",Authorization:"Bearer sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5","Content-Type":"application/json"},body:"{}"}).then(function(r){return r.ok?r.json():null}).then(function(m){if(m&&typeof m==="object"){ST=m;lim()}}).catch(function(){})}catch(e){}
var ks=$("kitsw");if(ks)ks.addEventListener("click",function(){setTimeout(lim,60)});
$("buyb").onclick=function(){if(!sz){toast("Please pick a size first.");return}var l0=left();if(l0!=null&&l0<1){toast("This limited edition is sold out.");return}
 var nm=$("jn").value.trim(),it=/second|black/i.test(window.ieKitName||"")?"jersey-black":"jersey-white";
 location.href="/shop.html?item="+it+"&size="+encodeURIComponent(sz)+"&qty="+q+"&checkout=1"+(nm?"&name="+encodeURIComponent(nm.slice(0,12)):"")}})();
// form
$("fm").onsubmit=function(e){e.preventDefault();var m="Indian Elite tryout application\nIGN: "+$("n").value+"\nUID: "+$("u").value+"\nRole: "+$("ro").value+"\nCity: "+$("ci").value+"\nBest achievement: "+$("ab").value;
 try{navigator.clipboard.writeText(m)}catch(x){}toast("Opening your email app. The application is also copied.");location.href="mailto:indianelite08@gmail.com?subject="+encodeURIComponent("Tryout application")+"&body="+encodeURIComponent(m);this.reset()};
// embers canvas
var cv=$("gl"),g=cv.getContext("2d"),W=0,H=0,dpr=Math.min(devicePixelRatio||1,2),P=[];
function size(){W=cv.width=innerWidth*dpr;H=cv.height=innerHeight*dpr}size();addEventListener("resize",size);
function np(init){var r=Math.random();return{x:Math.random()*W,y:init?Math.random()*H:H+20,r:(Math.random()*2.2+.6)*dpr,v:(Math.random()*.5+.2)*dpr,c:r<.6?(document.documentElement.getAttribute("data-accent")==="indigo"?"91,140,255":"255,138,0"):r<.85?(document.documentElement.getAttribute("data-accent")==="indigo"?"165,192,255":"255,194,51"):"34,194,107",a:Math.random()*.5+.25,ph:Math.random()*6}}
for(var i=0;i<0;i++)P.push(np(true));
var sec=[].slice.call(document.querySelectorAll("main section")),hv=$("hv"),bar=$("bar");
(function loop(now){var t=now*.001,sp=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);
 bar.style.transform="scaleX("+sp+")";hd.classList.toggle("sc",scrollY>20);
 if(!RM&&hv)hv.style.transform="translate("+mxn*-18+"px,"+myn*-12+"px)";
 if(document.hidden||window._ls===scrollY){requestAnimationFrame(loop);return}window._ls=scrollY;var mid=innerHeight*.4;if(document.body.classList.contains("tools"))links.forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#admin")});else sec.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid)links.forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#"+s.id)})});
 requestAnimationFrame(loop)})(0);
})();
;
(function(){
var $=function(i){return document.getElementById(i)},RM=matchMedia("(prefers-reduced-motion:reduce)").matches,
tt=function(m){var t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(tt._t);tt._t=setTimeout(function(){t.classList.remove("on")},3500)};
var M=[
{n:"Bermuda",h:28,y:"2017",t:"The original island",c:"Classic mode, Clash Squad",d:"The first and most iconic map, in the game since launch. A good place to learn rotations, positioning and zone control.",p:["Cape Town","Kota Tua","Mill","Keraton","Sentosa","Plantation","Riverside","Shipyard","Bullseye","Bimasakti Strip","Katulistiwa","Mars Electric","Factory","Hangar","Pochinok","Rim Nam Village","Clock Tower","Observatory","Graveyard","Peak"],hot:["Clock Tower","Peak","Pochinok","Mill","Bimasakti Strip"],safe:["Cape Town","Rim Nam Village","Sentosa"],tip:"Peak and Clock Tower are central high ground. Cape Town links to Sentosa by road and ziplines, so it suits squads that want to loot first."},
{n:"Bermuda 2.0",h:12,y:"2021",t:"Remastered Bermuda",c:"Classic mode, Clash Squad",d:"The Bermuda island with redesigned locations and more modern structures. Learn how the big buildings connect so you can reposition.",p:["Academy","Nurek Dam","Observatory","Samurai's Garden","The Circuit","Hangar","Mill","Aden's Creek","Pochinok","Clock Tower","Bimasakti Strip"],hot:["Clock Tower","Academy","Nurek Dam"],safe:[],tip:"Academy fights spread across several buildings. Nurek Dam is very different ground, so watch your cover. List shows the new and notable locations."},
{n:"Purgatory",h:150,y:"2018",t:"Rivers, islands and bridges",c:"Classic mode, Clash Squad",d:"One large island and two smaller ones linked by bridges, with rivers inspired by the Amazon. It feels like the biggest map even though main maps are close in size.",p:["Crossroads","Moathouse","Fields","Ski Lodge","Forge","Campsite","Lumber Mill","Fire Brigade","Central","Mt. Villa","Quarry","Golf Course","Marbleworks","Brasilia"],hot:["Brasilia","Marbleworks","Central"],safe:[],tip:"Brasilia has plenty of loot and many ziplines for rotating. Elevated ground is strong for snipers. Finish fights quickly and move."},
{n:"Kalahari",h:42,y:"2019",t:"Desert, hills and shelters",c:"Classic mode, Clash Squad",d:"Based on the Kalahari Desert. The smallest main Battle Royale map, with large height differences that force fights in three dimensions. Matches run shorter.",p:["Old Hampton","Shrines","Council Hall","Confinement","Bayfront","Foundation","The Maze","Refinery","Santa Catarina","Mammoth","Command Post","Stone Ridge","The Sub"],hot:["Refinery","Command Post","Stone Ridge"],safe:["The Maze","Shrines"],tip:"Refinery sits in the centre and is the main hot drop. Stone Ridge has terraces for spotting and lots of attachments. Holding position beats chasing one kill."},
{n:"Alpine",h:200,y:"Dec 2021",t:"Snow, rails and a port",c:"Classic mode",d:"Snow-covered mountains with railways, a port, a park and a military base. Terrain gives uneven cover, so Gloo Walls and a setup for more than one range help.",p:["Garrison","Railroad","Carousel","Dock","Basecamp","Sunside","Militia","Rye","Vantage","Stadium","Snowfall","Forest Red","Ocean View","River Mouth","Fusion","Blue Ville"],hot:[],safe:[],tip:"Fusion and Stadium are the modern-looking zones. Slower matches than Solara or NeXTerra."},
{n:"NeXTerra",h:275,y:"20 Aug 2022",t:"Futuristic island",c:"Classic mode",d:"Added for the 5th anniversary. A futuristic island off the coast of North Terra with labs, portals and anti-gravity zones that reward vertical fights and teamwork.",p:["Intellect Center","Twin Bridge","Museum","Mortar Ruins","Farmtopia","Zipway","Rust Town","Turbine","Boxing Gym","Plazaria","Grav Labs","Deca Square","Mud Site"],hot:[],safe:["Zipway"],tip:"Learn the major routes first. Zipway is near the centre but usually calm and has many buildings. Partial list: more locations exist in game."},
{n:"Solara",h:322,y:"21 May 2025",t:"Summer port town",c:"Classic mode",d:"A vibrant summer port town added with the 8th anniversary update (OB49), with rails and dynamic weather. Rotations are fast.",p:["Eco Drain","The Hub","Studio","Bloomtown","Delta Isle","Windmill","TV Tower"],hot:[],safe:[],tip:"Read the terrain and weather before committing to a rotation. Partial list: more locations exist in game."}];
var cur=0,MI={"NeXTerra": "/img/p-31870aea24.jpg", "Bermuda 2.0": "/img/p-8fadd98c69.jpg", "Solara": "/img/p-402a3cdd2c.jpg", "Purgatory": "/img/p-be55dc5f88.jpg", "Kalahari": "/img/p-d06e70aa3f.jpg"};
function sch(m,i){var n=m.p.length,o="",k=0;for(var r=1;r<=4;r++)o+='<circle cx="100" cy="100" r="'+r*22+'" fill="none" stroke="hsla('+m.h+',90%,60%,'+(.5-r*.08)+')" stroke-dasharray="'+(r%2?"2 3":"")+'" stroke-width=".6"/>';
 m.p.forEach(function(p,j){var a=j*2.39996+i,rr=18+((j*37)%70),x=100+rr*Math.cos(a),y=100+rr*Math.sin(a),c=m.hot.indexOf(p)>-1?"#e0462e":m.safe.indexOf(p)>-1?"#22c26b":"hsl("+m.h+",90%,65%)";
  o+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="2.2" fill="'+c+'"/><text x="'+(x+3.5).toFixed(1)+'" y="'+(y+1.4).toFixed(1)+'" font-size="4.2" fill="#e8e0d0" font-family="Inter,sans-serif">'+p+'</text>'});
 return'<svg viewBox="0 0 200 200" role="img" aria-label="Schematic of '+m.n+'"><rect width="200" height="200" fill="#0d0b08"/>'+o+'<text x="100" y="194" text-anchor="middle" font-size="5" fill="hsl('+m.h+',90%,65%)" font-family="Inter,sans-serif">'+m.n.toUpperCase()+' · SCHEMATIC, NOT TO SCALE</text></svg>'}
function own(n){try{return localStorage.getItem("ie_map_"+n)}catch(e){return null}}
function showMap(){var m=M[cur],o=own(m.n),u=o||MI[m.n]||(m.n==="Bermuda"?MI["Bermuda 2.0"]:null);$("mmap").innerHTML=u?'<img loading="lazy" decoding="async" src="'+u+'" alt="'+m.n+' map with grid">':sch(m,cur);$("mnt").textContent=o?"Showing your uploaded map image. It is saved on this device only.":u?"Map with grid squares for calling positions. Location names are listed beside it.":"Schematic: location names are real, positions are not to scale. Use Replace map image to add the official map.";$("mfr").style.display=o?"":"none"}
function pick(i){cur=i;var m=M[i];[].forEach.call($("mtb").children,function(b,j){b.classList.toggle("on",j===i)});$("mt1").textContent=m.t;$("mn1").textContent=m.n;$("md1").textContent=m.d;
 $("mf1").innerHTML=[["Released",m.y],["Locations listed",m.p.length],["Modes",m.c]].map(function(f){return"<div><small>"+f[0]+"</small><b>"+f[1]+"</b></div>"}).join("");
 $("mpl").innerHTML=m.p.map(function(p){return"<span"+(m.hot.indexOf(p)>-1?' class="hot"':m.safe.indexOf(p)>-1?' class="safe"':"")+">"+p+"</span>"}).join("");$("mtp").textContent=m.tip;showMap()}
$("mtb").innerHTML=M.map(function(m,i){return'<button type="button">'+m.n+'</button>'}).join("");$("mtb").onclick=function(e){var b=e.target.closest("button");if(b)pick([].indexOf.call($("mtb").children,b))};
$("mfi").onchange=function(){if(!document.body.classList.contains("iead"))return;var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);try{localStorage.setItem("ie_map_"+M[cur].n,ieEnc(c,.82));showMap();tt("Map image saved for "+M[cur].n+".")}catch(e){tt("Image too large to save on this device. Try a smaller one.")}};im.src=r.result};r.readAsDataURL(f);this.value=""};
$("mfr").onclick=function(){if(!document.body.classList.contains("iead"))return;try{localStorage.removeItem("ie_map_"+M[cur].n)}catch(e){}showMap()};

pick(0);
/* heading scramble */
if(!RM){var G="ABCDEFGHJKLMNPRSTUVWXYZ#%&",hio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;hio.unobserve(e.target);var el=e.target,o=el.textContent,t0=performance.now();
 (function f(t){var p=Math.min((t-t0)/800,1),n=Math.floor(o.length*p),r="";for(var i=0;i<o.length;i++)r+=i<n||o[i]===" "||".,’".indexOf(o[i])>-1?o[i]:G[Math.floor(Math.random()*G.length)];el.textContent=r;if(p<1)requestAnimationFrame(f);else el.textContent=o})(t0)})},{threshold:.6});
 document.querySelectorAll("main h2.rv").forEach(function(h){hio.observe(h)})}
/* ripple */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".btn,.opt");if(!b||RM)return;var r=b.getBoundingClientRect(),s=document.createElement("span");s.className="rp";s.style.left=(e.clientX-r.left)+"px";s.style.top=(e.clientY-r.top)+"px";b.appendChild(s);setTimeout(function(){s.remove()},700)});
/* cursor orb, ghost parallax, ticker skew, tab bar */
var gh=document.querySelector(".ghost"),tk=document.querySelector(".tk"),tabs=[].slice.call(document.querySelectorAll("#tab a")),secs=tabs.map(function(a){return $(a.getAttribute("href").slice(1))}),ly=scrollY,v=0,fr=0;
(function lp(){var y=scrollY;v=v*.88+(y-ly)*.06;ly=y;if(!RM){if(gh)gh.style.translate=(y*.22)+"px "+(y*-.08)+"px";if(tk)tk.style.setProperty("--v",Math.max(-4,Math.min(4,v)).toFixed(2)+"deg")}
 if(++fr%8===0){var cu=0;secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<innerHeight*.45)cu=i});tabs.forEach(function(a,i){a.classList.toggle("on",i===cu)})}requestAnimationFrame(lp)})();
/* install app */
var dp,ib=$("inst");addEventListener("beforeinstallprompt",function(e){e.preventDefault();dp=e});
if(matchMedia("(display-mode:standalone)").matches&&ib)ib.style.display="none";
if(ib)ib.onclick=function(){if(dp){dp.prompt();dp=null}else tt(/iphone|ipad/i.test(navigator.userAgent)?"On iPhone: tap Share, then Add to Home Screen.":"Open your browser menu and choose Install app or Add to Home Screen.")};
try{var ic=document.querySelector("link[rel=icon]"),mf=new Blob([JSON.stringify({name:"Indian Elite Esports",short_name:"Indian Elite",start_url:location.href.split("#")[0],display:"standalone",background_color:"#09090b",theme_color:"#ff8a00",icons:[{src:ic.href,sizes:"128x128",type:"image/png"}]})],{type:"application/manifest+json"}),l=document.createElement("link");l.rel="manifest";l.href=URL.createObjectURL(mf);document.head.appendChild(l);
 [["theme-color","#ff8a00"],["mobile-web-app-capable","yes"],["apple-mobile-web-app-capable","yes"],["apple-mobile-web-app-status-bar-style","black-translucent"]].forEach(function(a){var m=document.createElement("meta");m.name=a[0];m.content=a[1];document.head.appendChild(m)})}catch(e){}
})();
;
(function(){var $=function(i){return document.getElementById(i)},RM=matchMedia("(prefers-reduced-motion:reduce)").matches,
tt=function(m){var t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(tt._t);tt._t=setTimeout(function(){t.classList.remove("on")},3500)};
var im=document.querySelectorAll(".jc .jf img"),KITS={wf:"/img/p-95231e6217.webp",wb:"/img/p-f6f89a46dc.webp",bf:"/img/p-9a139f6735.webp",bb:"/img/p-c6bbff9bc3.webp"},kit="w",FS=KITS.wf,BS=KITS.wb,j3=$("j3"),mode="flat",N=40,D=52,ry=-18,rx=14,vel=0,zm=1,t0=performance.now(),idle=0,drag=null,L=[],side="front";
j3.innerHTML='<div class="j3r" id="j3r"></div>';var R=$("j3r"),cl=["#ff9933","#f6f3ea","#138808"];
for(var i=0;i<N;i++){var e=document.createElement("div");e.className="jl m";e.style.background=cl[Math.floor(i/(N/3))];R.appendChild(e);L.push(e)}
var f=document.createElement("div");f.className="jl";f.innerHTML='<img loading="lazy" decoding="async" alt="Indian Elite jersey front" src="'+FS+'">';R.appendChild(f);
var b=document.createElement("div");b.className="jl";b.innerHTML='<img loading="lazy" decoding="async" alt="Indian Elite jersey back" src="'+BS+'">';R.appendChild(b);var gf=document.createElement("i");gf.className="gl";f.appendChild(gf);var gb=document.createElement("i");gb.className="gl";b.appendChild(gb);var sh=document.createElement("div");sh.className="j3s";j3.appendChild(sh);
function setM(m){mode=m;document.body.classList.toggle("m3d",m==="3d");document.body.classList.toggle("m4d",m==="4d");[].forEach.call($("jmd").children,function(x){x.classList.toggle("on",x.dataset.m===m)});$("jh").style.display=m==="3d"||m==="4d"?"":"none";$("jh").textContent=m==="4d"?"4D adds time: the jersey layers breathe apart and ripple. Drag to rotate, scroll to zoom.":"Drag to rotate, scroll or pinch to zoom.";if(m==="ar")openAR();else if(m==="flat")ry=-18}
$("jmd").onclick=function(e){var x=e.target.closest("button");if(x)setM(x.dataset.m)};
j3.addEventListener("pointerdown",function(e){drag=[e.clientX,e.clientY,ry,rx];idle=performance.now();j3.setPointerCapture(e.pointerId);j3.style.cursor="grabbing"});
j3.addEventListener("pointermove",function(e){if(!drag)return;var ny=drag[2]+(e.clientX-drag[0])*.5;vel=Math.max(-14,Math.min(14,ny-ry));ry=ny;rx=Math.max(-60,Math.min(60,drag[3]-(e.clientY-drag[1])*.4));idle=performance.now()});
addEventListener("pointerup",function(){drag=null;j3.style.cursor=""});
j3.addEventListener("wheel",function(e){e.preventDefault();zm=Math.max(.6,Math.min(1.6,zm-e.deltaY*.001))},{passive:false});
(function lp(now){if(mode==="3d"||mode==="4d"){var t=(now-t0)/1000,k=mode==="4d"?1:0,ex=k?1+1.6*(.5+.5*Math.sin(t*.9)):1;if(!drag){ry+=vel;vel*=.93;if(Math.abs(vel)<.02)vel=0}if(!drag&&!RM&&now-idle>1800)ry+=.35;
 L.forEach(function(e,i){var z=(i/(N-1)-.5)*D*ex,w=k?Math.sin(t*2.2+i*.42)*(6+i*.3):0,sk=k?Math.sin(t*1.6+i*.3)*3:0;e.style.transform="translateZ("+z.toFixed(1)+"px) translateX("+w.toFixed(1)+"px) rotateY("+sk.toFixed(1)+"deg)"});
 f.style.transform="translateZ("+(D/2*ex+1)+"px)";b.style.transform="translateZ("+(-D/2*ex-1)+"px) rotateY(180deg)";
 var bob=RM?0:Math.sin(t*1.4)*5,rr=ry*Math.PI/180,sn=Math.sin(rr),cs=Math.cos(rr);
 R.style.transform="translateY("+bob.toFixed(1)+"px) scale("+zm+") rotateX("+rx.toFixed(1)+"deg) rotateY("+ry.toFixed(1)+"deg)";
 gf.style.backgroundPosition=(50+sn*60).toFixed(1)+"% 0";gb.style.backgroundPosition=(50-sn*60).toFixed(1)+"% 0";gf.style.opacity=Math.max(0,cs).toFixed(2);gb.style.opacity=Math.max(0,-cs).toFixed(2);
 sh.style.transform="translateY("+(-bob*.4).toFixed(1)+"px) scaleX("+(zm*(.9-Math.abs(rx)/160)*(.75+.25*Math.abs(cs))).toFixed(3)+")";sh.style.opacity=(.85-Math.abs(bob)*.03).toFixed(2)}requestAnimationFrame(lp)})(performance.now());
/* AR try-on */
var ar=$("ar"),vid=$("arv"),aj=$("arj"),stream=null,fc="environment",P={},st={x:0,y:0,s:1,r:0},ptr={};
function app(){aj.style.transform="translate(calc(-50% + "+st.x+"px),calc(-50% + "+st.y+"px)) scale("+st.s+") rotate("+st.r+"deg)"}
function cam(){if(stream)stream.getTracks().forEach(function(t){t.stop()});$("arm").textContent="Starting camera…";
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$("arm").textContent="Camera is not available here. Open the site over https and allow camera access.";return}
 navigator.mediaDevices.getUserMedia({video:{facingMode:fc},audio:false}).then(function(s){stream=s;vid.srcObject=s;vid.play();$("arm").textContent="Drag to move. Pinch with two fingers to resize and rotate."}).catch(function(){$("arm").textContent="Camera blocked. Allow camera access in your browser, then try again."})}
function openAR(){ar.classList.add("on");aj.src=side==="front"?FS:BS;st={x:0,y:0,s:1,r:0};app();cam()}
function closeAR(){ar.classList.remove("on");if(stream)stream.getTracks().forEach(function(t){t.stop()});stream=null;setM("flat")}
$("arx").onclick=closeAR;$("arf").onclick=function(){fc=fc==="user"?"environment":"user";cam()};
$("ars").onclick=function(){side=side==="front"?"back":"front";aj.src=side==="front"?FS:BS};
$("arb").onclick=function(){aj.classList.toggle("card");this.textContent=aj.classList.contains("card")?"Cut-out":"Card"};
$("arp").onclick=function(){var w=vid.videoWidth,h=vid.videoHeight;if(!w){tt("Camera not ready yet.");return}var c=document.createElement("canvas");c.width=w;c.height=h;var g=c.getContext("2d");g.drawImage(vid,0,0,w,h);
 var sc=Math.max(innerWidth/w,innerHeight/h),k=1/sc,jw=aj.offsetWidth*st.s*k,jh=aj.offsetHeight*st.s*k;g.save();g.translate(w/2+st.x*k,h/2+st.y*k);g.rotate(st.r*Math.PI/180);g.globalCompositeOperation="source-over";g.drawImage(aj,-jw/2,-jh/2,jw,jh);g.restore();
 c.toBlob(function(bl){var a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download="indian-elite-jersey-tryon.png";a.click();tt("Photo saved.")},"image/png")};
ar.addEventListener("pointerdown",function(e){if(e.target.closest("#arc"))return;ptr[e.pointerId]=[e.clientX,e.clientY];ar.setPointerCapture(e.pointerId);P={}});
ar.addEventListener("pointermove",function(e){if(!ptr[e.pointerId])return;var ids=Object.keys(ptr),o=ptr[e.pointerId];
 if(ids.length===1){st.x+=e.clientX-o[0];st.y+=e.clientY-o[1]}else if(ids.length===2){var q=ptr[ids[0]==e.pointerId?ids[1]:ids[0]],a0=Math.hypot(o[0]-q[0],o[1]-q[1]),a1=Math.hypot(e.clientX-q[0],e.clientY-q[1]);if(a0)st.s=Math.max(.3,Math.min(3,st.s*a1/a0));
  st.r+=(Math.atan2(e.clientY-q[1],e.clientX-q[0])-Math.atan2(o[1]-q[1],o[0]-q[0]))*180/Math.PI}ptr[e.pointerId]=[e.clientX,e.clientY];app()});
["pointerup","pointercancel"].forEach(function(n){ar.addEventListener(n,function(e){delete ptr[e.pointerId]})});
ar.addEventListener("wheel",function(e){st.s=Math.max(.3,Math.min(3,st.s-e.deltaY*.001));app()},{passive:true});
j3.addEventListener("dblclick",function(){ry=-18;rx=14;zm=1;vel=0});$("jfr").addEventListener("click",function(){side="front";ry=0;vel=0});$("jbk").addEventListener("click",function(){side="back";ry=180});
var KN={w:["First Jersey (White)","First Jersey"],b:["Second Jersey (Black)","Second Jersey"]},KL={w:"First Jersey · White",b:"Second Jersey · Black"};
function kitCfg(){var o={};try{o=JSON.parse(localStorage.getItem("ie_pl_kit")||"{}")||{}}catch(e){}["w","b"].forEach(function(k){var c=o[k];if(c){if(c.l)KL[k]=c.l;if(c.n)KN[k][0]=c.n;if(c.p)KN[k][1]=c.p}})}kitCfg();
function kitLabels(){[].forEach.call($("kitsw").children,function(x){x.textContent=KL[x.dataset.k]})}
function setKit(k){kit=k;FS=KITS[k+"f"];BS=KITS[k+"b"];im[0].src=FS;im[1].src=BS;f.firstChild.src=FS;b.firstChild.src=BS;if(ar.classList.contains("on"))aj.src=side==="front"?FS:BS;
[].forEach.call($("kitsw").children,function(x){var on=x.dataset.k===k;x.classList.toggle("on",on);x.classList.toggle("o",!on)});
$("kn").textContent="Official jersey · "+KN[k][0];$("kp").textContent=KN[k][1];window.ieKitName=KN[k][0];kitLabels()}
window.ieKitApply=function(){kitCfg();setKit(kit)};
$("kitsw").onclick=function(e){var x=e.target.closest("button");if(x)setKit(x.dataset.k)};
setKit("w");setM("flat")})();
;
(function(){var $=function(i){return document.getElementById(i)};
function hs(s){var a=0xdeadbeef,b=0x41c6ce57;for(var i=0;i<s.length;i++){var x=s.charCodeAt(i);a=Math.imul(a^x,2654435761);b=Math.imul(b^x,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)}
var HASH="9mj9liiz2l",g=$("gate");
function lsg(k){try{return localStorage.getItem(k)}catch(e){return null}}function lss(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function enter(n){document.body.classList.remove("gated");g.hidden=true;var a=document.createElement("a");a.href="#a";a.className="adm";a.textContent="Log out ("+n+")";a.onclick=function(e){e.preventDefault();try{localStorage.removeItem("ie_user");localStorage.removeItem("ie_sb_auth")}catch(x){}location.hash="#a";location.reload()};$("nl").appendChild(a);ent(n)}
var lm="in";function gErr(t,ok){var e=$("ge");e.textContent=t;e.className="er"+(ok?" ok":"")}
function gMode(x){lm=x;$("gtI").classList.toggle("on",x==="in");$("gtU").classList.toggle("on",x==="up");$("gn").hidden=x==="in";$("gn").required=x==="up";$("gsb").textContent=x==="in"?"Sign in":"Create account";$("gc").autocomplete=x==="in"?"current-password":"new-password";gErr("")}
/* LOGIN IS OFF: set REQUIRE_LOGIN=true to bring the sign-in page back */
var REQUIRE_LOGIN=false;
if(lsg("ie_user"))enter(lsg("ie_user"));else if(REQUIRE_LOGIN){g.hidden=false;document.body.classList.add("gated")}else{g.hidden=true;document.body.classList.remove("gated");ent("Guest")}
$("gtI").onclick=function(){gMode("in")};$("gtU").onclick=function(){gMode("up")};
$("lgf").onsubmit=function(e){e.preventDefault();var em=$("gm").value.trim(),pw=$("gc").value,nm=$("gn").value.trim(),bt=$("gsb");gErr("");
if(!window.ieAuth){gErr("Login service is not available. Please try again later.");return}
bt.disabled=true;var p=lm==="in"?window.ieAuth.signIn(em,pw):window.ieAuth.signUp(nm,em,pw);
p.then(function(r){bt.disabled=false;if(lm==="in"){lss("ie_user",r);enter(r);return}
if(r.session){lss("ie_user",r.name);enter(r.name)}else{gMode("in");gErr("Account created. Check your email to confirm, then sign in.",1)}})
.catch(function(x){bt.disabled=false;gErr(x.message||"Something went wrong")})};

/* entry count */
function show(n,l){$("vcn").textContent=n;$("vcl").textContent=l;$("vcf").textContent=l+": "+n}
function ent(name){var seen=false;try{seen=!!sessionStorage.getItem("ie_cnt");sessionStorage.setItem("ie_cnt","1")}catch(e){}
 var k=(+lsg("ie_entries")||0)+(seen?0:1);lss("ie_entries",k);show(k,"Entries on this device");shared(name,seen)}
function shared(name,seen){if(!window.claude||!claude.use)return;claude.use("db").then(function(db){if(!db)return;
 var ref=db.doc("entrants/"+(name.toLowerCase().replace(/[^a-z0-9]+/g,"-").slice(0,40)||"member"));
 return ref.get().then(function(sn){var d=sn.exists?sn.data():{};if(seen)return;return ref.set({name:name,first:d.first||Date.now(),last:Date.now(),visits:(d.visits||0)+1}).catch(function(){})})
 .then(function(){return db.collection("entrants").get()}).then(function(q){var t=0,n=0;q.docs.forEach(function(x){n++;t+=(x.data().visits||1)});show(n,"Members entered ("+t+" entries)")})}).catch(function(){})}
/* players and founders */
var MAPS=["Bermuda","Bermuda 2.0","Purgatory","Kalahari","Alpine","NeXTerra","Solara"];function RL(){return(window.ieR?ieR.all():["IGL","Rusher","Sniper","Support","Flanker"]).concat(["Founder"])}
var DU={IGL:"Calls drops, rotations and final-zone plays.",Rusher:"Opens fights and sets the pace.",Sniper:"Holds long angles and picks off key players.",Support:"Covers teammates, shares utility and revives.",Flanker:"Takes side angles and cuts off rotations.",Founder:"Co-founder of Indian Elite. Builds the team, runs tournaments and guides every squad."};
var BASE=[{id:"b1",ig:"Ze Deku",real:"Aryan",role:"IGL"},{id:"b3",ig:"Pain",real:"Aditya",role:"Sniper"},{id:"b8",ig:"Rage",real:"",role:"Pro"},{id:"f1",ig:"Dhariya",real:"Dhariya",role:"Founder"},{id:"f2",ig:"Ayush",real:"Ayush",role:"Founder"},{id:"f3",ig:"Md. Jabir",real:"Md. Jabir",role:"Founder"}];
var FL=[["ig","In-game name"],["real","Real name"],["role","Role"],["age","Age"],["city","City"],["jn","Joined team"],["uid","UID"],["dev","Device"],["map","Favourite map"],["wp","Favourite weapon"],["mt","Matches played"],["kd","K/D ratio"],["hs","Headshot %"],["tp","Tournaments played"],["tw","Tournaments won"],["pp","Total prize pool won (₹)"],["bp","Best placement"],["ps","Playstyle",1],["ac","Achievements",1],["ex","Expectation and goals",1],["ig2","Instagram",1]];
function list(){var c=[];try{c=JSON.parse(lsg("ie_pl_custom")||"[]")}catch(e){}return BASE.concat(c)}
function det(p){var o={};try{o=JSON.parse(lsg("ie_pl_"+p.id)||"{}")}catch(e){}for(var k in p)if(o[k]==null)o[k]=p[k];return o}
function val(d,k){var v=d[k];return v==null||v===""?"":String(v)}
function fmt(k,v){return k==="pp"?"₹"+v:k==="hs"?v+"%":v}
var cur=null,PH="";
function phv(){var v=$("p_phv");v.src=PH;v.style.display=PH?"block":"none"}
(function(){var g=$("pfg");var pl=document.createElement("label");pl.className="fw";pl.innerHTML='Photo<img loading="lazy" decoding="async" id="p_phv" alt="" style="display:none;width:96px;height:96px;object-fit:cover;border-radius:50%;margin:6px 0"><input id="p_phf" type="file" accept="image/*"><button type="button" id="p_phx" class="btn o sm" style="margin-top:6px">Remove photo</button>';g.appendChild(pl);
$("p_phf").onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var W=480,H=600,c=document.createElement("canvas"),cw=im.width,ch=cw/.8;if(ch>im.height){ch=im.height;cw=ch*.8}c.width=W;c.height=H;c.getContext("2d").drawImage(im,(im.width-cw)/2,(im.height-ch)/2,cw,ch,0,0,W,H);PH=ieEnc(c,.82);phv()};im.src=r.result};r.readAsDataURL(f);this.value=""};$("p_phx").onclick=function(){PH="";phv()};FL.forEach(function(f){var l=document.createElement("label");if(f[2])l.className="fw";l.appendChild(document.createTextNode(f[1]));var i;
 if(f[0]==="role"||f[0]==="map"){i=document.createElement("select");var o=f[0]==="role"?RL():[""].concat(MAPS);o.forEach(function(x){var op=document.createElement("option");op.value=x;op.textContent=x||"Not set";i.appendChild(op)})}else{i=document.createElement("input");i.maxLength=120}
 i.id="p_"+f[0];l.appendChild(i);g.appendChild(l)})})();
function mk(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function sqn(n){n=String(n==null?"":n).trim();return /^\d+$/.test(n)?"Squad "+n:n}
function sqOf(){var m={},ord=[];document.querySelectorAll("#r .lu").forEach(function(b){var h=b.querySelector(".lh h3"),n=sqn(h?h.textContent.trim():"");ord.push(n);b.querySelectorAll(".pg .pc:not(.open) h3,.pg .bc h3").forEach(function(e){m[e.textContent.trim()]=n})});return{m:m,o:ord}}
function card(p,sq){var d=det(p),b=mk("button","pdc bc"),m=mk("div","bcm");b.type="button";
 if(d.ph){var im=mk("img","bpf");im.src=d.ph;im.alt=d.ig||"";im.loading="lazy";m.appendChild(im)}else if(window.ieSk){m.insertAdjacentHTML("afterbegin",window.ieSk(String(d.role||"").toLowerCase(),"bcs"))}
 b.appendChild(m);if(sq)b.appendChild(mk("span","bcn",sq));b.appendChild(mk("span","bcr",d.role||"Player"));
 var x=mk("div","bcx");x.appendChild(mk("h3",0,d.ig));if(d.real)x.appendChild(mk("em",0,d.real));
 var st=mk("div","bst");[["Age",d.age],["Won",d.tw],["K/D",d.kd]].forEach(function(r){var c=mk("span");c.appendChild(mk("b",0,r[1]||"–"));c.appendChild(mk("i",0,r[0]));st.appendChild(c)});x.appendChild(st);b.appendChild(x);b.onclick=function(){view(p)};return b}
function hdr(t,n){var h=mk("div","pgh");h.appendChild(mk("b",0,t));h.appendChild(mk("small",0,n+(n===1?" player":" players")));return h}
function render(){var G=$("pdg"),F=$("fdg");G.innerHTML="";F.innerHTML="";G.classList.add("bcg");F.classList.add("bcg");var q=sqOf(),grp={},rest=[];
 list().forEach(function(p){var d=det(p);if(d.role==="Founder"){F.appendChild(card(p,"Founder"));return}var sn=q.m[d.ig];if(sn){(grp[sn]=grp[sn]||[]).push(p)}else rest.push(p)});
 q.o.forEach(function(n){var a=grp[n];if(!a||!a.length)return;G.appendChild(hdr(n,a.length));a.forEach(function(p){G.appendChild(card(p,n))})});
 if(rest.length){if(q.o.length)G.appendChild(hdr("More players",rest.length));rest.forEach(function(p){G.appendChild(card(p))})}
 try{var all=list();document.querySelectorAll("#r .lu").forEach(function(b){var hh=b.querySelector(".lh h3"),pg=b.querySelector(".pg");if(!pg)return;
  [].slice.call(pg.querySelectorAll(".pc:not(.open),.bc")).forEach(function(e){var pid=e.getAttribute("data-pid"),nm=(e.querySelector("h3")||{}).textContent,pp=all.filter(function(p){return pid?p.id===pid:det(p).ig===(nm||"").trim()})[0];if(!pp)return;var c=card(pp);c.setAttribute("data-pid",pp.id);pg.replaceChild(c,e)})})}catch(x){}}
function view(p){cur=p;var d=det(p);$("pt").textContent=d.ig||"Profile";var pi=$("pvp");if(!pi){pi=mk("img");pi.id="pvp";pi.alt="";$("pdu").parentNode.insertBefore(pi,$("pdu"))}pi.src=d.ph||"";pi.style.display=d.ph?"block":"none";var pk=$("pvk");if(!pk){pk=mk("div");pk.id="pvk";$("pdu").parentNode.insertBefore(pk,$("pdu"))}pk.innerHTML=(d.ph||!window.ieSk)?"":window.ieSk(String(d.role||"").toLowerCase(),"pks");$("pdu").textContent=(d.role||"")+" · "+((window.ieR&&ieR.desc(d.role))||DU[d.role]||"");
 var S=$("pvs");S.innerHTML="";[["age","Age"],["tw","Tournaments won"],["pp","Prize pool won"],["kd","K/D"]].forEach(function(r){var v=val(d,r[0]),x=mk("div");x.appendChild(mk("small",0,r[1]));x.appendChild(mk("b",0,v?fmt(r[0],v):"–"));S.appendChild(x)});
 var A=$("pva");A.innerHTML="";FL.forEach(function(f){var v=val(d,f[0]),r=mk("div");r.appendChild(mk("b",0,f[1]));r.appendChild(mk("span",v?"":"nv",v?fmt(f[0],v):"Not added yet"));A.appendChild(r)});
 $("pv").style.display="";$("pf").style.display="none";$("pm").classList.add("on")}
function fillRole(want){var s=$("p_role");if(!s)return;var v=want||s.value;s.innerHTML="";RL().forEach(function(x){var op=document.createElement("option");op.value=op.textContent=x;s.appendChild(op)});if(v&&RL().indexOf(v)<0){var o2=document.createElement("option");o2.value=o2.textContent=v;s.appendChild(o2)}var oc=document.createElement("option");oc.value="__c";oc.textContent="➕ Custom role…";s.appendChild(oc);if(v)s.value=v}
function edit(p){if(!document.body.classList.contains("iead"))return;cur=p;var d=det(p);fillRole(val(d,"role"));FL.forEach(function(f){$("p_"+f[0]).value=val(d,f[0])});PH=d.ph||"";phv();$("pdl").style.display=p.id&&p.id[0]==="c"?"":"none";$("pv").style.display="none";$("pf").style.display="";$("pm").classList.add("on")}
$("p_role").onchange=function(){if(this.value!=="__c")return;var n=prompt("Custom role name (for example Scout, Analyst, Substitute)"),r=n&&window.ieR?ieR.add(n,""):"";var back=(cur&&val(det(cur),"role"))||"Support";fillRole(r||back);if(r)$("p_role").value=r};
$("pe").onclick=function(){edit(cur)};$("pcn").onclick=function(){cur.id?view(cur):close()};
function close(){$("pm").classList.remove("on")}$("px").onclick=close;$("pm").onclick=function(e){if(e.target===this)close()};
$("pda").onclick=function(){if(!document.body.classList.contains("iead"))return;$("pt").textContent="New player";$("pdu").textContent="";edit({id:null,role:"Support"})};
$("pf").onsubmit=function(e){e.preventDefault();if(!document.body.classList.contains("iead"))return;var o={};FL.forEach(function(f){o[f[0]]=$("p_"+f[0]).value.trim()});o.ph=PH;
 if(!cur.id){var c=[];try{c=JSON.parse(lsg("ie_pl_custom")||"[]")}catch(x){}cur.id="c"+Date.now();c.push({id:cur.id,ig:o.ig,role:o.role});lss("ie_pl_custom",JSON.stringify(c))}
 lss("ie_pl_"+cur.id,JSON.stringify(o));render();av();view(cur)};
$("pdl").onclick=function(){if(!document.body.classList.contains("iead"))return;if(!cur||!cur.id)return;var c=[];try{c=JSON.parse(lsg("ie_pl_custom")||"[]")}catch(x){}lss("ie_pl_custom",JSON.stringify(c.filter(function(x){return x.id!==cur.id})));try{localStorage.removeItem("ie_pl_"+cur.id)}catch(x){}close();render()};
function byName(n){return list().filter(function(x){return det(x).ig===n})[0]}
document.querySelectorAll(".fc:not(.sf)").forEach(function(c){c.style.cursor="pointer";c.addEventListener("click",function(){var h=c.querySelector("h3"),p=h&&byName(h.textContent);if(p)view(p)})});
function av(){document.querySelectorAll(".fc:not(.sf)").forEach(function(c){var h=c.querySelector("h3"),p=h&&byName(h.textContent),d=p&&det(p),o=c.querySelector("img.pav");if(o)o.remove();if(d&&d.ph){var im=mk("img","pav");im.src=d.ph;im.alt="";c.insertBefore(im,c.firstChild)}})}
window.ieRenderPl=function(){render();av()};
document.addEventListener("ie-roles",function(){render()});
window.iePl={photo:function(n){var p=n&&byName(n);return p?(det(p).ph||""):""},open:function(n){var p=n&&byName(n);if(p)view(p)},
 upsert:function(n,role,real,ph,old){var p=(old&&byName(old))||byName(n),raw={};if(!p){var c=[];try{c=JSON.parse(lsg("ie_pl_custom")||"[]")}catch(x){}p={id:"c"+Date.now()+Math.floor(Math.random()*1000),ig:n,role:role};c.push({id:p.id,ig:n,role:role});lss("ie_pl_custom",JSON.stringify(c))}
  try{raw=JSON.parse(lsg("ie_pl_"+p.id)||"{}")||{}}catch(x){raw={}}
  raw.ig=n;if(role)raw.role=role;if(real)raw.real=real;if(ph!=null)raw.ph=ph;lss("ie_pl_"+p.id,JSON.stringify(raw))}};
render();av();
/* maps: Indian Elite plans */
var PL={"Bermuda":["Cape Town","Rim Nam Village","Clock Tower and Peak for high ground; sniper holds Peak."],"Bermuda 2.0":["Observatory","Hangar","Avoid early Academy fights; take Nurek Dam cover late."],"Purgatory":["Fire Brigade","Golf Course","Use bridges to rotate; hold Brasilia only late."],"Kalahari":["The Maze","Shrines","Refinery is the central hot drop; rotate in after the first zone."],"Alpine":["Basecamp","Sunside","Use Railroad to rotate; carry Gloo Walls for open snow."],"NeXTerra":["Zipway","Boxing Gym","Rotate by Twin Bridge toward Intellect Center."],"Solara":["The Hub","Bloomtown","Read weather before rotating; use rails for fast moves."]};
function mp(){var n=$("mn1").textContent,x=PL[n],B=$("mie");if(!x){B.innerHTML="";return}
 var rows=[["Squad drop",x[0]],["Backup drop",x[1]],["IGL (Ze Deku)","Calls the drop and every rotation."],["Rusher","Takes the first fight in the drop zone."],["Sniper (Pain)","Holds high ground or long angles."],["Plan note",x[2]]];
 B.innerHTML="";rows.forEach(function(r){var d=document.createElement("div"),b=document.createElement("b");b.textContent=r[0];d.appendChild(b);d.appendChild(document.createTextNode(r[1]));B.appendChild(d)})}
new MutationObserver(mp).observe($("mn1"),{childList:true,characterData:true,subtree:true});mp();
addEventListener("scroll",function(){$("top").classList.toggle("on",scrollY>700)},{passive:true});$("top").onclick=function(){scrollTo({top:0,behavior:"smooth"})};
})();
;
(function(){
var $=function(i){return document.getElementById(i)},WA="919064977097",EM="indianelite08@gmail.com",rows=[];
function tt(m){var t=$("toast");if(!t){alert(m);return}t.textContent=m;t.classList.add("on");clearTimeout(tt._t);tt._t=setTimeout(function(){t.classList.remove("on")},3500)}
function browser(){var u=navigator.userAgent,m;
 if(m=u.match(/Edg\/([\d.]+)/))return"Edge "+m[1].split(".")[0];
 if(m=u.match(/OPR\/([\d.]+)/))return"Opera "+m[1].split(".")[0];
 if(m=u.match(/(?:Chrome|CriOS)\/([\d.]+)/))return"Chrome "+m[1].split(".")[0];
 if(m=u.match(/(?:Firefox|FxiOS)\/([\d.]+)/))return"Firefox "+m[1].split(".")[0];
 if(m=u.match(/Version\/([\d.]+).*Safari/))return"Safari "+m[1].split(".")[0];return"Unknown browser"}
function os(){var u=navigator.userAgent;return/Android/.test(u)?"Android":/iPhone|iPad|iPod/.test(u)?"iOS":/Windows/.test(u)?"Windows":/Mac/.test(u)?"macOS":/Linux/.test(u)?"Linux":"Unknown OS"}
function store(){try{localStorage.setItem("_t","1");localStorage.removeItem("_t");return true}catch(e){return false}}
function run(){var secure=location.protocol==="https:"||/^(localhost|127\.0\.0\.1)$/.test(location.hostname),
 cam=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia),cr=!!(window.crypto&&crypto.subtle),st=store(),on=navigator.onLine!==false,
 sa=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true,cn=navigator.connection&&navigator.connection.effectiveType;
 rows=[["Browser",browser(),1],["Device",os(),1],["Screen",innerWidth+" × "+innerHeight+" @"+(devicePixelRatio||1)+"x",1],
  ["Internet",on?"Online"+(cn?" ("+cn+")":""):"Offline",on],["Secure page (https)",secure?"Yes":"No",secure],
  ["Camera for AR",cam?"Supported":"Not available",cam],["Saving data",st?"Works":"Blocked",st],["Admin login support",cr?"Supported":"Needs https",cr],
  ["Opened as",sa?"Installed app":"Browser tab",1],["Theme",matchMedia("(prefers-color-scheme: dark)").matches?"Dark":"Light",1]];
 $("spl2").innerHTML=rows.map(function(r){return'<li class="'+(r[2]?"":"w")+'"><span>'+r[0]+'</span><b>'+r[1]+'</b></li>'}).join("")}
function report(){return rows.map(function(r){return r[0]+": "+r[1]}).join("\n")}
function msg(){var n=$("spnm").value.trim(),m=$("spm").value.trim();
 if(!m){tt("Please describe the problem first.");$("spm").focus();return""}
 return"Indian Elite website support request\nName: "+(n||"-")+"\nIssue: "+$("spt").value+"\nDetails: "+m+"\n\n-- System info --\n"+report()+"\nPage: "+location.href.split("#")[0]}
$("spf").onsubmit=function(e){e.preventDefault();var m=msg();if(m)window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(m),"_blank","noopener")};
$("spem").onclick=function(){var m=msg();if(!m)return;try{navigator.clipboard.writeText(m)}catch(x){}location.href="mailto:"+EM+"?subject="+encodeURIComponent("Website support: "+$("spt").value)+"&body="+encodeURIComponent(m)};
$("spcp").onclick=function(){try{navigator.clipboard.writeText(report()).then(function(){tt("System report copied.")},function(){tt("Could not copy. Select and copy it manually.")})}catch(x){tt("Could not copy. Select and copy it manually.")}};
$("sprn").onclick=function(){run();tt("System check updated.")};
function nav(){var s=location.hash==="#support";if(s){run();var l=document.querySelectorAll("#nl a");for(var i=0;i<l.length;i++)l[i].classList.remove("on")}}
addEventListener("hashchange",nav);run();nav();
})();
;
(function(){
var $=function(i){return document.getElementById(i)},B=document.body,RMQ=matchMedia("(prefers-reduced-motion: reduce)").matches;
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}function ss(k,v){try{localStorage.setItem(k,v)}catch(e){}}
/* ---- toggles ---- */
var spOn=false,d3On=false;
function paint(){B.classList.toggle("spf",spOn);
 }

/* ---- pointer parallax + tilt ---- */
var TS=".trc,.shp-c,.tile,.fc,.dvc,.hw>div,.spc a,.mdl>.gl,.mbk,.jr>div,.hm>div,.dt>div";
document.addEventListener("pointermove",function(e){if(!d3On||e.pointerType!=="mouse")return;var t=e.target.closest&&e.target.closest(TS);
 if(!t||!t.classList.contains("in")&&t.classList.contains("rv"))return;var r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
 t.style.transform="perspective(900px) rotateX("+(-y*14).toFixed(1)+"deg) rotateY("+(x*16).toFixed(1)+"deg) translateZ(18px)"},{passive:true});
document.addEventListener("pointerout",function(e){var t=e.target.closest&&e.target.closest(TS);if(t&&!t.contains(e.relatedTarget))t.style.transform=""},{passive:true});
/* ---- Spider-Man effect ---- */
var cv=$("spw"),c=cv.getContext("2d"),W=0,H=0,dp=Math.min(devicePixelRatio||1,2),run=false,mx=innerWidth/2,my=200,sx=innerWidth/2,shots=[],lastSY=scrollY,sv=0;
function rs(){W=cv.width=innerWidth*dp;H=cv.height=innerHeight*dp;c.setTransform(dp,0,0,dp,0,0)}rs();addEventListener("resize",rs);
addEventListener("pointermove",function(e){mx=e.clientX;my=e.clientY},{passive:true});
addEventListener("pointerdown",function(e){if(!spOn)return;var ox=e.clientX<innerWidth/2?-6:innerWidth+6,oy=innerHeight+6;
 shots.push({ox:ox,oy:oy,x:e.clientX,y:e.clientY,t:performance.now(),rot:Math.random()*6.28})},{capture:true,passive:true});
function ink(a){return B.classList.contains("gated")||(document.documentElement.dataset.theme==="dark"||document.documentElement.dataset.theme==="neon")||(!document.documentElement.dataset.theme&&matchMedia("(prefers-color-scheme: dark)").matches)||B.classList.contains("tools")?"rgba(255,255,255,"+a+")":"rgba(20,17,12,"+a+")"}
function line(x1,y1,x2,y2,a,w){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=ink(a);c.lineWidth=w;c.stroke()}
function web(x,y,r,rot,a){var n=8,k=[.3,.55,.8,1],i,j;c.lineCap="round";
 for(i=0;i<n;i++){var an=rot+i*6.283/n;line(x,y,x+Math.cos(an)*r,y+Math.sin(an)*r,a,1.3)}
 for(j=0;j<k.length;j++){c.beginPath();for(i=0;i<=n;i++){var a1=rot+i*6.283/n,a0=rot+(i-.5)*6.283/n,R=r*k[j],px=x+Math.cos(a1)*R,py=y+Math.sin(a1)*R;
  if(i===0)c.moveTo(px,py);else c.quadraticCurveTo(x+Math.cos(a0)*R*.8,y+Math.sin(a0)*R*.8,px,py)}c.strokeStyle=ink(a*.85);c.lineWidth=1;c.stroke()}}
function spider(x,y,t){var s=1;c.save();c.translate(x,y);
 c.strokeStyle="#111";c.lineWidth=2.2;c.lineCap="round";
 for(var side=-1;side<=1;side+=2)for(var i=0;i<4;i++){var a=(i-1.5)*.55,w=Math.sin(t*5+i)*3;c.beginPath();c.moveTo(0,2);c.lineTo(side*(14+i*1.5),(i-1.5)*7+w);c.lineTo(side*(22+i*2),(i-1.5)*11+10+w);c.stroke()}
 c.fillStyle="#1a3fb8";c.beginPath();c.ellipse(0,12,9,12,0,0,6.283);c.fill();
 c.fillStyle="#e62429";c.beginPath();c.ellipse(0,-1,8,8,0,0,6.283);c.fill();
 c.fillStyle="#111";c.beginPath();c.ellipse(0,13,3,5,0,0,6.283);c.fill();
 c.fillStyle="#fff";c.beginPath();c.ellipse(-3.2,-2,2.6,3.4,-.5,0,6.283);c.ellipse(3.2,-2,2.6,3.4,.5,0,6.283);c.fill();
 c.restore()}
function frame(now){if(!spOn){run=false;c.clearRect(0,0,innerWidth,innerHeight);return}
 var t=now*.001,i;c.clearRect(0,0,innerWidth,innerHeight);
 /* corner webs */
 c.save();web(0,0,170,.2,.34);c.restore();c.save();web(innerWidth,0,170,2.9,.34);c.restore();
 /* hanging spider */
 sv=sv*.9+(scrollY-lastSY)*.5;lastSY=scrollY;sx+=(Math.max(40,Math.min(innerWidth-40,mx))-sx)*.05;
 var ty=Math.max(60,Math.min(220,110+Math.sin(t*1.6)*26+sv*3+(my/innerHeight)*60)),sw=Math.sin(t*1.3)*8;
 line(sx,0,sx+sw*.3,ty,.55,1.4);spider(sx+sw*.3,ty+10,t);
 /* web shots */
 for(i=shots.length-1;i>=0;i--){var s=shots[i],age=now-s.t,p=Math.min(1,age/170);
  if(age>3200){shots.splice(i,1);continue}
  var ex=s.ox+(s.x-s.ox)*p,ey=s.oy+(s.y-s.oy)*p,a=age<170?.95:Math.max(0,.95-(age-170)/3000);
  var cx=(s.ox+ex)/2,cy=(s.oy+ey)/2-30*(1-p);
  c.beginPath();c.moveTo(s.ox,s.oy);c.quadraticCurveTo(cx,cy,ex,ey);c.strokeStyle=ink(a*.9);c.lineWidth=2.2;c.stroke();
  if(p>=1){var gr=Math.min(1,(age-170)/180);web(s.x,s.y,46*gr+10,s.rot,a)}}
 requestAnimationFrame(frame)}
/* ---- social sign-in (needs OAuth client IDs; see note) ---- */
window.IE_OAUTH=window.IE_OAUTH||{google:"",discord:"",x:""};
var gso=document.querySelector("#gate .gso");
function note(m){var e=$("ge");if(e)e.textContent=m}
if(gso)gso.onclick=function(e){var b=e.target.closest("button");if(!b)return;var p=b.dataset.p,id=window.IE_OAUTH[p],ru=location.origin+location.pathname;
 if(p==="x"){note("X sign-in needs a small server, so it cannot run on this static page yet. Use Google or Discord, or the access code.");return}
 if(!id){note((p==="google"?"Google":"Discord")+" sign-in is not connected yet. The site owner must add a "+p+" client ID in IE_OAUTH.");return}
 if(!/^https?:/.test(location.protocol)){note("Social sign-in only works when the site is opened over https.");return}
 location.href=p==="google"?"https://accounts.google.com/o/oauth2/v2/auth?client_id="+encodeURIComponent(id)+"&redirect_uri="+encodeURIComponent(ru)+"&response_type=token&scope="+encodeURIComponent("openid profile")+"&state=google"
  :"https://discord.com/oauth2/authorize?client_id="+encodeURIComponent(id)+"&redirect_uri="+encodeURIComponent(ru)+"&response_type=token&scope=identify&state=discord"};
(function(){var h=location.hash.slice(1);if(h.indexOf("access_token=")<0)return;var q={};h.split("&").forEach(function(x){var k=x.split("=");q[k[0]]=decodeURIComponent(k[1]||"")});
 history.replaceState(null,"",location.pathname+location.search);
 var u=q.state==="discord"?"https://discord.com/api/users/@me":"https://www.googleapis.com/oauth2/v3/userinfo";
 fetch(u,{headers:{Authorization:"Bearer "+q.access_token}}).then(function(r){return r.json()}).then(function(j){var n=(j.global_name||j.username||j.name||"").slice(0,30);
  if(n&&$("gn")){$("gate").hidden=false;$("gn").value=n;note("Signed in as "+n+". Now enter the team access code.")}}).catch(function(){note("Social sign-in failed. Please try again.")})})();
paint();
})();
;
(function(){
var $=function(i){return document.getElementById(i)},P=[{"id": "hoodie", "n": "Elite Hoodie", "c": "apparel", "p": 1299, "d": "Heavy fleece hoodie with the Indian Elite logo on the chest and tricolour sleeve trim.", "o": {"l": "Size", "v": ["S", "M", "L", "XL", "XXL"]}, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><path d=\"M60 72 L38 82 L20 150 L44 158 L56 120 L56 174 L144 174 L144 120 L156 158 L180 150 L162 82 L140 72 Q100 104 60 72Z\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><path d=\"M68 72 Q100 14 132 72 Q100 102 68 72Z\" fill=\"#2c2a26\" stroke=\"#ff8a00\" stroke-width=\"2\"/><path d=\"M84 92 L82 112 M116 92 L118 112\" stroke=\"#ff8a00\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M72 142 h56 l8 28 h-72z\" fill=\"#17130d\"/><rect x=\"20\" y=\"146\" width=\"24\" height=\"8\" fill=\"#ff8a00\" transform=\"rotate(-14 32 150)\"/><rect x=\"156\" y=\"146\" width=\"24\" height=\"8\" fill=\"#ff8a00\" transform=\"rotate(14 168 150)\"/><use href=\"#ielogo\" x=\"80\" y=\"100\" width=\"40\" height=\"40\"/></svg>"}, {"id": "tee", "n": "Team T-shirt", "c": "apparel", "p": 499, "d": "Everyday cotton tee with a saffron neckline and the Elite logo.", "o": {"l": "Size", "v": ["S", "M", "L", "XL", "XXL"]}, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><path d=\"M62 44 L26 66 L42 100 L58 92 L58 170 L142 170 L142 92 L158 100 L174 66 L138 44 Q100 70 62 44Z\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><path d=\"M62 44 Q100 70 138 44\" fill=\"none\" stroke=\"#ff8a00\" stroke-width=\"3\"/><use href=\"#ielogo\" x=\"76\" y=\"82\" width=\"48\" height=\"48\"/></svg>"}, {"id": "cap", "n": "Elite Cap", "c": "apparel", "p": 399, "d": "Curved-brim cap with an embroidered Indian Elite logo.", "o": {"l": "Size", "v": ["Free size", "Kids"]}, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><path d=\"M42 122 Q40 52 100 50 Q160 52 158 122Z\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><path d=\"M28 124 Q100 106 172 124 Q196 130 184 144 Q100 132 18 146 Q8 130 28 124Z\" fill=\"#ff8a00\"/><path d=\"M100 50 L100 122 M70 58 Q62 90 66 122 M130 58 Q138 90 134 122\" stroke=\"#ff8a00\" stroke-width=\"1.5\" fill=\"none\" opacity=\".6\"/><circle cx=\"100\" cy=\"50\" r=\"5\" fill=\"#ff8a00\"/><use href=\"#ielogo\" x=\"76\" y=\"70\" width=\"48\" height=\"48\"/></svg>"}, {"id": "pants", "n": "Track Pants", "c": "apparel", "p": 899, "d": "Soft joggers with a saffron side stripe and a logo on the thigh.", "o": {"l": "Size", "v": ["S", "M", "L", "XL", "XXL"]}, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><path d=\"M62 28 H138 L150 176 H110 L100 92 L90 176 H50Z\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><rect x=\"62\" y=\"28\" width=\"76\" height=\"14\" fill=\"#2c2a26\"/><path d=\"M62 42 L50 176 M138 42 L150 176\" stroke=\"#ff8a00\" stroke-width=\"5\" fill=\"none\"/><path d=\"M82 28 v14 M118 28 v14\" stroke=\"#ff8a00\" stroke-width=\"2\"/><use href=\"#ielogo\" x=\"105\" y=\"70\" width=\"28\" height=\"28\"/></svg>"}, {"id": "backpack", "n": "Gamer Backpack", "c": "apparel", "p": 1099, "d": "Laptop-ready backpack with a front pocket and a large logo.", "o": null, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><path d=\"M62 52 Q62 24 100 24 Q138 24 138 52\" fill=\"none\" stroke=\"#ff8a00\" stroke-width=\"7\"/><rect x=\"48\" y=\"42\" width=\"104\" height=\"138\" rx=\"30\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><rect x=\"62\" y=\"124\" width=\"76\" height=\"44\" rx=\"10\" fill=\"#2c2a26\" stroke=\"#ff8a00\" stroke-width=\"2\"/><path d=\"M62 112 H138\" stroke=\"#ff8a00\" stroke-width=\"3\"/><circle cx=\"100\" cy=\"112\" r=\"4\" fill=\"#ff8a00\"/><use href=\"#ielogo\" x=\"76\" y=\"58\" width=\"48\" height=\"48\"/></svg>"}, {"id": "sleeves", "n": "Finger Sleeves", "c": "gear", "p": 149, "d": "Anti-sweat, ultra-thin finger sleeves for smooth claw and thumb control, printed with the Indian Elite logo.", "o": {"l": "Pack", "v": ["Pair (2)", "Set of 4"]}, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><rect x=\"46\" y=\"40\" width=\"40\" height=\"120\" rx=\"20\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><rect x=\"114\" y=\"40\" width=\"40\" height=\"120\" rx=\"20\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><path d=\"M46 62 H86 M114 62 H154\" stroke=\"#ff8a00\" stroke-width=\"5\"/><g fill=\"#ff8a00\" opacity=\".55\"><circle cx=\"58\" cy=\"90\" r=\"2\"/><circle cx=\"66\" cy=\"98\" r=\"2\"/><circle cx=\"74\" cy=\"90\" r=\"2\"/><circle cx=\"58\" cy=\"108\" r=\"2\"/><circle cx=\"74\" cy=\"108\" r=\"2\"/><circle cx=\"126\" cy=\"90\" r=\"2\"/><circle cx=\"134\" cy=\"98\" r=\"2\"/><circle cx=\"142\" cy=\"90\" r=\"2\"/><circle cx=\"126\" cy=\"108\" r=\"2\"/><circle cx=\"142\" cy=\"108\" r=\"2\"/></g><use href=\"#ielogo\" x=\"54\" y=\"122\" width=\"24\" height=\"24\"/><use href=\"#ielogo\" x=\"122\" y=\"122\" width=\"24\" height=\"24\"/></svg>"}, {"id": "earphones", "n": "Wireless Earphones", "c": "gear", "p": 999, "d": "Low-latency gaming earbuds with a charging case carrying the Elite logo.", "o": null, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><rect x=\"56\" y=\"70\" width=\"88\" height=\"86\" rx=\"26\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><path d=\"M56 106 H144\" stroke=\"#ff8a00\" stroke-width=\"2\"/><circle cx=\"100\" cy=\"144\" r=\"3\" fill=\"#ff8a00\"/><ellipse cx=\"44\" cy=\"52\" rx=\"13\" ry=\"20\" fill=\"#2c2a26\" stroke=\"#ff8a00\" stroke-width=\"2\" transform=\"rotate(-18 44 52)\"/><ellipse cx=\"156\" cy=\"52\" rx=\"13\" ry=\"20\" fill=\"#2c2a26\" stroke=\"#ff8a00\" stroke-width=\"2\" transform=\"rotate(18 156 52)\"/><use href=\"#ielogo\" x=\"84\" y=\"80\" width=\"32\" height=\"32\"/></svg>"}, {"id": "mousepad", "n": "Desk Mat / Mousepad", "c": "gear", "p": 349, "d": "Large stitched-edge mat with the Elite logo and a saffron stripe.", "o": null, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><rect x=\"14\" y=\"52\" width=\"172\" height=\"96\" rx=\"14\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><rect x=\"22\" y=\"60\" width=\"156\" height=\"80\" rx=\"9\" fill=\"none\" stroke=\"#ff8a00\" stroke-dasharray=\"4 3\" stroke-width=\"1.5\"/><path d=\"M30 130 H170\" stroke=\"#ff8a00\" stroke-width=\"3\"/><use href=\"#ielogo\" x=\"72\" y=\"66\" width=\"56\" height=\"56\"/></svg>"}, {"id": "wristband", "n": "Sweat Wristbands", "c": "gear", "p": 199, "d": "Pair of soft wristbands to keep your grip dry in long matches.", "o": null, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><rect x=\"40\" y=\"46\" width=\"120\" height=\"44\" rx=\"14\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><rect x=\"40\" y=\"110\" width=\"120\" height=\"44\" rx=\"14\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><path d=\"M40 56 H160 M40 120 H160\" stroke=\"#ff8a00\" stroke-width=\"4\"/><use href=\"#ielogo\" x=\"88\" y=\"50\" width=\"24\" height=\"24\"/><use href=\"#ielogo\" x=\"88\" y=\"114\" width=\"24\" height=\"24\"/></svg>"}, {"id": "case", "n": "Phone Case", "c": "accessories", "p": 299, "d": "Shockproof case with the Elite logo. Type your phone model below.", "o": {"l": "Phone model", "t": 1}, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><rect x=\"54\" y=\"22\" width=\"92\" height=\"156\" rx=\"20\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"3\"/><rect x=\"62\" y=\"30\" width=\"40\" height=\"40\" rx=\"10\" fill=\"#17130d\" stroke=\"#ff8a00\" stroke-width=\"2\"/><circle cx=\"74\" cy=\"42\" r=\"6\" fill=\"#000\" stroke=\"#ff8a00\"/><circle cx=\"90\" cy=\"42\" r=\"6\" fill=\"#000\" stroke=\"#ff8a00\"/><circle cx=\"82\" cy=\"58\" r=\"6\" fill=\"#000\" stroke=\"#ff8a00\"/><use href=\"#ielogo\" x=\"70\" y=\"96\" width=\"60\" height=\"60\"/></svg>"}, {"id": "bottle", "n": "Sipper Bottle", "c": "accessories", "p": 449, "d": "Leak-proof 750 ml bottle for match days.", "o": null, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><rect x=\"82\" y=\"22\" width=\"36\" height=\"22\" rx=\"6\" fill=\"#ff8a00\"/><rect x=\"88\" y=\"44\" width=\"24\" height=\"12\" fill=\"#2c2a26\"/><path d=\"M70 62 Q70 56 82 56 H118 Q130 56 130 62 V168 Q130 180 118 180 H82 Q70 180 70 168Z\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><rect x=\"70\" y=\"150\" width=\"60\" height=\"8\" fill=\"#ff8a00\"/><use href=\"#ielogo\" x=\"78\" y=\"78\" width=\"44\" height=\"44\"/></svg>"}, {"id": "keychain", "n": "Logo Keychain", "c": "accessories", "p": 99, "d": "Metal hex keychain with the Indian Elite logo.", "o": null, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><circle cx=\"100\" cy=\"36\" r=\"18\" fill=\"none\" stroke=\"#bbb\" stroke-width=\"5\"/><path d=\"M100 54 V84\" stroke=\"#bbb\" stroke-width=\"5\"/><path d=\"M100 76 L146 100 V150 L100 176 L54 150 V100Z\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"3\"/><use href=\"#ielogo\" x=\"72\" y=\"100\" width=\"56\" height=\"56\"/></svg>"}, {"id": "stickers", "n": "Sticker Pack", "c": "accessories", "p": 79, "d": "Waterproof sticker sheet for your phone, laptop and bike.", "o": null, "a": "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\"><rect width=\"200\" height=\"200\" rx=\"14\" fill=\"url(#shpg)\"/><rect x=\"36\" y=\"38\" width=\"128\" height=\"124\" rx=\"10\" fill=\"#241d12\" stroke=\"#ff8a00\" stroke-width=\"2\"/><rect x=\"46\" y=\"48\" width=\"48\" height=\"48\" rx=\"12\" fill=\"#2c2a26\"/><rect x=\"106\" y=\"48\" width=\"48\" height=\"30\" rx=\"8\" fill=\"#ff8a00\"/><rect x=\"46\" y=\"106\" width=\"30\" height=\"46\" rx=\"8\" fill=\"#ff8a00\"/><rect x=\"86\" y=\"88\" width=\"68\" height=\"64\" rx=\"12\" fill=\"#2c2a26\"/><use href=\"#ielogo\" x=\"50\" y=\"52\" width=\"40\" height=\"40\"/><use href=\"#ielogo\" x=\"100\" y=\"94\" width=\"52\" height=\"52\"/></svg>"}],WA="919064977097",cart=[],filt="all",D=window.MERCH_DISCOUNT==null?50:Math.max(0,Math.min(90,+window.MERCH_DISCOUNT||0));
/* MERCH_DISCOUNT: percent off every merch item. Set window.MERCH_DISCOUNT=0 to remove the sale. */
function sp(p){return Math.round(p.p*(100-D)/100)}
var P0=P.slice(),MK="ie_merch",GEN='<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" rx="14" fill="url(#shpg)"/><use href="#ielogo" x="55" y="55" width="90" height="90"/></svg>';
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function mload(){try{var o=JSON.parse(localStorage.getItem(MK)||"{}");return o&&typeof o==="object"?o:{}}catch(e){return{}}}
function mbuild(){var o=mload(),ov=o.items||{},cu=o.custom||[],out=[];
 function ap(b,x){var p={id:b.id,n:b.n,c:b.c,p:b.p,d:b.d,o:b.o,a:b.a,ph:"",st:"soon"};
  if(x){["n","c","d","ph"].forEach(function(k){if(x[k]!=null&&x[k]!=="")p[k]=x[k]});if(x.p!=null&&x.p!=="")p.p=+x.p||0;if(x.st)p.st=x.st;
   if(x.ot==="n")p.o=null;else if(x.ot==="t")p.o={l:x.ol||"Details",t:1};else if(x.ot==="l"){var v=String(x.ov||"").split(",").map(function(s){return s.trim()}).filter(Boolean);p.o=v.length?{l:x.ol||"Option",v:v}:null}
   if(x.hide)p.hide=1}
  return p}
 P0.forEach(function(b){var p=ap(b,ov[b.id]);if(!p.hide)out.push(p)});
 cu.forEach(function(x){var p=ap({id:x.id,n:x.n||"New item",c:x.c||"accessories",p:+x.p||0,d:x.d||"",o:null,a:GEN},x);if(!p.hide)out.push(p)});
 return out}
P=mbuild();

function tt(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(tt._t);tt._t=setTimeout(function(){t.classList.remove("on")},3000)}
try{cart=JSON.parse(localStorage.getItem("ie_cart")||"[]")||[]}catch(e){cart=[]}
function save(){try{localStorage.setItem("ie_cart",JSON.stringify(cart))}catch(e){}}
function grid(){var h="",n=0,any=false;P.forEach(function(p){if(filt!=="all"&&p.c!==filt)return;any=true;var soon=p.st!=="sale",o=p.o,ob="";
 if(!soon&&o){ob='<div class="lb">'+esc(o.l)+'</div>'+(o.t?'<input class="shp-t" placeholder="e.g. Samsung S23" maxlength="30">':'<div class="sz">'+o.v.map(function(v){return'<button type="button">'+esc(v)+'</button>'}).join("")+'</div>')}
 var art=p.ph?'<img src="'+esc(p.ph)+'" alt="'+esc(p.n)+'" loading="lazy">':p.a,
  pr='<div class="shp-pr">'+(D>0?'<s>₹'+p.p+'</s>':"")+'₹'+sp(p)+(D>0?'<em>'+D+'\u0025 OFF</em>':"")+'</div>',
  act=soon?'<div class="shp-r"><a class="btn o sm" href="https://wa.me/'+WA+'?text='+encodeURIComponent("Hi Indian Elite, please tell me when "+p.n+" is available.")+'" target="_blank" rel="noopener">Notify me</a></div>':'<div class="shp-r"><div class="qt"><button type="button" data-q="-1" aria-label="Less">−</button><b>1</b><button type="button" data-q="1" aria-label="More">+</button></div><button class="btn sm shp-add" type="button">Add to cart</button></div>';
 h+='<div class="shp-c'+(soon?' is-soon':'')+'" data-id="'+esc(p.id)+'" style="--d:'+(n++*.05).toFixed(2)+'s"><div class="shp-a">'+(soon?'<span class="soonb">Coming soon</span>':'')+art+'</div><h4>'+esc(p.n)+'</h4><p>'+esc(p.d)+'</p>'+pr+ob+act+'</div>'});
 $("shg").innerHTML=any?h:'<div class="trs" style="grid-column:1/-1"><b>Nothing here yet</b>Items in this category are coming soon.</div>';
 var bn=$("shb");if(bn)bn.innerHTML='<b>Coming soon</b> The merch range is on the way. The <a href="#k" style="color:var(--ac)">official jersey</a> is on sale now.'}
function find(id){for(var i=0;i<P.length;i++)if(P[i].id===id)return P[i]}
$("shg").onclick=function(e){var c=e.target.closest(".shp-c");if(!c||!c.dataset.id)return;var p=find(c.dataset.id),b=e.target.closest("button");if(!b)return;
 if(b.parentNode.classList.contains("sz")){[].forEach.call(b.parentNode.children,function(x){x.classList.toggle("on",x===b)});return}
 if(b.dataset.q){var q=c.querySelector(".qt b"),v=Math.max(1,Math.min(10,+q.textContent+ +b.dataset.q));q.textContent=v;return}
 if(b.classList.contains("shp-add")){var opt="";if(p.o){if(p.o.t){opt=c.querySelector(".shp-t").value.trim();if(!opt){tt("Please enter your "+p.o.l.toLowerCase()+" first.");return}}
  else{var s=c.querySelector(".sz .on");if(!s){tt("Please pick a "+p.o.l.toLowerCase()+" first.");return}opt=s.textContent}}
  var q2=+c.querySelector(".qt b").textContent,k=null;cart.forEach(function(x){if(x.id===p.id&&x.o===opt)k=x});
  if(k)k.q=Math.min(20,k.q+q2);else cart.push({id:p.id,o:opt,q:q2});save();draw();tt(p.n+" added to cart.");bump()}};
$("shf").onclick=function(e){var b=e.target.closest("button");if(!b)return;filt=b.dataset.c;[].forEach.call($("shf").children,function(x){x.classList.toggle("on",x===b)});grid()};
function bump(){var b=$("cartb");b.animate([{transform:"scale(1)"},{transform:"scale(1.18)"},{transform:"scale(1)"}],{duration:350})}
function total(){cart=cart.filter(function(x){var p=find(x.id);return p&&p.st==="sale"});var t=0,n=0,m=0;cart.forEach(function(x){var p=find(x.id);t+=sp(p)*x.q;m+=p.p*x.q;n+=x.q});return[t,n,m]}
function draw(){var l=$("cartl"),t=total();$("cartb").style.display=(cart.length||P.some(function(p){return p.st==="sale"}))?"":"none";$("cartn").textContent=t[1];$("carttot").textContent="₹"+t[0];
 l.innerHTML=cart.length?cart.map(function(x,i){var p=find(x.id);return'<div class="cit" data-i="'+i+'"><div><b>'+p.n+'</b><br><span>'+(x.o?p.o.l+": "+x.o.replace(/</g,"&lt;"):"")+'</span></div><div class="cp2">'+(D>0?'<s>₹'+p.p*x.q+'</s>':"")+'₹'+sp(p)*x.q+'</div><div class="qt"><button type="button" data-d="-1" aria-label="Less">−</button><b>'+x.q+'</b><button type="button" data-d="1" aria-label="More">+</button></div><button class="rm" type="button" data-rm="1">Remove</button></div>'}).join(""):'<div class="cem">Your cart is empty.<br>Add something from the merch store.</div>'}
$("cartl").onclick=function(e){var r=e.target.closest(".cit"),b=e.target.closest("button");if(!r||!b)return;var i=+r.dataset.i;
 if(b.dataset.rm)cart.splice(i,1);else{cart[i].q+=+b.dataset.d;if(cart[i].q<1)cart.splice(i,1);if(cart[i]&&cart[i].q>20)cart[i].q=20}save();draw()};
function open(v){$("cartd").classList.toggle("on",v)}
$("cartb").onclick=function(){open(true)};$("cartx").onclick=function(){open(false)};
$("cartclr").onclick=function(){cart=[];save();draw()};
$("cartgo").onclick=function(){if(!cart.length){tt("Your cart is empty.");return}var t=total(),nm=$("cartnm").value.trim(),m="Hi Indian Elite, I want to order from the merch store.\n";
 cart.forEach(function(x,i){var p=find(x.id);m+=(i+1)+". "+p.n+(x.o?" ("+p.o.l+": "+x.o+")":"")+" x"+x.q+" = ₹"+sp(p)*x.q+"\n"});
 m+=(D>0?D+"\u0025 merch discount applied (you save ₹"+(t[2]-t[0])+")\n":"")+"Total: ₹"+t[0]+(nm?"\nName: "+nm:"");window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(m),"_blank","noopener")};
addEventListener("keydown",function(e){if(e.key==="Escape")open(false)});
window.ieShop={base:P0,reload:function(){P=mbuild();grid();draw()}};
grid();draw();
})();
;
(function(){
var $=function(i){return document.getElementById(i)},WA="919064977097";
/* ============ Tournaments, Live, community links ============
   Everything is managed by the admin: Admin -> "Tournaments & streams".
   Streams play on this page (YouTube or Kick), nobody has to leave the site.
   Optional site-wide defaults (used until the admin saves their own): paste them below. */
var DISCORD_DEFAULT="",KICK_DEFAULT="";
var LS_T="ie_tourneys",LS_S="ie_streams",LS_L="ie_live",LS_K="ie_links",POSTER="/img/p-e34a187422.jpg";
window.IE_YT=window.IE_YT||{channelId:"",videoId:""};
var SEED=[{id:"t_diwali",s:"live",n:"Diwali Warzone",g:"Free Fire",d:"Ongoing",pz:"₹2,000",en:"Free",st:"League Stage",stg:"Registration - Closed\nLeague Stage - Ongoing\nSemi-finals\nGrand Finals",t:"A community Free Fire tournament hosted by Indian Elite. The League Stage is underway.",img:POSTER}];
function lget(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lset(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function ljson(k,def){var r=lget(k),a;if(r){try{a=JSON.parse(r)}catch(e){}if(a&&typeof a==="object")return a}return def}
var T=ljson(LS_T,null);if(!Array.isArray(T))T=(window.TOURNEYS&&window.TOURNEYS.length)?window.TOURNEYS.slice():SEED.slice();
var S=ljson(LS_S,[]);if(!Array.isArray(S))S=[];
var LK=ljson(LS_K,{});if(Array.isArray(LK))LK={};
var Y=window.IE_YT,CH="https://www.youtube.com/@indianelite_in",logo=document.querySelector(".br img"),curT="",curL="",feat="";
function fixIds(){T.forEach(function(t,i){if(!t.id)t.id="t"+i+"_"+Math.random().toString(36).slice(2,7)});S.forEach(function(t,i){if(!t.id)t.id="s"+i+"_"+Math.random().toString(36).slice(2,7)})}fixIds();
function lk(k){return LK[k]||(k==="dc"?DISCORD_DEFAULT:k==="kick"?KICK_DEFAULT:k==="yt"?CH:"")||""}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function wa(t){return"https://wa.me/"+WA+"?text="+encodeURIComponent("Hi Indian Elite, I want to know about "+t+".")}
function note(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(note._t);note._t=setTimeout(function(){t.classList.remove("on")},3500)}
/* Discord / Kick buttons everywhere */
function wireLinks(){[].forEach.call(document.querySelectorAll("[data-dc]"),function(a){var u=lk("dc");a.href=u||"#";a.onclick=u?null:function(e){e.preventDefault();note("Discord invite coming soon. Message us on WhatsApp for now.")}});
 [].forEach.call(document.querySelectorAll("[data-kc]"),function(a){var u=lk("kick");a.href=u||"#";a.onclick=u?null:function(e){e.preventDefault();note("Kick channel coming soon.")}});
 var w=$("dcw"),id=(LK.dcw||"").replace(/\D/g,"");if(w){var want=id?'<iframe loading="lazy" src="https://discord.com/widget?id='+id+'&theme=dark" title="Discord server" sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"></iframe>':"";if(w.dataset.id!==id){w.dataset.id=id;w.innerHTML=want}}}
/* video links: YouTube (watch, youtu.be, live, embed, shorts, id, channel UC...) and Kick (channel or video link) */
function ytId(v){v=String(v||"").trim();var m=v.match(/(?:youtu\.be\/|[?&]v=|\/live\/|\/embed\/|\/shorts\/)([A-Za-z0-9_-]{11})/);if(m)return m[1];return/^[A-Za-z0-9_-]{11}$/.test(v)?v:""}
function ytChan(v){var m=String(v||"").match(/(UC[A-Za-z0-9_-]{22})/);return m?m[1]:""}
function parse(v){v=String(v||"").trim();if(!v)return null;var m;
 if((m=v.match(/kick\.com\/video\/([A-Za-z0-9-]+)/i)))return{p:"kick",u:"https://player.kick.com/video/"+m[1]};
 if((m=v.match(/kick\.com\/([A-Za-z0-9_-]{2,30})(?:[\/?#]|$)/i))&&!/^(video|videos|categories|category|search|dashboard)$/i.test(m[1]))return{p:"kick",u:"https://player.kick.com/"+m[1]};
 if((m=v.match(/^kick:([A-Za-z0-9_-]{2,30})$/i)))return{p:"kick",u:"https://player.kick.com/"+m[1]};
 var id=ytId(v);if(id)return{p:"youtube",u:"https://www.youtube-nocookie.com/embed/"+id};
 var c=ytChan(v);if(c)return{p:"youtube",u:"https://www.youtube.com/embed/live_stream?channel="+c};
 return null}
function embedUrl(v,auto){var o=parse(v);if(!o)return"";var q=o.p==="kick"?"autoplay="+(auto?"true":"false"):"rel=0&modestbranding=1&playsinline=1"+(auto?"&autoplay=1":"");return o.u+(o.u.indexOf("?")>-1?"&":"?")+q}
function pbadge(v){var o=parse(v);return o?'<span class="pf '+(o.p==="kick"?"kick":"yt")+'">'+(o.p==="kick"?"KICK":"YOUTUBE")+'</span>':""}
function frame(u,title){return'<iframe loading="lazy" src="'+u+'" title="'+title+'" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'}
function byId(id){return S.concat(T).filter(function(x){return x.id===id})[0]}
function liveSrc(){var f=feat&&byId(feat);if(f&&f.url||f&&f.yt)return f.url||f.yt;var s=lget(LS_L)||"";if(s)return s;var x=S.filter(function(q){return q.s==="live"&&parse(q.url)})[0];if(x)return x.url;var t=T.filter(function(q){return q.s==="live"&&parse(q.yt)})[0];return t?t.yt:(Y.videoId||Y.channelId||"")}
function player(){var src=liveSrc(),u=embedUrl(src);
 if(u)return'<div><div class="trv">'+frame(u,"Indian Elite live stream")+'</div><div class="pcap"><span>'+pbadge(src)+' Now playing here</span><span class="row">'+(ytId(src)?'<a class="btn sm" href="https://www.youtube.com/watch?v='+ytId(src)+'" target="_blank" rel="noopener">Open on YouTube</a>':"")+'<a class="btn dc sm" data-dc href="#" target="_blank" rel="noopener">Chat on Discord</a></span></div></div>';
 return'<div><div class="trv"><div class="trf">'+(logo?'<img loading="lazy" decoding="async" src="'+logo.src+'" alt="">':"")+'<b>Stream offline</b><span>No match is live right now. When Indian Elite goes live on YouTube or Kick, it plays right here on this page. No login needed.</span><div class="row" style="justify-content:center"><a class="btn dc mg" data-dc href="#" target="_blank" rel="noopener">Join Discord for alerts</a><a class="btn o mg" href="'+wa("the next Indian Elite live stream")+'" target="_blank" rel="noopener">WhatsApp alerts</a></div></div></div></div>'}
function stg(t){var L=String(t.stg||"").split("\n").map(function(x){return x.trim()}).filter(Boolean).slice(0,8);if(!L.length)return"";var cur=-1,c=String(t.st||"").toLowerCase();L.forEach(function(x,i){if(c&&x.toLowerCase().indexOf(c)===0)cur=i});
var h='<details class="s3"><summary>Stages · '+L.length+'<i></i></summary><div class="s3w">';
L.forEach(function(x,i){var p=x.split(/\s+[-–|]\s+/),d=p.slice(1).join(" - "),k=t.s==="past"||(cur>-1&&i<cur)?"d":((t.s==="live"&&i===cur)||(t.s==="up"&&i===0&&cur<0))?"c":"u";
h+='<div class="s3c '+k+'" style="--i:'+i+'"><b>'+("0"+(i+1)).slice(-2)+'</b><div><h5>'+esc(p[0])+'</h5>'+(d?'<p>'+esc(d)+'</p>':"")+'</div><span>'+(k==="d"?"Done":k==="c"?(t.s==="up"?"Next":"Now"):"Soon")+'</span></div>'});
return h+'</div></details>'}
function tcard(t,i){var pill=t.s==="live"?'<span class="pill live">● Live · '+esc(t.st||"Ongoing")+'</span>':t.s==="up"?'<span class="pill up">Upcoming</span>':'<span class="pill pa">Ended</span>',
 dl=[["Game",t.g],["Date",t.d],["Prize pool",t.pz],["Entry",t.en],["Stage",t.s==="past"?"":t.st],["Winner",t.w?"🏆 "+t.w:""],["Runner-up",t.ru],["Result",t.res]].filter(function(r){return r[1]}).map(function(r){return"<dt>"+r[0]+"</dt><dd>"+esc(r[1])+"</dd>"}).join(""),
 b=''+(t.s!=="past"?'<a class="btn sm mg" href="/register.html?t='+encodeURIComponent(t.id)+'">Register team</a><a class="btn o sm" href="'+wa(t.n)+'" target="_blank" rel="noopener">Ask a question</a>':'<a class="btn o sm" href="'+wa(t.n)+'" target="_blank" rel="noopener">Ask about it</a>')+'';
 if(embedUrl(t.yt))b+='<button class="btn o sm" type="button" data-w="'+esc(t.id)+'">'+(t.s==="past"?"Watch replay here":"Watch here")+'</button>';
 if(t.s!=="past")b+='<a class="btn dc sm" data-dc href="#" target="_blank" rel="noopener">Discord</a>';
 return'<div class="trc" style="--d:'+(i*.06).toFixed(2)+'s">'+pill+(t.img?'<img loading="lazy" decoding="async" class="tpi" src="'+esc(t.img)+'" alt="'+esc(t.n)+' poster">':"")+'<h4>'+esc(t.n)+'</h4>'+(t.start?'<div class="cd" data-s="'+esc(t.start)+'"></div>':"")+(t.t?'<p>'+esc(t.t)+'</p>':"")+stg(t)+'<dl>'+dl+'</dl><div class="row">'+b+'</div></div>'}
function scard(t,i){var pill=t.s==="live"?'<span class="pill live">● On air</span>':t.s==="up"?'<span class="pill up">Scheduled</span>':'<span class="pill pa">Replay</span>',
 dl=[["When",t.d],["Event",t.tn]].filter(function(r){return r[1]}).map(function(r){return"<dt>"+r[0]+"</dt><dd>"+esc(r[1])+"</dd>"}).join(""),b="";
 if(t.s==="live")b='<button class="btn sm" type="button" data-f="'+esc(t.id)+'">Watch now</button>';
 else if(t.s==="past")b=embedUrl(t.url)?'<button class="btn sm" type="button" data-w="'+esc(t.id)+'">Watch replay here</button>':"";
 else b='<a class="btn sm mg" href="'+wa(t.n)+'" target="_blank" rel="noopener">Remind me</a><a class="btn dc sm" data-dc href="#" target="_blank" rel="noopener">Discord</a>';
 return'<div class="trc" style="--d:'+(i*.06).toFixed(2)+'s"><div>'+pill+' '+pbadge(t.url)+'</div><h4>'+esc(t.n)+'</h4>'+(t.start?'<div class="cd" data-s="'+esc(t.start)+'"></div>':"")+(dl?'<dl>'+dl+'</dl>':"")+'<div class="row">'+b+'</div></div>'}
function lst(A,s){return A.filter(function(t){return t.s===s})}
function empty(h,p,btn){return'<div class="trs"><b>'+h+'</b>'+p+(btn||"")+'</div>'}
function tabs(id,L,A){var el=$(id);if(!el)return;[].forEach.call(el.children,function(b){var t=b.dataset.t;b.innerHTML=L[t]+' <em>'+lst(A,t).length+'</em>'})}
var LT={up:"Upcoming",live:"● Live",past:"Ended"},LL={up:"Upcoming",live:"● Live now",past:"Replays"};
function def(A,extra){return lst(A,"live").length||extra?"live":lst(A,"up").length?"up":lst(A,"past").length?"past":"live"}
function showT(tab){curT=tab||curT||def(T);var h,l=lst(T,curT);tabs("trt",LT,T);[].forEach.call($("trt").children,function(x){x.classList.toggle("on",x.dataset.t===curT)});
 var emp={live:["No tournament live right now","Check the Upcoming tab to see what is next."],up:["Next tournament coming soon","We announce new tournaments here first. Join the Discord to get the date as soon as it is out."],past:["Ended tournaments appear here","Results and match replays will be listed here once a tournament has ended."]}[curT];
 h=l.length?'<div class="'+(curT==="live"?"trl1":"trg")+'">'+l.map(tcard).join("")+'</div>':empty(emp[0],emp[1],curT==="past"?"":'<div class="row" style="justify-content:center;margin-top:16px"><a class="btn dc mg" data-dc href="#" target="_blank" rel="noopener">Join Discord</a><a class="btn o mg" href="'+wa("the next Indian Elite tournament")+'" target="_blank" rel="noopener">WhatsApp</a></div>');
 $("trp").innerHTML=h;wireLinks();tick()}
function showL(tab){curL=tab||curL||def(S,liveSrc());var h,l=lst(S,curL);tabs("lvt",LL,S);[].forEach.call($("lvt").children,function(x){x.classList.toggle("on",x.dataset.t===curL)});
 if(curL==="live")h='<div class="trl">'+player()+'<div style="display:grid;gap:18px">'+(l.length?l.map(scard).join(""):empty("Nothing else on air","Streams that go live appear here."))+'</div></div>';
 else if(curL==="up")h=l.length?'<div class="trg">'+l.map(scard).join("")+'</div>':empty("No streams scheduled yet","Match broadcasts are announced here and on Discord.",'<div class="row" style="justify-content:center;margin-top:16px"><a class="btn dc mg" data-dc href="#" target="_blank" rel="noopener">Join Discord</a></div>');
 else h=l.length?'<div class="trg">'+l.map(scard).join("")+'</div>':empty("Replays appear here","Finished streams from YouTube and Kick are listed here so you can rewatch them on this page.");
 $("lvp").innerHTML=h;wireLinks();tick()}
window.ieTList=function(){return T};
function renderAll(){showT(curT);showL(curL);wireLinks();tick()}
function tick(){[].forEach.call(document.querySelectorAll(".cd[data-s]"),function(e){var d=new Date(e.dataset.s)-Date.now();if(isNaN(d)){e.textContent="";return}
 if(d<=0){e.textContent="Starting now";return}var D=Math.floor(d/864e5),H=Math.floor(d%864e5/36e5),M=Math.floor(d%36e5/6e4);e.textContent="Starts in "+D+"d "+H+"h "+M+"m"});stbar()}
function stbar(){var b=$("stb");if(!b)return;var lv=S.filter(function(x){return x.s==="live"})[0]||T.filter(function(x){return x.s==="live"})[0],h="";
 if(lv){b.className="stb lv";b.href=S.indexOf(lv)>-1?"#lv":"#tr";h='<span class="dot"></span><b>Live now</b> '+esc(lv.n)}
 else{var up=S.concat(T).filter(function(x){return x.s==="up"}).sort(function(a,c){return(new Date(a.start)||9e15)-(new Date(c.start)||9e15)})[0];
  if(up){b.className="stb";b.href=T.indexOf(up)>-1?"#tr":"#lv";var d=new Date(up.start)-Date.now(),cd="";if(up.start&&!isNaN(d)&&d>0)cd=" · in "+Math.floor(d/864e5)+"d "+Math.floor(d%864e5/36e5)+"h "+Math.floor(d%36e5/6e4)+"m";h='<b>Next</b> '+esc(up.n)+cd}}
 if(h){b.innerHTML=h;b.hidden=false}else b.hidden=true}
setInterval(tick,30000);
$("trt").onclick=function(e){var b=e.target.closest("button");if(b)showT(b.dataset.t)};
$("lvt").onclick=function(e){var b=e.target.closest("button");if(b)showL(b.dataset.t)};
/* in-page video pop-up */
var ym=document.createElement("div");ym.id="ytm";ym.setAttribute("role","dialog");ym.setAttribute("aria-label","Video player");ym.innerHTML='<div class="ytb"><button class="btn o sm" type="button" id="ytx" style="color:#fff">Close ✕</button><div class="ytv" id="ytv"></div></div>';document.body.appendChild(ym);
function closeY(){ym.classList.remove("on");$("ytv").innerHTML=""}
function openY(id){var t=byId(id),u=t&&embedUrl(t.url||t.yt,1);if(!u)return;$("ytv").innerHTML=frame(u,esc(t.n)+" video");ym.classList.add("on")}
$("ytx").onclick=closeY;ym.addEventListener("click",function(e){if(e.target===ym)closeY()});
addEventListener("keydown",function(e){if(e.key==="Escape"&&ym.classList.contains("on"))closeY()});
function wp(e){var b=e.target.closest("[data-w]"),f=e.target.closest("[data-f]");if(b)openY(b.dataset.w);if(f){feat=f.dataset.f;showL("live");var p=$("lvp").querySelector(".trv");if(p)p.scrollIntoView({behavior:"smooth",block:"center"})}}
$("trp").addEventListener("click",wp);$("lvp").addEventListener("click",wp);
renderAll();window.ieRender=renderAll;
/* ============ Admin: tournaments, streams, links (only reachable after the admin password) ============ */
(function(){var tv=$("tv"),ntb=$("ntb"),pan=$("tpan"),sub=(function(){var m=location.search.match(/[?&]sec=([a-z])/);return m?m[1]:"t"})(),eT=null,eS=null,img="";
 function openTP(){tv.classList.add("tpo");[].forEach.call(document.querySelectorAll(".sd button"),function(b){b.classList.remove("on")});ntb.classList.add("on");draw()}
 function closeTP(){tv.classList.remove("tpo");ntb.classList.remove("on")}
 ntb.onclick=openTP;$("lo").addEventListener("click",closeTP);
 [].forEach.call(document.querySelectorAll(".sd button[data-t]"),function(b){b.addEventListener("click",closeTP)});
 function pT(){return lset(LS_T,JSON.stringify(T))}function pS(){return lset(LS_S,JSON.stringify(S))}function pK(){return lset(LS_K,JSON.stringify(LK))}
 function msg(m,bad){var e=$("tpm");if(e){e.style.color=bad?"#e62429":"";e.textContent=m}}
 var SL={live:"Live",up:"Upcoming",past:"Past"},OPT='<option value="up">Upcoming</option><option value="live">Live / ongoing</option><option value="past">Past (completed)</option>';
 function F(id,l,x,c){return'<label'+(c?' class="'+c+'"':'')+'>'+l+x+'</label>'}
 function I(id,ph,mx,ty){return'<input id="'+id+'"'+(ty?' type="'+ty+'"':'')+(mx?' maxlength="'+mx+'"':'')+(ph?' placeholder="'+esc(ph)+'"':'')+'>'}

 /* ---- roles: owner (main password) or shared editor (own password) ---- */
 function role(){try{return sessionStorage.getItem("ie_role")||"owner"}catch(e){return"owner"}}
 function isOwner(){return role()==="owner"}
 function accList(){try{var a=JSON.parse(lget("ie_access")||"[]");return Array.isArray(a)?a:[]}catch(e){return[]}}
 function roleNote(){if(isOwner())return'';var id=role().slice(6),n="";accList().forEach(function(a){if(a.id===id)n=a.n});return'<p class="tpn" style="color:var(--gr);font-weight:700">Signed in as shared editor'+(n?': '+esc(n):'')+'. You have full control of the website and banner.</p>'}
 function b2u(s){var r=atob(s),a=new Uint8Array(r.length);for(var i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a}
 function u2b(buf){var a=new Uint8Array(buf),s="";for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)}
 function fmtD(t){try{return new Date(t).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}catch(e){return""}}
 /* ---- shared access (owner only) ---- */
 function formA(){var l=accList();return'<div class="tpc"><h4>Share admin access</h4><p class="tpn" style="margin-bottom:10px">Give one person their own password. They log in on the normal Admin login with it and get <b>full control of the website and banner</b>. Only people you add here can get in, and only you (the owner) can see this tab, add people or remove them.</p><div class="tpg">'+F(0,"Person name",I("ac_n","e.g. Rahul",30),"")+F(0,"Their access password (8+ characters)",I("ac_p","",64,"text"),"")+'</div><div class="tpa"><button class="btn sm" id="ac_add" type="button">Give access</button><button class="btn o sm" id="ac_gen" type="button">Generate password</button><button class="btn o sm" id="ac_inv" type="button">Copy invite</button></div><div class="tpm" id="tpm" role="status"></div></div>'+
  '<div class="tpc"><h4>People with access</h4>'+(l.length?'<div class="acl">'+l.map(function(a){return'<div class="acr"><div><b>'+esc(a.n)+'</b><small>Full control · added '+fmtD(a.d)+'</small></div><button class="btn o sm" type="button" data-rv="'+esc(a.id)+'">Remove</button></div>'}).join("")+'</div>':'<p class="tpn" style="margin:0">Nobody yet. Only you can log in.</p>')+
  '<p class="tpn" style="margin:14px 0 0">Now press Download index.html and upload it. Press <b>Copy invite</b> to copy the site link and login details, then send it to the person privately (not in a public chat).</p></div>'}
 function bindA(){var g=$("ac_gen"),ad=$("ac_add");if(!g)return;var iv=$("ac_inv");if(iv)iv.onclick=function(){var n=$("ac_n").value.trim(),p=$("ac_p").value;if(!n||p.length<8){msg("Enter the name and a password first.",1);return}var t="Hi "+n+", you now have admin access to the Indian Elite website.\nSite: "+location.href.split("#")[0]+"\nOpen it, press Admin, and log in with this password: "+p;if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){msg("Invite copied. Press Give access, then send it privately.")});else prompt("Copy invite",t)};
  g.onclick=function(){var c="abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789",a=crypto.getRandomValues(new Uint8Array(12)),p="";for(var i=0;i<12;i++)p+=c[a[i]%c.length];$("ac_p").value=p;msg("Password generated. Copy it before you press Give access.")};
  ad.onclick=function(){var n=$("ac_n").value.trim(),p=$("ac_p").value;if(!n){msg("Enter the person's name.",1);return}if(p.length<8){msg("Password must be 8 or more characters.",1);return}
   var ak;try{ak=sessionStorage.getItem("ie_ak")}catch(e){}if(!ak){msg("Please log out and log in as owner again, then retry.",1);return}
   if(!window.crypto||!crypto.subtle){msg("This browser cannot do it here. Open the site over https.",1);return}
   var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),it=200000;ad.disabled=true;
   crypto.subtle.importKey("raw",new TextEncoder().encode(p),"PBKDF2",false,["deriveKey"]).then(function(km){return crypto.subtle.deriveKey({name:"PBKDF2",salt:salt,iterations:it,hash:"SHA-256"},km,{name:"AES-GCM",length:256},false,["encrypt"])})
   .then(function(k){return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},k,b2u(ak))}).then(function(ct){var l=accList();
    l.push({id:"g"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),n:n,d:Date.now(),it:it,s:u2b(salt),iv:u2b(iv),ct:u2b(ct)});
    if(!lset("ie_access",JSON.stringify(l)))throw 0;draw();msg('Access given to '+n+'. Now download the updated index.html and upload it.')})
   .catch(function(){ad.disabled=false;msg("Could not save access.",1)})};
  [].forEach.call(pan.querySelectorAll("[data-rv]"),function(b){b.onclick=function(){var id=b.getAttribute("data-rv");if(!confirm("Remove this person's access?"))return;lset("ie_access",JSON.stringify(accList().filter(function(a){return a.id!==id})));draw();msg("Access removed. Download index.html and upload it to apply this for everyone.")}})}
 /* ---- banner ---- */
 function bnGet(){try{var o=JSON.parse(lget("ie_banner")||"null");return o&&typeof o==="object"?o:{}}catch(e){return{}}}
 function bnPut(o){var ok=lset("ie_banner",JSON.stringify(o));if(window.ieBannerRender)window.ieBannerRender();return ok}
 function formB(){return formB0()+formBS()}
 function formB0(){return'<div class="tpc"><h4>Website banner</h4><p class="tpn" style="margin-bottom:10px">The big banner at the top of the home page. Upload a landscape image (best about 1920 x 730) or leave it empty to use the default Indian Elite banner with your own text.</p><div class="bnp" id="bn_pv"></div>'+
  '<div class="tpa"><label class="btn sm" style="cursor:pointer">Upload banner image<input id="bn_f" type="file" accept="image/*" hidden></label><button class="btn o sm" id="bn_rm" type="button">Remove image</button></div>'+
  '<div class="tpg" style="margin-top:16px">'+F(0,"Banner click link (optional)",I("bn_l","https://...",300),"f2")+F(0,"Small text (default banner)",I("bn_s","Free Fire esports · India",60),"")+F(0,"Main title (default banner)",I("bn_t","INDIAN ELITE",40),"")+F(0,"Tagline (default banner)",I("bn_g","#BornToDominate",60),"f2")+'</div>'+
  '<div class="tpa"><button class="btn sm" id="bn_sv" type="button">Save banner</button><button class="btn o sm" id="bn_rs" type="button">Reset to default</button></div><div class="tpm" id="tpm" role="status"></div></div>'}
 function bnPrev(){var b=bnGet(),p=$("bn_pv");if(!p)return;p.innerHTML=b.img?'<img loading="lazy" decoding="async" alt="" src="'+esc(b.img)+'">':'<div class="bnd"><small>'+esc(b.s||"Free Fire esports · India")+'</small><b>'+esc(b.t||"INDIAN ELITE")+'</b><span>'+esc(b.g||"#BornToDominate")+'</span></div>'}
 function bnShrink(file,cb){var r=new FileReader();r.onerror=function(){cb(null)};r.onload=function(){var im=new Image();im.onerror=function(){cb(null)};im.onload=function(){
   function mk(w,q){var s=Math.min(1,w/im.width),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);var x=c.getContext("2d");x.fillStyle="#09090b";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return ieEnc(c,q)}
   var d=mk(1920,.85);if(d.length>1800000)d=mk(1600,.72);if(d.length>1800000)d=mk(1280,.65);cb(d)};im.src=r.result};r.readAsDataURL(file)}
 function bindB(){bindBS();var b=bnGet();if(!$("bn_f"))return;$("bn_l").value=b.link||"";$("bn_s").value=b.s||"";$("bn_t").value=b.t||"";$("bn_g").value=b.g||"";bnPrev();
  $("bn_f").onchange=function(){var f=this.files[0];if(!f)return;msg("Processing image...");bnShrink(f,function(d){if(!d){msg("That image could not be read.",1);return}var o=bnGet();o.img=d;var ok=bnPut(o);bnPrev();msg(ok?"Banner image applied. Then download index.html (bottom-right button) so visitors see it.":"Applied for now, but this browser has no space left to save it. Try a smaller image.",!ok)})};
  $("bn_rm").onclick=function(){var o=bnGet();delete o.img;bnPut(o);bnPrev();msg("Image removed.")};
  $("bn_sv").onclick=function(){var l=$("bn_l").value.trim();if(l&&!/^(https?:\/\/|#|mailto:)/i.test(l)){msg("Link should start with https://",1);return}var o=bnGet();o.link=l;o.s=$("bn_s").value.trim();o.t=$("bn_t").value.trim();o.g=$("bn_g").value.trim();var ok=bnPut(o);bnPrev();msg(ok?"Banner saved. Then download index.html (bottom-right button) so visitors see it.":"Applied for now, but this browser blocked saving.",!ok)};
  $("bn_rs").onclick=function(){if(!confirm("Reset the banner to the default?"))return;try{localStorage.removeItem("ie_banner")}catch(e){}if(window.ieBannerRender)window.ieBannerRender();draw();msg("Banner reset to default.")}}
  function formE(){return formE0()+formX()}
 function formE0(){var E=window.ieEd,q=E?E.squads():[];return'<div class="tpc"><h4>Edit the website</h4><p class="tpn" style="margin-bottom:10px">Everything on the public pages can be edited from here. Turn on <b>edit mode</b>, then click any text on the website and type. Squads (including the upcoming rosters) have their own editor with name, role, description and slot type for every player.</p><div class="tpa"><button class="btn sm" id="ed_on" type="button">Turn on edit mode</button><button class="btn o sm" id="ed_rt" type="button">Reset all text edits</button></div><div class="tpm" id="tpm" role="status"></div></div>'+
  '<div class="tpc"><h4>Squads &amp; rosters</h4><div class="tpl">'+q.map(function(x){return'<div class="tpr"><div><b>Squad '+esc(x.n)+'</b><small>'+esc(x.pill)+' · '+esc(x.cnt)+'</small>'+(x.mem?'<small>'+esc(x.mem)+'</small>':"")+'</div><div class="tpa"><button class="btn sm" type="button" data-sqa="'+esc(x.id)+'">＋ Add member</button><button class="btn o sm" type="button" data-sq="'+esc(x.id)+'">Edit</button></div></div>'}).join("")+'</div><p class="tpn" style="margin:12px 0 0">After editing, open <b>Share &amp; download</b> and download <b>site-data.json</b> so every visitor sees the changes.</p></div>'+
  '<div class="tpc"><h4>Staff &amp; partners</h4><p class="tpn" style="margin:0 0 10px">Add, edit or remove Coach, Manager, Caster, Partner, Crew or any title of your own. Mark a position Open (shows Apply) or Filled (shows the person, photo and description).</p><div class="tpa"><button class="btn o sm" type="button" id="ed_st">Edit staff &amp; partners</button></div></div>'+
  '<div class="tpc"><h4>Roles</h4><p class="tpn" style="margin:0 0 10px">Add custom squad roles, rename them or change role descriptions.</p><div class="tpa"><button class="btn o sm" type="button" id="ed_rl">Open role editor</button></div></div>'+
  '<div class="tpc"><h4>Other things you can edit</h4><p class="tpn" style="margin:0">Tournaments (Upcoming, Live, Completed), Streams, Merch, Banner and Links each have their own tab above. Players and founders have an Edit button on their profile in the Players section. Theme, kit names, home numbers, and ticker are in the cards below.</p></div>'}
  function bindE(){bindX();var E=window.ieEd;if(!E||!$("ed_on"))return;$("ed_on").onclick=function(){E.start();location.hash="#a";var b=$("lo");try{b.click()}catch(e){}};
   $("ed_st")&&($("ed_st").onclick=function(){try{$("lo").click()}catch(e){}setTimeout(function(){window.ieStaff&&ieStaff.open()},60)});
   $("ed_rl")&&($("ed_rl").onclick=function(){try{$("lo").click()}catch(e){}setTimeout(E.roles,60)});
   $("ed_rt").onclick=function(){if(!confirm("Remove all text edits and go back to the original wording?"))return;E.resetText();msg("Text edits removed. Reloading...");setTimeout(function(){location.reload()},500)};
   [].forEach.call(pan.querySelectorAll("[data-sq]"),function(b){b.onclick=function(){try{$("lo").click()}catch(e){}setTimeout(function(){E.edit(b.dataset.sq)},60)}});
   [].forEach.call(pan.querySelectorAll("[data-sqa]"),function(b){b.onclick=function(){try{$("lo").click()}catch(e){}setTimeout(function(){E.add(b.dataset.sqa)},60)}})}
  function formR(){var R=window.ieR,l=R?R.all():[];return'<div class="tpc"><h4>Custom squad roles</h4><p class="tpn" style="margin-bottom:10px">Add your own roles (Scout, Analyst, Substitute and so on). They show up in the squad editor, the player form, the role cards and the Join tryouts form. Use <b>Edit roles</b> to rename, change descriptions or delete.</p>'+F("","Role name",I("rl_n","e.g. Scout",24))+F("","Description (optional)",I("rl_d","What this role does",160))+'<div class="tpa" style="margin-top:10px"><button class="btn sm" id="rl_add" type="button">Add role</button><button class="btn o sm" id="rl_ed" type="button">Edit roles</button></div><div class="tpm" id="tpm" role="status"></div></div>'+
  '<div class="tpc"><h4>All squad roles</h4><div class="tpl">'+l.map(function(n){return'<div class="tpr"><div><b>'+esc(n)+'</b><small>'+(R.isBuiltin(n)?"Built-in":"Custom")+' · '+esc(R.desc(n))+'</small></div></div>'}).join("")+'</div></div>'}
  function bindR(){var R=window.ieR,E=window.ieEd;if(!R||!$("rl_add"))return;$("rl_add").onclick=function(){var n=$("rl_n").value.trim();if(!n){msg("Type a role name first.",1);return}var a=R.add(n,$("rl_d").value);if(a&&$("rl_d").value.trim())R.setDesc(a,$("rl_d").value);draw();msg('Role "'+a+'" is ready to use. Now press Download index.html and upload it.')};
   $("rl_ed").onclick=function(){try{$("lo").click()}catch(e){}setTimeout(function(){E&&E.roles()},60)}}

 /* ---- v8: themes, kit names, home numbers, ticker ---- */
 function xj(k){try{var o=JSON.parse(lget(k)||"{}");return o&&typeof o==="object"?o:{}}catch(e){return{}}}
 function xm(i,m,bad){var e=$(i);if(e){e.style.color=bad?"#e62429":"";e.textContent=m}}
 function THS(){return'<option value="auto">Auto (follows the device)</option><option value="dark">Elite Dark</option><option value="light">Tricolour Light</option><option value="neon">Neon Night</option>'}

 /* ---- v9: multi banner slides ---- */
 function bsGet(){try{var a=JSON.parse(lget("ie_pl_banners")||"[]");return Array.isArray(a)?a:[]}catch(e){return[]}}
 function bsPut(a){var ok=lset("ie_pl_banners",JSON.stringify(a));if(window.ieBannerRender)window.ieBannerRender();return ok}
 function bsShrink(file,cb){var r=new FileReader();r.onerror=function(){cb(null)};r.onload=function(){var im=new Image();im.onerror=function(){cb(null)};im.onload=function(){
   function mk(w,q){var k=Math.min(1,w/im.width),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);var x=c.getContext("2d");x.fillStyle="#09090b";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return ieEnc(c,q)}
   var d=mk(1600,.74);if(d.length>650000)d=mk(1280,.64);if(d.length>650000)d=mk(1024,.55);cb(d)};im.src=r.result};r.readAsDataURL(file)}
 function formBS(){var a=bsGet(),iv=lget("ie_pl_bnint")||"5";
  return'<div class="tpc"><h4>Banner slides (multi banner)</h4><p class="tpn" style="margin-bottom:10px">Add two or more banners and the home page shows them as an automatic slideshow with arrows and dots. With one slide it shows just that banner. With none, the single banner above is used. Images are shrunk to keep the site light.</p><div class="tpl" id="bs_l">'+
  (a.length?a.map(function(x,i){return'<div class="tpr" data-i="'+i+'" style="align-items:flex-start;flex-wrap:wrap;gap:12px"><div style="width:170px;aspect-ratio:21/8;overflow:hidden;background:#09090b;display:grid;place-items:center;color:#fff;font:700 12px var(--bf);text-align:center;flex:none">'+(x.img?'<img loading="lazy" decoding="async" alt="" src="'+esc(x.img)+'" style="width:100%;height:100%;object-fit:cover">':esc(x.t||"Text slide"))+'</div>'+
   '<div class="tpg" style="flex:1;min-width:240px">'+F(0,"Title",'<input data-bf="t" maxlength="60" value="'+esc(x.t||"")+'">',"")+F(0,"Tagline",'<input data-bf="g" maxlength="80" value="'+esc(x.g||"")+'">',"")+(x.img?"":F(0,"Small text",'<input data-bf="s" maxlength="60" value="'+esc(x.s||"")+'">',""))+F(0,"Click link (optional)",'<input data-bf="link" maxlength="300" placeholder="https://..." value="'+esc(x.link||"")+'">',x.img?"f2":"")+'</div>'+
   '<div class="tpa" style="flex-direction:column;align-items:stretch"><button class="btn o sm" type="button" data-bm="up"'+(i?"":" disabled")+'>↑ Up</button><button class="btn o sm" type="button" data-bm="down"'+(i<a.length-1?"":" disabled")+'>↓ Down</button><button class="btn o sm" type="button" data-bm="rm">Remove</button></div></div>'}).join(""):'<p class="tpn" style="margin:0">No slides yet.</p>')+
  '</div><div class="tpa" style="margin-top:12px"><label class="btn sm" style="cursor:pointer">+ Add image slide<input id="bs_f" type="file" accept="image/*" multiple hidden></label><button class="btn o sm" id="bs_t" type="button">+ Add text slide</button></div><div class="tpg" style="margin-top:14px">'+F(0,"Seconds per slide",'<select id="bs_i">'+[3,5,8,12].map(function(n){return'<option value="'+n+'"'+(String(n)===iv?" selected":"")+'>'+n+' seconds</option>'}).join("")+'</select>',"")+'</div><div class="tpm" id="bsm" role="status"></div></div>'}
 function bindBS(){if(!$("bs_f"))return;
  function save(a,m){var ok=bsPut(a);xm("bsm",ok?(m||"Saved. Download index.html so visitors see it."):"Applied for now, but this browser has no space left. Remove a slide or use a smaller image.",!ok)}
  $("bs_f").onchange=function(){var fs=[].slice.call(this.files);if(!fs.length)return;xm("bsm","Processing images...");var a=bsGet(),n=0;
   (function nx(){var f=fs.shift();if(!f){save(a,"Added "+n+" slide(s). Download index.html so visitors see them.");draw();return}bsShrink(f,function(d){if(d){a.push({img:d,t:"",g:"",link:""});n++}nx()})})()};
  $("bs_t").onclick=function(){var a=bsGet();a.push({s:"Free Fire esports · India",t:"NEW SLIDE",g:"#BornToDominate",link:""});save(a,"Text slide added. Edit its words below.");draw()};
  $("bs_i").onchange=function(){lset("ie_pl_bnint",this.value);if(window.ieBannerRender)window.ieBannerRender();xm("bsm","Speed saved.")};
  [].forEach.call(pan.querySelectorAll("[data-bf]"),function(i){i.onchange=function(){var a=bsGet(),r=i.closest("[data-i]"),x=a[+r.dataset.i];if(!x)return;var v=i.value.trim();if(i.dataset.bf==="link"&&v&&!/^(https?:\/\/|#|mailto:)/i.test(v)){xm("bsm","Link should start with https://",1);return}x[i.dataset.bf]=v;save(a)}});
  [].forEach.call(pan.querySelectorAll("[data-bm]"),function(b){b.onclick=function(){var a=bsGet(),i=+b.closest("[data-i]").dataset.i,m=b.dataset.bm;if(m==="rm"){if(!confirm("Remove this slide?"))return;a.splice(i,1)}else{var j=m==="up"?i-1:i+1;if(j<0||j>=a.length)return;var t=a[i];a[i]=a[j];a[j]=t}save(a);draw()}})}
 function formX(){return'<div class="tpc"><h4>Website theme</h4><p class="tpn" style="margin-bottom:10px">Visitors and admin can both switch theme from the 🎨 button in the top bar. Pick the theme every <b>new</b> visitor sees first. Visitors who already picked their own keep it.</p><div class="tpg">'+F(0,"Default theme for visitors",'<select id="x_th">'+THS()+'</select>',"f2")+'</div><div class="tpa"><button class="btn sm" id="x_ths" type="button">Save default theme</button></div><div class="tpm" id="xm1" role="status"></div></div>'+
  '<div class="tpc"><h4>Jersey names</h4><p class="tpn" style="margin-bottom:10px">Names shown on the Kit section. The black jersey is called <b>Second Jersey</b>.</p><div class="tpg">'+F(0,"First jersey button",I("x_wl","",30),"")+F(0,"First jersey full name",I("x_wn","",40),"")+F(0,"First jersey tag",I("x_wp","",30),"f2")+F(0,"Second jersey button",I("x_bl","",30),"")+F(0,"Second jersey full name",I("x_bn","",40),"")+F(0,"Second jersey tag",I("x_bp","",30),"f2")+'</div><div class="tpa"><button class="btn sm" id="x_ks" type="button">Save jersey names</button><button class="btn o sm" id="x_kr" type="button">Reset</button></div><div class="tpm" id="xm2" role="status"></div></div>'+
  '<div class="tpc"><h4>Home numbers &amp; ticker</h4><p class="tpn" style="margin-bottom:10px">The counters in the hero and the scrolling ticker. Their labels can be edited in edit mode.</p><div class="tpg">'+F(0,"Founders",I("x_nf","3",4,"number"),"")+F(0,"Squads",I("x_ns","3",4,"number"),"")+F(0,"Players announced",I("x_np","3",4,"number"),"")+F(0,"Prize pool (₹)",I("x_nz","2000",9,"number"),"")+F(0,"Ticker words (separate with | )",I("x_tk","Indian Elite | Born to dominate | Free Fire",300),"f2")+'</div><div class="tpa"><button class="btn sm" id="x_ns2" type="button">Save numbers &amp; ticker</button><button class="btn o sm" id="x_nr" type="button">Reset</button></div><div class="tpm" id="xm3" role="status"></div></div>'}
 function bindX(){if(!$("x_th"))return;
  $("x_th").value=lget("ie_pl_theme")||"auto";
  $("x_ths").onclick=function(){var v=$("x_th").value;lset("ie_pl_theme",v);if(window.ieTheme)window.ieTheme.set(v,true);xm("xm1","Default theme saved. Download index.html and upload it so every visitor gets it.")};
  var k=xj("ie_pl_kit"),w=k.w||{},b=k.b||{};$("x_wl").value=w.l||"White · Players";$("x_wn").value=w.n||"White (Players)";$("x_wp").value=w.p||"For players";$("x_bl").value=b.l||"Second Jersey · Black";$("x_bn").value=b.n||"Second Jersey (Black)";$("x_bp").value=b.p||"Second Jersey";
  $("x_ks").onclick=function(){var o={w:{l:$("x_wl").value.trim(),n:$("x_wn").value.trim(),p:$("x_wp").value.trim()},b:{l:$("x_bl").value.trim(),n:$("x_bn").value.trim(),p:$("x_bp").value.trim()}};var ok=lset("ie_pl_kit",JSON.stringify(o));if(window.ieKitApply)window.ieKitApply();xm("xm2",ok?"Jersey names saved. Download index.html and upload it so visitors see them.":"Shown for now, but this browser blocked saving.",!ok)};
  $("x_kr").onclick=function(){try{localStorage.removeItem("ie_pl_kit")}catch(e){}xm("xm2","Reset. Reloading...");setTimeout(function(){location.reload()},400)};
  var st=xj("ie_pl_stats");$("x_nf").value=st.f==null?"":st.f;$("x_ns").value=st.s==null?"":st.s;$("x_np").value=st.p==null?"":st.p;$("x_nz").value=st.z==null?"":st.z;$("x_tk").value=lget("ie_pl_ticker")||"Indian Elite | Born to dominate | Free Fire";
  $("x_ns2").onclick=function(){var o={f:$("x_nf").value,s:$("x_ns").value,p:$("x_np").value,z:$("x_nz").value};lset("ie_pl_stats",JSON.stringify(o));var ok=lset("ie_pl_ticker",$("x_tk").value.trim());if(window.ieApplyStats)window.ieApplyStats();if(window.ieApplyTicker)window.ieApplyTicker();xm("xm3",ok?"Saved. Download index.html and upload it so visitors see it.":"Shown for now, but this browser blocked saving.",!ok)};
  $("x_nr").onclick=function(){try{localStorage.removeItem("ie_pl_stats");localStorage.removeItem("ie_pl_ticker")}catch(e){}xm("xm3","Reset. Reloading...");setTimeout(function(){location.reload()},400)};
}
  function draw(){var h='<h3>Site manager</h3>'+roleNote()+'<p class="tpn">Admin only. Banner, site text, roles and access. When you are signed in through Elite HQ, every save goes live for all visitors.</p><div class="tpt">'+[["t","Tournaments"],["s","Streams"],["m","Merch"],["b","Banner"],["e","Edit site"],["r","Roles"],["p","Share &amp; download"],["l","Links &amp; backup"]].concat(isOwner()?[["a","Access"]]:[]).map(function(x){return'<button type="button" data-u="'+x[0]+'" class="'+(sub===x[0]?"on":"")+'">'+x[1]+'</button>'}).join("")+'</div>';
  if(sub==="a"&&!isOwner())sub="b";h+=sub==="t"?formT():sub==="s"?formS():sub==="m"?formM():sub==="b"?formB():sub==="e"?formE():sub==="r"?formR():sub==="a"?formA():sub==="p"?formP():formL();pan.innerHTML=h;
  [].forEach.call(pan.querySelectorAll(".tpt button"),function(b){b.onclick=function(){sub=b.dataset.u;draw()}});
  if(sub==="t")bindT();else if(sub==="s")bindS();else if(sub==="m")bindM();else if(sub==="b")bindB();else if(sub==="e")bindE();else if(sub==="r")bindR();else if(sub==="a")bindA();else if(sub==="p")bindShare();else bindL()}
 function formP(){return'<div class="tpc"><h4>Share with visitors</h4><p class="tpn" style="margin-bottom:10px">Your edits are saved in this browser first. After editing, press <b>Download index.html</b> (a button also pops up at the bottom-right when you have unsaved changes), then upload that file to your hosting to replace the old one. Visitors then get your tournaments, streams, links, shop, players, photos and map images. Repeat after every change you want everyone to see.</p><div class="tpa"><button class="btn sm" id="tp_pub" type="button">Download index.html</button><button class="btn o sm" id="tp_dj" type="button">Download site-data.json</button><button class="btn o sm" id="tp_shr" type="button">Share site link</button><label class="btn o sm" style="cursor:pointer">Load site-data.json<input id="tp_imf" type="file" accept=".json,application/json" hidden></label></div><div class="tpm" id="tpm" role="status"></div></div>'}
 /* --- tournaments --- */
 function formT(){return'<div class="tpc"><h4 id="tph">New tournament</h4><div class="tpg">'+F(0,"Tournament name *",I("tp_n","e.g. Winter Showdown",60),"f2")+F(0,"Status",'<select id="tp_s">'+OPT+'</select>')+F(0,"Game",I("tp_g","",40))+F(0,"Date (text)",I("tp_d","e.g. 20 Dec 2026",40))+F(0,"Start time (countdown)",I("tp_st","",0,"datetime-local"))+F(0,"Prize pool",I("tp_pz","₹5,000",30))+F(0,"Entry",I("tp_en","Free",30))+F(0,"Stage",I("tp_sg","League Stage",30))+F(0,"Result (for past)",I("tp_r","Winner: ...",80))+F(0,"Winner (team name)",I("tp_w","Winning team",60))+F(0,"Runner-up (optional)",I("tp_ru","Runner-up team",60))+F(0,"Stream link (YouTube or Kick, optional)",I("tp_y","https://www.youtube.com/watch?v=... or https://kick.com/channel"),"f2")+F(0,"Description",'<textarea id="tp_t" maxlength="400"></textarea>',"f2")+F(0,"Stages (one per line: Name - details)",'<textarea id="tp_stg" maxlength="700" placeholder="Registration - open till 5 PM&#10;Qualifiers - 64 teams&#10;Semi-finals&#10;Grand Finals"></textarea>',"f2")+F(0,"Poster image (optional)",'<input id="tp_f" type="file" accept="image/*">',"f2")+'</div><div id="tpimg"></div><div class="tpa"><button class="btn" id="tp_save" type="button">Save tournament</button><button class="btn o" id="tp_new" type="button">Clear form</button></div><div class="tpm" id="tpm" role="status"></div></div><div class="tpc"><h4>Your tournaments ('+T.length+')</h4><div class="tpl" id="tpl"></div></div>'}
 function rows(A,L,id){L.innerHTML=A.length?"":'<small style="color:var(--mut)">Nothing here yet.</small>';A.forEach(function(t){var r=document.createElement("div");r.className="tpr";r.innerHTML='<div><b>'+esc(t.n)+'</b><small>'+SL[t.s]+(t.d?" · "+esc(t.d):"")+((t.url||t.yt)?" · "+(parse(t.url||t.yt)||{p:"video"}).p:"")+'</small></div><div class="tpa"><button class="btn o sm" type="button" data-e="'+esc(t.id)+'">Edit</button><button class="btn o sm" type="button" data-x="'+esc(t.id)+'">Delete</button></div>';L.appendChild(r)})}
 function bindT(){rows(T,$("tpl"));$("tpl").onclick=function(e){var be=e.target.closest("[data-e]"),bx=e.target.closest("[data-x]");if(be)fillT(be.dataset.e);if(bx)delT(bx.dataset.x)};
  $("tp_f").onchange=pick;$("tp_save").onclick=saveT;$("tp_new").onclick=function(){eT=null;img="";draw()};if(eT)fillT(eT,1);else ps()}
 function ps(){var p=$("tpimg");if(!p)return;p.innerHTML=img?'<img loading="lazy" decoding="async" class="tpp" src="'+esc(img)+'" alt="Poster preview"><button class="btn o sm" type="button" id="tp_ri" style="margin-top:8px">Remove poster</button>':"";var r=$("tp_ri");if(r)r.onclick=function(){img="";ps()}}
 function pick(){var f=this.files&&this.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){var im=new Image();im.onload=function(){var w=Math.min(900,im.width),k=w/im.width,c=document.createElement("canvas");c.width=w;c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);img=ieEnc(c,.78);ps()};im.onerror=function(){msg("Could not read that image.",1)};im.src=rd.result};rd.readAsDataURL(f)}
 function fillT(id,keep){var t=T.filter(function(x){return x.id===id})[0];if(!t)return;eT=id;img=t.img||"";var m={tp_n:t.n,tp_s:t.s,tp_g:t.g,tp_d:t.d,tp_st:(t.start||"").slice(0,16),tp_pz:t.pz,tp_en:t.en,tp_sg:t.st,tp_r:t.res,tp_w:t.w,tp_ru:t.ru,tp_stg:t.stg,tp_y:t.yt,tp_t:t.t};
  Object.keys(m).forEach(function(k){$(k).value=m[k]||""});$("tph").textContent="Edit: "+t.n;ps();if(!keep)$("tph").scrollIntoView({behavior:"smooth",block:"start"})}
 function saveT(){var n=$("tp_n").value.trim();if(!n){msg("Please enter a tournament name.",1);return}var y=$("tp_y").value.trim();if(y&&!embedUrl(y)){msg("That link is not recognised. Paste a YouTube or Kick link.",1);return}
  var st=$("tp_st").value,o={id:eT||"t"+Date.now().toString(36),s:($("tp_w").value.trim()&&$("tp_s").value!=="past"?"past":$("tp_s").value),n:n,g:$("tp_g").value.trim(),d:$("tp_d").value.trim(),start:st?st+":00+05:30":"",pz:$("tp_pz").value.trim(),en:$("tp_en").value.trim(),st:$("tp_sg").value.trim(),res:$("tp_r").value.trim(),w:$("tp_w").value.trim(),ru:$("tp_ru").value.trim(),stg:$("tp_stg").value.trim(),yt:y,t:$("tp_t").value.trim(),img:img};
  var i=T.map(function(x){return x.id}).indexOf(o.id);if(i>-1)T[i]=o;else T.unshift(o);var ok=pT();eT=null;img="";curT=o.s;renderAll();draw();msg(ok?"Saved. It is now under "+SL[o.s]+" on the Tournaments page.":"Shown for now, but this browser blocked saving (poster too large?). Try a smaller image.",!ok)}
 function delT(id){var t=T.filter(function(x){return x.id===id})[0];if(!t||!confirm("Delete \""+t.n+"\"?"))return;T=T.filter(function(x){return x.id!==id});pT();if(eT===id){eT=null;img=""}renderAll();draw();msg("Deleted.")}
 /* --- streams --- */
 function formS(){return'<div class="tpc"><h4 id="tph">New stream</h4><div class="tpg">'+F(0,"Stream title *",I("sp_n","e.g. Diwali Warzone Finals",70),"f2")+F(0,"Status",'<select id="sp_s">'+OPT.replace("Past (completed)","Past (replay)")+'</select>')+F(0,"Event / tournament (optional)",I("sp_tn","",60))+F(0,"YouTube or Kick link *",I("sp_u","https://kick.com/yourchannel or https://youtube.com/watch?v=..."),"f2")+F(0,"Date (text)",I("sp_d","e.g. 20 Dec, 6 PM",40))+F(0,"Start time (countdown)",I("sp_st","",0,"datetime-local"))+'</div><div class="tpa"><button class="btn" id="sp_save" type="button">Save stream</button><button class="btn o" id="sp_new" type="button">Clear form</button></div><div class="tpm" id="tpm" role="status"></div></div><div class="tpc"><h4>Your streams ('+S.length+')</h4><div class="tpl" id="tpl"></div></div>'}
 function bindS(){rows(S,$("tpl"));$("tpl").onclick=function(e){var be=e.target.closest("[data-e]"),bx=e.target.closest("[data-x]");if(be)fillS(be.dataset.e);if(bx)delS(bx.dataset.x)};$("sp_save").onclick=saveS;$("sp_new").onclick=function(){eS=null;draw()};if(eS)fillS(eS,1)}
 function fillS(id,keep){var t=S.filter(function(x){return x.id===id})[0];if(!t)return;eS=id;var m={sp_n:t.n,sp_s:t.s,sp_tn:t.tn,sp_u:t.url,sp_d:t.d,sp_st:(t.start||"").slice(0,16)};Object.keys(m).forEach(function(k){$(k).value=m[k]||""});$("tph").textContent="Edit: "+t.n;if(!keep)$("tph").scrollIntoView({behavior:"smooth",block:"start"})}
 function saveS(){var n=$("sp_n").value.trim(),u=$("sp_u").value.trim();if(!n){msg("Please enter a stream title.",1);return}if(!embedUrl(u)){msg("Paste a valid YouTube or Kick link (a channel link works for Kick).",1);return}
  var st=$("sp_st").value,o={id:eS||"s"+Date.now().toString(36),s:$("sp_s").value,n:n,tn:$("sp_tn").value.trim(),url:u,d:$("sp_d").value.trim(),start:st?st+":00+05:30":""};
  var i=S.map(function(x){return x.id}).indexOf(o.id);if(i>-1)S[i]=o;else S.unshift(o);var ok=pS();eS=null;curL=o.s;renderAll();draw();msg(ok?"Saved. It is now under "+SL[o.s]+" on the Live page.":"Shown for now, but this browser blocked saving.",!ok)}
 function delS(id){var t=S.filter(function(x){return x.id===id})[0];if(!t||!confirm("Delete \""+t.n+"\"?"))return;S=S.filter(function(x){return x.id!==id});pS();if(eS===id)eS=null;renderAll();draw();msg("Deleted.")}
 /* --- merch (photos + details, admin only) --- */
 var eM=null,mph="";
 function mget(){try{var o=JSON.parse(lget("ie_merch")||"{}");if(!o||typeof o!=="object")o={};o.items=o.items||{};o.custom=o.custom||[];return o}catch(e){return{items:{},custom:[]}}}
 function mput(o){var ok=lset("ie_merch",JSON.stringify(o));if(window.ieShop)window.ieShop.reload();return ok}
 function mall(){var o=mget(),base=(window.ieShop&&window.ieShop.base)||[];return base.map(function(b){return{b:b,x:o.items[b.id]||{},id:b.id,cu:0}}).concat(o.custom.map(function(x){return{b:null,x:x,id:x.id,cu:1}}))}
 var MS={soon:"Coming soon",sale:"On sale"},MC={apparel:"Apparel",gear:"Gaming gear",accessories:"Accessories"};
 function mval(r){var b=r.b||{},x=r.x||{};return{n:x.n||b.n||"",c:x.c||b.c||"accessories",p:(x.p!=null&&x.p!=="")?x.p:(b.p||""),d:x.d!=null&&x.d!==""?x.d:(b.d||""),st:x.st||"soon",ph:x.ph||"",hide:!!x.hide,
  ot:x.ot||(b.o?(b.o.t?"t":"l"):"n"),ol:x.ol||(b.o&&b.o.l)||"",ov:x.ov!=null?x.ov:((b.o&&b.o.v)?b.o.v.join(", "):"")}}
 function formM(){
  if(eM===null){var h='<div class="tpc"><h4>Merch items ('+mall().length+')</h4><p class="tpn" style="margin-bottom:12px">Every item shows as <b>Coming soon</b> to visitors until you set it to <b>On sale</b>. Upload a photo and edit the details for each one. The official jersey is managed in the Kit section.</p><div class="tpl" id="mtl"></div><div class="tpa"><button class="btn" id="m_add" type="button">+ Add new item</button></div><div class="tpm" id="tpm" role="status"></div></div>';return h}
  return'<div class="tpc"><h4 id="tph">Edit item</h4><div class="tpg">'+F(0,"Item name *",I("m_n","",50),"f2")+F(0,"Category",'<select id="m_c"><option value="apparel">Apparel</option><option value="gear">Gaming gear</option><option value="accessories">Accessories</option></select>')+F(0,"Price (₹)",I("m_p","499",8,"number"))+F(0,"Status",'<select id="m_st"><option value="soon">Coming soon</option><option value="sale">On sale (can be ordered)</option></select>')+F(0,"Visibility",'<select id="m_h"><option value="0">Show in store</option><option value="1">Hide from store</option></select>')+F(0,"Description",'<textarea id="m_d" maxlength="220"></textarea>',"f2")+F(0,"Option type",'<select id="m_ot"><option value="n">No options</option><option value="l">Pick from a list (sizes etc.)</option><option value="t">Customer types it (phone model etc.)</option></select>')+F(0,"Option label",I("m_ol","Size",20))+F(0,"Option list (comma separated)",I("m_ov","S, M, L, XL"),"f2")+F(0,"Photo",'<input id="m_f" type="file" accept="image/*">',"f2")+'</div><div id="mimg"></div><div class="tpa"><button class="btn" id="m_save" type="button">Save item</button><button class="btn o" id="m_back" type="button">Back to list</button><button class="btn o" id="m_reset" type="button">Reset to default</button></div><div class="tpm" id="tpm" role="status"></div></div>'}
 function mps(){var p=$("mimg");if(!p)return;p.innerHTML=mph?'<img loading="lazy" decoding="async" class="tpp" src="'+esc(mph)+'" alt="Photo preview"><button class="btn o sm" type="button" id="m_rp" style="margin-top:8px">Remove photo</button>':"";var r=$("m_rp");if(r)r.onclick=function(){mph="";mps()}}
 function bindM(){
  if(eM===null){var L=$("mtl");L.innerHTML="";mall().forEach(function(r){var v=mval(r),d=document.createElement("div");d.className="tpr";d.innerHTML='<div style="display:flex;gap:12px;align-items:center">'+(v.ph?'<img loading="lazy" decoding="async" src="'+esc(v.ph)+'" alt="" style="width:52px;height:52px;object-fit:cover;border:1px solid var(--ln)">':'<span style="width:52px;height:52px;display:grid;place-items:center;border:1px dashed var(--ln);color:var(--mut);font-size:11px">No photo</span>')+'<div><b>'+esc(v.n)+'</b><small>₹'+esc(v.p)+' · '+MS[v.st]+(v.hide?' · hidden':'')+(r.cu?' · custom':'')+'</small></div></div><div class="tpa"><button class="btn o sm" type="button" data-me="'+esc(r.id)+'">Edit</button>'+(r.cu?'<button class="btn o sm" type="button" data-mx="'+esc(r.id)+'">Delete</button>':'')+'</div>';L.appendChild(d)});
   L.onclick=function(e){var a=e.target.closest("[data-me]"),x=e.target.closest("[data-mx]");if(a){eM=a.dataset.me;draw()}if(x)delM(x.dataset.mx)};
   $("m_add").onclick=function(){var o=mget(),id="m"+Date.now().toString(36);o.custom.push({id:id,n:"New item",c:"accessories",p:0,d:"",st:"soon"});mput(o);eM=id;draw()};return}
  var r=mall().filter(function(x){return x.id===eM})[0];if(!r){eM=null;draw();return}var v=mval(r);mph=v.ph;
  $("tph").textContent="Edit: "+v.n;$("m_n").value=v.n;$("m_c").value=v.c;$("m_p").value=v.p;$("m_st").value=v.st;$("m_h").value=v.hide?"1":"0";$("m_d").value=v.d;$("m_ot").value=v.ot;$("m_ol").value=v.ol;$("m_ov").value=v.ov;mps();
  $("m_f").onchange=function(){var f=this.files&&this.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){var im=new Image();im.onload=function(){var w=Math.min(720,im.width),k=w/im.width,c=document.createElement("canvas");c.width=w;c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);mph=ieEnc(c,.76);mps()};im.onerror=function(){msg("Could not read that image.",1)};im.src=rd.result};rd.readAsDataURL(f)};
  $("m_back").onclick=function(){eM=null;draw()};
  $("m_reset").onclick=function(){var o=mget();if(r.cu){msg("Custom items have no default. Use Delete in the list.",1);return}delete o.items[r.id];mput(o);eM=null;draw()};
  $("m_save").onclick=function(){var n=$("m_n").value.trim();if(!n){msg("Please enter an item name.",1);return}
   var x={n:n,c:$("m_c").value,p:+$("m_p").value||0,d:$("m_d").value.trim(),st:$("m_st").value,hide:$("m_h").value==="1"?1:0,ot:$("m_ot").value,ol:$("m_ol").value.trim(),ov:$("m_ov").value.trim(),ph:mph},o=mget();
   if(r.cu){x.id=r.id;o.custom=o.custom.map(function(c){return c.id===r.id?x:c})}else o.items[r.id]=x;
   var ok=mput(o);msg(ok?"Saved. The store is updated.":"Shown for now, but this browser blocked saving (photo too large?). Try a smaller photo.",!ok)}}
 function delM(id){if(!confirm("Delete this item?"))return;var o=mget();o.custom=o.custom.filter(function(c){return c.id!==id});mput(o);draw();msg("Deleted.")}
 /* --- links + backup --- */
 function formL(){return'<div class="tpc"><h4>Community links</h4><p class="tpn" style="margin-bottom:10px">These power every Discord and Kick button on the site.</p><div class="tpg">'+F(0,"Discord invite link",I("lk_dc","https://discord.gg/yourcode"),"f2")+F(0,"Discord server ID (optional, shows a live member widget)",I("lk_dcw","e.g. 123456789012345678"),"f2")+F(0,"Kick channel link",I("lk_k","https://kick.com/yourchannel"),"f2")+F(0,"YouTube channel link",I("lk_y","https://www.youtube.com/@indianelite_in"),"f2")+'</div><div class="tpa"><button class="btn sm" id="lk_save" type="button">Save links</button></div><div class="tpm" id="tpm" role="status"></div></div>'+
  '<div class="tpc"><h4>Main live stream</h4><p class="tpn" style="margin-bottom:10px">Optional. Forces this stream into the player on the Live page. Leave empty to use the first stream that is set to Live. Accepts a YouTube link, channel ID (UC...) or Kick link.</p><div class="tpg">'+F(0,"Stream link or channel ID",I("tp_l",""),"f2")+'</div><div class="tpa"><button class="btn sm" id="tp_ls" type="button">Save stream</button><button class="btn o sm" id="tp_lc" type="button">Remove</button></div></div>'+
  '<div class="tpc"><h4>Backup</h4><p class="tpn" style="margin-bottom:10px">Data lives in this browser only. Export to keep a copy or move it to another device; import to restore.</p><textarea id="tp_j" placeholder="Exported data appears here. Paste data here to import."></textarea><div class="tpa"><button class="btn o sm" id="tp_ex" type="button">Export</button><button class="btn o sm" id="tp_im" type="button">Import</button></div></div>'}
 function bindShare(){var KS=/^(ie_tourneys|ie_streams|ie_live|ie_links|ie_merch|ie_staff|ie_roles|ie_pl_custom|ie_pl_.+|ie_map_.+|ie_access|ie_banner)$/,pb=$("tp_pub");if(!pb)return;
pb.onclick=function(){window.iePub(msg)};$("tp_dj").onclick=function(){window.ieDlJson();msg("site-data.json downloaded (backup).")};
$("tp_shr").onclick=function(){var u=location.href.split("#")[0];if(navigator.share){navigator.share({title:"Indian Elite",url:u}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){msg("Site link copied.")})}else{prompt("Copy link",u)}};
$("tp_imf").onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var d=JSON.parse(r.result);if(!d||!d.k)throw 0;Object.keys(d.k).forEach(function(n){if(KS.test(n))localStorage.setItem(n,d.k[n])});localStorage.setItem("ie_sd_v","local");msg("Loaded. Reloading...");setTimeout(function(){location.reload()},500)}catch(x){msg("That is not a valid site-data.json",1)}};r.readAsText(f)}}
 function bindL(){$("lk_dc").value=LK.dc||"";$("lk_dcw").value=LK.dcw||"";$("lk_k").value=LK.kick||"";$("lk_y").value=LK.yt||"";$("tp_l").value=lget(LS_L)||"";
  $("lk_save").onclick=function(){var d=$("lk_dc").value.trim(),k=$("lk_k").value.trim(),y=$("lk_y").value.trim(),w=$("lk_dcw").value.replace(/\D/g,"");
   if(d&&!/^https:\/\/(www\.)?(discord\.gg|discord\.com\/invite|discordapp\.com\/invite)\//i.test(d)){msg("Discord invite should look like https://discord.gg/yourcode",1);return}
   if(k&&!/^https:\/\/(www\.)?kick\.com\//i.test(k)){msg("Kick link should look like https://kick.com/yourchannel",1);return}
   if(y&&!/^https:\/\/(www\.)?youtube\.com\//i.test(y)){msg("YouTube link should start with https://www.youtube.com/",1);return}
   LK={dc:d,dcw:w,kick:k,yt:y};var ok=pK();wireLinks();msg(ok?"Links saved. All Discord and Kick buttons are updated.":"Applied for now, but this browser blocked saving.",!ok)};
  $("tp_ls").onclick=function(){var v=$("tp_l").value.trim();if(v&&!embedUrl(v)){msg("That is not a YouTube or Kick link.",1);return}lset(LS_L,v);feat="";renderAll()};
  $("tp_lc").onclick=function(){try{localStorage.removeItem(LS_L)}catch(e){}$("tp_l").value="";feat="";renderAll()};
  $("tp_ex").onclick=function(){$("tp_j").value=JSON.stringify({tournaments:T,streams:S,links:LK,merch:mget(),live:lget(LS_L)||""})};
  $("tp_im").onclick=function(){try{var o=JSON.parse($("tp_j").value);if(!o||!Array.isArray(o.tournaments))throw 0;T=o.tournaments;S=Array.isArray(o.streams)?o.streams:[];LK=(o.links&&typeof o.links==="object")?o.links:{};fixIds();pT();pS();pK();lset(LS_L,o.live||"");if(o.merch){lset("ie_merch",JSON.stringify(o.merch));if(window.ieShop)window.ieShop.reload()}renderAll();draw();msg("Imported.")}catch(x){msg("Could not read that data.",1)}}}
 wireLinks();
})();
/* ---- optional member login ---- */
var g=$("gate");
function openG(e){if(e)e.preventDefault();g.hidden=false;setTimeout(function(){var n=$("gn");if(n)n.focus()},50)}
var ml=$("ml");if(ml)ml.onclick=openG;

addEventListener("keydown",function(e){if(e.key==="Escape"&&!g.hidden)g.hidden=true});
var nl=$("nl");
try{if(!localStorage.getItem("ie_user")){var a=document.createElement("a");a.href="#a";a.className="adm";a.textContent="Member login";a.onclick=openG}}catch(x){}
})();
;
(function(){
/* assign each element type its own entrance animation + stagger */
var MAP=[["main h2.rv","clip"],[".kk.rv","left"],[".lead.rv","blur"],[".tile.rv","flip"],[".fc.rv","zoom"],[".pc.rv","flipy"],[".hw>div.rv","drop"],[".jr>div.rv","left"],[".dvc.rv","skew"],[".ct.rv","right"],[".jw.rv","spin"],[".buy.rv","right"],[".trt.rv","left"],[".cmty.rv","zoom"],[".ft.rv","left"],[".shb.rv","drop"],[".shf.rv","drop"],["form.rv","right"],[".row.rv","drop"],[".stk.rv","blur"],[".jv.rv","drop"]];
MAP.forEach(function(m){var els=document.querySelectorAll(m[0]);[].forEach.call(els,function(el,i){el.dataset.an=m[1];if(!el.style.getPropertyValue("--d")){var idx=0,s=el;while((s=s.previousElementSibling))if(s.matches(m[0]))idx++;el.style.setProperty("--d",(Math.min(idx,6)*.09).toFixed(2)+"s")}})});
/* section top line that draws itself when the section scrolls in */
var secs=[].slice.call(document.querySelectorAll("main section"));
secs.forEach(function(s){var i=document.createElement("i");i.className="sln";i.setAttribute("aria-hidden","true");s.appendChild(i)});
if("IntersectionObserver" in window){var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("sin");so.unobserve(e.target)}})},{threshold:.08});secs.forEach(function(s){so.observe(s)})}else secs.forEach(function(s){s.classList.add("sin")});
/* click ripple on buttons */
document.addEventListener("pointerdown",function(e){var b=e.target.closest&&e.target.closest(".btn,.trt button,#shf button,.sz button,.tpt button");if(!b)return;var r=b.getBoundingClientRect(),s=document.createElement("span");s.className="rpl";s.style.left=(e.clientX-r.left)+"px";s.style.top=(e.clientY-r.top)+"px";b.appendChild(s);setTimeout(function(){s.remove()},700)},{passive:true});
/* cursor spotlight on cards */
var SP=".trc,.shp-c,.fc,.hw>div,.cmty",raf=0,lx=0,ly=0,lt=null;
document.addEventListener("pointermove",function(e){if(e.pointerType!=="mouse")return;var t=e.target.closest&&e.target.closest(SP);if(!t)return;lx=e.clientX;ly=e.clientY;lt=t;if(raf)return;raf=requestAnimationFrame(function(){raf=0;if(!lt)return;var r=lt.getBoundingClientRect();lt.style.setProperty("--px",(lx-r.left)+"px");lt.style.setProperty("--py",(ly-r.top)+"px")})},{passive:true});
document.addEventListener("pointerout",function(e){var t=e.target.closest&&e.target.closest(SP);if(t&&!t.contains(e.relatedTarget)){t.style.removeProperty("--px");t.style.removeProperty("--py")}},{passive:true});
})();
;
(function(){var mb=document.getElementById("mb"),nl=document.getElementById("nl");if(!mb||!nl)return;
function sync(){var o=nl.classList.contains("open");mb.textContent=o?"\u2715":"\u22EE";mb.classList.toggle("x",o);mb.setAttribute("aria-expanded",o?"true":"false")}
new MutationObserver(sync).observe(nl,{attributes:true,attributeFilter:["class"]});
document.addEventListener("click",function(e){if(nl.classList.contains("open")&&!nl.contains(e.target)&&!mb.contains(e.target))nl.classList.remove("open")});
document.addEventListener("keydown",function(e){if(e.key==="Escape")nl.classList.remove("open")});
nl.addEventListener("click",function(e){if(e.target.closest("a"))nl.classList.remove("open")});
sync()})();
;
(function(){
var lg=document.querySelector(".br img");
[].forEach.call(document.querySelectorAll("img[data-logo]"),function(i){if(lg)i.src=lg.src});
function cnt(sel){return document.querySelectorAll(sel).length}
function set(id,n){var e=document.getElementById(id);if(e&&n>0)e.dataset.n=n}
set("n_s",cnt("#r .lu"));set("n_p",cnt("#r .pc:not(.open)"));
var tn=1;try{var a=JSON.parse(localStorage.getItem("ie_tourneys")||"null");if(Array.isArray(a))tn=a.length}catch(e){}set("n_t",tn);
[].forEach.call(document.querySelectorAll(".pl.rv"),function(el,i){el.dataset.an=["drop","flip","zoom","skew"][i%4];el.style.setProperty("--d",(i*.1).toFixed(2)+"s")});
var em=document.querySelector(".emb.rv");if(em)em.dataset.an="spin";
[].forEach.call(document.querySelectorAll(".nums .tile.rv"),function(el,i){el.style.setProperty("--d",(i*.1).toFixed(2)+"s")});
})();
;
(function(){
var $=function(i){return document.getElementById(i)},WA="919064977097",EM="indianelite08@gmail.com";
var SK={
igl:'<circle cx="30" cy="27" r="10"/><path d="M12 58c2-13 10-17 18-17s16 4 18 17"/><path d="M19 27a11 11 0 0 1 22 0"/><rect x="15" y="25" width="5" height="10" rx="2"/><rect x="40" y="25" width="5" height="10" rx="2"/><path d="M43 33q5 6-4 9"/><path class="ac" d="M52 4v20M52 5l10 4-10 6"/>',
rusher:'<circle cx="38" cy="12" r="5"/><path d="M36 18l-6 16"/><path d="M35 22l11 6M34 21l-10 5"/><path d="M30 34l10 10-2 14M30 34l-8 12-10 4"/><path class="ac" d="M4 18h12M2 28h10M6 38h8"/>',
sniper:'<circle cx="32" cy="32" r="18"/><circle cx="32" cy="32" r="4"/><path d="M32 6v14M32 44v14M6 32h14M44 32h14"/><path class="ac" d="M32 25v-2M32 41v-2M25 32h-2M41 32h-2"/>',
support:'<path d="M32 5l20 8v19c0 14-10 22-20 26C22 54 12 46 12 32V13z"/><path class="ac" d="M32 21v22M21 32h22"/>',
flanker:'<rect x="26" y="28" width="12" height="12" rx="2"/><path d="M29 31l6 6m0-6l-6 6"/><path class="ac" d="M8 56C4 24 28 10 52 14"/><path class="ac" d="M45 6l9 8-10 6"/>',
coach:'<rect x="14" y="10" width="36" height="46" rx="4"/><rect x="24" y="5" width="16" height="9" rx="2"/><path d="M21 25l8 8m0-8l-8 8"/><circle cx="42" cy="29" r="4"/><path class="ac" d="M21 47c8-9 16 3 24-6"/><path class="ac" d="M40 37l5 4-6 2"/>',
manager:'<rect x="9" y="14" width="46" height="42" rx="4"/><path d="M9 27h46M20 7v12M44 7v12"/><path class="ac" d="M21 42l8 8 14-15"/>',
caster:'<rect x="24" y="5" width="16" height="30" rx="8"/><path d="M24 17h16M24 25h16"/><path d="M15 28a17 17 0 0 0 34 0"/><path d="M32 45v11M21 57h22"/><path class="ac" d="M8 20q-5 8 0 16M56 20q5 8 0 16"/>',
partner:'<circle cx="23" cy="38" r="14"/><circle cx="41" cy="38" r="14"/><path class="ac" d="M32 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
crew:'<rect x="8" y="27" width="48" height="29" rx="3"/><path d="M8 27l6-14h42l-6 14"/><path d="M22 13l-6 14M34 13l-6 14M46 13l-6 14"/><path class="ac" d="M28 36l12 7-12 7z"/>',
founder:'<path d="M10 46L6 20l16 12 10-20 10 20 16-12-4 26z"/><path d="M10 54h44"/><circle class="ac" cx="32" cy="38" r="3"/>',
custom:'<path d="M32 6l7.5 17 18.5 2-14 12.5 4 18-16-9.5-16 9.5 4-18L6 25l18.5-2z"/><circle class="ac" cx="32" cy="31" r="3.5"/>'};
var DESC={igl:"In-game leader. Calls the drops, rotations and final-zone plays.",rusher:"Opens fights and sets the pace for the squad.",sniper:"Holds long angles and picks off key players.",support:"Keeps the squad alive and backs up every push.",flanker:"Cuts around the enemy and hits from the side.",coach:"Strategy, VOD reviews and practice for every squad.",manager:"Schedules, tournaments and day-to-day team operations.",caster:"Commentary for our matches and community events.",partner:"Brands and creators who back Indian Elite.",crew:"Editors, designers and helpers behind the scenes.",founder:"Started Indian Elite and leads the team."};
var NAME={igl:"IGL",rusher:"Rusher",sniper:"Sniper",support:"Support",flanker:"Flanker",coach:"Coach",manager:"Manager",caster:"Caster",partner:"Partner",crew:"Crew",founder:"Founder"};
function svg(k,cls){var b=(SK[k]||SK.custom||SK.igl).replace(/<(path|circle|rect)/g,'<$1 pathLength="100"');return'<svg class="sk '+(cls||"")+'" viewBox="0 0 64 64" aria-hidden="true">'+b+'</svg>'}
/* hand-drawn wobble filter, defined once */
var d=document.createElement("div");d.style.cssText="position:absolute;width:0;height:0;overflow:hidden";d.setAttribute("aria-hidden","true");d.innerHTML='<svg width="0" height="0"><filter id="skf" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter></svg>';document.body.appendChild(d);
/* staff + founders: sketch instead of a single letter */
[].forEach.call(document.querySelectorAll(".fc"),function(c){var hx=c.querySelector(".hx"),t=c.querySelector("h3"),s=c.querySelector("small");if(!hx||!t)return;var k=(c.classList.contains("sf")?t.textContent:(s?s.textContent:"")).trim().toLowerCase();if(!SK[k])return;hx.innerHTML=svg(k)});
/* player cards: big role sketch instead of the first letter */
[].forEach.call(document.querySelectorAll(".pc"),function(c){var r=c.querySelector(".rl");if(!r)return;var k=r.textContent.trim().toLowerCase();if(!SK[k])return;c.insertAdjacentHTML("afterbegin",svg(k,"rs"))});
window.ieSk=svg;window.ieRoles={NAME:NAME,DESC:DESC};
window.ieRoleGrid=function(){var g=document.getElementById("rolegrid"),R=window.ieRoles;if(!g||!R)return;if(window.ieR)ieR.sync(R);g.innerHTML="";Object.keys(R.NAME).forEach(function(k,i){var c=document.createElement("div");c.className="rkc";c.style.setProperty("--i",i);c.setAttribute("tabindex","0");c.innerHTML='<div class="rkf"><div class="rkk">'+svg(k,"pks")+'<h4>'+R.NAME[k]+'</h4><small>Tap to flip</small></div><div class="rkb"><p>'+R.DESC[k]+'</p><a href="#j" data-role="'+R.NAME[k]+'">Apply as '+R.NAME[k]+'</a></div></div>';c.onclick=function(e){if(e.target.closest("a"))return;c.classList.toggle("flip")};c.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();c.classList.toggle("flip")}};g.appendChild(c)})};
window.ieRoleGrid();if(window.ieRenderPl)window.ieRenderPl();
/* join form: role preview + WhatsApp / email */
var ro=$("ro"),pv=$("rpv"),fm=$("fm");
function upd(){if(!ro||!pv)return;var k=ro.value.trim().toLowerCase();pv.innerHTML='<div class="rpi">'+svg(k)+'</div><div><small>Applying as</small><h4>'+(NAME[k]||ro.value)+'</h4><p>'+(DESC[k]||"")+'</p></div>'}
if(ro&&window.ieR){ieR.fill(ro);document.addEventListener("ie-roles",function(){window.ieRoleGrid();ieR.fill(ro);upd()})}
if(ro){ro.addEventListener("change",upd);[].forEach.call(document.querySelectorAll("[data-role]"),function(a){a.addEventListener("click",function(){setTimeout(upd,60)})});upd()}
function note(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(note._t);note._t=setTimeout(function(){t.classList.remove("on")},3500)}
function app(){return"Indian Elite tryout application\nIGN: "+$("n").value+"\nUID: "+$("u").value+"\nRole: "+$("ro").value+"\nCity: "+$("ci").value+"\nBest achievement: "+$("ab").value}
if(fm){fm.onsubmit=function(e){e.preventDefault();window.open("https://wa.me/"+WA+"?text="+encodeURIComponent("Hi Indian Elite,\n"+app()),"_blank","noopener");note("Opening WhatsApp with your application.")};
 var fe=$("fme");if(fe)fe.onclick=function(){if(!fm.reportValidity())return;var m=app();try{navigator.clipboard.writeText(m)}catch(x){}note("Opening your email app. The application is also copied.");location.href="mailto:"+EM+"?subject="+encodeURIComponent("Tryout application: "+$("ro").value)+"&body="+encodeURIComponent(m)}}
})();
;
(function(){var tv=document.getElementById("tv");if(!tv)return;new MutationObserver(function(){if(!tv.classList.contains("locked")){if(!tv.dataset.o){tv.dataset.o=1;setTimeout(function(){var n=document.getElementById("ntb"),p=document.getElementById("tpan");if(n&&p&&getComputedStyle(p).display==="none")n.click()},150)}}else delete tv.dataset.o}).observe(tv,{attributes:true,attributeFilter:["class"]})})();
;
/* BANNER: managed in Admin > Site manager > Banner. (Optional fallback: set window.IE_BANNER_IMG to an image file name.) */
window.IE_BANNER_IMG=window.IE_BANNER_IMG||"";window.IE_BANNER_LINK=window.IE_BANNER_LINK||"";
(function(){function cfg(){try{var o=JSON.parse(localStorage.getItem("ie_banner")||"null");return o&&typeof o==="object"?o:{}}catch(e){return{}}}
function slides(){try{var a=JSON.parse(localStorage.getItem("ie_pl_banners")||"[]");return Array.isArray(a)?a.filter(function(x){return x&&(x.img||x.t)}):[]}catch(e){return[]}}
var BT=null;
function okL(l){return l&&/^(https?:\/\/|#|mailto:)/i.test(l)}
function mkSlide(x){var lk=okL(x.link),el=document.createElement(lk?"a":"div");el.className="bnsl";if(lk){el.href=x.link;if(/^https?:/i.test(x.link)){el.target="_blank";el.rel="noopener"}}
 if(x.img){var i=document.createElement("img");i.alt=x.t||"Indian Elite banner";i.src=x.img;i.draggable=false;el.appendChild(i);if(x.t){var c=document.createElement("div");c.className="bnc";var tt=document.createElement("b");tt.textContent=x.t;c.appendChild(tt);if(x.g){var gg=document.createElement("span");gg.textContent=x.g;c.appendChild(gg)}el.appendChild(c)}}
 else{var f=document.createElement("div");f.className="bnf";[["small",x.s],["b",x.t],["span",x.g]].forEach(function(p){if(p[1]){var e=document.createElement(p[0]);e.textContent=p[1];f.appendChild(e)}});el.appendChild(f)}
 return el}
function slider(S){var w=document.createElement("div");w.className="bns";w.setAttribute("aria-roledescription","carousel");var els=S.map(mkSlide),dots=document.createElement("div"),cur=0,sx=null;dots.className="bnd2";
 els.forEach(function(e,i){w.appendChild(e);var d=document.createElement("button");d.type="button";d.setAttribute("aria-label","Banner "+(i+1));d.onclick=function(){go(i,true)};dots.appendChild(d)});
 function go(i,user){cur=(i+els.length)%els.length;els.forEach(function(e,k){e.classList.toggle("on",k===cur)});[].forEach.call(dots.children,function(d,k){d.classList.toggle("on",k===cur)});if(user)start()}
 function start(){clearInterval(BT);if(els.length<2||matchMedia("(prefers-reduced-motion:reduce)").matches)return;var sec=+localStorage.getItem("ie_pl_bnint")||5;BT=setInterval(function(){if(!document.hidden&&!w.matches(":hover"))go(cur+1)},sec*1000)}
 if(els.length>1){var p=document.createElement("button"),n=document.createElement("button");p.type=n.type="button";p.className="bna p";n.className="bna n";p.textContent="‹";n.textContent="›";p.setAttribute("aria-label","Previous banner");n.setAttribute("aria-label","Next banner");p.onclick=function(){go(cur-1,true)};n.onclick=function(){go(cur+1,true)};w.appendChild(p);w.appendChild(n);w.appendChild(dots);
  w.addEventListener("pointerdown",function(e){sx=e.clientX});w.addEventListener("pointerup",function(e){if(sx!=null&&Math.abs(e.clientX-sx)>50){go(cur+(e.clientX<sx?1:-1),true);w.dataset.sw=1;setTimeout(function(){delete w.dataset.sw},300)}sx=null});w.addEventListener("click",function(e){if(w.dataset.sw){e.preventDefault();e.stopPropagation()}},true)}
 go(0);start();return w}
function render(){var m=document.querySelector("main");if(!m)return;clearInterval(BT);var c=cfg(),old=document.getElementById("lbn");if(old)old.remove();
var im=c.img||window.IE_BANNER_IMG||"";if(!im&&!c.t&&!c.s&&!c.g)return;var ln=c.link||window.IE_BANNER_LINK||"";var b=document.createElement("div");b.id="lbn";var a=document.createElement("a");a.id="lbna";
if(ln&&/^(https?:\/\/|#|mailto:)/i.test(ln)){a.href=ln;if(/^https?:/i.test(ln)){a.target="_blank";a.rel="noopener"}}
if(im){var i=document.createElement("img");i.id="lbni";i.alt="Indian Elite banner";i.src=im;a.appendChild(i)}else{var f=document.createElement("div");f.id="lbnf";var s=document.createElement("small");s.textContent=c.s||"Free Fire esports · India";var t=document.createElement("b");t.textContent=c.t||"INDIAN ELITE";var g=document.createElement("span");g.textContent=c.g||"#BornToDominate";var wrap=document.createElement("div");wrap.className="bnt";var ln2=document.createElement("i");ln2.className="bnl";wrap.appendChild(s);wrap.appendChild(t);wrap.appendChild(g);f.appendChild(wrap);

for(var q=0;q<14;q++){var em=document.createElement("em");em.className="bne";em.style.cssText="left:"+(8+Math.random()*84).toFixed(1)+"%;animation-delay:-"+(Math.random()*9).toFixed(1)+"s;animation-duration:"+(6+Math.random()*7).toFixed(1)+"s;--s:"+(2+Math.random()*3).toFixed(1)+"px";f.appendChild(em)}
var tc=document.createElement("i");tc.className="bntc";f.appendChild(tc);a.appendChild(f)}
b.appendChild(a);var SL=slides();if(SL.length){b.removeChild(a);b.appendChild(slider(SL))}m.insertBefore(b,m.firstChild)}
window.ieBannerRender=render;render()})();
;
(function(){
function $(i){return document.getElementById(i)}
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ls(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function toast(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove("on")},3500)}
function sqn(n){n=String(n==null?"":n).trim();return /^\d+$/.test(n)?"Squad "+n:n}
var KS="ie_pl_squads",KT="ie_pl_text",ROLES=["IGL","Rusher","Sniper","Support","Flanker"];

/* ================= SQUADS ================= */
var boxes=[].slice.call(document.querySelectorAll("#r .lu")),DEF={},cur={};
function readBox(b){var h=b.querySelector(".lh"),pl=h.querySelector(".pill"),m={id:b.id,n:h.querySelector("h3").textContent.trim(),pill:pl.textContent.trim(),live:pl.classList.contains("live"),slots:[]};
 [].forEach.call(b.querySelectorAll(".pg .pc"),function(c){var op=c.classList.contains("open"),tba=op&&c.classList.contains("sm"),g=function(q){var e=c.querySelector(q);return e?e.textContent.trim():""};
  m.slots.push({r:g(".rl"),h:op?"":g("h3"),nm:op?"":g(".nm"),ds:g(".ds"),t:tba?"t":op?"o":"p"})});return m}
boxes.forEach(function(b){DEF[b.id]=readBox(b)});
function load(){var o=null;try{o=JSON.parse(lg(KS)||"null")}catch(e){}cur={};boxes.forEach(function(b){cur[b.id]=(o&&o[b.id])?o[b.id]:JSON.parse(JSON.stringify(DEF[b.id]))})}
function cnt(m){var f=m.slots.filter(function(x){return x.t==="p"}).length;return f+" of "+m.slots.length+" slots filled"}
function pho(x){return(window.iePl&&x.h)?iePl.photo(x.h):""}
function card(x,i,m){var no=("0"+(i+1)).slice(-2),d=(i*.1).toFixed(1)+"s",e='<button class="edbtn pe" type="button" data-pe="'+esc(m.id)+'">✎ Edit</button>';
 if(x.t==="p"){var ini=(x.h||x.nm||"?").trim().charAt(0).toUpperCase(),ph=pho(x),inf='<h3>'+esc(x.h)+'</h3><div class="nm">'+esc(x.nm)+'</div>'+(x.ds?'<div class="ds">'+esc(x.ds)+'</div>':"");
  if(ph)return'<article class="pc bc rv in" data-i="'+esc(ini)+'" style="--d:'+d+'"><img loading="lazy" decoding="async" class="bph" src="'+esc(ph)+'" alt="'+esc(x.h)+'"><span class="bsh"></span><span class="no">'+no+'</span><span class="rl">'+esc(x.r)+'</span><div class="bi">'+inf+'</div>'+e+'</article>';
  return'<article class="pc rv in" data-i="'+esc(ini)+'" style="--d:'+d+'">'+(window.ieSk?window.ieSk(String(x.r||"").toLowerCase(),"rs"):"")+'<span class="no">'+no+'</span><span class="rl">'+esc(x.r)+'</span>'+inf+e+'</article>'}
 if(x.t==="o")return'<article class="pc open rv in" data-i="?" style="--d:'+d+'"><span class="no">'+no+'</span><span class="rl">'+esc(x.r)+'</span><h3>Your slot</h3><div class="nm">Open · '+esc(x.r)+'</div><div class="row" style="position:relative"><a class="btn sm" href="#j" data-role="'+esc(x.r)+'">Apply now</a></div>'+e+'</article>';
 return'<article class="pc open sm rv in" data-i="?" style="--d:'+d+'"><span class="no">'+no+'</span><span class="rl">'+esc(x.r)+'</span><h3>TBA</h3><div class="nm">To be announced</div>'+e+'</article>'}
function paint(){boxes.forEach(function(b){var m=cur[b.id];if(!m)return;var pl=b.querySelector(".lh .pill");pl.textContent=m.pill;var hn=b.querySelector(".lh h3");if(hn&&m.n)hn.textContent=m.n;if(m.n!==DEF[b.id].n){var ch=document.querySelector('#r .chips a[href="#'+b.id+'"]');if(ch)ch.textContent=sqn(m.n)}pl.className="pill "+(m.live?"live":"soon");
 var c=b.querySelector(".lh .cnt");if(c)c.textContent=cnt(m);
 var pg=b.querySelector(".pg");pg.innerHTML=m.slots.map(function(x,i){return card(x,i,m)}).join("");
 var h=b.querySelector(".lh");
 if(!h.querySelector(".edbtn")){var eb=document.createElement("button");eb.type="button";eb.className="edbtn";eb.dataset.pe=b.id;eb.textContent="✎ Edit squad";h.appendChild(eb);var ab=document.createElement("button");ab.type="button";ab.className="edbtn";ab.dataset.pa=b.id;ab.textContent="＋ Add member";h.appendChild(ab)}
 [].forEach.call(pg.querySelectorAll(".pc"),function(c){c.addEventListener("pointermove",function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform="rotateY("+x*12+"deg) rotateX("+-y*12+"deg) translateZ(8px)";c.style.transitionDuration=".1s"});c.addEventListener("pointerleave",function(){c.style.transform="";c.style.transitionDuration=".5s"})});
 var n=0;boxes.forEach(function(bb){n+=cur[bb.id].slots.filter(function(x){return x.t==="p"}).length});var np=$("n_p");if(np){np.dataset.n=n;if(np._d)np.textContent=n}});if(window.ieRenderPl)window.ieRenderPl()
}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("#r [data-role]");if(a){var ro=$("ro");if(ro){ro.value=a.dataset.role;ro.dispatchEvent(new Event("change"))}}
 var ad=document.body.classList.contains("iead"),b=e.target.closest&&e.target.closest("[data-pe]");if(b&&ad){e.preventDefault();openSq(b.dataset.pe);return}
 var pa=e.target.closest&&e.target.closest("[data-pa]");if(pa&&ad){e.preventDefault();openSq(pa.dataset.pa,true);return}
 if(e.target.closest&&e.target.closest("#rl_pd")&&ad){e.preventDefault();openRoles();return}
 var pc=e.target.closest&&e.target.closest("#r .pc:not(.open)");if(pc&&!e.target.closest("a,button")&&!document.body.classList.contains("edm")){var hh=pc.querySelector("h3");if(hh&&window.iePl)iePl.open(hh.textContent.trim())}});

var M=document.createElement("div");M.id="edm";M.innerHTML='<div id="edx" role="dialog" aria-modal="true"></div>';document.body.appendChild(M);
var X=$("edx"),eid=null;
var W=null;
function rlist(){return window.ieR?ieR.all():ROLES.slice()}
function roleOpts(v){var L=rlist();if(v&&L.indexOf(v)<0)L.push(v);return L.map(function(r){return'<option'+(r===v?" selected":"")+'>'+esc(r)+'</option>'}).join("")+'<option value="__c">➕ Custom role…</option>'}
function shrink(f,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var Wd=480,H=600,c=document.createElement("canvas"),cw=im.width,ch=cw/.8;if(ch>im.height){ch=im.height;cw=ch*.8}c.width=Wd;c.height=H;c.getContext("2d").drawImage(im,(im.width-cw)/2,(im.height-ch)/2,cw,ch,0,0,Wd,H);cb(ieEnc(c,.82))};im.onerror=function(){cb(null)};im.src=r.result};r.onerror=function(){cb(null)};r.readAsDataURL(f)}
function slotPh(x){return x._ph!==undefined?x._ph:pho({h:x._o||x.h})}
function grab(){if(!W)return;var p=$("eq_p"),l=$("eq_l");if(p)W.pill=p.value.trim()||"Announcing soon";if(l)W.live=l.value==="1";var nn=$("eq_n");if(nn)W.n=nn.value.trim()||DEF[W.id].n;
 [].forEach.call(X.querySelectorAll(".eds[data-i]"),function(d){var x=W.slots[+d.dataset.i];if(!x)return;[].forEach.call(d.querySelectorAll("[data-f]"),function(i){var f=i.dataset.f;if(f==="rs"||f==="rc")return;x[f]=i.value.trim()});
  var rs=d.querySelector('[data-f="rs"]'),rc=d.querySelector('[data-f="rc"]');if(rs)x.r=rs.value==="__c"?((rc&&rc.value.trim())||x.r||""):rs.value})}
function draw(focusLast){var m=W,keep=X.scrollTop,h='<h3>Edit Squad '+esc(m.n)+'</h3><p class="tpn">Change the roster status and every member. <b>Player</b> shows a card with a big photo, <b>Open</b> shows an Apply button, <b>TBA</b> is an upcoming slot. Pick <b>➕ Custom role…</b> to type your own role.</p>'+
 '<div class="eds"><b>Roster status</b><div class="edg"><label>Squad name / number<input id="eq_n" maxlength="20" value="'+esc(m.n)+'"></label><label>Status text<input id="eq_p" maxlength="40" value="'+esc(m.pill)+'"></label><label>Style<select id="eq_l"><option value="1"'+(m.live?" selected":"")+'>Green (announced)</option><option value="0"'+(m.live?"":" selected")+'>Grey (coming soon)</option></select></label></div></div>';
 m.slots.forEach(function(x,i){var ph=slotPh(x);h+='<div class="eds" data-i="'+i+'"><div class="edh"><b>Member '+("0"+(i+1)).slice(-2)+'</b><button class="btn o sm" type="button" data-rm="'+i+'">Remove</button></div><div class="edg"><label>Slot type<select data-f="t"><option value="p"'+(x.t==="p"?" selected":"")+'>Player</option><option value="o"'+(x.t==="o"?" selected":"")+'>Open (Apply button)</option><option value="t"'+(x.t==="t"?" selected":"")+'>TBA</option></select></label>'+
  '<label>Role<select data-f="rs">'+roleOpts(x.r)+'</select></label><label class="f2 crl" style="display:none">Custom role name<input data-f="rc" maxlength="24" placeholder="e.g. Scout, Analyst, Substitute"></label>'+
  '<label>In-game name<input data-f="h" maxlength="30" value="'+esc(x.h)+'"></label><label>Real name<input data-f="nm" maxlength="40" value="'+esc(x.nm)+'"></label><label class="f2">Description<textarea data-f="ds" maxlength="160">'+esc(x.ds)+'</textarea></label>'+
  '<div class="f2 eph"><div class="epv">'+(ph?'<img loading="lazy" decoding="async" src="'+esc(ph)+'" alt="">':'<span>No photo</span>')+'</div><div class="epc"><label class="btn o sm" style="cursor:pointer">Upload photo<input type="file" accept="image/*" data-ph="'+i+'" hidden></label><button class="btn o sm" type="button" data-px="'+i+'"'+(ph?"":" disabled")+'>Remove photo</button><small>Shown as the big picture on the battle card and Players page.</small></div></div></div></div>'});
 h+='<div class="edf"><button class="btn" id="eq_a" type="button">＋ Add squad member</button><button class="btn" id="eq_s" type="button">Save squad</button><button class="btn o" id="eq_r" type="button">Reset to original</button><button class="btn o" id="eq_c" type="button">Cancel</button></div>';
 X.innerHTML=h;M.classList.add("on");X.scrollTop=keep;
 if(focusLast){var ds=X.querySelectorAll(".eds[data-i]"),ld=ds[ds.length-1];if(ld){ld.scrollIntoView({block:"center"});var fi=ld.querySelector('[data-f="h"]');if(fi)fi.focus()}}
 [].forEach.call(X.querySelectorAll('select[data-f="rs"]'),function(sel){sel.onchange=function(){var cl=sel.closest(".eds").querySelector(".crl");cl.style.display=sel.value==="__c"?"":"none";if(sel.value==="__c")cl.querySelector("input").focus()}});
 [].forEach.call(X.querySelectorAll("[data-rm]"),function(b){b.onclick=function(){grab();var i=+b.dataset.rm,x=W.slots[i];if(!confirm("Remove member "+("0"+(i+1)).slice(-2)+(x&&x.h?" ("+x.h+")":"")+" from this squad? Their player profile stays on the Players page."))return;W.slots.splice(i,1);draw()}});
 [].forEach.call(X.querySelectorAll("[data-ph]"),function(f){f.onchange=function(){var fl=f.files[0],i=+f.dataset.ph;if(!fl)return;grab();shrink(fl,function(d){if(!d){toast("That image could not be read.");return}W.slots[i]._ph=d;draw()})}});
 [].forEach.call(X.querySelectorAll("[data-px]"),function(b){b.onclick=function(){grab();W.slots[+b.dataset.px]._ph="";draw()}});
 $("eq_a").onclick=function(){grab();W.slots.push({r:"Support",h:"",nm:"",ds:"",t:"p"});draw(true)};
 $("eq_c").onclick=close;$("eq_r").onclick=function(){if(!confirm("Reset this squad to the original?"))return;var o=all();delete o[m.id];ls(KS,JSON.stringify(o));load();paint();close();toast("Squad reset.")};
 $("eq_s").onclick=function(){grab();var mm=W;mm.slots.forEach(function(x){if(window.ieR&&x.r&&x.t!=="t")ieR.add(x.r,"");if(!x.r)x.r="Player";if(x.t==="p"&&!x.h&&!x.nm)x.t="t";if(x.t==="p"&&x.h&&window.iePl)iePl.upsert(x.h,x.r,x.nm,x._ph,x._o);delete x._o;delete x._ph});
  cur[m.id]=mm;var o=all();o[m.id]=mm;var ok=ls(KS,JSON.stringify(o));W=null;paint();close();toast(ok?"Squad saved. Now press Download index.html and upload it.":"Shown for now, but this browser blocked saving.")}}
function openSq(id,addNew){if(!cur[id])return;eid=id;W=JSON.parse(JSON.stringify(cur[id]));W.slots.forEach(function(x){x._o=x.h});if(addNew)W.slots.push({r:"Support",h:"",nm:"",ds:"",t:"p"});draw(!!addNew)}
/* ---- role editor ---- */
function openRoles(){var R=window.ieR;if(!R)return;eid=null;var dels=[];
 function row(n,custom,d){return'<div class="eds rrow" data-n="'+esc(n)+'" data-c="'+(custom?1:0)+'"><div class="edh"><b>'+(custom?"Custom role":"Built-in role")+'</b>'+(custom?'<button class="btn o sm" type="button" data-rd="1">Delete</button>':'')+'</div><div class="edg"><label>Role name<input data-rn maxlength="24" value="'+esc(n)+'"'+(custom?"":" disabled")+'></label><label class="f2">Description<textarea data-rdesc maxlength="160">'+esc(d)+'</textarea></label></div></div>'}
 var h='<h3>Squad roles</h3><p class="tpn">Edit what each role means, rename or delete your custom roles, or add new ones. Custom roles appear in the squad editor, the player form, the role cards and the Join tryouts form.</p><div id="rr_l">';
 R.builtin.forEach(function(n){h+=row(n,false,R.desc(n))});R.custom().forEach(function(n){h+=row(n,true,R.desc(n))});
 h+='</div><div class="edf"><button class="btn" id="rr_a" type="button">＋ Add custom role</button><button class="btn" id="rr_s" type="button">Save roles</button><button class="btn o" id="rr_c" type="button">Cancel</button></div>';
 X.innerHTML=h;M.classList.add("on");
 function bindDel(){[].forEach.call(X.querySelectorAll("[data-rd]"),function(b){b.onclick=function(){var r=b.closest(".rrow"),o=r.dataset.n;if(o&&!confirm('Delete role "'+o+'"? Members keep the role text, but it no longer appears in the role lists.'))return;if(o)dels.push(o);r.remove()}})}
 bindDel();
 $("rr_a").onclick=function(){var l=$("rr_l");l.insertAdjacentHTML("beforeend",row("",true,"").replace('data-n=""','data-n="" data-new="1"'));bindDel();var rs=l.querySelectorAll(".rrow"),r=rs[rs.length-1];r.scrollIntoView({block:"center"});r.querySelector("[data-rn]").focus()};
 $("rr_c").onclick=close;
 $("rr_s").onclick=function(){var bad="";[].forEach.call(X.querySelectorAll(".rrow"),function(r){var o=r.dataset.n,c=r.dataset.c==="1",nm=r.querySelector("[data-rn]").value.trim(),d=r.querySelector("[data-rdesc]").value.trim();
   if(!c){R.setDesc(o,d);return}
   if(!o){if(nm){var a=R.add(nm,d);if(a&&d)R.setDesc(a,d)}return}
   if(nm&&nm!==o){if(!R.rename(o,nm)){bad=nm;R.setDesc(o,d);return}R.setDesc(nm,d)}else R.setDesc(o,d)});
  dels.forEach(function(n){R.del(n)});R.fire();load();paint();close();toast(bad?'Saved. "'+bad+'" was not renamed because that name already exists.':"Roles saved. Now press Download index.html and upload it.")}}
function all(){var o={};try{o=JSON.parse(lg(KS)||"{}")||{}}catch(e){}return o}
function close(){M.classList.remove("on");eid=null}
M.addEventListener("click",function(e){if(e.target===M)close()});
addEventListener("keydown",function(e){if(e.key==="Escape"&&M.classList.contains("on"))close()});

/* ================= PAGE TEXT (click to edit) ================= */
var SKIP="script,style,svg,button,input,select,textarea,option,datalist,form,iframe,[data-n],.sln,.scue,.ghost,.ticker,#trp,#lvp,#pdg,#fdg,.sfg,#rolegrid,#shg,#dts,#sls,#mp,#sc,.lu,.hm,.nums,.tk,.ng,.qk",ORIG=new Map(),LEAVES=[];
function keyOf(root){return root.id||(root.tagName==="FOOTER"?"footer":"nav")}
var EXTRA="#mp .kk,#mp h2,#mp .lead,#mp .mdl b,#mp .mdl p,#sc .kk,#sc h2,#sc .lead,#sc .csb,#sc .csn h3,#sc .csn p,#sc .csn a,.hm span:not(#vcl),#r .chips a,#d .kk,#d h2,#d .lead",NEWSKIP="#kitsw,#kn,#kp,#hd .adm,#hd .mbtn,#thb,.vcb";
function collect(){var roots=[].slice.call(document.querySelectorAll("#hd,main>section,footer"));
 roots.forEach(function(r){var k=keyOf(r),i=0;[].forEach.call(r.querySelectorAll("*"),function(el){if(el.children.length)return;if(el.matches(SKIP)||el.closest(SKIP))return;var t=el.textContent;if(!t||!t.trim())return;var ix=i++;if(el.matches(NEWSKIP)||el.closest(NEWSKIP))return;LEAVES.push({el:el,k:k+"#"+ix,o:t});ORIG.set(el,t)});
  var j=0;[].forEach.call(r.querySelectorAll(EXTRA),function(el){if(el.children.length||ORIG.has(el))return;var t=el.textContent;if(!t||!t.trim())return;LEAVES.push({el:el,k:k+"@"+(j++),o:t});ORIG.set(el,t)})})}
function textMap(){var a=[];try{a=JSON.parse(lg(KT)||"[]")}catch(e){}return Array.isArray(a)?a:[]}
function applyText(){var m=textMap();if(!m.length)return;var by={};m.forEach(function(x){by[x.k]=x});LEAVES.forEach(function(l){var x=by[l.k];if(x&&x.o===l.o)l.el.textContent=x.t})}
var editing=false,bar=document.createElement("div");bar.id="edbar";bar.innerHTML='<span>✎ Edit mode: click any text and type</span><button class="btn sm" id="ed_sv" type="button">Save changes</button><button class="btn o sm" id="ed_x" type="button">Exit</button>';document.body.appendChild(bar);
function guard(e){if(editing&&e.target.closest&&e.target.closest("[data-edt]")){e.preventDefault();e.stopPropagation()}}
function noEnter(e){if(e.key==="Enter"){e.preventDefault()}}
function plain(e){e.preventDefault();var t=(e.clipboardData||window.clipboardData).getData("text/plain").replace(/\s*\n\s*/g," ");document.execCommand("insertText",false,t)}
document.addEventListener("click",guard,true);
function start(){if(!document.body.classList.contains("iead")){toast("Log in to Admin first.");return}collect2();editing=true;document.body.classList.add("edm");bar.classList.add("on");
 LEAVES.forEach(function(l){l.el.setAttribute("contenteditable","true");l.el.setAttribute("data-edt","1");l.el.addEventListener("keydown",noEnter);l.el.addEventListener("paste",plain)});toast("Edit mode on. Click any text.")}
function collect2(){if(!LEAVES.length)collect()}
function stop(){editing=false;document.body.classList.remove("edm");bar.classList.remove("on");LEAVES.forEach(function(l){l.el.removeAttribute("contenteditable");l.el.removeAttribute("data-edt");l.el.removeEventListener("keydown",noEnter);l.el.removeEventListener("paste",plain)})}
function save(){var m=[];LEAVES.forEach(function(l){var t=l.el.textContent.replace(/\s+/g," ").trim();if(t&&t!==l.o.replace(/\s+/g," ").trim())m.push({k:l.k,o:l.o,t:t})});
 var ok=ls(KT,JSON.stringify(m));toast(ok?(m.length?m.length+" text edit(s) saved. Then download index.html (bottom-right button) so visitors see them.":"No text changes."):"Shown for now, but this browser blocked saving.")}
$("ed_sv").onclick=save;$("ed_x").onclick=function(){save();stop()};
function resetText(){try{localStorage.removeItem(KT)}catch(e){}}

/* ================= admin state ================= */
function sync(){var tv=$("tv"),on=false;document.body.classList.toggle("iead",on);if(!on&&editing)stop()}
var tv=$("tv");if(tv)new MutationObserver(sync).observe(tv,{attributes:true,attributeFilter:["class"]});

function sj(k){try{var o=JSON.parse(lg(k)||"{}");return o&&typeof o==="object"?o:{}}catch(e){return{}}}
function applyStats(){var o=sj("ie_pl_stats"),d=document.querySelectorAll(".hm>div");[["f",0],["s",1],["p",2],["z",3]].forEach(function(a){var v=o[a[0]];if(v==null||v===""||isNaN(+v))return;var e=d[a[1]]&&d[a[1]].querySelector("[data-n]");if(e){e.dataset.n=+v;if(e._d)e.textContent=+v}})}
function applyTicker(){var t=lg("ie_pl_ticker");if(!t)return;var w=t.split("|").map(function(x){return x.trim()}).filter(Boolean),d=document.querySelector(".tk>div");if(!w.length||!d)return;var h="";for(var r=0;r<3;r++)w.forEach(function(x){h+="<span>"+esc(x)+"</span><span>★</span>"});d.innerHTML=h}
window.ieApplyStats=applyStats;window.ieApplyTicker=applyTicker;
collect();applyText();load();paint();sync();applyStats();applyTicker();
window.ieEd={leaves:function(){collect2();return LEAVES.map(function(l){return{k:l.k,o:l.o,t:l.el.textContent}})},start:start,stop:stop,edit:openSq,add:function(id){openSq(id,true)},roles:openRoles,resetText:resetText,squads:function(){return boxes.map(function(b){var m=cur[b.id];return{id:b.id,n:m.n,pill:m.pill,cnt:cnt(m),mem:m.slots.filter(function(x){return x.t==="p"}).map(function(x){return x.h}).join(", ")}})}};
})();
;
(function(){var KS=/^(ie_tourneys|ie_streams|ie_live|ie_links|ie_merch|ie_staff|ie_roles|ie_pl_custom|ie_pl_.+|ie_map_.+|ie_access|ie_banner)$/;
function snap(){var k={},n,i;try{for(i=0;i<localStorage.length;i++){n=localStorage.key(i);if(KS.test(n))k[n]=localStorage.getItem(n)}}catch(e){}return k}
function sig(k){var h=0,t=0;Object.keys(k).sort().forEach(function(n){var s=n+k[n];t+=s.length;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0});return t+":"+h}
var busy=0,off=0,last=sig(snap()),base=last,quiet=0;
function toast(m){var o=document.getElementById("iepst");if(o)o.remove();var d=document.createElement("div");d.id="iepst";d.textContent=m;d.style.cssText="position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#111;color:#fff;border:1px solid #f90;padding:10px 16px;border-radius:10px;z-index:99999;font:600 13px system-ui";document.body.appendChild(d);setTimeout(function(){d.remove()},9000)}
function pick(){return new Promise(function(res){var f=document.createElement("input");f.type="file";f.accept=".html,text/html";f.style.display="none";f.onchange=function(){var x=f.files[0];if(!x){res("");return}var r=new FileReader();r.onload=function(){res(String(r.result||""))};r.onerror=function(){res("")};r.readAsText(x)};document.body.appendChild(f);f.click()})}
async function getSrc(say){var U=[location.href.split("#")[0],location.pathname,"index.html"];for(var q=0;q<U.length;q++){try{var rr=await fetch(U[q],{cache:"no-store"});if(!rr.ok)continue;var tx=await rr.text();if(tx.indexOf("<!"+"--SD-START-->")>=0)return tx}catch(x){}}
say("Select your current index.html file (the one you last uploaded)...");var t=await pick();return t}
window.iePub=async function(say){var k=snap(),old=null,v=Date.now();try{old=localStorage.getItem("ie_sd_v")}catch(e){}
say("Preparing your updated index.html...");
try{var h=await getSrc(say);
var S="<!"+"--SD-START-->",E="<!"+"--SD-END-->",s=h.indexOf(S),e=h.indexOf(E);if(s<0||e<0)throw{code:"no-source"};
var js=JSON.stringify({v:v,k:k}).replace(/</g,"\\u003c");
h=h.slice(0,s)+S+'<scr'+'ipt type="application/json" id="sd-data">'+js+'</scr'+'ipt>'+h.slice(e);
var bl=new Blob([h],{type:"text/html"}),a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download="index.html";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000);
try{localStorage.setItem("ie_sd_v",String(v))}catch(x){}
base=last=sig(snap());hideBar();
say("Downloaded index.html. Upload it to your hosting to replace the old file.");return"ok"}catch(er){try{if(old==null)localStorage.removeItem("ie_sd_v");else localStorage.setItem("ie_sd_v",old)}catch(x){}
var c=er&&er.code;say(c==="no-source"?"Could not read the current index.html. Choose the same index.html you uploaded last time.":"Could not build the file ("+(c||(er&&er.message)||"unknown")+").",true);return c||"err"}};
window.ieDlJson=function(){var k=snap(),bl=new Blob([JSON.stringify({v:Date.now(),k:k})],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download="site-data.json";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},4000)};
function hideBar(){var o=document.getElementById("iedlbar");if(o)o.remove()}
function showBar(){return;if(document.getElementById("iedlbar"))return;var d=document.createElement("div");d.id="iedlbar";d.style.cssText="position:fixed;right:16px;bottom:16px;z-index:99998;background:#111;color:#fff;border:1px solid #f90;border-radius:12px;padding:10px 12px;display:flex;gap:8px;align-items:center;font:600 13px system-ui;box-shadow:0 6px 24px rgba(0,0,0,.5)";
d.innerHTML='<span>Unsaved changes</span><button type="button" id="iedlgo" style="background:#f90;color:#000;border:0;border-radius:8px;padding:8px 12px;font:700 13px system-ui;cursor:pointer">Download index.html</button><button type="button" id="iedlx" aria-label="Dismiss" style="background:none;color:#aaa;border:0;font-size:18px;cursor:pointer">&times;</button>';
document.body.appendChild(d);document.getElementById("iedlgo").onclick=function(){if(busy)return;busy=1;window.iePub(function(m,bad){toast(m)}).then(function(){busy=0})};document.getElementById("iedlx").onclick=function(){hideBar();dis=1}}
var dis=0;
setInterval(function(){var r;try{r=sessionStorage.getItem("ie_role")}catch(e){}if(!r)return;var s=sig(snap());if(s!==last){last=s;dis=0}if(s!==base&&!dis){var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;showBar()}},2000)})();
;
(function(){var K="ie_staff",box=document.querySelector(".sfg");if(!box)return;
function $(i){return document.getElementById(i)}
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function toast(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove("on")},3500)}
var DEF=[].map.call(box.querySelectorAll(".sf"),function(c){var h=c.querySelector("h3"),p=c.querySelector("p");return{t:h?h.textContent.trim():"",s:"o",nm:"",d:p?p.textContent.trim():"",ph:""}});
function get(){try{var a=JSON.parse(localStorage.getItem(K)||"null");if(Array.isArray(a))return a}catch(e){}return JSON.parse(JSON.stringify(DEF))}
function put(a){try{localStorage.setItem(K,JSON.stringify(a));return true}catch(e){return false}}
function paint(){var a=get();box.innerHTML=a.map(function(x,i){var filled=x.s==="f"&&(x.nm||x.ph),k=String(x.t||"").toLowerCase(),
  hx=x.ph?'<img loading="lazy" decoding="async" src="'+esc(x.ph)+'" alt="'+esc(x.nm||x.t)+'">':(window.ieSk?window.ieSk(k):esc((x.t||"?").charAt(0).toUpperCase()));
  return'<div class="fc sf rv in" style="--d:'+(i*.1).toFixed(1)+'s"><div class="hx">'+hx+'</div><div><h3>'+esc(filled&&x.nm?x.nm:x.t)+'</h3><small>'+esc(filled?x.t+" · Filled":"Open")+'</small>'+(x.d?'<p>'+esc(x.d)+'</p>':"")+(filled?"":'<a class="btn sm" href="#j" data-role="'+esc(x.t)+'">Apply</a>')+'</div></div>'}).join("");
 var ro=$("ro");if(ro){var g=ro.querySelector('optgroup[label^="Staff"]');a.forEach(function(x){if(!x.t)return;var ok=[].some.call(ro.options,function(o){return o.value.toLowerCase()===x.t.toLowerCase()});if(!ok&&g){var op=document.createElement("option");op.textContent=x.t;g.appendChild(op)}})}}
box.addEventListener("click",function(e){var a=e.target.closest("[data-role]");if(!a)return;var ro=$("ro");if(ro){ro.value=a.dataset.role;ro.dispatchEvent(new Event("change"))}});
var M=document.createElement("div");M.id="stm";M.innerHTML='<div id="stx" role="dialog" aria-modal="true"></div>';document.body.appendChild(M);var X=$("stx"),W=[];
function close(){M.classList.remove("on")}
M.addEventListener("click",function(e){if(e.target===M)close()});addEventListener("keydown",function(e){if(e.key==="Escape"&&M.classList.contains("on"))close()});
function shrink(f,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var z=360,c=document.createElement("canvas"),m=Math.min(im.width,im.height);c.width=c.height=z;c.getContext("2d").drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,z,z);cb(ieEnc(c,.82))};im.onerror=function(){cb(null)};im.src=r.result};r.onerror=function(){cb(null)};r.readAsDataURL(f)}
function grab(){[].forEach.call(X.querySelectorAll(".eds[data-i]"),function(d){var x=W[+d.dataset.i];if(!x)return;[].forEach.call(d.querySelectorAll("[data-f]"),function(i){x[i.dataset.f]=i.value.trim()})})}
function draw(last){var keep=X.scrollTop,h='<h3>Staff &amp; partners</h3><p class="tpn">Edit each position. <b>Open</b> shows an Apply button. <b>Filled</b> shows the person, their photo and description. Titles can be anything, for example Coach, Analyst, Sponsor or Video editor.</p>';
 W.forEach(function(x,i){h+='<div class="eds" data-i="'+i+'"><div class="edh" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font:800 18px var(--hf);letter-spacing:.1em;text-transform:uppercase;color:var(--ac)">Position '+("0"+(i+1)).slice(-2)+'</b><button class="btn o sm" type="button" data-rm="'+i+'">Remove</button></div><div class="edg">'+
  '<label>Title<input data-f="t" maxlength="30" list="stt" value="'+esc(x.t)+'"></label><label>Status<select data-f="s"><option value="o"'+(x.s!=="f"?" selected":"")+'>Open (Apply button)</option><option value="f"'+(x.s==="f"?" selected":"")+'>Filled (show person)</option></select></label>'+
  '<label>Person / partner name<input data-f="nm" maxlength="40" value="'+esc(x.nm)+'"></label><label class="f2">Description<textarea data-f="d" maxlength="160">'+esc(x.d)+'</textarea></label>'+
  '<div class="f2" style="display:flex;gap:12px;align-items:center"><div style="width:64px;height:64px;border:1px solid var(--ln);background:var(--bg);display:grid;place-items:center;overflow:hidden;font:700 10px var(--bf);color:var(--mut)">'+(x.ph?'<img loading="lazy" decoding="async" src="'+esc(x.ph)+'" alt="" style="width:100%;height:100%;object-fit:cover">':'No photo')+'</div><label class="btn o sm" style="cursor:pointer;display:inline-flex">Upload photo / logo<input type="file" accept="image/*" data-ph="'+i+'" hidden></label><button class="btn o sm" type="button" data-px="'+i+'"'+(x.ph?"":" disabled")+'>Remove photo</button></div></div></div>'});
 h+='<datalist id="stt"><option value="Coach"><option value="Manager"><option value="Caster"><option value="Partner"><option value="Crew"><option value="Analyst"><option value="Sponsor"></datalist><div class="edf"><button class="btn" id="st_a" type="button">＋ Add position</button><button class="btn" id="st_s" type="button">Save</button><button class="btn o" id="st_r" type="button">Reset to original</button><button class="btn o" id="st_c" type="button">Cancel</button></div>';
 X.innerHTML=h;M.classList.add("on");X.scrollTop=keep;
 if(last){var ds=X.querySelectorAll(".eds[data-i]"),ld=ds[ds.length-1];if(ld){ld.scrollIntoView({block:"center"});ld.querySelector('[data-f="t"]').focus()}}
 [].forEach.call(X.querySelectorAll("[data-rm]"),function(b){b.onclick=function(){grab();var i=+b.dataset.rm;if(!confirm("Remove "+(W[i].t||"this position")+"?"))return;W.splice(i,1);draw()}});
 [].forEach.call(X.querySelectorAll("[data-ph]"),function(f){f.onchange=function(){var fl=f.files[0],i=+f.dataset.ph;if(!fl)return;grab();shrink(fl,function(d){if(!d){toast("That image could not be read.");return}W[i].ph=d;draw()})}});
 [].forEach.call(X.querySelectorAll("[data-px]"),function(b){b.onclick=function(){grab();W[+b.dataset.px].ph="";draw()}});
 $("st_a").onclick=function(){grab();W.push({t:"",s:"o",nm:"",d:"",ph:""});draw(true)};$("st_c").onclick=close;
 $("st_r").onclick=function(){if(!confirm("Reset staff and partners to the original list?"))return;try{localStorage.removeItem(K)}catch(e){}paint();close();toast("Staff and partners reset.")};
 $("st_s").onclick=function(){grab();var out=W.filter(function(x){return x.t});out.forEach(function(x){if(x.s==="f"&&!x.nm&&!x.ph)x.s="o"});var ok=put(out);paint();close();toast(ok?"Saved. Now press Download index.html and upload it.":"Shown for now, but this browser blocked saving.")}}
function open(){W=JSON.parse(JSON.stringify(get()));draw()}
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#st_ed")&&document.body.classList.contains("iead")){e.preventDefault();open()}});
window.ieStaff={open:open};paint()})();
;
(function(){
function $(i){return document.getElementById(i)}
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function lg(k){try{return localStorage.getItem(k)}catch(e){return null}}
function ls(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function toast(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove("on")},3500)}
/* ============ THEMES (visitors and admin) ============ */
var TH=window.ieAccent.list.map(function(t){return[t[0],t[1],t[2],["#06080f",t[3],t[4]]]});
function curTheme(){return window.ieAccent.get()}
function setTheme(v){window.ieAccent.set(v);drawTP()}
var pop=document.createElement("div");pop.id="thp";pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Theme");document.body.appendChild(pop);
function drawTP(){var cur=curTheme(),h='<h4>Theme</h4><p>Three looks, all glass. Saved on this device.</p><div class="thl">';
 TH.forEach(function(t){h+='<button type="button" class="tho'+(cur===t[0]?" on":"")+'" data-th="'+t[0]+'"><i>'+t[3].map(function(c){return'<b style="background:'+c+'"></b>'}).join("")+'</i><span>'+t[1]+'<small>'+t[2]+'</small></span></button>'});
 h+='</div>';
 pop.innerHTML=h}
pop.addEventListener("click",function(e){var b=e.target.closest(".tho");if(b){setTheme(b.dataset.th,false);return}if(e.target.closest("#thd")){setTheme(curTheme(),true);toast("Saved as the site default. Download index.html and upload it so every visitor gets it.")}});
$("thb").addEventListener("click",function(e){e.stopPropagation();drawTP();pop.classList.toggle("on")});
document.addEventListener("click",function(e){if(!pop.contains(e.target)&&e.target!==$("thb"))pop.classList.remove("on")});
addEventListener("keydown",function(e){if(e.key==="Escape"){pop.classList.remove("on")}});
window.ieTheme={set:setTheme,get:curTheme};
})();
;
(function(){
var DRG="";function $(i){return document.getElementById(i)}
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function toast(m){var t=$("toast");if(!t)return;t.textContent=m;t.classList.add("on");clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove("on")},2600)}
function copy(t,ok){try{navigator.clipboard.writeText(t).then(function(){toast(ok)},function(){toast("Copy failed")})}catch(e){toast("Copy failed")}}
/* 1. ticker with IST clock */
function ticker(){var m=document.querySelector("main"),b=$("lbn");if(!m||$("ixt"))return;var d=document.createElement("div");d.className="ixt";d.id="ixt";var ph0=document.getElementById("ixt-ph");if(ph0)ph0.remove();d.setAttribute("aria-label","Team news");
 var it=["<b>New</b> IE Pros and Girls Lineup","<b>Tryouts open</b> Main Roster slots open",(function(){var L=(window.ieTList?window.ieTList():[]),a=L.filter(function(t){return t.s==="live"})[0],u=L.filter(function(t){return t.s==="up"})[0];return a?"<b>Live</b> "+esc(a.n):u?"<b>Next</b> "+esc(u.n):"<b>Ended</b> Thanks for watching. Next tournament soon"})(),"#BornToDominate","<b>IST</b> <u data-clk></u>"];
 var h=it.map(function(x){return"<span>"+x+"</span>"}).join("");d.innerHTML="<div>"+h+h+"</div>";m.insertBefore(d,b?b.nextSibling:m.firstChild);clk()}
function clk(){var u=document.querySelectorAll("[data-clk]");if(!u.length)return;var t=new Date().toLocaleTimeString("en-IN",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",hour12:true});[].forEach.call(u,function(e){e.textContent=t});}
setInterval(clk,15000);
/* 2. section dots */
function dots(){var S=[["a","Home"],["b","About"],["tr","Tournaments"],["r","Squads"],["sq2","Squad 02"],["qz","Role finder"],["mp","Maps"],["k","Kit"],["j","Join"]].filter(function(x){var e=$(x[0]);return e&&e.style.display!=="none"});
 var n=document.createElement("nav");n.className="ixs";n.setAttribute("aria-label","Page sections");S.forEach(function(x){var a=document.createElement("a");a.href="#"+x[0];a.dataset.l=x[1];a.setAttribute("aria-label",x[1]);n.appendChild(a)});document.body.appendChild(n);
 if(!("IntersectionObserver"in window))return;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){[].forEach.call(n.children,function(a){a.classList.toggle("on",a.getAttribute("href")==="#"+e.target.id)})}})},{rootMargin:"-45% 0px -50% 0px"});S.forEach(function(x){io.observe($(x[0]))})}
/* 3. squad 02 spotlight from live cards */
var FB=[];
function readSq(){var r=[];[].forEach.call(document.querySelectorAll("#lu2 .bc,#lu2 .pc:not(.open)"),function(c){var h=c.querySelector("h3"),rl=c.querySelector(".bcr,.rl"),nm=c.querySelector("em,.nm");if(h&&rl)r.push([h.textContent.trim(),nm?nm.textContent.trim():"",rl.textContent.trim()])});return r.length?r:FB}
function sq2(){var L=$("sq2l");if(!L)return;var r=readSq();L.innerHTML=r.map(function(x,i){return'<div class="sq2r"><em>0'+(i+1)+'</em><div><h4>'+esc(x[0])+'</h4><small>'+esc(x[2])+(x[1]?" · "+esc(x[1]):"")+'</small></div><button type="button" data-cp="'+esc(x[0])+'">Copy IGN</button></div>'}).join("")}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-cp]");if(b)copy(b.dataset.cp,"Copied "+b.dataset.cp);var a=e.target.closest&&e.target.closest("#sq2 [data-role]");if(a){var ro=$("ro");if(ro){ro.value=a.dataset.role;ro.dispatchEvent(new Event("change"))}}
 if(e.target.id==="sq2s")share("Indian Elite Main Roster: "+readSq().map(function(x){return x[0]+" ("+x[2]+")"}).join(", "))});
/* 4. role quiz */
var QS=[["The plane door opens. What are you doing?",["Calling the drop for the whole squad","Picking the hottest building","Scanning for the highest rooftop","Checking everyone has meds and a plan","Eyeing a quiet angle near the edge"]],
["The zone is closing and enemies are ahead.",["Give a clear rotation call","Push in first and force the fight","Hold a long angle and wait","Cover the team while they heal","Loop around and hit from behind"]],
["Your best quality in a squad?",["Calm leadership","Speed and aggression","Patience and aim","Reliability. I never leave a teammate","Game sense and timing"]],
["A teammate just got knocked.",["Hold positions, then plan the revive","Trade the kill right now","Pick off the shooter from range","Smoke and revive","Hit the enemy from the side"]]];
var RN=["IGL","Rusher","Sniper","Support","Flanker"],RD=["Calls drops, rotations and final-zone plays.","Opens fights and sets the pace.","Holds long angles and picks off key players.","Keeps the squad alive and backs up every push.","Cuts around the enemy and hits from the side."];
var qi=0,sc=[0,0,0,0,0];
function quiz(){var B=$("qzb");if(!B)return;if(qi>=QS.length){var m=Math.max.apply(null,sc),w=sc.indexOf(m),tot=QS.length;
  B.innerHTML='<div class="qzr"><small class="kk">Your role</small><h3>'+RN[w]+'</h3><p>'+RD[w]+'</p><div class="bars">'+RN.map(function(n,i){return'<div>'+n+'<i style="width:'+Math.round(sc[i]/tot*100)+'%"></i></div>'}).join("")+'</div><div class="sq2a"><a class="btn" href="#j" data-qrole="'+RN[w]+'">Apply as '+RN[w]+'</a><button class="xb" id="qzr" type="button">Retake</button><button class="xb" id="qzs" type="button">Share result</button></div></div>';return}
 var q=QS[qi];B.innerHTML='<div class="qzp"><i style="width:'+(qi/QS.length*100)+'%"></i></div><small class="kk">Question '+(qi+1)+' of '+QS.length+'</small><h3 class="qzq">'+esc(q[0])+'</h3><div class="qzo">'+q[1].map(function(o,i){return'<button type="button" data-q="'+i+'">'+esc(o)+'</button>'}).join("")+'</div>'}
document.addEventListener("click",function(e){var q=e.target.closest&&e.target.closest("#qzb [data-q]");if(q){sc[+q.dataset.q]++;qi++;quiz();return}
 if(e.target.id==="qzr"){qi=0;sc=[0,0,0,0,0];quiz()}if(e.target.id==="qzs"){var m=Math.max.apply(null,sc);share("My Free Fire role is "+RN[sc.indexOf(m)]+". Find yours with Indian Elite.")}
 var a=e.target.closest&&e.target.closest("[data-qrole]");if(a){var ro=$("ro");if(ro){ro.value=a.dataset.qrole;ro.dispatchEvent(new Event("change"))}}});
/* 5. share button */
function share(t){var d={title:"Indian Elite",text:t||"Indian Elite, a Free Fire esports team from India.",url:location.href.split("#")[0]};if(navigator.share){navigator.share(d).catch(function(){})}else copy(d.text+" "+d.url,"Link copied")}
function fab(){var b=document.createElement("button");b.id="ixsh";b.type="button";b.setAttribute("aria-label","Share this site");b.title="Share";b.textContent="⤴";b.onclick=function(){share()};document.body.appendChild(b)}
/* 6. ember cursor trail */
function trail(){return;if(!matchMedia("(pointer:fine)").matches||matchMedia("(prefers-reduced-motion:reduce)").matches)return;var last=0;document.addEventListener("pointermove",function(e){var n=performance.now();if(n-last<45)return;last=n;var d=document.createElement("i");d.className="ixem";d.style.left=e.clientX+"px";d.style.top=e.clientY+"px";d.style.setProperty("--dx",(Math.random()*30-15)+"px");d.style.setProperty("--dy",(-20-Math.random()*30)+"px");document.body.appendChild(d);setTimeout(function(){d.remove()},850)},{passive:true})}
/* 7. easter egg */
var buf="";document.addEventListener("keydown",function(e){if(/input|textarea|select/i.test((e.target.tagName||"")))return;buf=(buf+e.key.toLowerCase()).slice(-6);});
function init(){ticker();dots();sq2();quiz();fab()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
setTimeout(sq2,1800);setTimeout(sq2,4500);document.addEventListener("ie-roles",function(){setTimeout(sq2,300)});
})();
