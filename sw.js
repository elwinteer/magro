// La app abre siempre desde el teléfono; cada versión nueva se descarga completa y queda lista para la próxima apertura.
const V="__V__",C="magro-"+V,D="magro-datos",F=["./","style.css","data.js","frase.js","etiqueta.js","entreno.js","combina.js","cuanto.js","app.js","paisaje.js","pantallas.js","claude.js","letra.woff2","zxing.js","manifest.json","icon.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==D).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin||/[?&]t=/.test(u.search))return;
  const datos=/productos\.json$|\/ocr\//.test(u.pathname),ir=()=>fetch(r.url,{cache:"no-cache"}).then(async x=>{if(x.ok)await (await caches.open(datos?D:C)).put(r.url,x.clone());return x});
  e.respondWith((async()=>{const m=await (await caches.open(datos?D:C)).match(r.mode==="navigate"?"./":r.url,{ignoreSearch:true});
    if(!m)return ir();if(/productos\.json$/.test(u.pathname))e.waitUntil(ir().catch(()=>{}));return m})())});
