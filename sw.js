const CACHE = "medmyst-v16";
const MAX_CACHE_ENTRIES = 80;
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./favicon.ico",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-512.png",
  "./assets/apple-touch-icon.png",
  "./assets/splash.webp",
  "./src/main.js",
  "./src/data/questions.js",
  "./src/data/wordhunt.js",
  "./src/core/rng.js",
  "./src/core/scheduler.js",
  "./src/core/game.js",
  "./src/core/storage.js",
  "./src/core/progress.js",
  "./src/core/share.js",
  "./src/core/practice.js",
  "./src/core/review.js",
  "./src/core/rewarded.js",
  "./src/core/wordgrid.js",
  "./src/core/hunt.js",
  "./src/core/missions.js",
  "./src/core/missed.js",
  "./src/core/notifications.js",
  "./src/core/build-config.js",
  "./src/core/update.js",
  "./src/rewarded-overlay.js",
  "./assets/ambience.mp3",
  "./assets/audio/music-synthwave.mp3",
  "./assets/audio/success.mp3",
  "./assets/audio/explosion.mp3",
  "./assets/audio/applause.mp3",
  "./assets/audio/disappointment.mp3",
  "./PRIVACY_POLICY.md"
];

self.addEventListener("install", (event) => {
  // Precache best-effort: one missing asset must not fail the whole install.
  event.waitUntil(
    caches.open(CACHE).then((cache) => Promise.all(ASSETS.map((asset) => cache.add(asset).catch(() => {}))))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

async function trimCache() {
  const cache = await caches.open(CACHE);
  const keys = await cache.keys();
  if (keys.length <= MAX_CACHE_ENTRIES) return;
  await Promise.all(keys.slice(0, keys.length - MAX_CACHE_ENTRIES).map((key) => cache.delete(key)));
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  // Only same-origin requests. Same-origin means the app's own static assets.
  if (url.origin !== location.origin) return;
  // The worker script itself is managed by the browser; never pin a copy.
  if (url.pathname.endsWith("/sw.js")) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        // Cache only successful, first-party responses. Error pages and
        // opaque/cors responses must never be replayed from the cache.
        if (response.ok && response.type === "basic") {
          const copy = response.clone();
          caches
            .open(CACHE)
            .then((cache) => cache.put(request, copy))
            .then(trimCache)
            .catch(() => {});
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        // Only navigations may fall back to the app shell; an asset request
        // that fails should fail instead of receiving HTML.
        if (request.mode === "navigate") {
          const fallback = await caches.match("./index.html");
          if (fallback) return fallback;
        }
        return Response.error();
      })
  );
});
