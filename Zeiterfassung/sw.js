// Legt die App auf dem Gerät ab, damit sie ohne Internet startet. Neue Versionen werden im Hintergrund geladen.
const C='zeiterfassung-1',F=['./','manifest.webmanifest','icon-192.png','icon-512.png','barlow-400.woff2','barlow-500.woff2','barlow-600.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const key=e.request.mode=='navigate'?self.registration.scope:e.request;
  const net=caches.open(C).then(async c=>{const r=await fetch(e.request.url,{cache:'no-cache'});if(r.ok)await c.put(key,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.open(C).then(c=>c.match(key)).then(r=>r||net));
});
