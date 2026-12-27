const CACHE_NAME = "my-recipes-cache-v20";
const DATA_CACHE_NAME = "my-recipes-data-v1";

const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./icons/icon_192.png",
];

const DATA_URLS = ["recipes/recipes.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS)),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME && key != DATA_CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  // 1. Recipe database: Stale-while-revalidate
  if (DATA_URLS.some((path) => url.pathname.endsWith(path))) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(DATA_CACHE_NAME);

        // Check for an existing cached response
        const cachedResponse = await cache.match(event.request);

        // Request the latest database
        const networkPromise = fetch(event.request)
          .then(async (response) => {
            if (response.ok) {
              await cache.put(event.request, response.clone());
            }

            return response;
          })
          .catch((error) => {
            console.log("Recipe database update failed:", error);
            return null;
          });

        // If cached, return immediately and update in the background
        if (cachedResponse) {
          event.waitUntil(networkPromise);
          return cachedResponse;
        }

        // Otherwise, wait for the network
        const networkResponse = await networkPromise;

        if (networkResponse) {
          return networkResponse;
        }

        return new Response("Recipe database unavailable", {
          status: 503,
          statusText: "Service Unavailable",
        });
      })(),
    );

    return;
  }

  // 2. Navigation requests: Network-first, falling back to cached page if previously visited
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match(event.request)),
    );
    return;
  }

  // 3. Static assets: Cache-first, falling back to network
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== "basic") {
          return response;
        }
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      });
    }),
  );
});
