/* Indian Elite v74 - shared UI on every page:
   one menu definition -> desktop dropdown nav (with inner drop-downs) + mobile accordion sheet, an interactive particle field, light motion. */
(function(){"use strict";
var d=document,R=d.documentElement;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var HOME=!!d.getElementById("hd");
var G=[["Compete", [["Tournaments", "/tournaments.html", "Events, schedule, groups, points table"], ["Register team", "/register.html", "Enter a tournament"], ["My registration", "/register.html#status", "Approval, group and room"], ["Latest champions", "/results.html", "Final tables and winners"], ["Results", "/results.html", "Winners and final tables"], ["Highlights", "/gallery.html", "Clips, photos and winners"], ["Live & replays", "/#lv", "Streams and replays"]]], ["Team", [["Squads", "/squads.html", "Rosters and player cards"], ["Founders", "/#f", "Founders and co-founder"], ["Management", "/#f", "Aryan and Krishna"], ["About us", "/#b", "Who we are"], ["Our dream", "/dream.html", "Where we are headed"], ["Trophy room", "/awards.html", "Awards and certificates"], ["Fan zone", "/community.html", "News and fan polls"]]], ["Play", [["Maps", "/#mp", "All Garena Free Fire India maps"], ["Role finder", "/#qz", "Which role are you?"], ["Game plan", "/#gp", "Role tips and callouts"], ["Elite Player", "/player.html", "Music with a wavy seekbar"], ["Rules & FAQ", "/rules.html", "Fair play and answers"]]], ["Shop", [["Jersey shop", "/shop.html", "Pay with UPI, track orders"], ["Official kit", "/#k", "Jerseys and AR try-on"], ["Merch store", "/#shop", "Hoodies, gear, more"]]], ["Join", [["Join tryouts", "/#j", "Apply to play"], ["Tryout steps", "/#fq", "Before you apply"], ["Partner with us", "/#spn", "Sponsors and collabs"], ["Support", "/#support", "Get technical help"]]]];
window.ieMenu=G;
function href(u){return(HOME&&u.charAt(0)==="/"&&u.charAt(1)==="#")?u.slice(1):u}
function here(u){return!HOME&&u.split("#")[0]===location.pathname&&u.indexOf("#")<0}

/* ---------- desktop dropdown nav ---------- */
function buildNav(){
 var h='<nav class="ie-nav" aria-label="Main">';
 G.forEach(function(g,i){h+='<div class="ie-dd"><button type="button" class="ie-dd-b" aria-haspopup="true" aria-expanded="false" id="ie-dd'+i+'">'+esc(g[0])+'<i aria-hidden="true">&#9662;</i></button><div class="ie-dd-p" role="menu" aria-labelledby="ie-dd'+i+'">';
  g[1].forEach(function(l){h+='<a role="menuitem" class="'+(here(l[1])?"cur":"")+'" href="'+esc(href(l[1]))+'"><b>'+esc(l[0])+'</b><small>'+esc(l[2])+'</small></a>'});
  h+='</div></div>'});
 return h+'<a class="ie-ln ie-reg" href="/register.html">Register team</a></nav>'}

function wireNav(nav){
 var dds=[].slice.call(nav.querySelectorAll(".ie-dd")),t=0,fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
 function closeAll(except){dds.forEach(function(x){if(x!==except){x.classList.remove("open");x.firstChild.setAttribute("aria-expanded","false")}})}
 function open(x){closeAll(x);x.classList.add("open");x.firstChild.setAttribute("aria-expanded","true")}
 dds.forEach(function(x){var b=x.firstChild,p=x.lastChild;
  b.addEventListener("click",function(e){e.stopPropagation();x.classList.contains("open")?(closeAll(),0):open(x)});
  if(fine){x.addEventListener("mouseenter",function(){clearTimeout(t);open(x)});x.addEventListener("mouseleave",function(){clearTimeout(t);t=setTimeout(function(){x.classList.remove("open");b.setAttribute("aria-expanded","false")},180)})}
  x.addEventListener("focusin",function(){if(!fine)return;open(x)});
  b.addEventListener("keydown",function(e){if(e.key==="ArrowDown"||e.key==="Enter"||e.key===" "){e.preventDefault();open(x);var a=p.querySelector("a");a&&a.focus()}});
  p.addEventListener("keydown",function(e){var a=[].slice.call(p.querySelectorAll("a")),i=a.indexOf(d.activeElement);
   if(e.key==="ArrowDown"){e.preventDefault();a[(i+1)%a.length].focus()}else if(e.key==="ArrowUp"){e.preventDefault();(i>0?a[i-1]:b).focus()}
   else if(e.key==="Escape"){closeAll();b.focus()}else if(e.key==="Tab"&&!e.shiftKey&&i===a.length-1)closeAll()})});
 d.addEventListener("click",function(e){if(!nav.contains(e.target))closeAll()});
 d.addEventListener("keydown",function(e){if(e.key==="Escape")closeAll()});
 var sy0=scrollY;addEventListener("scroll",function(){if(Math.abs(scrollY-sy0)>60){sy0=scrollY;if(!nav.matches(":hover"))closeAll()}},{passive:true})}

/* ---------- mobile sheet (inner pages; the home page keeps its own #mx sheet, built from the same list) ---------- */
function sheetHTML(){var h='<div class="mh"><a class="mhome" href="'+(HOME?"#a":"/")+'">Home</a><span>Menu</span><button type="button" class="mx" aria-label="Close menu">&#10005;</button></div>';
 G.forEach(function(g,i){h+='<div class="mgrp'+(i?" shut":"")+'" role="group" aria-label="'+esc(g[0])+'"><h5 tabindex="0" role="button" aria-expanded="'+(i?"false":"true")+'"><em>0'+(i+1)+'</em>'+esc(g[0])+'<s aria-hidden="true"></s></h5><div class="mlist">';
  g[1].forEach(function(l){h+='<a class="mo'+(here(l[1])?' cur':'')+'" href="'+esc(href(l[1]))+'"><b>'+esc(l[0])+'</b><small>'+esc(l[2])+'</small></a>'});h+='</div></div>'});
 return h}

function themeBtn(){if(d.getElementById("ie-th")||!window.ieAccent)return;var b=d.createElement("button");b.id="ie-th";b.className="ie-th";b.type="button";b.setAttribute("aria-label","Switch colour theme");b.title="Colour: default / blue / LastWave";b.innerHTML="<i></i>";b.onclick=function(){ieAccent.next()};d.body.appendChild(b)}

/* ---- shorter home page: secondary sections fold up (nothing deleted, anchors open them) + one squad at a time ---- */
var FOLD=[]; /* v3.0: no "Show details" folds, every section is fully shown */
function foldHome(){
 FOLD.forEach(function(id){var sec=d.getElementById(id),w=sec&&sec.querySelector(":scope>.w");if(!w||w.querySelector(":scope>.ie-fold"))return;
  var kids=[].slice.call(w.children),head=[],i=0;while(i<kids.length&&i<4&&(/^H[1-3]$/.test(kids[i].tagName)||kids[i].classList.contains("kk")||kids[i].classList.contains("lead")||kids[i].tagName==="P"&&i>0))head.push(kids[i++]);
  var rest=kids.slice(i);if(!rest.length)return;
  var f=d.createElement("div");f.className="ie-fold";f.id="fold-"+id;rest.forEach(function(k){f.appendChild(k)});
  var b=d.createElement("button");b.type="button";b.className="ie-fold-b";b.setAttribute("aria-expanded","false");b.setAttribute("aria-controls",f.id);b.textContent="Show details";
  b.onclick=function(){toggle(sec,b)};w.appendChild(b);w.appendChild(f);sec.classList.add("ie-folded");f.setAttribute("inert","")});
 function toggle(sec,b,force){var on=force!==undefined?force:!sec.classList.contains("ie-open"),f=sec.querySelector(".ie-fold");sec.classList.toggle("ie-open",on);b=b||sec.querySelector(".ie-fold-b");if(b){b.textContent=on?"Hide details":"Show details";b.setAttribute("aria-expanded",on)}if(f){if(on)f.removeAttribute("inert");else f.setAttribute("inert","")}if(on)setTimeout(function(){try{dispatchEvent(new Event("resize"))}catch(e){}},60)}
 function openHash(){var id=(location.hash||"").slice(1),sec=id&&d.getElementById(id);if(sec&&sec.classList.contains("ie-folded")){toggle(sec,null,true);setTimeout(function(){sec.scrollIntoView({behavior:"smooth",block:"start"})},80)}}
 addEventListener("hashchange",openHash);d.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute("href").slice(1),sec=id&&d.getElementById(id);if(sec&&sec.classList.contains("ie-folded")&&!sec.classList.contains("ie-open")){toggle(sec,null,true)}},true);
 openHash();window.ieOpenSection=function(id){var sec=d.getElementById(id);if(sec&&sec.classList.contains("ie-folded"))toggle(sec,null,true)}}
