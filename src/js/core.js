
/* --- ux.js --- */
(function(){if(window.__ieRaf)return;window.__ieRaf=1;var r=window.requestAnimationFrame.bind(window),c=window.cancelAnimationFrame.bind(window),lt=0,n=0,m={};window.requestAnimationFrame=function(cb){var id=++n;function go(){m[id]=r(function(t){if(t!==lt&&t-lt<13)return go();lt=t;delete m[id];cb(t)})}go();return id};window.cancelAnimationFrame=function(id){if(m[id]!=null){c(m[id]);delete m[id]}else c(id)}})();
(function(){
var d=document,p=location.pathname.replace(/\/$/,'')||'/',home=(p==='/'||p==='/index.html');
function el(t,id,h){var e=d.createElement(t);if(id)e.id=id;if(h)e.innerHTML=h;d.body.appendChild(e);return e}
var bar=el('div','ie-prog');
function sc(){var h=d.documentElement,m=h.scrollHeight-innerHeight;bar.style.width=(m>0?scrollY/m*100:0)+'%'}
addEventListener('scroll',sc,{passive:true});sc();

var tt=el('div','ie-toast');window.ieToast=function(m){tt.textContent=m;tt.classList.add('on');clearTimeout(tt._t);tt._t=setTimeout(function(){tt.classList.remove('on')},2600)};
if(!home){d.body.classList.add('ie-sub');
 var L=[['/','🏠','Home'],['/tournaments.html','🏆','Events'],['/register.html','📝','Register'],['/squads.html','👥','Squads'],['/rules.html','📜','Rules']];
 el('nav','',L.map(function(x){return'<a href="'+x[0]+'"'+(p===x[0]?' class="on"':'')+'><i>'+x[1]+'</i>'+x[2]+'</a>'}).join('')).className='ie-bn';
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08});
  function rv(r){[].forEach.call((r||d).querySelectorAll('.card,.ev,.pcx,.dc2,.hof,.stats>div,.ch>div,.mil>div'),function(n){if(n.dataset.rv)return;n.dataset.rv=1;n.classList.add('ie-rv');io.observe(n)})}
  rv();new MutationObserver(function(){rv()}).observe(d.body,{childList:true,subtree:true})}}
})();
/* v26: self-heal for "only broken on my device": clear stale caches/workers once per release, and show errors instead of a blank page */
(function(){var R='v43',k='ie_rel';try{if(localStorage.getItem(k)!==R){localStorage.setItem(k,R);if('caches' in window)caches.keys().then(function(a){a.forEach(function(n){caches.delete(n)})});if(navigator.serviceWorker)navigator.serviceWorker.getRegistrations().then(function(a){a.forEach(function(g){g.update()})})}}catch(e){}
addEventListener('error',function(e){try{console.warn('IE error:',e.message)}catch(x){}});
if(/[?&]reset=1/.test(location.search)){try{localStorage.clear();sessionStorage.clear()}catch(e){}if(navigator.serviceWorker)navigator.serviceWorker.getRegistrations().then(function(a){a.forEach(function(g){g.unregister()})});if('caches' in window)caches.keys().then(function(a){a.forEach(function(n){caches.delete(n)})});setTimeout(function(){location.replace(location.pathname)},500)}})();

(function(){try{var a=localStorage.getItem("ie_anim");if(a===null){var c={};try{c=JSON.parse(localStorage.getItem("ie_ctl")||"{}")}catch(e){}
a=c.anim==="off"?"0":c.anim==="on"?"1":((window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2)?"0":"1")}
try{localStorage.removeItem("ie_anim")}catch(e){}}catch(e){}})();

