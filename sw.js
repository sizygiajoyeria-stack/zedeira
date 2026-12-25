// Zedeira sin conexión. VERSION cambia sola en cada montaje (app_build.py).
// Se abre siempre lo guardado; si hay versión nueva se descarga detrás y sale en la siguiente apertura.
const VERSION='zedeira-40920226e3';
// La música va aparte (audio/): se guarda la primera vez que suena y no se vuelve a descargar con cada versión.
// Si cambia una pista, hay que cambiarle el NOMBRE al archivo.
const MUSICA='zedeira-audio';
const COSAS=['./','manifest.webmanifest','icono-192.png','icono-512.png','icono-recorte-512.png','icono-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(COSAS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('zedeira-')&&n!=VERSION&&n!=MUSICA).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||!r.url.startsWith(self.registration.scope))return;
  if(/\/audio\/[^/]+\.ogg$/.test(new URL(r.url).pathname))return e.respondWith(caches.open(MUSICA).then(c=>c.match(r.url).then(x=>x||fetch(r).then(y=>{if(y.status==200)c.put(r.url,y.clone()).catch(()=>{});return y}))));
  e.respondWith(caches.open(VERSION).then(c=>c.match(r.mode=='navigate'?'./':r,{ignoreSearch:true})).then(x=>x||fetch(r)))});