function squadTabs(){var r=d.getElementById("r");if(!r)return;var bar;
 function build(){var L=[].slice.call(r.querySelectorAll(".lu"));if(!L.length)return;r.classList.add("ie-tabs");if(!bar){bar=d.createElement("div");bar.className="ie-sqtabs";var first=L[0];first.parentNode.insertBefore(bar,first)}
  var cur=L.filter(function(x){return x.classList.contains("ie-cur")})[0]||L[0];
  bar.innerHTML=L.map(function(x){var h=x.querySelector(".lh h3");return'<button type="button" class="ch'+(x===cur?" on":"")+'" data-id="'+x.id+'">'+(function(t){return /^\d+$/.test(t)?"Squad "+t:t})(h?h.textContent.trim():"")+'</button>'}).join("");
  L.forEach(function(x){x.classList.toggle("ie-cur",x===cur)})}
 build();d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".ie-sqtabs button");if(!b)return;[].forEach.call(r.querySelectorAll(".lu"),function(x){x.classList.toggle("ie-cur",x.id===b.dataset.id)});build()});
 try{new MutationObserver(function(m){if(m.some(function(x){return x.target===r||x.target.classList&&x.target.classList.contains("w")}))build()}).observe(r,{childList:true,subtree:false})}catch(e){}}
