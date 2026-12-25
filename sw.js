// Zedeira sin conexión. VERSION cambia sola en cada montaje (app_build.py).
// Se abre siempre lo guardado; si hay versión nueva se descarga detrás y sale en la siguiente apertura.
const VERSION='zedeira-20188809b1';
// La música va aparte (audio/): se guarda la primera vez que suena y no se vuelve a descargar con cada versión.
// Si cambia una pista, app_build.py le cambia el nombre solo; las que ya no se usan se borran al activar.
const MUSICA='zedeira-audio';
// En dos veces: sin lo imprescindible no hay versión nueva (sigue la que había); los iconos van después y no pueden estropearla.
const COSAS=['./','manifest.webmanifest','portada.webp'],LUEGO=['icono-192.png','icono-512.png','icono-recorte-512.png','icono-180.png'];
const pide=u=>new Request(u,{cache:'reload'});
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(COSAS.map(pide))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('zedeira-')&&n!=VERSION&&n!=MUSICA).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
  e.waitUntil(caches.open(VERSION).then(c=>Promise.all([...LUEGO.map(u=>c.add(pide(u)).catch(()=>{})),pistasViejas(c)])).catch(()=>{}))});
// pistas guardadas que este juego ya no nombra
const pistasViejas=async c=>{const t=await (await c.match('./')).text(),m=await caches.open(MUSICA);for(const r of await m.keys())if(!t.includes(decodeURIComponent(r.url.split('/').pop())))await m.delete(r)};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||!r.url.startsWith(self.registration.scope))return;
  if(/\/audio\/[^/]+\.ogg$/.test(new URL(r.url).pathname))return e.respondWith(caches.open(MUSICA).then(c=>c.match(r.url).then(x=>x||fetch(r).then(y=>{if(y.status==200)c.put(r.url,y.clone()).catch(()=>{});return y}))));
  e.respondWith(caches.open(VERSION).then(c=>c.match(r.mode=='navigate'?'./':r,{ignoreSearch:true})).then(x=>x||fetch(r)))});
