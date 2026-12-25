const C='coffee-v51',ART='finjan-art-1';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./AfternoonCoffee.ttf'];
self.addEventListener('install',e=>{e.waitUntil(Promise.all([caches.open(C).then(c=>c.addAll(FILES)),caches.open(ART).then(c=>c.add('./art.bin'))]).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==ART).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// pictures never change, so they come from the phone. Everything else asks the network first and falls back to the phone.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const key=u.origin+u.pathname;
if(u.pathname.endsWith('/art.bin')){e.respondWith(caches.open(ART).then(c=>c.match(key).then(h=>h||fetch(e.request).then(r=>{if(r.ok)c.put(key,r.clone());return r}))));return}
const saved=()=>caches.match(key).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html'):undefined));
const net=fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(key,cp))}return r});
const slow=new Promise(ok=>setTimeout(()=>saved().then(r=>r&&ok(r)),4000));
e.respondWith(Promise.race([net.catch(()=>saved().then(r=>r||Response.error())),slow]))});