function init(){
 /* v91: no floating colour button (colour is in the player sheet and the home Theme panel) */
 if(HOME){foldHome();squadTabs()}
 var btn=d.getElementById("mb"),nl=d.getElementById("nl"),host;
 /* desktop dropdown nav */
 if(HOME){host=d.querySelector("#hd .hd");var brand=host&&host.querySelector(".br,a");if(host){var w=d.createElement("div");w.innerHTML=buildNav();var nav=w.firstChild;host.insertBefore(nav,(host.querySelector(".pn"))||(brand?brand.nextSibling:host.firstChild));wireNav(nav)}}
 else{host=d.querySelector("header.bh");if(host){var w2=d.createElement("div");w2.innerHTML=buildNav();var nav2=w2.firstChild;var old=host.querySelector("nav");host.insertBefore(nav2,old||host.querySelector("#ie-more"));wireNav(nav2)}}
 /* mobile sheet on inner pages */
 if(!HOME&&host){
  nl=d.createElement("nav");nl.id="nl";nl.className="nl";nl.setAttribute("aria-label","Site menu");nl.innerHTML=sheetHTML();
  btn=d.createElement("button");btn.id="mb";btn.type="button";btn.className="ie-hb";btn.setAttribute("aria-haspopup","true");btn.setAttribute("aria-label","Open menu");
  btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  host.insertBefore(btn,d.getElementById("ie-more")||null);d.body.appendChild(nl);
  btn.onclick=function(e){e.stopPropagation();nl.classList.toggle("open")};
  nl.querySelector(".mx").onclick=function(){nl.classList.remove("open")};
  nl.addEventListener("click",function(e){var h5=e.target.closest&&e.target.closest("h5");if(h5){var g=h5.parentNode;g.classList.toggle("shut");h5.setAttribute("aria-expanded",g.classList.contains("shut")?"false":"true")}});
  nl.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.tagName==="H5"){e.preventDefault();e.target.click()}});
  function sync(){var o=nl.classList.contains("open");d.body.classList.toggle("menu-open",o);btn.setAttribute("aria-expanded",o?"true":"false")}
  new MutationObserver(sync).observe(nl,{attributes:true,attributeFilter:["class"]});
  d.addEventListener("click",function(e){if(nl.classList.contains("open")&&!nl.contains(e.target)&&!btn.contains(e.target))nl.classList.remove("open");else if(e.target.closest&&e.target.closest("#nl a.mo"))nl.classList.remove("open")});
  d.addEventListener("keydown",function(e){if(e.key==="Escape"&&nl.classList.contains("open")){nl.classList.remove("open");btn.focus()}})}
 fx()}

