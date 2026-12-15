/* v49: pages are network-first (never stuck on an old copy); images, css and js load instantly from cache and refresh in the background. */
var V='ie-3962ef5801';
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(['/offline.html','/offline.js','/icon-192.png'])}).catch(function(){}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.headers.has('range')||/\.(mp3|m4a|ogg|mp4|webm)(\?|$)|\/audio\//.test(r.url)||!r.url.startsWith(self.location.origin)||/\/(api|rest|auth)\/|admin\.html|control-room|\/assets\/admin\./.test(r.url))return;
 var st=/\/img\/|\.(css|js|png|webp|jpg|woff2?)(\?|$)/.test(r.url);
 if(st){e.respondWith(caches.open(V).then(function(c){return c.match(r).then(function(m){var n=fetch(r).then(function(x){if(x.ok)c.put(r,x.clone());return x}).catch(function(){return m});return m||n})}));return}
 e.respondWith(fetch(r,{cache:'no-cache'}).then(function(x){if(x.ok&&r.mode==='navigate'){var c=x.clone();caches.open(V).then(function(h){h.put(r,c)})}return x}).catch(function(){return caches.match(r).then(function(m){return m||(r.mode==='navigate'?caches.match('/offline.html'):caches.match('/404.html'))})}))});

self.addEventListener('push',function(e){var d={};try{d=e.data.json()}catch(x){d={body:e.data?e.data.text():''}}e.waitUntil(self.registration.showNotification(d.title||'Indian Elite',{body:d.body||'',icon:'/icon-192.png',badge:'/icon-192.png',tag:'ie-room',renotify:true,data:{url:/^\/[^\/]/.test(d.url||'')?d.url:'/tournaments.html'}}))});
self.addEventListener('notificationclick',function(e){var u=(e.notification.data&&e.notification.data.url)||'/tournaments.html';e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(function(c){for(var i=0;i<c.length;i++){if('focus' in c[i]&&c[i].url.indexOf(u)>=0)return c[i].focus()}return clients.openWindow(u)}))});
