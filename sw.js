// Swirlpop offline support. Bump VERSION whenever any file changes so players get the update.
const VERSION='swirlpop-v10';
const CORE=['./','index.html','candyland.jpg','fredoka.woff2','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET'||new URL(req.url).origin!==location.origin) return;
  const put=res=>{ if(res&&res.ok){ const copy=res.clone(); caches.open(VERSION).then(c=>c.put(req,copy)); } return res; };
  if(req.mode==='navigate'||req.destination==='document'){       // the page itself: newest when online, saved copy when offline
    e.respondWith(fetch(req).then(put).catch(()=>caches.match(req).then(r=>r||caches.match('index.html')))); return; }
  e.respondWith(caches.match(req).then(hit=>{ const net=fetch(req).then(put).catch(()=>hit); return hit||net; }));   // everything else: saved copy first, refresh behind
});
