const CACHE = "south-africa-trip-v48";
const CORE = ["./", "./index.html", "./itinerary-source.html", "./itinerary-source.html?v=20261231-knysna", "./site.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE.map(path => new Request(path, {cache:"reload"})))));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(event.request).then(response => {
      if (!response.ok) return response;
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copy));
      return response;
    }).catch(async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(event.request);
      if (cached) return cached;
      const url = new URL(event.request.url);
      if (url.pathname.endsWith('/itinerary-source.html')) return cache.match('./itinerary-source.html');
      if (event.request.mode === 'navigate' && url.pathname === new URL('./', self.location).pathname) return cache.match('./');
      return Response.error();
    })
  );
});
