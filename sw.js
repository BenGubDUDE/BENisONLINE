const CACHE_NAME = "benisonline-v5";
const CORE = ["./","./index.html","./style.css","./app.js","./calc.js","./fx.js","./timetable.js","./pet.js","./manifest.webmanifest","./icon.svg"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(CORE)))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  if(new URL(e.request.url).origin!==location.origin)return;
  // network-first so updates show up immediately; cache is the offline fallback
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE_NAME).then(c=>c.put(e.request,copy));return r})
    .catch(()=>caches.match(e.request).then(c=>c||caches.match("./index.html"))));
});
