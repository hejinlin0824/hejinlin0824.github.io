// Offline scope: this game only, never the rest of the collection.
const ver='tide.harbor.v1.0.0';
const list=['./','./index.html','./play.css','./play.mjs','./logic.mjs','./art.mjs','./net.mjs','../../mark.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(ver).then(c=>c.addAll(list))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('tide.harbor.')&&k!==ver).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!list.some(x=>new URL(x,self.registration.scope).href===req.url))return;
 e.respondWith(caches.open(ver).then(async c=>(await c.match(req))||fetch(req)));
});
