// Update caches as a complete release. Network-first HTML discovers newer sites.
const name='tide.harbor.v1.3.0';
const index=new URL('./index.html',self.registration.scope).href;
const entry=new URL('./',self.registration.scope).href;
const items=['./index.html','./play.css?v=1.3.0','./academy.css?v=1.3.0',
  './play.mjs?v=1.3.0','./logic.mjs','./art.mjs?v=1.3.0','./net.mjs','./academy.mjs?v=1.3.0',
  './curriculum.mjs','./market.mjs','./beats.mjs','./reconcile.mjs','./journal.css?v=1.3.0','./notebook.mjs?v=1.3.0','./shore-watercolor.webp','../../mark.svg'];
const urls=new Set(items.map(url=>new URL(url,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(name);
  await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(key=>key.startsWith('tide.harbor.')&&key!==name).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  if(req.mode==='navigate'&&(new URL(req.url).pathname===new URL(entry).pathname||new URL(req.url).pathname===new URL(index).pathname)){
    e.respondWith(fetch(req).catch(()=>caches.open(name).then(c=>c.match(index))));
  }else if(urls.has(req.url)){
    e.respondWith(caches.open(name).then(async c=>(await c.match(req))||fetch(req)));
  }
});

