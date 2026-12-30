/* copia nel dispositivo: l'app si apre anche senza rete. 5f551c7843 cambia a ogni versione */
const V='sax-tuner-5f551c7843',FILES=["./", "manifest.webmanifest", "icona-192.png", "lib/three-sax-895c6011.js", "dati/sax-70662c43.bin", "dati/sax-leggero-2b030b90.bin", "dati/luce-8002d9eb.bin"],SUONI=["dati/soprano-eee0e932.bin", "dati/contralto-7f3432ca.bin", "dati/tenore-97c23b68.bin", "dati/baritono-869dd59b.bin"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(V);
  await Promise.all(FILES.map(async f=>{                       // i file con l'impronta nel nome non cambiano mai: si riusano quelli gia' scaricati
    const fisso=/^(dati|lib)[/]/.test(f),r=fisso&&await caches.match(f)||await fetch(f,fisso?{}:{cache:'no-cache'});if(!r.ok)throw new Error(f);await c.put(f,r)}));
  for(const f of SUONI){const r=await caches.match(f);if(r)await c.put(f,r)}      // i suoni gia' scaricati passano alla versione nuova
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
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request).then(r=>{
    if(r.ok&&SUONI.some(f=>e.request.url.endsWith(f))){const d=r.clone();e.waitUntil(caches.open(V).then(c=>c.put(e.request,d)))}return r})));
});
