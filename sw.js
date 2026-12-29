/* copia nel dispositivo: l'app si apre anche senza rete. 1b228dfd25 cambia a ogni versione */
const V='sax-tuner-1b228dfd25',FILES=["./", "manifest.webmanifest", "icona-192.png", "lib/three-sax-f14507a9.js", "dati/sax-70662c43.bin", "dati/sax-leggero-2b030b90.bin", "dati/luce-8002d9eb.bin", "dati/contralto-04f557f3.bin"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(V);
  await Promise.all(FILES.map(async f=>{                       // i file con l'impronta nel nome non cambiano mai: si riusano quelli gia' scaricati
    const fisso=/^(dati|lib)[/]/.test(f),r=fisso&&await caches.match(f)||await fetch(f,fisso?{}:{cache:'no-cache'});if(!r.ok)throw new Error(f);await c.put(f,r)}));
  await self.skipWaiting();
})()));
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
