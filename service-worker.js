const CACHE = "sad-v9";
const ASSETS = ["/", "/index.html", "/styles.css", "/auth.js", "/client.js", "/core.js", "/task-model.js", "/workout-model.js", "/reading-model.js", "/routine-model.js", "/demo-data.js", "/assets/sad-mark.svg", "/manifest.webmanifest"];
self.addEventListener("install", event => event.waitUntil(
  caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
));
self.addEventListener("activate", event => event.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
    .then(() => self.clients.claim())
));
self.addEventListener("fetch", event => {
  const requestUrl = new URL(event.request.url);
  if (event.request.method !== "GET" || requestUrl.origin !== self.location.origin || !["http:", "https:"].includes(requestUrl.protocol) || requestUrl.pathname.startsWith("/api/")) return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response.ok) {
          const cacheCopy = response.clone();
          event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request, cacheCopy)));
        }
        return response;
      })
      .catch(async () => (await caches.match(event.request)) || (event.request.mode === "navigate" ? caches.match("/index.html") : Response.error()))
  );
});