/* ---------- motion ---------- */
function reduced(){return R.getAttribute("data-motion")==="reduce"||(R.getAttribute("data-motion")!=="full"&&matchMedia("(prefers-reduced-motion:reduce)").matches)||R.classList.contains("noanim")}
function fx(){
 if(reduced())return;
 /* reveal on scroll (inner pages; the home page has its own) */
 if(!d.querySelector(".rv")&&"IntersectionObserver" in window){
  var t=[].slice.call(d.querySelectorAll("main>*,.card,.tile,.wrap>*")).filter(function(e){return!e.closest("#nl")&&!e.hasAttribute("data-fx")}).slice(0,80);
  if(t.length){R.classList.add("fx-on");var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.08,rootMargin:"0px 0px -4% 0px"});
   t.forEach(function(e,i){e.setAttribute("data-fx","");e.style.setProperty("--d",Math.min(i%6*.06,.3)+"s");io.observe(e)});
   setTimeout(function(){t.forEach(function(e){e.classList.add("in")})},2500)}}
 /* button ripple */
 d.addEventListener("pointerdown",function(e){var b=e.target.closest&&e.target.closest(".btn,.cta,.ie-reg");if(!b||b.disabled)return;var r=b.getBoundingClientRect(),z=Math.max(r.width,r.height)*2,p=d.createElement("span");p.className="ie-rip";
  p.style.cssText="width:"+z+"px;height:"+z+"px;left:"+(e.clientX-r.left-z/2)+"px;top:"+(e.clientY-r.top-z/2)+"px";b.appendChild(p);setTimeout(function(){p.remove()},650)},{passive:true});
 field()}

