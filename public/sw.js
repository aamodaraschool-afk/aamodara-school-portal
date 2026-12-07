const CACHE_NAME = "aamodara-dainik-aayojan-v1";
const OFFLINE_URL = "/dainik-aayojan";
const PRECACHE_URLS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
];

async function precacheAppShell() {
  const cache = await caches.open(CACHE_NAME);

  await Promise.all(
    PRECACHE_URLS.map((url) => cache.add(url).catch(() => undefined)),
  );

  try {
    const response = await fetch(OFFLINE_URL, { cache: "reload" });
    if (!response.ok) return;

    await cache.put(OFFLINE_URL, response.clone());
    const html = await response.text();
    const assetUrls = new Set();
    const matcher = /(?:src|href)="(\/_next\/static\/[^"]+)"/g;
    let match = matcher.exec(html);

    while (match !== null) {
      assetUrls.add(match[1].replace(/&amp;/g, "&"));
      match = matcher.exec(html);
    }

    await Promise.all(
      Array.from(assetUrls).map((url) => cache.add(url).catch(() => undefined)),
    );
  } catch {
    // Network unavailable during install — next online visit will fill the cache.
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(precacheAppShell().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function shouldHandle(request) {
  if (request.method !== "GET") return false;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;

  if (request.mode === "navigate" || request.destination === "document") {
    return true;
  }

  if (
    request.destination === "style" ||
    request.destination === "script" ||
    request.destination === "image" ||
    request.destination === "font" ||
    request.destination === "manifest"
  ) {
    return true;
  }

  return url.pathname.startsWith("/_next/static/");
}

function cacheFirstWithNetworkUpdate(event) {
  const { request } = event;

  const network = fetch(request)
    .then((response) => {
      if (response && response.status === 200 && response.type !== "opaque") {
        const copy = response.clone();
        caches
          .open(CACHE_NAME)
          .then((cache) => cache.put(request, copy))
          .catch(() => undefined);
      }
      return response;
    })
    .catch(() => undefined);

  event.waitUntil(network);

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;

      const response = await network;
      if (response && response.ok) return response;
      if (response && response.status < 500) return response;

      if (request.mode === "navigate" || request.destination === "document") {
        const fallback = await cache.match(OFFLINE_URL);
        if (fallback) return fallback;
      }

      return new Response("Offline", {
        status: 503,
        statusText: "Offline",
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    })(),
  );
}

self.addEventListener("fetch", (event) => {
  if (!shouldHandle(event.request)) return;
  cacheFirstWithNetworkUpdate(event);
});
