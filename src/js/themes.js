/* v88: third look "lastwave" (lime on deep teal). v75: two looks, both glass dark. "logo" (default) and "blue" (Indigo) (the orange + gold of the logo). Runs first on every page. */
(function(){var r=document.documentElement,K="ie_accent",M={blue:["indigo","#04060d"],logo:["logo","#000000"],lastwave:["lastwave","#030b0b"]};
function get(){return "logo"}
function apply(v){if(!M[v])v="logo";r.setAttribute("data-theme","dark");r.setAttribute("data-accent",M[v][0]);r.classList.remove("no-glass");
 try{var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",M[v][1])}catch(e){}}
function set(v){v="logo";apply(v);try{document.dispatchEvent(new CustomEvent("ie-accent",{detail:v}))}catch(e){}}
function next(){var k=Object.keys(M),i=k.indexOf(get());set(k[(i+1)%k.length])}
window.ieAccent={get:get,set:set,next:next,list:[["logo","Black","Black and saffron","#fc840c","#f5b335"],["blue","Blue","Indigo glass","#5b8cff","#a5c0ff"],["lastwave","LastWave","Lime on deep teal","#c6f100","#e3ff6b"]]};
apply(get());})();
