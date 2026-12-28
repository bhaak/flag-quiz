const CACHE = "flaggen-quiz-v2";
const CACHE_PREFIX = "flaggen-quiz-";
const SCOPE = self.registration.scope;
const INDEX_URL = new URL("./index.html", SCOPE).href;
const ASSET_PATHS = [
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const urls = [INDEX_URL, ...ASSET_PATHS.map((path) => new URL(path, SCOPE).href)];
    await Promise.allSettled(urls.map(async (url) => {
      const response = await fetch(url, { cache: "reload" });
      if (!response.ok) throw new Error(`Failed to cache ${url}: ${response.status}`);
      await cache.put(url, response);
    }));
    if (!(await cache.match(INDEX_URL))) {
      throw new Error("index.html could not be cached");
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isNavigation = event.request.mode === "navigate"
    || url.pathname.endsWith("/")
    || url.pathname.endsWith("/index.html");

  if (isNavigation) {
    const network = fetch(event.request)
      .then(async (response) => {
        if (response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(INDEX_URL, response.clone());
        }
        return response;
      })
      .catch(() => undefined);
    event.waitUntil(network);
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match(INDEX_URL);
        if (cached) return cached;
        const response = await network;
        return response || Response.error();
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then(async (response) => {
        if (response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(event.request, response.clone());
        }
        return response;
      });
    })
  );
});
