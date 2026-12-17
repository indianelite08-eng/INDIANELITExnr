/* Hero: the safe zone shrinks and players drop out until one is left. */
(function(){
var hero=document.getElementById('a'),c=document.getElementById('zc');if(!hero||!c)return;
var x=c.getContext&&c.getContext('2d');if(!x)return;
var n=document.getElementById('zn'),s=document.getElementById('zs'),kit=hero.querySelector('.zx-kit');
var still=matchMedia('(prefers-reduced-motion: reduce)').matches,W,H,P,t0,raf=0,seen=true;
function size(){var d=Math.min(devicePixelRatio||1,2);W=hero.clientWidth;H=hero.clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0)}
function drop(){P=[];for(var i=0;i<48;i++)P.push({a:Math.random()*6.283,r:Math.sqrt(Math.random()),out:.04+.92*(i/47),v:(Math.random()-.5)*.25});t0=performance.now();go()}
function draw(now){
  var k=still?.55:Math.min((now-t0)/14000,1),R=Math.hypot(W,H)/2*(1-.78*k),cx=W/2,cy=H*.46,left=0;
  x.clearRect(0,0,W,H);
  x.lineWidth=2;x.strokeStyle='#1FC77E';x.beginPath();x.arc(cx,cy,R,0,6.283);x.stroke();
  x.fillStyle='rgba(240,35,60,.16)';x.beginPath();x.rect(0,0,W,H);x.arc(cx,cy,R,0,6.283,true);x.fill();
  P.forEach(function(p,i){
    var alive=i===47||k<p.out,a=p.a+p.v*k*4,px=cx+Math.cos(a)*p.r*R*.95,py=cy+Math.sin(a)*p.r*R*.95;
    if(alive){left++;x.fillStyle=i===47?'#F5C451':'#F3F5FA';x.fillRect(px-3,py-3,6,6)}
    else{x.fillStyle='rgba(240,35,60,.5)';x.fillRect(px-4,py-1,8,2)}
  });
  if(n.textContent!=left){n.textContent=left;s.textContent=left===1?'Booyah! Tap to drop again':'alive. Tap to drop again'}
  raf=(!still&&seen&&k<1)?requestAnimationFrame(draw):0;
}
function go(){if(!raf)raf=requestAnimationFrame(draw)}
size();drop();
addEventListener('resize',function(){size();go()});
document.getElementById('zb').addEventListener('click',drop);
if(window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(seen)go()}).observe(hero);
if(!still&&matchMedia('(hover:hover)').matches)hero.addEventListener('pointermove',function(e){var r=hero.getBoundingClientRect();kit.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*28+'deg');kit.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*18+'deg')});
})();
