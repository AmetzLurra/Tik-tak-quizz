const APP_VERSION="v1.2.0",CACHE=`ttq-${APP_VERSION}`,F=["./","index.html","questions.json","manifest.webmanifest","icon-180.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("ttq-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(u.origin!==self.location.origin||e.request.method!=="GET")return;
  const networkFirst=e.request.mode==="navigate"||u.pathname===new URL("./",self.location).pathname||/\.html?$/i.test(u.pathname)||u.pathname.endsWith("/questions.json");
  if(networkFirst){
    e.respondWith(fetch(e.request,{cache:"no-store"}).then(async response=>{
      if(response.ok)await caches.open(CACHE).then(cache=>cache.put(e.request,response.clone()));
      return response;
    }).catch(()=>caches.match(e.request).then(cached=>cached||caches.match("./index.html"))));
    return;
  }
  e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(async response=>{
    if(response.ok)await caches.open(CACHE).then(cache=>cache.put(e.request,response.clone()));
    return response;
  })));
});
