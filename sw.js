/* copia nel dispositivo: l'app si apre anche senza rete. 8da4fa6053 cambia a ogni versione */
const V='sax-tuner-8da4fa6053',FILES=["./", "manifest.webmanifest", "icona-192.png", "lib/three.module.min.js", "lib/addons/utils/BufferGeometryUtils.js", "lib/addons/loaders/EXRLoader.js", "lib/addons/libs/fflate.module.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
/* le prime versioni non sapevano aggiornarsi da sole: se la copia vecchia e' una di quelle, la pagina aperta la ricarico da qui */
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const k=(await caches.keys()).filter(x=>x.startsWith('sax-tuner-')&&x!==V);let antica=false;
  for(const x of k){const r=await (await caches.open(x)).match('./');if(r&&!(await r.text()).includes('nuovaVersione'))antica=true;await caches.delete(x)}
  await self.clients.claim();
  if(antica)for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{});
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
