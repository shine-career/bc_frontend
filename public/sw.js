// Service Worker for 777OK Casino PWA
const CACHE_VERSION = "v3";
const CACHE_NAME = `777ok-casino-${CACHE_VERSION}`;

const LOCALE_CODES = ["en", "zh"];

const PRECACHE_RESOURCES = [
  "/",
  "/manifest.json",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  ...LOCALE_CODES.map((lang) => `/locales/${lang}.json`),
];

const CACHE_PATTERNS = [
  /\.(?:png|jpg|jpeg|svg|gif|webp|avif|ico|woff2?)$/,
  /\.(?:js|css)$/,
  /\/_next\/static\//,
  /\/locales\/[a-z]{2}(-[a-z]{2})?\.json$/,
];

function shouldCacheByUrl(url) {
  if (url.includes("/api/")) return false;
  return CACHE_PATTERNS.some((p) => p.test(url));
}

function isStaticResource(url) {
  return (
    /\.(?:png|jpg|jpeg|svg|gif|webp|avif|ico|woff2?|js|css)$/.test(url) ||
    /\/_next\/static\//.test(url) ||
    /\/locales\/[a-z]{2}(-[a-z]{2})?\.json$/.test(url)
  );
}

function shouldCacheResponse(request, response) {
  if (!response || !response.ok) return false;
  const url = request.url;
  if (url.includes("/api/")) return false;
  if (request.mode === "navigate" || request.destination === "document")
    return true;
  return shouldCacheByUrl(url);
}

async function fetchWithCacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const res = await fetch(request);
    if (shouldCacheResponse(request, res)) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, res.clone());
    }
    return res;
  } catch (e) {
    console.error("[SW] Fetch failed:", request.url, e);
    throw e;
  }
}

async function fetchWithNetworkFirst(request) {
  try {
    const res = await fetch(request);
    if (shouldCacheResponse(request, res)) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, res.clone());
    }
    return res;
  } catch (e) {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (request.mode === "navigate") {
      const fallback = await caches.match("/");
      if (fallback) return fallback;
    }
    return new Response("Offline", {
      status: 503,
      statusText: "Service Unavailable",
      headers: { "Content-Type": "text/plain" },
    });
  }
}

self.addEventListener("install", (ev) => {
  ev.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((c) => c.addAll(PRECACHE_RESOURCES))
      .then(() => self.skipWaiting())
      .catch((err) => console.error("[SW] Install failed:", err))
  );
});

self.addEventListener("activate", (ev) => {
  ev.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((n) => n !== CACHE_NAME)
            .map((n) => {
              console.log("[SW] Delete old cache:", n);
              return caches.delete(n);
            })
        )
      )
      .then(() => self.clients.claim())
      .catch((err) => console.error("[SW] Activate failed:", err))
  );
});

self.addEventListener("fetch", (ev) => {
  const { request } = ev;
  if (request.method !== "GET") return;
  const u = new URL(request.url);
  if (u.origin !== self.location.origin) return;

  if (isStaticResource(request.url))
    ev.respondWith(fetchWithCacheFirst(request));
  else ev.respondWith(fetchWithNetworkFirst(request));
});
