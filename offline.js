const cachePrefix = "piratreino-offline-" + self.registration.scope + "-";
const cacheName = cachePrefix + "8f83f72d86ff14dfaf38ce5499ce092a276c3b36c8865fd0ec50e976d97e2ccd";
const entry = new URL("index.html", self.registration.scope).href;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.add(new Request(entry, { cache: "reload" }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.mode !== "navigate") return;
  const url = new URL(request.url);
  url.hash = "";
  url.search = "";
  if (url.href !== entry && url.href !== self.registration.scope) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(entry)) || fetch(request);
  })());
});
