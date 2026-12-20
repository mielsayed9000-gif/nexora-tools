const cacheName = 'nexora-care-demo-v1';
const files = ['index.html', 'app.webmanifest', 'icon.svg'];
for (const region of ['cms', 'cqc']) {
  for (const suffix of ['', '-Excel']) {
    files.push(`${region}/${region.toUpperCase()}_Care_Home_Recovery_System${suffix}.html`);
  }
}
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('nexora-care-') && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const path = url.href.slice(self.registration.scope.length).split(/[?#]/)[0] || 'index.html';
  if (files.includes(path)) {
    event.respondWith(caches.open(cacheName).then(async cache =>
      (await cache.match(path)) || fetch(event.request)));
  }
});
