/* copia nel dispositivo: l'app si apre anche senza rete. 4a16839693 cambia a ogni versione */
const V='sax-tuner-4a16839693',FILES=["./", "manifest.webmanifest", "icona-192.png", "lib/three.module.min.js", "lib/addons/utils/BufferGeometryUtils.js", "lib/addons/loaders/EXRLoader.js", "lib/addons/libs/fflate.module.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sax-tuner-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
