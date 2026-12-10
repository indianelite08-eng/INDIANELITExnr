/* Indian Elite v20 · early boot: motion preference, anonymous analytics, scrim sync, site config */
(function(){
  var R=document.documentElement,LS;try{LS=window.localStorage}catch(e){LS=null}
  function lg(k){try{return LS&&LS.getItem(k)}catch(e){return null}}
  /* ---- 1. MOTION: maximum by default. Visitors can switch to Balanced / Reduced / Follow device in the theme panel ---- */
  var mo=lg("ie_motion");if(["max","normal","reduce","system"].indexOf(mo)<0)mo="max";
  R.setAttribute("data-motion",mo);
  var mm=window.matchMedia;
  if(mm&&mo!=="system"){window.matchMedia=function(q){
    if(/prefers-reduced-motion/.test(String(q))){var want=(mo==="reduce");
      var fake={matches:/reduce/.test(String(q))?want:!want,media:String(q),onchange:null,addListener:function(){},removeListener:function(){},addEventListener:function(){},removeEventListener:function(){},dispatchEvent:function(){return false}};return fake}
    return mm.call(window,q)}}
  window.ieMotion=function(v){try{LS.setItem("ie_motion",v)}catch(e){}location.reload()};
  /* ---- 2. site config (synced from Supabase: ie_cfg) ---- */
  var CFG={};try{CFG=JSON.parse(lg("ie_cfg")||"{}")||{}}catch(e){CFG={}}
  window.IE_CFG=CFG;
  if(CFG.discount!=null&&CFG.discount!==""&&window.MERCH_DISCOUNT==null)window.MERCH_DISCOUNT=+CFG.discount;
  /* ---- one admin: the old #admin page now lives inside Elite HQ (admin.html) ---- */
  var EMB=/[?&]embed=1/.test(location.search)||(window.self!==window.top);
  if(EMB)R.classList.add("ie-embed");
  else if(/^#(admin|tools)$/.test(location.hash)){location.replace("admin.html#hub");return}
  var SB_URL="https://zmtpzdnwzqoswwvgbdbu.supabase.co",SB_KEY="sb_publishable_vVlYfTX00L0t7ciay8BoCg_LUwIK0w5";
  var HD={apikey:SB_KEY,"Content-Type":"application/json"};
  /* ---- 3. ANONYMOUS ANALYTICS (no IP, no cookies, respects Do Not Track) ---- */
  var DNT=(navigator.doNotTrack==="1"||window.doNotTrack==="1"),sent=0,MAX=80;
  function rid(){return Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4)}
  var vid=lg("ie_vid");if(!vid){vid=rid();try{LS.setItem("ie_vid",vid)}catch(e){}}
  var sid=null;try{sid=sessionStorage.getItem("ie_sid");if(!sid){sid=rid();sessionStorage.setItem("ie_sid",sid)}}catch(e){sid=rid()}
  function dev(){var w=innerWidth;return w<600?"mobile":w<1000?"tablet":"desktop"}
  function br(){var u=navigator.userAgent;return/Edg\//.test(u)?"Edge":/OPR\//.test(u)?"Opera":/Chrome\//.test(u)?"Chrome":/Firefox\//.test(u)?"Firefox":/Safari\//.test(u)?"Safari":"Other"}
  function os(){var u=navigator.userAgent;return/Android/.test(u)?"Android":/iPhone|iPad|iPod/.test(u)?"iOS":/Windows/.test(u)?"Windows":/Mac OS/.test(u)?"macOS":/Linux/.test(u)?"Linux":"Other"}
  function refHost(){try{if(!document.referrer)return"direct";var h=new URL(document.referrer).hostname.replace(/^www\./,"");return h===location.hostname?"internal":h}catch(e){return"direct"}}
  function theme(){return lg("ie_vtheme")||lg("ie_pl_theme")||"dark"}
  var isAdmin=EMB;try{isAdmin=isAdmin||!!sessionStorage.getItem("ie_ak")||!!sessionStorage.getItem("ie_admin_session")||!!lg("ie_owner")}catch(e){}
  function track(ev,props){
    if(DNT||isAdmin||!ev||sent>=MAX)return;sent++;
    var row={sid:sid,vid:vid,ev:String(ev).slice(0,40),path:(location.hash||"#home").slice(0,60),ref:refHost(),device:dev(),browser:br(),os:os(),theme:theme(),w:innerWidth,lang:(navigator.language||"").slice(0,10),props:props||{}};
    try{fetch(SB_URL+"/rest/v1/analytics_events",{method:"POST",headers:Object.assign({Prefer:"return=minimal"},HD),body:JSON.stringify(row),keepalive:true}).catch(function(){})}catch(e){}
  }
  window.ieTrack=track;
  track("view",{title:document.title.slice(0,60)});
  setInterval(function(){if(!document.hidden)track("ping")},45000);
  /* ---- 4. SCRIMS: which slots are already taken (shared across visitors) ---- */
  window.__ieTaken=[];
  window.ieSend=function(type,obj){track(type+"_submit");try{fetch(SB_URL+"/rest/v1/entries",{method:"POST",headers:Object.assign({Prefer:"return=minimal"},HD),body:JSON.stringify({payload:Object.assign({type:type},obj)}),keepalive:true}).catch(function(){})}catch(e){}};
})();
;
/* Loads site-data.json (made in Admin > Site manager > Share with visitors) so every visitor sees the admin's changes. */
(function(){try{var el=document.getElementById("sd-data");if(!el)return;var d=JSON.parse(el.textContent);if(!d||!d.k||!d.v)return;
var cur=localStorage.getItem("ie_sd_v");if(cur==="local"||cur===String(d.v)||(+cur>0&&+cur>+d.v))return;var DB=window.__ieDb||{};var KS=/^(ie_tourneys|ie_streams|ie_live|ie_links|ie_merch|ie_staff|ie_roles|ie_pl_custom|ie_pl_.+|ie_map_.+|ie_access|ie_banner|ie_cfg|ie_pass_cfg|ie_menu_cfg)$/;
for(var i=localStorage.length-1;i>=0;i--){var n=localStorage.key(i);if(KS.test(n)&&!(n in d.k)&&!DB[n])localStorage.removeItem(n)}
Object.keys(d.k).forEach(function(n){if(KS.test(n)&&!DB[n]){try{localStorage.setItem(n,d.k[n])}catch(e){}}});localStorage.setItem("ie_sd_v",String(d.v))}catch(e){}})();
