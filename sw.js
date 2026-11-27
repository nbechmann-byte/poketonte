const CACHE_NAME = "poketonte-pwa-v6";

const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=6",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./js/main.js?v=6",
  "./js/config.js?v=6",
  "./js/levels_data.js?v=6",
  "./js/logic.js?v=6",
  "./js/music.js?v=6",
  "./js/render_avatar.js?v=6",
  "./js/render_props.js?v=6",
  "./js/render_tiles.js?v=6",
  "./js/sound.js?v=6",
  "./js/storage.js?v=6",
  "./js/ui.js?v=6",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

// Network-first so GitHub Pages updates arrive immediately online, with full offline fallback
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === "navigate") return caches.match("./index.html");
          return Response.error();
        })
      )
  );
});
