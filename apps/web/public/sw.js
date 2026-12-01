// Minimal service worker: makes the app installable and lets it open offline.
// Pages: network first, cached copy when offline.
// Hashed bundles (/_expo/static): cache first, they never change.
// MapLibre worker: network first, its file name has no hash.
// Map tiles are not cached here.
const CACHE = "spook-v2";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add("/")));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

/** Fetch and keep a copy, but only of successful responses. */
function fetchAndCache(request) {
  return fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(request, copy));
    }
    return response;
  });
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  // The worker file name has no hash, so it is network first like pages.
  if (
    event.request.mode === "navigate" ||
    url.pathname === "/maplibre-gl-worker.mjs"
  ) {
    event.respondWith(
      fetchAndCache(event.request).catch(() =>
        caches.match(event.request).then((hit) => hit ?? caches.match("/")),
      ),
    );
    return;
  }

  if (url.pathname.startsWith("/_expo/static/")) {
    event.respondWith(
      caches
        .match(event.request)
        .then((hit) => hit ?? fetchAndCache(event.request)),
    );
  }
});
