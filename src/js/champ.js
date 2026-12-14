/* Latest results card. Control Room > Tournaments > Latest champions overrides the defaults in index.html. */
(function(){function draw(){try{var d=JSON.parse(localStorage.getItem("ie_champ")||"{}");["n","a","b","c"].forEach(function(k){var e=document.querySelector('#champ [data-c="'+k+'"]');if(e&&d[k])e.textContent=d[k]})}catch(e){}}
draw();addEventListener("load",draw);setTimeout(draw,2500)})();