/* ---------- the particle field: a living network that reacts to cursor / finger, click = shockwave ---------- */
function field(){
 if(matchMedia("(pointer:coarse)").matches||R.classList.contains("ie-lite")||(navigator.deviceMemory&&navigator.deviceMemory<=2))return;
 var cv=d.createElement("canvas");cv.id="ie-field";cv.setAttribute("aria-hidden","true");d.body.insertBefore(cv,d.body.firstChild);
 var x=cv.getContext("2d");if(!x)return;
 var coarse=matchMedia("(pointer:coarse)").matches,dpr=Math.min(devicePixelRatio||1,coarse?1.25:1.5),W=0,H=0,P=[],rings=[],mx=-1e4,my=-1e4,run=true,last=0,sy=scrollY;
 function mk(){var r=Math.random();return{x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:Math.random()*1.7+.7,c:r<.07?"255,153,51":r<.14?"19,200,90":r<.5?"L":"B"}}
 function pal(){var c=getComputedStyle(d.documentElement).getPropertyValue("--acr").trim()||"91,140,255";return c}
 var PAL=pal();d.addEventListener("ie-accent",function(){PAL=pal()});
 function col(c){return c==="B"?PAL:c==="L"?(PAL==="252,132,12"?"245,179,53":"165,192,255"):c}
 function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+"px";cv.style.height=H+"px";x.setTransform(dpr,0,0,dpr,0,0);
  var n=Math.round(Math.max(26,Math.min(coarse?46:92,W*H/21000)));while(P.length<n)P.push(mk());P.length=n}
 size();addEventListener("resize",size);
 function pt(e){mx=e.clientX;my=e.clientY}
 addEventListener("pointermove",pt,{passive:true});addEventListener("pointerdown",function(e){pt(e);rings.push({x:e.clientX,y:e.clientY,r:0});if(rings.length>4)rings.shift()},{passive:true});
 addEventListener("pointerup",function(e){if(e.pointerType!=="mouse"){mx=my=-1e4}},{passive:true});d.addEventListener("mouseleave",function(){mx=my=-1e4});
 d.addEventListener("visibilitychange",function(){run=!d.hidden;if(run)requestAnimationFrame(loop)});
 function loop(t){if(!run)return;requestAnimationFrame(loop);if(t-last<(coarse?33:16))return;last=t;
  var dy=(scrollY-sy)*.18;sy=scrollY;x.clearRect(0,0,W,H);
  for(var i=0;i<P.length;i++){var p=P[i];
   var ddx=p.x-mx,ddy=p.y-my,dd=ddx*ddx+ddy*ddy;
   if(dd<22500&&dd>1){var f=(1-Math.sqrt(dd)/150)*.9,m=Math.sqrt(dd);p.vx+=ddx/m*f*.35;p.vy+=ddy/m*f*.35}
   for(var k=0;k<rings.length;k++){var g=rings[k],rx=p.x-g.x,ry=p.y-g.y,rr=Math.sqrt(rx*rx+ry*ry);if(Math.abs(rr-g.r)<34&&rr>1){p.vx+=rx/rr*.55;p.vy+=ry/rr*.55}}
   p.vx*=.985;p.vy*=.985;var sp=Math.abs(p.vx)+Math.abs(p.vy);if(sp<.12){p.vx+=(Math.random()-.5)*.04;p.vy+=(Math.random()-.5)*.04}
   p.x+=p.vx;p.y+=p.vy-dy;if(p.x<-10)p.x=W+10;else if(p.x>W+10)p.x=-10;if(p.y<-10)p.y=H+10;else if(p.y>H+10)p.y=-10}
  x.lineWidth=1;
  for(var a=0;a<P.length;a++){var A=P[a];
   for(var b=a+1;b<P.length;b++){var B=P[b],lx=A.x-B.x,ly=A.y-B.y,l2=lx*lx+ly*ly;if(l2<13000){x.strokeStyle="rgba("+col(A.c)+","+((1-l2/13000)*.34).toFixed(3)+")";x.beginPath();x.moveTo(A.x,A.y);x.lineTo(B.x,B.y);x.stroke()}}
   var cx=A.x-mx,cy=A.y-my,c2=cx*cx+cy*cy;if(c2<32000){x.strokeStyle="rgba(255,255,255,"+((1-c2/32000)*.55).toFixed(3)+")";x.beginPath();x.moveTo(A.x,A.y);x.lineTo(mx,my);x.stroke()}
   x.fillStyle="rgba("+col(A.c)+",.85)";x.beginPath();x.arc(A.x,A.y,A.r,0,6.2832);x.fill()}
  for(var q=rings.length-1;q>=0;q--){var rg=rings[q];rg.r+=9;var al=1-rg.r/300;if(al<=0){rings.splice(q,1);continue}
   x.strokeStyle="rgba("+col("L")+","+(al*.6).toFixed(3)+")";x.lineWidth=2;x.beginPath();x.arc(rg.x,rg.y,rg.r,0,6.2832);x.stroke();x.lineWidth=1}}
 requestAnimationFrame(loop)}

if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",init);else init();
})();

/* keep the music playing while moving around: with a song on, pages open in a frame above this one, so this page (and its player) never unloads */

/* Show the Live section only when a stream with a working link is on */
(function(){
var KEYS=["ie_streams","ie_tourneys","ie_live"],root=document.documentElement;
function ok(u){return/(youtu\.be\/|youtube\.com\/|kick\.com\/)\S+/i.test(String(u||""))}
function arr(v){try{var a=JSON.parse(v);return Array.isArray(a)?a:[]}catch(e){return[]}}
function paint(get){root.classList.toggle("ie-live",ok(get("ie_live"))||arr(get("ie_streams")).some(function(x){return x.s==="live"&&ok(x.url)})||arr(get("ie_tourneys")).some(function(x){return x.s==="live"&&ok(x.yt)}))}
function local(k){try{return localStorage.getItem(k)}catch(e){return null}}
function check(){fetch("https://zmtpzdnwzqoswwvgbdbu.supabase.co/rest/v1/site_data?select=key,value&key=in.("+KEYS.join(",")+")",{headers:{apikey:"sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5"}}).then(function(r){return r.ok?r.json():Promise.reject()}).then(function(rows){var m={};rows.forEach(function(r){m[r.key]=r.value});paint(function(k){return m[k]})}).catch(function(){paint(local)})}
paint(local);check();
addEventListener("storage",function(){paint(local)});
document.addEventListener("visibilitychange",function(){if(!document.hidden)check()});
setInterval(function(){if(!document.hidden)check()},60000);
})();