/* v33: apply "Site control" settings from the Control Room on every page */
(function(){var SB="https://zmtpzdnwzqoswwvgbdbu.supabase.co",KEY="sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5",P=location.pathname,OWN=/admin|owner|studio|money/.test(P);
function get(){try{return JSON.parse(localStorage.getItem("ie_ctl")||"{}")}catch(e){return{}}}
function apply(c){var d=document,h=d.head,st=d.getElementById("ie-ctl-st");if(!st){st=d.createElement("style");st.id="ie-ctl-st";h.appendChild(st)}
var css="";if(c.c1)css+=":root{--ac:"+c.c1+"!important;"+(c.c2?"--ac2:"+c.c2+"!important;":"")+"}";
Object.keys(c.hide||{}).forEach(function(k){if(/^[a-z]+$/.test(k))css+="#"+k+"{display:none!important}a[href=\"#"+k+"\"]{display:none!important}"});st.textContent=css;
var a=d.querySelector("#artist h2");if(a&&c.aname)a.textContent=c.aname+" · our visual artist";
var b=d.getElementById("ie-bn-top");if(b)b.remove();if(c.bannerOn&&c.bannerTxt&&d.body&&!OWN){b=d.createElement(c.bannerLink?"a":"div");b.id="ie-bn-top";if(c.bannerLink&&/^(https:\/\/|\/|#|mailto:)/i.test(c.bannerLink)){b.href=c.bannerLink;b.target="_blank";b.rel="noopener"}b.textContent=c.bannerTxt;b.style.cssText="display:block;text-align:center;padding:9px 14px;background:#ff6a00;color:#fff;font:700 13px system-ui,sans-serif;text-decoration:none";d.body.insertBefore(b,d.body.firstChild)}
var m=d.getElementById("ie-maint");if(m)m.remove();d.documentElement.style.overflow="";var own=false;try{own=!!localStorage.getItem("ie_owner")}catch(e){}
var VIS=/[?&]visitor=1(&|$)/.test(location.search);if(VIS)own=false;
if(c.maint&&!OWN&&!own&&d.body){d.documentElement.style.overflow="hidden";m=d.createElement("div");m.id="ie-maint";m.style.cssText="position:fixed;inset:0;z-index:99999;background:#0b0b0b;color:#fff;display:grid;place-items:center;text-align:center;padding:24px;font:16px/1.5 system-ui,sans-serif";m.innerHTML='<div><div style="font:800 2rem system-ui;color:#ff6a00">INDIAN ELITE</div><p style="max-width:420px;margin:12px auto"></p></div>';m.querySelector("p").textContent=c.maintMsg||"We are upgrading the site. Back soon.";d.body.appendChild(m)}
if(c.regOpen===false&&/register/.test(P)&&d.body&&!d.getElementById("ie-regc")){var mn=d.querySelector("main");if(mn){mn.innerHTML='<div id="ie-regc" style="padding:40px 0;text-align:center"><h1>Registration closed</h1><p></p><p><a href="/">← Back to the website</a></p></div>';mn.querySelector("p").textContent=c.regMsg||"Registrations are closed right now."}}}
function run(){apply(get())}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me/"]');if(!a)return;var c=get();if(c.swa&&/wa\.me\/916263771810/.test(a.href))a.href=a.href.replace(/wa\.me\/\d+/,"wa.me/"+c.swa);else if(c.awa&&/wa\.me\/918276839212/.test(a.href))a.href=a.href.replace(/wa\.me\/\d+/,"wa.me/"+c.awa);else if(c.wa&&/wa\.me\/919064977097/.test(a.href))a.href=a.href.replace(/wa\.me\/\d+/,"wa.me/"+c.wa)},true);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
if(!OWN)try{fetch(SB+"/rest/v1/site_data?key=eq.ie_ctl&select=value",{headers:{apikey:KEY}}).then(function(r){return r.json()}).then(function(d){if(d&&d[0]){localStorage.setItem("ie_ctl",d[0].value);run()}}).catch(function(){})}catch(e){}})();

/* v34: bot trap. Hidden field real people never fill; bots do. */
(function(){function arm(){document.querySelectorAll("form").forEach(function(f){if(f.__hp)return;f.__hp=1;var i=document.createElement("input");i.type="text";i.name="website";i.tabIndex=-1;i.autocomplete="off";i.setAttribute("aria-hidden","true");i.style.cssText="position:absolute;left:-9999px;width:1px;height:1px;opacity:0";f.appendChild(i);f.addEventListener("submit",function(e){if(i.value){e.preventDefault();e.stopImmediatePropagation()}},true)})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",arm);else arm();setTimeout(arm,1500)})();

/* v35: toolbox + trust strip + accessibility */
(function(){var P=location.pathname;if(/admin|owner|studio|money/.test(P))return;var SB="https://zmtpzdnwzqoswwvgbdbu.supabase.co",KEY="sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5",d=document,ls=localStorage,dp=null;
function E(t,a,h){var e=d.createElement(t);for(var k in a)e.setAttribute(k,a[k]);if(h!=null)e.innerHTML=h;return e}
function go(){
// 1 skip link + 2 offline banner
var m=d.querySelector("main")||d.querySelector("section");if(m&&!d.getElementById("main"))m.id="main";var s=E("a",{href:"#main",id:"ie-skip"},"Skip to content");d.body.insertBefore(s,d.body.firstChild);
var ob=E("div",{id:"ie-off","role":"status"},"You are offline. Some things may not work.");d.body.appendChild(ob);function net(){ob.style.display=navigator.onLine?"none":"block"}addEventListener("online",net);addEventListener("offline",net);net();
// 3 text size
var z=+ls.getItem("ie_zoom")||1;function sz(v){z=Math.max(.9,Math.min(1.3,Math.round(v*10)/10));ls.setItem("ie_zoom",z);d.body.style.zoom=z}if(z!==1)d.body.style.zoom=z;
// 4 trust strip
if(!d.getElementById("ie-trust")){d.body.appendChild(E("div",{id:"ie-trust"},'<a href="/privacy.html">Privacy</a> · <a href="/terms.html">Terms &amp; rules</a> · <a href="/">Status</a> · <a href="mailto:indianelite08@gmail.com">Contact</a><br>Independent community. Not affiliated with Garena or Free Fire. We never ask for your game password or OTP.'))}
// more-menu items (plus.js draws them inside the dropdown; there are no floating buttons)
var dpr=null;function tg(){}
function toast(t){var x=E("div",{class:"ie-ts"},t);d.body.appendChild(x);setTimeout(function(){x.remove()},2200)}
window.ieToast=toast;
window.ieMoreItems=[
 {i:"🔍",t:"Search the site",k:"/",f:function(){sr()}},
 {i:"📤",t:"Share this page",f:function(){var u=location.href,t=d.title;if(navigator.share)navigator.share({title:t,url:u}).catch(function(){});else if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){toast("Link copied")})}},
 {i:"🔗",t:"Copy page link",f:function(){if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(function(){toast("Link copied")});else toast(location.href)}},
 {i:"💬",t:"Send feedback",f:function(){fb()}},
 {i:"⌨️",t:"Keyboard shortcuts",k:"?",f:function(){hp()}},
 {i:"⬆️",t:"Back to top",k:"T",f:function(){scrollTo({top:0,behavior:"smooth"})}}];
addEventListener("beforeinstallprompt",function(e){e.preventDefault();dpr=e;window.ieCanInstall=1;document.dispatchEvent(new Event("ie-install"))});
window.ieInstall=function(){if(dpr){dpr.prompt();dpr=null}else toast("On iPhone: tap Share, then Add to Home Screen")};
if(/iphone|ipad/i.test(navigator.userAgent)&&!navigator.standalone)window.ieCanInstall=1;
(function(){try{var n=+localStorage.getItem("ie_visits")||0;if(!sessionStorage.getItem("ie_seen")){sessionStorage.setItem("ie_seen","1");localStorage.setItem("ie_visits",++n)}
 if(n<2||localStorage.getItem("ie_noinstall"))return;
 addEventListener("beforeinstallprompt",function(){if(document.getElementById("ie-inst"))return;var box=document.createElement("div");box.id="ie-inst";box.style.cssText="position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9000;max-width:360px;margin:auto;display:flex;gap:8px;padding:10px;border-radius:16px;background:#111;color:#fff;border:1px solid #333";
  [["Install the Indian Elite app",function(){window.ieInstall()}],["Not now",function(){localStorage.setItem("ie_noinstall","1")}]].forEach(function(x,i){var b=document.createElement("button");b.type="button";b.textContent=x[0];b.style.cssText="min-height:44px;padding:0 14px;border-radius:10px;border:0;cursor:pointer;"+(i?"background:none;color:#bbb":"flex:1;background:#fff;color:#111;font-weight:700");b.onclick=function(){x[1]();box.remove()};box.appendChild(b)});
  document.body.appendChild(box)})}catch(e){}})();
// modal helper
function md(h){var o=E("div",{class:"ie-md"},'<div class="ie-mb">'+h+'</div>');o.onclick=function(e){if(e.target===o)o.remove()};d.body.appendChild(o);return o}
addEventListener("keydown",function(e){if(e.key==="Escape"){d.querySelectorAll(".ie-md").forEach(function(x){x.remove()});tg(0)}});
// quick search
var L0=[["Home","/"],["Privacy policy","/privacy.html"],["Terms and rules","/terms.html"],["Visual artist","/#artist"],["Tryouts","/#j"],["Store","/#shop"],["Role quiz","/#qz"],["Sponsors","/#spn"]];
function menuList(){var o=[],seen={};((window.ieMenu||[]).reduce(function(a,g){return a.concat(g[1])},[]).concat(L0)).forEach(function(x){if(!seen[x[1]]){seen[x[1]]=1;o.push([x[0],x[1]])}});return o}
function sr(){var L=menuList();var o=md('<input id="ie-q" placeholder="Search pages and sections..." autocomplete="off"><div id="ie-r"></div>'),q=o.querySelector("#ie-q"),r=o.querySelector("#ie-r"),sel=0,cur=[];function f(){var v=q.value.toLowerCase().trim();cur=L.filter(function(x){return!v||x[0].toLowerCase().indexOf(v)>-1});sel=0;r.innerHTML=cur.map(function(x,i){return'<a href="'+x[1]+'" class="'+(i?"":"on")+'">'+x[0]+"</a>"}).join("")||"<p>No match</p>"}q.oninput=f;q.onkeydown=function(e){var a=r.querySelectorAll("a");if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:-1)+a.length)%a.length;a.forEach(function(n,i){n.classList.toggle("on",i===sel)})}else if(e.key==="Enter"&&a[sel])location.href=a[sel].getAttribute("href")};f();q.focus()}
// feedback
function fb(){var o=md('<h3>Send feedback</h3><p>Found a bug or have an idea? Tell us. Please do not share passwords.</p><textarea id="ie-fm" maxlength="800" placeholder="What happened? What should we improve?"></textarea><input id="ie-fc" maxlength="60" placeholder="Your name or WhatsApp (optional)"><button id="ie-fs" type="button">Send</button><div id="ie-fo"></div>');o.querySelector("#ie-fs").onclick=function(){var m=o.querySelector("#ie-fm").value.trim();if(m.length<5){o.querySelector("#ie-fo").textContent="Please write a little more.";return}this.disabled=true;fetch(SB+"/rest/v1/entries",{method:"POST",headers:{apikey:KEY,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({payload:{type:"feedback",msg:m,from:o.querySelector("#ie-fc").value.trim(),page:P,ua:navigator.userAgent.slice(0,80),ts:new Date().toISOString()}})}).then(function(r){o.querySelector("#ie-fo").textContent=r.ok?"Thank you! Sent.":"Could not send. Try again later.";if(r.ok)setTimeout(function(){o.remove()},1400)}).catch(function(){o.querySelector("#ie-fo").textContent="Could not send. Check your internet."})}}
// shortcuts help
function hp(){md('<h3>Keyboard shortcuts</h3><p><kbd>/</kbd> or <kbd>Ctrl</kbd>+<kbd>K</kbd> search</p><p><kbd>?</kbd> this help</p><p><kbd>T</kbd> back to top</p><p><kbd>Esc</kbd> close</p>')}
addEventListener("keydown",function(e){var t=e.target&&e.target.tagName;if(/INPUT|TEXTAREA|SELECT/.test(t)||e.target.isContentEditable)return;if(e.key==="/"||(e.key.toLowerCase()==="k"&&(e.ctrlKey||e.metaKey))){e.preventDefault();sr()}else if(e.key==="?"){hp()}else if(e.key.toLowerCase()==="t"&&!e.ctrlKey&&!e.metaKey){scrollTo({top:0,behavior:"smooth"})}})}
if(d.body)go();else addEventListener("DOMContentLoaded",go)})();

/* v36: prefetch pages on hover/touch so navigation feels instant */
(function(){var done={};function pf(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a||a.origin!==location.origin||a.target==="_blank"||/#/.test(a.getAttribute("href"))&&a.pathname===location.pathname)return;if(/^\/(admin|api|control)/.test(a.pathname)||done[a.pathname])return;done[a.pathname]=1;var l=document.createElement("link");l.rel="prefetch";l.href=a.pathname;document.head.appendChild(l)}
document.addEventListener("pointerover",pf,{passive:true});document.addEventListener("touchstart",pf,{passive:true})})();


/* --- plus.js --- */
/* Indian Elite · shared extras (v41). One dropdown instead of floating buttons, social links, closing note, smooth page changes. */
(function(){
var d=document,P=location.pathname,SB="https://zmtpzdnwzqoswwvgbdbu.supabase.co",KEY="sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5";
if(/admin|control-room/.test(P))return;
var home=(P==="/"||/\/index\.html$/.test(P));
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function E(t,c,h){var e=d.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function X(){try{return JSON.parse(ls("ie_x")||"{}")||{}}catch(e){return{}}}
/* ---- settings from the Control Room (key ie_x), cached on the device, refreshed each visit ---- */
function pull(cb){try{fetch(SB+"/rest/v1/site_data?key=eq.ie_x&select=value",{headers:{apikey:KEY}}).then(function(r){return r.json()}).then(function(j){if(j&&j[0]&&j[0].value){ls("ie_x",j[0].value);cb&&cb()}}).catch(function(){})}catch(e){}}
window.ieX=X;
/* ---- social links ---- */
var SOC=[["instagram","Instagram","M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm5 5a4 4 0 100 8 4 4 0 000-8zm5.5-1.2a1 1 0 100 2 1 1 0 000-2z"],["youtube","YouTube","M21.6 7.2a2.5 2.5 0 00-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 002.4 7.2 26 26 0 002 12a26 26 0 00.4 4.8 2.5 2.5 0 001.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 001.8-1.8A26 26 0 0022 12a26 26 0 00-.4-4.8zM10 15V9l5 3z"],["discord","Discord","M19 5.5A16 16 0 0015 4.3l-.5 1a14 14 0 00-5 0l-.5-1A16 16 0 005 5.5C2.6 9 2 12.4 2.3 15.8A16 16 0 007 18.2l1-1.6a10 10 0 01-1.6-.8l.4-.3a11.5 11.5 0 0010.4 0l.4.3a10 10 0 01-1.6.8l1 1.6a16 16 0 004.7-2.4c.4-3.9-.6-7.3-2.7-10.3zM9.3 13.8c-.8 0-1.4-.7-1.4-1.6s.6-1.6 1.4-1.6 1.4.7 1.4 1.6-.6 1.6-1.4 1.6zm5.4 0c-.8 0-1.4-.7-1.4-1.6s.6-1.6 1.4-1.6 1.4.7 1.4 1.6-.6 1.6-1.4 1.6z"],["whatsapp","WhatsApp","M12 3a9 9 0 00-7.7 13.6L3 21l4.5-1.2A9 9 0 1012 3zm4.6 12.4c-.2.6-1.2 1.1-1.7 1.1-.4 0-1 .2-3.2-.7-2.7-1.1-4.4-3.8-4.5-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4z"],["telegram","Telegram","M21 4L3 11l5 2 2 6 3-4 5 4zM8 13l9-6"],["x","X (Twitter)","M4 4l16 16M20 4L4 20"],["facebook","Facebook","M14 8h3V4h-3a4 4 0 00-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8z"],["twitch","Twitch","M4 3h17v11l-5 5h-4l-3 3v-3H4zM16 8v4M12 8v4"],["kick","Kick","M5 4h4v6l5-6h5l-6 7 6 9h-5l-4-6-1 2v4H5z"],["snapchat","Snapchat","M12 3c3 0 4.5 2.2 4.5 5l.1 1.5 1.9.5-1 1.5.9 1.8-2 .9c-.3 1.4-1.4 2.2-1.9 2.6l.3 1.3-2.8-.5-2.8.5.3-1.3c-.5-.4-1.6-1.2-1.9-2.6l-2-.9.9-1.8-1-1.5 1.9-.5.1-1.5C7.5 5.2 9 3 12 3z"],["linkedin","LinkedIn","M5 9h3v10H5zM6.5 4.5a1.7 1.7 0 110 3.4 1.7 1.7 0 010-3.4zM10 9h3v1.5c.5-1 1.6-1.7 3-1.7 2.6 0 3.5 1.6 3.5 4.2V19h-3v-5.2c0-1.3-.4-2-1.5-2s-2 .8-2 2.2V19h-3z"],["threads","Threads","M12 4c4 0 7 3 7 8s-3 8-7 8-7-3-7-8 3-8 7-8zm3 7c-.5-2-3-2.5-4.5-1.5S9.5 13 11.5 13.5 15 13 15 11z"],["reddit","Reddit","M12 8c3 0 6 1.5 6 4.5S15 18 12 18s-6-2.5-6-5.5S9 8 12 8zm0 0l1-4 4 1M9.5 12.5h.01M14.5 12.5h.01M10 15c1 .8 3 .8 4 0"],["website","Website","M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"]];
function socials(){var x=X(),o=x.social||{},out=[];SOC.forEach(function(s){var u=String(o[s[0]]||"").trim();if(u&&/^https?:\/\//i.test(u))out.push({k:s[0],n:s[1],p:s[2],u:u})});
 (x.socialExtra||[]).forEach(function(e){if(e&&e.n&&/^https?:\/\//i.test(e.u||""))out.push({k:"x",n:String(e.n).slice(0,24),p:SOC[13][2],u:e.u})});return out}
function socHTML(list,cls){return list.map(function(s){return'<a class="'+cls+'" href="'+esc(s.u)+'" target="_blank" rel="noopener" aria-label="'+esc(s.n)+'" title="'+esc(s.n)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+s.p+'"/></svg></a>'}).join("")}
/* ---- the dropdown ("More") ---- */
function animOn(){return true}
var IDS=["search","share","copy","feedback","keys","top"];
function build(){
 if(d.getElementById("ie-morepop"))return;
 var host=d.querySelector("header.bh");
 if(!host&&!home)return;
 var btn=null;
 if(host){btn=E("button","ie-morebtn","<span>⋮</span>");btn.id="ie-more";btn.type="button";btn.setAttribute("aria-haspopup","true");btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-label","More options");host.appendChild(btn)}
 var pop=E("div","ie-pop");pop.id="ie-morepop";pop.hidden=true;pop.setAttribute("role","menu");d.body.appendChild(pop);
 function label(t){return typeof t==="function"?t():t}
 function row(i,t,k,fn,keep){var b=E("button","ie-pr","<i>"+i+"</i><span>"+esc(label(t))+"</span>"+(k?"<kbd>"+k+"</kbd>":""));b.type="button";b.setAttribute("role","menuitem");b.onclick=function(){fn(b);if(keep){var s=b.querySelector("span");s.textContent=label(t)}else close()};return b}
 function paint(){
  pop.innerHTML="";var x=X(),hide=x.menuHide||[];
  var items=(window.ieMoreItems||[]).slice();
  items.forEach(function(it,n){if(!it.id)it.id=IDS[n]||("i"+n)});
  var lastH=null,count=0;
  items.forEach(function(it){
   if(it.show&&!it.show())return;
   if(it.h){lastH=it.h;pop.appendChild(E("div","ie-ph",esc(it.h)));return}
   if(it.info){var inf=E("div","ie-info",it.info());if(inf.textContent)pop.appendChild(inf);return}
   if(hide.indexOf(it.id)>-1)return;
   pop.appendChild(row(it.i,it.t,it.k,it.f,it.keep));count++});
  (x.menuLinks||[]).forEach(function(l){if(l&&l.t&&/^(\/|https:\/\/)/.test(l.u||"")){var a=E("a","ie-pr","<i>🔗</i><span>"+esc(l.t)+"</span>");a.href=l.u;if(/^https/.test(l.u)){a.target="_blank";a.rel="noopener"}pop.appendChild(a)}});
  var rec=recent();if(rec.length){pop.appendChild(E("div","ie-ph","Recently visited"));rec.forEach(function(r){var a=E("a","ie-pr","<i>🕘</i><span>"+esc(r.t)+"</span>");a.href=r.u;pop.appendChild(a)})}
  pop.appendChild(row("🏠","Home","",function(){var a=document.createElement("a");a.href="/";document.body.appendChild(a);a.click();a.remove()}));if(window.ieCanInstall&&hide.indexOf("install")<0)pop.appendChild(row("📲","Install app","",function(){window.ieInstall()}));
  var so=socials();if(so.length){pop.appendChild(E("div","ie-ph","Follow us"));pop.appendChild(E("div","ie-psoc",socHTML(so,"ie-sa")))}
 }
 function open(){paint();pop.hidden=false;if(btn)btn.setAttribute("aria-expanded","true");requestAnimationFrame(function(){pop.classList.add("on")})}
 function close(){pop.classList.remove("on");if(btn)btn.setAttribute("aria-expanded","false");setTimeout(function(){pop.hidden=true},160)}
 window.ieMoreToggle=function(){pop.hidden?open():close()};
 if(btn)btn.onclick=function(e){e.stopPropagation();window.ieMoreToggle()};
 d.addEventListener("click",function(e){if(!pop.hidden&&!pop.contains(e.target)&&e.target!==btn&&!(e.target.closest&&e.target.closest("[data-ie-more]")))close()});
 d.addEventListener("keydown",function(e){if(e.key==="Escape"&&!pop.hidden)close()});
 d.addEventListener("ie-install",function(){if(!pop.hidden)paint()});
}
/* recently visited pages, kept on this device only */
var NAMES={"/":"Home","/tournaments.html":"Tournaments","/register.html":"Register","/squads.html":"Squads","/results.html":"Results","/rules.html":"Rules & FAQ","/dream.html":"Our dream","/community.html":"Fan zone"};
function recent(){try{return JSON.parse(ls("ie_recent")||"[]").filter(function(r){return r.u!==(home?"/":P)}).slice(0,3)}catch(e){return[]}}
(function(){var key=home?"/":P;if(!NAMES[key])return;var a;try{a=JSON.parse(ls("ie_recent")||"[]")}catch(e){a=[]}a=a.filter(function(r){return r.u!==key});a.unshift({u:key,t:NAMES[key]});ls("ie_recent",JSON.stringify(a.slice(0,6)))})();
/* ---- home page: same actions as chips inside the existing menu bar ---- */
function homeBar(){
 var bar=d.getElementById("mx-bar");if(!bar||bar.__p)return;bar.__p=1;
 function chip(t,fn){var b=E("button","mx-chip",t);b.type="button";b.onclick=fn;return b}
 var sp=bar.querySelector(".sp"),at=function(n){bar.insertBefore(n,sp)};

 var mo=chip("⋮ More",function(e){window.ieMoreToggle&&window.ieMoreToggle()});mo.setAttribute("data-ie-more","1");at(mo);
 var soc=d.getElementById("mx-soc");if(soc){var l=socials();if(l.length)soc.innerHTML=socHTML(l,"ie-sa")}
}
/* ---- heartfelt closing note + social row, above the footer ---- */
function closing(){
 var x=X(),c=x.closing||{};if(c.on===false)return;if(/^Page not found/i.test(d.title))return;
 var host=d.querySelector("footer")||d.getElementById("ie-trust");
 if(!host||d.getElementById("ie-close"))return;
 var title=c.title||"Thank you for being here",txt=c.text||"Indian Elite began as a few friends, one old phone and a big dream. Every match we lost taught us something. Every person who cheered when we had nothing is the reason we kept going.\n\nIf you ever felt like nobody was watching, we see you. You are part of this family, today and always.",sig=c.sign||"With all our hearts, Indian Elite";
 var sec=E("section","ie-close");sec.id="ie-close";
 var so=socials();
 sec.innerHTML='<div class="ie-cl"><div class="ie-heart" aria-hidden="true">♥</div><h2>'+esc(title)+'</h2>'+String(txt).split(/\n{2,}/).map(function(p){return"<p>"+esc(p).replace(/\n/g,"<br>")+"</p>"}).join("")+'<div class="ie-sign">'+esc(sig)+'</div>'+(so.length?'<div class="ie-soc">'+socHTML(so,"ie-sa")+'</div>':"")+'</div>';
 host.parentNode.insertBefore(sec,host);
}
function navFix(){var n=d.querySelector("header.bh nav"),a=n&&n.querySelector("a.on");if(a){n.style.scrollBehavior="auto";n.scrollLeft=a.offsetLeft-(n.clientWidth-a.offsetWidth)/2;setTimeout(function(){n.style.scrollBehavior=""},50)}}
function run(){build();homeBar();closing();navFix()}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",run);else run();
setTimeout(homeBar,1200);
pull(function(){var o=d.getElementById("ie-close");if(o)o.remove();closing();var s=d.getElementById("ie-more");homeBar()});
/* ---- smoother: lazy images, no layout jump ---- */
d.addEventListener("DOMContentLoaded",function(){[].forEach.call(d.images,function(i,n){if(!i.hasAttribute("loading")&&n>1)i.loading="lazy";if(!i.hasAttribute("decoding"))i.decoding="async"})});
})();


/* --- plus2.js --- */
/* Indian Elite · v42 extras: 25 small working features. Everything runs in the browser; settings are kept on the device. */
(function(){
var d=document,h=d.documentElement,P=location.pathname;
if(/admin|control-room/.test(P))return;
var SB="https://zmtpzdnwzqoswwvgbdbu.supabase.co",KEY="sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5";
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
function J(k,def){try{return JSON.parse(ls(k)||"")||def}catch(e){return def}}
function X(){return window.ieX?window.ieX():J("ie_x",{})}
function toast(m){(window.ieToast||function(){})(m)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
/* ---------- preferences: 1 high contrast, 2 readable font, 3 night shade, 4 lite mode ---------- */
var pref=J("ie_pref",{});pref.lite=false;
function applyPref(){["hc","dys","night","lite"].forEach(function(k){h.classList.toggle("ie-"+k,!!pref[k])});
 var o=d.getElementById("ie-nightov");if(pref.night&&!o&&d.body){o=d.createElement("div");o.id="ie-nightov";o.setAttribute("aria-hidden","true");d.body.appendChild(o)}else if(!pref.night&&o)o.remove()}
function setPref(k){pref[k]=!pref[k];ls("ie_pref",JSON.stringify(pref));applyPref()}
/* 5 auto lite mode on data saver / slow network (only when the visitor has not chosen) */
/* v87: low-end devices (<=4 GB memory, <=4 cores, data saver, 2G/3G) get lite mode automatically, silently. Visitors can switch it off in the menu. */
if(d.body)applyPref();else d.addEventListener("DOMContentLoaded",applyPref);
/* 6 pause animations while the tab is hidden */
d.addEventListener("visibilitychange",function(){h.classList.toggle("ie-bg",d.hidden)});
/* 16 external links safe, 17 broken images fade out */
function fixLinks(){[].forEach.call(d.querySelectorAll('a[target="_blank"]'),function(a){var r=(a.getAttribute("rel")||"");if(!/noopener/.test(r))a.setAttribute("rel",(r+" noopener noreferrer").trim())})}
addEventListener("load",function(){fixLinks();setTimeout(fixLinks,2500)});
addEventListener("error",function(e){var t=e.target;if(t&&t.tagName==="IMG"&&!t.__bad){t.__bad=1;t.style.visibility="hidden"}},true);
/* 19 structured data for search engines, built from the Control Room social links */
function ld(){if(d.getElementById("ie-ld")||!(P==="/"||/index\.html$/.test(P)))return;var s=X().social||{},same=Object.keys(s).map(function(k){return s[k]}).filter(function(u){return/^https:/.test(u)}),o={"@context":"https://schema.org","@type":"SportsOrganization","name":"Indian Elite","sport":"Free Fire esports","description":"Indian Free Fire esports team and tournament community."};if(same.length)o.sameAs=same;var t=d.createElement("script");t.type="application/ld+json";t.id="ie-ld";t.textContent=JSON.stringify(o);d.head.appendChild(t)}
addEventListener("load",ld);
/* ---------- next match: 11 countdown, 12 local time, 13 calendar file ---------- */
var NEXT=null;
function pickNext(a){var now=Date.now(),live=a.filter(function(t){return t.s==="live"})[0];if(live)return{t:live,live:1};var up=a.filter(function(t){var x=new Date(t.start).getTime();return t.s==="up"&&x>now}).sort(function(p,q){return new Date(p.start)-new Date(q.start)})[0];return up?{t:up}:null}
function loadNext(){NEXT=pickNext(J("ie_tourneys",[]));try{fetch(SB+"/rest/v1/site_data?key=eq.ie_tourneys&select=value",{headers:{apikey:KEY}}).then(function(r){return r.json()}).then(function(j){if(j&&j[0]){ls("ie_tourneys",j[0].value);NEXT=pickNext(JSON.parse(j[0].value))}}).catch(function(){})}catch(e){}}
function cd(ms){var m=Math.floor(ms/6e4),dd=Math.floor(m/1440),hh=Math.floor(m%1440/60),mm=m%60;return dd?dd+"d "+hh+"h":hh?hh+"h "+mm+"m":mm+"m"}
function nextInfo(){if(!NEXT)return"";var t=NEXT.t,x=new Date(t.start),tz="";try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone}catch(e){}
 if(NEXT.live)return"<b>🔴 Live now</b><span>"+esc(t.n)+"</span>";
 var when=isNaN(x)?"":x.toLocaleString([],{weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});
 return"<b>⏱ Next: "+esc(t.n)+"</b><span>Starts in "+cd(x-Date.now())+(when?" · "+esc(when)+" your time"+(tz?" ("+esc(tz)+")":""):"")+"</span>"}
function ics(){if(!NEXT||isNaN(new Date(NEXT.t.start))){toast("No upcoming match with a date yet");return}var t=NEXT.t,s=new Date(t.start),e=new Date(+s+3*36e5),f=function(x){return x.toISOString().replace(/[-:]/g,"").replace(/\.\d+/,"")};
 var body=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Indian Elite//EN","BEGIN:VEVENT","UID:"+f(s)+"@indianelite","DTSTAMP:"+f(new Date),"DTSTART:"+f(s),"DTEND:"+f(e),"SUMMARY:"+String(t.n).replace(/[,;\n]/g," "),"DESCRIPTION:Indian Elite tournament. Register and details on our website.","BEGIN:VALARM","TRIGGER:-PT30M","ACTION:DISPLAY","DESCRIPTION:Match starts in 30 minutes","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
 var a=d.createElement("a");a.href=URL.createObjectURL(new Blob([body],{type:"text/calendar"}));a.download="indian-elite-match.ics";d.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500);toast("Calendar file saved (reminder 30 min before)")}
/* ---------- 9 saved pages, 21 tip of the day, 24 pass status ---------- */
var TIPS=["Land away from the hot drop for a calm early game, then rotate into the first safe zone.","Always check the next zone on the map before you loot the last building.","Heal behind cover, never in the open. Two seconds of safety saves a life.","Callouts win games: say the direction, the distance and the number of enemies.","Keep one grenade for flushing campers out of buildings.","Practice your sensitivity in the training ground for 5 minutes before every match.","Play with a headset and listen for footsteps before you peek.","Reset your squad's loadouts so everyone carries different ammo types.","Don't chase one kill into the open. Take the fight where you have cover.","Review one lost match a week. Find the mistake, fix only that.","Rotate early. Late rotations lose more matches than bad aim.","Keep a gloo wall for every push. It buys the half second you need.","Talk less in the final zone. Short calls only.","Stretch your hands and wrists between matches.","Sleep before a tournament. Reaction time matters more than a long grind."];
function tip(){var t=(X().tips||"").split("\n").map(function(s){return s.trim()}).filter(Boolean);if(!t.length)t=TIPS;return t[Math.floor(Date.now()/864e5)%t.length]}
var KEY0=(P==="/"||/index\.html$/.test(P))?"/":P;
function passInfo(){return""}
/* ---------- 25 read aloud ---------- */
var speaking=false;
function stopSpeak(){speaking=false;try{speechSynthesis.cancel()}catch(e){}}
function speak(){if(speaking){stopSpeak();toast("Stopped reading");return}
 var m=d.querySelector("main")||d.body,txt=(m.innerText||"").replace(/\s+/g," ").trim();if(!txt){toast("Nothing to read here");return}
 var parts=txt.match(/[^.!?]+[.!?]*/g)||[txt],q=[],cur="";parts.forEach(function(s){if((cur+s).length>180){if(cur)q.push(cur);cur=s}else cur+=s});if(cur)q.push(cur);
 speaking=true;toast("Reading aloud. Open the menu to stop.");var i=0;(function next(){if(!speaking||i>=q.length){speaking=false;return}var u=new SpeechSynthesisUtterance(q[i++]);u.lang=d.documentElement.lang||"en";u.onend=next;u.onerror=function(){speaking=false};speechSynthesis.speak(u)})()}
addEventListener("pagehide",stopSpeak);
/* ---------- 14 keyboard navigation: press g, then a letter ---------- */
var GO={h:"/",t:"/tournaments.html",r:"/register.html",s:"/squads.html",l:"/results.html",a:"/rules.html",d:"/dream.html",f:"/community.html"},gt=0;
addEventListener("keydown",function(e){var t=e.target&&e.target.tagName;if(/INPUT|TEXTAREA|SELECT/.test(t)||(e.target&&e.target.isContentEditable)||e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key.toLowerCase();
 if(gt&&Date.now()-gt<1300&&GO[k]){gt=0;e.preventDefault();location.href=GO[k];return}gt=(k==="g")?Date.now():0});
/* ---------- add everything to the ⋮ menu ---------- */
function reset(){if(!confirm("Reset your settings on this device (animations, text size, saved pages)?"))return;["ie_pref","ie_anim","ie_zoom","ie_saved","ie_recent"].forEach(function(k){ls(k,null)});location.reload()}
function add(){var L=window.ieMoreItems;if(!L||L.__v42)return false;L.__v42=1;
 L.push({h:"Next match"},{info:nextInfo},{id:"cal",i:"📅",t:"Add next match to calendar",f:ics,show:function(){return!!NEXT&&!NEXT.live}});
 L.push({h:"For you"},{info:passInfo},{info:function(){return'<b>💡 Tip of the day</b><span>'+esc(tip())+"</span>"}},
  {id:"wa",i:"🟢",t:"Share on WhatsApp",f:function(){open("https://wa.me/?text="+encodeURIComponent((d.title||"Indian Elite")+" "+location.href),"_blank","noopener")}},
  {id:"support",i:"🛠",t:"WhatsApp support",f:function(){var n="916263771810";try{n=(JSON.parse(localStorage.getItem("ie_ctl")||"{}").swa)||n}catch(e){}open("https://wa.me/"+n,"_blank","noopener")}});
 L.push({h:"Comfort"},
  {id:"hc",i:"◐",t:function(){return"High contrast: "+(pref.hc?"On":"Off")},keep:1,f:function(){setPref("hc")}},
  {id:"reset",i:"↺",t:"Reset my settings",f:reset});
 return true}
loadNext();
if(!add())d.addEventListener("DOMContentLoaded",function(){add()});
})();


/* --- v56.js --- */
/* v56: new Control Room options + animation safety nets. Runs on every public page. */
(function () {
  "use strict";
  var P = location.pathname;
  if (/admin|owner|studio|money/.test(P)) return;
  var SB = "https://zmtpzdnwzqoswwvgbdbu.supabase.co",
    KEY = "sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5",
    d = document, root = d.documentElement, timers = [];

  function get() { try { return JSON.parse(localStorage.getItem("ie_ctl") || "{}") } catch (e) { return {} } }
  function E(t, a, h) { var e = d.createElement(t); for (var k in a) e.setAttribute(k, a[k]); if (h != null) e.innerHTML = h; return e }
  function rm() { return root.classList.contains("noanim") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches && root.classList.contains("noanim")) }
  function clean(id) { var n = d.getElementById(id); if (n) n.remove() }
  function pad(n) { return (n < 10 ? "0" : "") + n }

  /* ---------- 1. SAFETY NET: nothing may stay invisible ---------- */
  /* The old observers needed 12-15% of an element on screen, so very tall blocks never appeared. */
  function rescue() {
    var vh = innerHeight || 800;
    [].forEach.call(d.querySelectorAll(".rv:not(.in),.ie-rv:not(.in)"), function (e) {
      var r = e.getBoundingClientRect();
      if (r.bottom < 0 || (r.top < vh * 0.92 && r.bottom > 0)) e.classList.add("in");
    });
  }
  var rt = 0;
  function sched() { if (rt) return; rt = setTimeout(function () { rt = 0; rescue() }, 250) }
  addEventListener("scroll", sched, { passive: true });
  addEventListener("resize", sched);
  setInterval(rescue, 1500);
  /* if the page is still hidden behind the boot class after 2s, show it */
  setTimeout(function () { root.classList.remove("ie-boot") }, 2000);
  /* coming back with the Back button must not show a half-faded page */
  addEventListener("pageshow", function (e) { if (e.persisted) { root.classList.remove("ie-boot"); rescue() } });

  /* ---------- 2. APPLY CONTROL ROOM OPTIONS ---------- */
  var fxStop = null;

  function transitions(c) {
    ["pt-slide", "pt-zoom", "pt-none", "sp-fast", "sp-slow", "no-totop"].forEach(function (k) { root.classList.remove(k) });
    if (c.pt === "slide" || c.pt === "zoom" || c.pt === "none") root.classList.add("pt-" + c.pt);
    if (c.speed === "fast" || c.speed === "slow") root.classList.add("sp-" + c.speed);
    if (c.noTop) root.classList.add("no-totop");
  }

  function progress(c) {
    clean("ie-prog");
    if (!c.prog) return;
    var b = E("div", { id: "ie-prog", "aria-hidden": "true" });
    d.body.appendChild(b);
    var q = 0;
    function up() { q = 0; var h = root.scrollHeight - innerHeight; b.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")" }
    function on() { if (!q) q = requestAnimationFrame(up) }
    addEventListener("scroll", on, { passive: true }); up();
  }

  function countdown(c) {
    clean("ie-cd");
    timers.forEach(clearInterval); timers = [];
    if (!c.cdOn || !c.cdDate) return;
    var t = new Date(c.cdDate).getTime();
    if (isNaN(t)) return;
    var el = E(c.cdLink ? "a" : "div", { id: "ie-cd", role: "timer" });
    if (c.cdLink) { el.href = c.cdLink; if (/^https?:/.test(c.cdLink)) { el.target = "_blank"; el.rel = "noopener" } }
    var top = d.getElementById("ie-bn-top");
    if (top && top.parentNode) top.parentNode.insertBefore(el, top.nextSibling); else d.body.insertBefore(el, d.body.firstChild);
    function tick() {
      var ms = t - Date.now();
      if (ms <= 0) { el.remove(); timers.forEach(clearInterval); return }
      var s = Math.floor(ms / 1000), dd = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
      el.innerHTML = "";
      var l = E("span"); l.textContent = c.cdLabel || "Starts in"; el.appendChild(l);
      var b = E("b"); b.textContent = (dd ? dd + "d " : "") + pad(hh) + "h " + pad(mm) + "m " + pad(ss) + "s"; el.appendChild(b);
    }
    tick(); timers.push(setInterval(tick, 1000));
  }

  function popup(c) {
    clean("ie-pop");
    var p = c.pop;
    if (!p || !p.on || !(p.title || p.text)) return;
    if (/register|admin/.test(P)) return; /* never interrupt a form */
    var key = "ie_pop_" + (String(p.title || "") + String(p.text || "")).length + "_" + (p.id || 0), now = Date.now(), last = 0;
    try { last = +localStorage.getItem(key) || 0 } catch (e) { }
    if (p.freq === "once" && last) return;
    if (p.freq !== "always" && p.freq !== "once" && last && now - last < 864e5) return; /* default: daily */
    setTimeout(function () {
      if (d.getElementById("ie-pop")) return;
      var o = E("div", { id: "ie-pop", role: "dialog", "aria-modal": "true", "aria-label": p.title || "Announcement" });
      var box = E("div", { class: "pb" });
      var x = E("button", { class: "x", type: "button", "aria-label": "Close" }, "×");
      box.appendChild(x);
      if (p.title) { var h = E("h3"); h.textContent = p.title; box.appendChild(h) }
      if (p.text) { var pp = E("p"); pp.textContent = p.text; box.appendChild(pp) }
      if (p.btn && p.link && /^(https?:|\/|#|mailto:)/.test(p.link)) {
        var a = E("a", { class: "go", href: p.link }); a.textContent = p.btn;
        if (/^https?:/.test(p.link)) { a.target = "_blank"; a.rel = "noopener" }
        box.appendChild(a);
      }
      o.appendChild(box); d.body.appendChild(o);
      requestAnimationFrame(function () { o.classList.add("in") });
      try { localStorage.setItem(key, String(now)) } catch (e) { }
      var prev = d.activeElement;
      function close() { o.remove(); d.removeEventListener("keydown", esc); if (prev && prev.focus) try { prev.focus() } catch (e) { } }
      function esc(e) { if (e.key === "Escape") close() }
      d.addEventListener("keydown", esc);
      x.onclick = close; o.addEventListener("click", function (e) { if (e.target === o) close() });
      x.focus();
    }, Math.max(0, Math.min(60, isNaN(parseFloat(p.delay)) ? 4 : parseFloat(p.delay))) * 1000);
  }

  function floatWA(c) {
    clean("ie-fwa");
    if (!c.fwa) return;
    var num = String(c.wa || "919064977097").replace(/\D/g, "");
    var a = E("a", { id: "ie-fwa", class: c.fwaPos === "left" ? "l" : "r", target: "_blank", rel: "noopener" });
    a.href = "https://wa.me/" + num + (c.fwaMsg ? "?text=" + encodeURIComponent(c.fwaMsg) : "");
    a.textContent = "💬 " + (c.fwaLabel || "Chat with us");
    d.body.appendChild(a);
  }

  function seo(c) {
    if (c.seoTitle && (P === "/" || /index/.test(P))) d.title = c.seoTitle;
    if (c.seoDesc && (P === "/" || /index/.test(P))) {
      var m = d.querySelector('meta[name="description"]');
      if (!m) { m = E("meta", { name: "description" }); d.head.appendChild(m) }
      m.setAttribute("content", c.seoDesc);
    }
  }

  function navHide(c) {
    var st = d.getElementById("ie-v56-st");
    if (!st) { st = E("style", { id: "ie-v56-st" }); d.head.appendChild(st) }
    var css = "";
    (c.navHide || []).forEach(function (h) {
      if (/^[a-z0-9\-]+\.html$/i.test(h)) css += '.bh nav a[href$="' + h + '"],.bh nav a[href$="/' + h.replace(".html", "") + '"]{display:none!important}';
    });
    if (c.css) css += String(c.css).slice(0, 8000).replace(/<\/?style/gi, "");
    st.textContent = css;
  }

  /* festive effect: a light canvas, paused when the tab is hidden */
  function festive(c) {
    if (fxStop) { fxStop(); fxStop = null }
    clean("ie-fx");
    var kind = c.fx;
    if (!kind || kind === "none" || rm() || root.classList.contains("lite")) return;
    if (matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches && !c.fxForce) return;
    var cv = E("canvas", { id: "ie-fx", "aria-hidden": "true" }); d.body.appendChild(cv);
    var x = cv.getContext("2d"), W = 0, H = 0, N = innerWidth < 700 ? 26 : 48, ps = [], raf = 0, run = true;
    var cols = kind === "confetti" ? ["#fc840c", "#ff4f7a", "#ffd75e", "#27c26a", "#4aa8ff"] : kind === "diya" ? ["#ffd75e", "#fc840c", "#fff1b8"] : ["#ffffff", "#dbeaff"];
    function size() { W = cv.width = innerWidth; H = cv.height = innerHeight }
    function mk(top) {
      return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r: kind === "snow" ? 1.5 + Math.random() * 2.5 : kind === "diya" ? 1 + Math.random() * 2 : 3 + Math.random() * 4,
        vy: kind === "diya" ? -(0.3 + Math.random() * 0.8) : 0.5 + Math.random() * 1.4, vx: (Math.random() - .5) * .8, a: Math.random() * 6.28, c: cols[Math.random() * cols.length | 0], t: Math.random() * 6.28 }
    }
    size(); for (var i = 0; i < N; i++) ps.push(mk(false));
    addEventListener("resize", size);
    function frame() {
      if (!run) return;
      x.clearRect(0, 0, W, H);
      ps.forEach(function (p, i) {
        p.t += .03; p.x += p.vx + Math.sin(p.t) * .4; p.y += p.vy; p.a += .05;
        x.globalAlpha = kind === "diya" ? .35 + Math.abs(Math.sin(p.t * 2)) * .6 : .9; x.fillStyle = p.c;
        if (kind === "confetti") { x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore() }
        else { x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill() }
        if (kind === "diya" ? p.y < -10 : p.y > H + 10) ps[i] = mk(kind !== "diya");
        if (kind === "diya" && p.y < -10) ps[i].y = H + 10;
      });
      raf = requestAnimationFrame(frame);
    }
    function vis() { if (d.hidden) { run = false; cancelAnimationFrame(raf) } else if (!run) { run = true; frame() } }
    d.addEventListener("visibilitychange", vis); frame();
    fxStop = function () { run = false; cancelAnimationFrame(raf); d.removeEventListener("visibilitychange", vis); removeEventListener("resize", size) };
  }

  function applyAll() {
    var c = get();
    try { transitions(c) } catch (e) { }
    if (!d.body) return;
    [progress, countdown, popup, floatWA, seo, navHide, festive].forEach(function (f) { try { f(c) } catch (e) { try { console.warn("v56", f.name, e.message) } catch (_) { } } });
  }

  function start() {
    applyAll();
    /* newest settings from the database, then re-apply only if something changed */
    var before = localStorage.getItem("ie_ctl");
    try {
      fetch(SB + "/rest/v1/site_data?key=eq.ie_ctl&select=value", { headers: { apikey: KEY } })
        .then(function (r) { return r.json() })
        .then(function (a) { if (a && a[0] && a[0].value && a[0].value !== before) { try { localStorage.setItem("ie_ctl", a[0].value) } catch (e) { } applyAll() } })
        .catch(function () { });
    } catch (e) { }
    rescue();
  }
  /* class names first (before paint where possible) */
  try { transitions(get()) } catch (e) { }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start); else start();
})();

/* v79: fade out before leaving the page (the fade-in is pure CSS in site.css) */
(function(){var r=document.documentElement;
function off(){return r.classList.contains("noanim")||r.classList.contains("pt-none")||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)}
window.addEventListener("pageshow",function(){r.classList.remove("ie-pt-out")});
document.addEventListener("click",function(e){
 if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||off())return;
 var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;
 var h=a.getAttribute("href")||"";
 if(a.target&&a.target!=="_self"||a.hasAttribute("download")||/^(#|mailto:|tel:|javascript:)/i.test(h))return;
 var u;try{u=new URL(a.href,location.href)}catch(x){return}
 if(u.origin!==location.origin||/admin|owner|studio|money/.test(u.pathname))return;
 if(u.pathname===location.pathname&&u.search===location.search)return;
 e.preventDefault();r.classList.add("ie-pt-out");
 setTimeout(function(){location.href=u.href},290);
 setTimeout(function(){r.classList.remove("ie-pt-out")},2500)
},false)})();

/* v2.6 · the ONE site menu. Replaces the old dropdown menus and the three-line menu: one button in the header opens one panel, every group is a horizontal row. */
(function () {
  var d = document; if (/admin|control-room/.test(location.pathname)) return;
  var GROUPS = [["Compete", [["/tournaments.html", "Tournaments", "Events, schedule, groups, points table"], ["/register.html", "Register team", "Enter a tournament"], ["/register.html#status", "My registration", "Approval, group and room"], ["/results.html", "Results", "Winners and final tables"], ["/gallery.html", "Highlights", "Clips, photos and winners"], ["/#lv", "Live & replays", "Streams and replays"]]], ["Team", [["/squads.html", "Squads", "Rosters and player cards"], ["/#f", "Founders", "The people behind it"], ["/#b", "About us", "Who we are"], ["/dream.html", "Our dream", "Where we are headed"], ["/awards.html", "Trophy room", "Awards and certificates"], ["/community.html", "Fan zone", "News and fan polls"]]], ["Play", [["/#mp", "Maps", "All Free Fire maps"], ["/#qz", "Role finder", "Which role are you?"], ["/#gp", "Game plan", "Role tips and callouts"], ["/player.html", "Elite Player", "Music with a wavy seekbar"], ["/rules.html", "Rules & FAQ", "Fair play and answers"]]], ["Shop", [["/shop.html", "Jersey shop", "Pay with UPI, track orders"], ["/#k", "Official kit", "Jerseys and AR try-on"]]], ["Join", [["/#j", "Join tryouts", "Apply to play"], ["/#fq", "Tryout steps", "Before you apply"], ["/#spn", "Partner with us", "Sponsors and collabs"], ["/#support", "Support", "Get technical help"]]]];
  function key(p) { return (p.split("#")[0].replace(/\/index\.html$/, "/").replace(/\.html$/, "")) || "/"; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function build() {
    if (d.getElementById("ie-lm")) return; var hd = d.querySelector("header .hd") || d.querySelector("header"); if (!hd) return;
    var b = d.createElement("button"); b.type = "button"; b.id = "ie-lm"; b.className = "ie-lm"; b.setAttribute("aria-label", "Open menu"); b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "ie-lmd");
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6" fill="currentColor"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" fill="currentColor"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" fill="currentColor"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" fill="currentColor" opacity=".55"/></svg>';
    hd.insertBefore(b, hd.firstChild);
    var sc = d.createElement("div"); sc.className = "ie-lm-sc"; sc.hidden = true;
    var dr = d.createElement("nav"); dr.id = "ie-lmd"; dr.className = "ie-lm-d"; dr.setAttribute("aria-label", "Site menu"); dr.hidden = true;
    var cur = key(location.pathname), n = 0;
    dr.innerHTML = '<div class="lm-top"><a class="lm-home' + (cur === "/" ? " on" : "") + '" href="/">⌂ Home</a><span>Menu</span><button type="button" class="ie-lm-x" aria-label="Close menu">✕</button></div>' +
      GROUPS.map(function (g, gi) { return '<section class="lm-g" aria-label="' + esc(g[0]) + '"><h5><em>0' + (gi + 1) + '</em>' + esc(g[0]) + '</h5><div class="lm-row">' + g[1].map(function (l) { var on = key(l[0]) === cur && l[0].indexOf("#") < 0; return '<a href="' + l[0] + '"' + (on ? ' class="on" aria-current="page"' : "") + ' style="--i:' + (n++) + '"><b>' + esc(l[1]) + '</b><small>' + esc(l[2]) + '</small></a>'; }).join("") + '</div></section>'; }).join("");
    d.body.appendChild(sc); d.body.appendChild(dr);
    function tog(o) { if (o) { var hh = d.querySelector("header"); dr.style.setProperty("--top", Math.round((hh ? hh.getBoundingClientRect().bottom : 60) + 8) + "px"); sc.hidden = dr.hidden = false; void dr.offsetWidth; } d.documentElement.classList.toggle("ie-lm-open", o); b.setAttribute("aria-expanded", o ? "true" : "false"); if (!o) setTimeout(function () { if (!d.documentElement.classList.contains("ie-lm-open")) sc.hidden = dr.hidden = true; }, 360); else dr.querySelector(".lm-home").focus(); }
    b.addEventListener("click", function (e) { e.stopPropagation(); tog(!d.documentElement.classList.contains("ie-lm-open")); });
    sc.addEventListener("click", function () { tog(false); }); dr.querySelector(".ie-lm-x").addEventListener("click", function () { tog(false); b.focus(); });
    dr.addEventListener("click", function (e) { if (e.target.closest("a")) tog(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && d.documentElement.classList.contains("ie-lm-open")) { tog(false); b.focus(); } });
  }
  if (d.body) build(); else d.addEventListener("DOMContentLoaded", build);
})();

/* v2.9 · site basics: one footer with the right year and clickable contacts on every page, auto-links for phone numbers and emails, online/offline messages. */
(function () {
  var d = document; if (/admin|control-room/.test(location.pathname)) return;
  var Y = new Date().getFullYear(), TEL = "+919064977097", MAIL = "indianelite08@gmail.com";
  function home() { return /^\/(index\.html)?$/.test(location.pathname); }
  function footer() {
    if (home()) {
      var cp = d.querySelector(".cp span"); if (cp && !/©\s*\d{4}/.test(cp.textContent)) cp.innerHTML = cp.innerHTML.replace("© Indian Elite", "© " + Y + " Indian Elite");
      [].forEach.call(d.querySelectorAll("a[data-lgl]"), function (a) { if (a.getAttribute("href") === "#") a.setAttribute("href", "/" + a.getAttribute("data-lgl") + ".html"); });
      setTimeout(function () { [].forEach.call(d.querySelectorAll('a[data-dc],a[data-kc]'), function (a) { var h = a.getAttribute("href"); if (!h || h === "#") a.hidden = true; }); }, 3500);
      return;
    }
    if (d.getElementById("ie-ft")) return;
    [].forEach.call(d.querySelectorAll("footer"), function (f) { if (/Back to the website/i.test(f.textContent) || !f.textContent.trim()) f.remove(); });
    if (d.querySelector("footer")) return;
    var f = d.createElement("footer"); f.id = "ie-ft"; f.className = "ie-ft";
    f.innerHTML = '<div class="ie-ft-in"><a class="ie-ft-br" href="/" aria-label="Indian Elite home"><img src="/icon-96.png" width="32" height="32" alt="" loading="lazy">INDIAN<b>ELITE</b></a>' +
      '<nav class="ie-ft-n" aria-label="Footer"><a href="/">Home</a><a href="/tournaments.html">Tournaments</a><a href="/squads.html">Squads</a><a href="/results.html">Results</a><a href="/shop.html">Jersey store</a><a href="/rules.html">Rules</a><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a></nav>' +
      '<p class="ie-ft-c"><a href="tel:' + TEL + '">+91 90649 77097</a><a href="mailto:' + MAIL + '">' + MAIL + '</a><a href="https://www.instagram.com/indianelite.in/" target="_blank" rel="noopener">Instagram</a><a href="https://www.youtube.com/@indianelite_in" target="_blank" rel="noopener">YouTube</a></p>' +
      '<p class="ie-ft-cp">© ' + Y + ' Indian Elite Esports. All rights reserved. Not affiliated with Garena or Free Fire.</p></div>';
    d.body.appendChild(f);
  }
  var PH = /(\+91[\s-]?\d{5}[\s-]?\d{5})|([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;
  function autolink(root) {
    var w = d.createTreeWalker(root || d.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentElement; if (!p || !PH.test(n.nodeValue)) { PH.lastIndex = 0; return NodeFilter.FILTER_REJECT; } PH.lastIndex = 0; return p.closest("a,button,input,textarea,script,style,select,option,[contenteditable],.ie-isl,#ie-lmd,code") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.slice(0, 60).forEach(function (t) {
      var s = t.nodeValue, f = d.createDocumentFragment(), last = 0, m; PH.lastIndex = 0;
      while ((m = PH.exec(s))) { f.appendChild(d.createTextNode(s.slice(last, m.index))); var a = d.createElement("a"); a.textContent = m[0]; a.href = m[1] ? "tel:" + m[1].replace(/[\s-]/g, "") : "mailto:" + m[2]; f.appendChild(a); last = m.index + m[0].length; }
      f.appendChild(d.createTextNode(s.slice(last))); t.parentNode.replaceChild(f, t);
    });
  }
  var tt = 0;
  function say(msg, bad) {
    var t = d.getElementById("ie-net"); if (!t) { t = d.createElement("div"); t.id = "ie-net"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); d.body.appendChild(t); }
    t.className = "ie-net " + (bad ? "bad" : "ok") + " on"; t.textContent = msg; clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, bad ? 6000 : 2600);
  }
  window.ieSay = say;
  function init() { footer(); autolink(); setTimeout(function () { autolink(); }, 2500); }
  if (d.body) init(); else d.addEventListener("DOMContentLoaded", init);
  window.addEventListener("offline", function () { say("You are offline. Some things may not load or save until you are back online.", true); });
  window.addEventListener("online", function () { say("Back online.", false); });
})();
