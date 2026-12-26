// Keeps the page available offline after the first visit. It never reads other sites.
const prefix = 'nexora-care-cms-';
const cacheName = prefix+'23d6c373bbd8';
const files = ['./index.html','./app.webmanifest','./icon.svg','./excel.html'];
self.addEventListener('install',event=>event.waitUntil(
  caches.open(cacheName).then(cache=>cache.addAll(files.map(file=>new Request(file,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for (const key of await caches.keys()) if (key.startsWith(prefix) && key!==cacheName) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url = new URL(event.request.url);
  if (event.request.method!=='GET' || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith((async()=>{
    const cache = await caches.open(cacheName);
    const hit = await cache.match(event.request.mode==='navigate' ? (/\/excel(\.html)?$/.test(url.pathname) ? './excel.html' : './index.html') : event.request,{ignoreSearch:true});
    return hit || fetch(event.request);
  })());
});
