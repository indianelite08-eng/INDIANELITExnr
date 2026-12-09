function ieEnc(c,q){try{var t=document.createElement("canvas");t.width=t.height=48;var x=t.getContext("2d");x.drawImage(c,0,0,48,48);var d=x.getImageData(0,0,48,48).data,a=0;for(var i=3;i<d.length;i+=4)if(d[i]<250){a=1;break}
 if(a){var w=c.toDataURL("image/webp",q||.85);return w.indexOf("data:image/webp")===0?w:c.toDataURL("image/png")}}catch(e){}
 return c.toDataURL("image/jpeg",q||.8)}
(function(){var h=document.documentElement;h.classList.add("ie-boot");var d=0,r=function(){if(d)return;d=1;requestAnimationFrame(function(){h.classList.remove("ie-boot")})};addEventListener("load",r);setTimeout(r,1200)})()
