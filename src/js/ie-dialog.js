/* Indian Elite dialogs: replaces the browser's confirm()/prompt() pop-ups with one themed modal.
   Old code calls confirm()/prompt() synchronously. We show the modal, stop that click, and when the
   person answers we replay the same click once with the answer remembered. Load this file FIRST. */
(function(){
var last=null,ok={},val={},busy=false;
['click','change'].forEach(function(t){document.addEventListener(t,function(e){if(!busy&&!(e.target.closest&&e.target.closest('#ied')))last={t:t,el:e.target}},true)});
var css=document.createElement('style');
css.textContent='#ied{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:18px;background:rgba(0,0,0,.62);backdrop-filter:blur(6px);animation:iedf .2s ease}'+
'#ied .b{width:min(440px,100%);background:var(--card,#16161a);color:var(--tx,#f5f1e8);border:1px solid var(--ln,rgba(255,255,255,.16));border-radius:18px;padding:22px;box-shadow:0 30px 80px -20px #000;animation:iedu .28s cubic-bezier(.2,.8,.2,1)}'+
'#ied p{margin:0 0 14px;line-height:1.5;white-space:pre-wrap;font-size:1rem}#ied textarea,#ied input{width:100%;padding:12px;border-radius:10px;border:1px solid var(--ln,#444);background:transparent;color:inherit;font:inherit;margin-bottom:14px}'+
'#ied .r{display:flex;gap:10px;justify-content:flex-end}#ied button{min-height:44px;padding:0 20px;border-radius:10px;border:1px solid var(--ln,#555);background:transparent;color:inherit;font:700 .95rem system-ui;cursor:pointer;margin:0;width:auto}'+
'#ied button.y{background:var(--ac,#fc840c);border-color:transparent;color:var(--bt,#1a0a00)}#ied button.y.d{background:#e5484d;color:#fff}'+
'@keyframes iedf{from{opacity:0}}@keyframes iedu{from{opacity:0;transform:translateY(14px) scale(.97)}}@media(prefers-reduced-motion:reduce){#ied,#ied .b{animation:none}}';
document.head.appendChild(css);
function show(msg,o,done){
 var prev=document.activeElement,w=document.createElement('div');w.id='ied';
 w.innerHTML='<div class="b" role="alertdialog" aria-modal="true" aria-label="Confirm"><p></p>'+(o.field?'<'+(o.ro?'textarea rows="3" readonly':'input')+' id="iedf"'+(o.ro?'></textarea>':'>'):'')+'<div class="r">'+(o.ro?'':'<button type="button" class="n">Cancel</button>')+'<button type="button" class="y'+(o.danger?' d':'')+'">'+(o.ro?'Close':(o.field?'OK':(o.danger?'Yes, do it':'Confirm')))+'</button></div></div>';
 w.querySelector('p').textContent=msg;var f=w.querySelector('#iedf');if(f){f.value=o.def||'';if(o.ro)f.addEventListener('focus',function(){f.select()})}
 function end(v){document.removeEventListener('keydown',kd,true);w.remove();if(prev&&prev.focus)try{prev.focus()}catch(e){}done(v)}
 function kd(e){if(e.key==='Escape'){e.preventDefault();end(null)}else if(e.key==='Enter'&&!o.ro&&e.target.tagName!=='TEXTAREA'){e.preventDefault();end(f?f.value:true)}}
 w.addEventListener('click',function(e){if(e.target===w)end(null)});
 w.querySelector('.y').onclick=function(){end(f&&!o.ro?f.value:true)};var n=w.querySelector('.n');if(n)n.onclick=function(){end(null)};
 document.addEventListener('keydown',kd,true);document.body.appendChild(w);(f||w.querySelector('.y')).focus();if(f&&o.ro)f.select()}
function replay(){var l=last;if(!l||!l.el||!l.el.isConnected)return;busy=true;setTimeout(function(){try{l.t==='click'?l.el.click():l.el.dispatchEvent(new Event('change',{bubbles:true}))}finally{busy=false}},0)}
var oc=window.confirm;
window.confirm=function(msg){msg=String(msg);if(ok[msg]){delete ok[msg];return true}
 if(!last||!document.body)return oc.call(window,msg);
 show(msg,{danger:/delete|remove|clear|reset|revoke|turn off|sign out|cancel/i.test(msg)},function(v){if(v){ok[msg]=1;replay()}else last=null});return false};
window.prompt=function(msg,def){msg=String(msg);if(Object.prototype.hasOwnProperty.call(val,msg)){var v=val[msg];delete val[msg];return v}
 if(/^copy/i.test(msg)){show(msg.replace(/:$/,'')+' (select and copy)',{field:1,ro:1,def:def||''},function(){});return null}
 if(!last||!document.body)return null;
 show(msg,{field:1,def:def},function(v){if(v!==null){val[msg]=v;replay()}else last=null});return null};
window.ieConfirm=function(msg,cb,danger){show(msg,{danger:danger},function(v){if(v)cb()})};
})();
