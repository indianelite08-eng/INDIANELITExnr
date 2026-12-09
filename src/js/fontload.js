/* Loads the Google Fonts stylesheet without blocking first paint (replaces an inline onload attribute so CSP can forbid inline handlers). */
(function(){
  var l=document.querySelectorAll('link[data-asyncfont]');
  for(var i=0;i<l.length;i++){(function(e){
    var go=function(){e.media='all'};
    if(e.sheet){go()}else{e.addEventListener('load',go);setTimeout(go,4000)}
  })(l[i])}
})();
