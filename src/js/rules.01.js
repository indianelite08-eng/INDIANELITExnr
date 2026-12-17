var wa='https://wa.me/916263771810?text=',$=function(i){return document.getElementById(i)};
$('rp').href=wa+encodeURIComponent('Hi Indian Elite, I want to report: ');$('jn').href=wa+encodeURIComponent('Hi Indian Elite, I want to join the community.');
function show(v){['fq','fp'].forEach(function(x){$(x).hidden=x!==v});document.querySelectorAll('#tb button').forEach(function(b){b.className=b.dataset.v===v?'on':''})}
document.querySelectorAll('#tb button').forEach(function(b){b.onclick=function(){show(b.dataset.v);history.replaceState(null,'','#'+b.dataset.v)}});
if(location.hash==='#fp')show('fp');
