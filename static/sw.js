// Страница и список открываются из кэша сразу, даже без сети; свежая версия подтягивается в фоне. Фото хранятся на телефоне.
const C='mesta-v1',S='/static/',CORE=['/',S+'data.json',S+'manifest.webmanifest',S+'icon-180.png',...['unbounded','golos-text'].flatMap(f=>['cyrillic','latin'].map(x=>S+f+'-'+x+'-wght-normal.woff2'))];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(CORE);self.skipWaiting()})())});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// После входа страница просит докачать фото, которых ещё нет
self.addEventListener('message',e=>{if(e.data==='photos')e.waitUntil((async()=>{const c=await caches.open(C),r=await c.match(S+'data.json');if(!r)return;for(const x of await r.json())if(x.img&&!await c.match(S+x.img))await c.add(S+x.img).catch(()=>{})})())});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
 const key=e.request.mode==='navigate'?'/':e.request,img=u.pathname.startsWith(S+'img/');
 const load=()=>fetch(e.request).then(async r=>{if(r.status===200)await(await caches.open(C)).put(key,r.clone());return r});
 if(img){e.respondWith(caches.match(key).then(r=>r||load()));return}
 const net=load();e.waitUntil(net.catch(()=>{}));e.respondWith(caches.match(key).then(r=>r||net))});
