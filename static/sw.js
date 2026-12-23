// Страница открывается из кэша сразу, даже без сети; свежая версия подтягивается в фоне.
const C='vdorogu-v2',CORE=['/','/static/manifest.webmanifest','/static/icon-180.png','/static/icon-192.png','/static/onest-cyrillic-wght-normal.woff2','/static/onest-latin-wght-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
 const key=e.request.mode==='navigate'?'/':e.request;
 const net=fetch(e.request).then(async r=>{if(r.ok)await(await caches.open(C)).put(key,r.clone());return r});
 e.waitUntil(net.catch(()=>{}));e.respondWith(caches.match(key).then(r=>r||net))});
