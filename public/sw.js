// Service worker de Mambore (sin dependencias).
// - Páginas: red primero; sin conexión, la copia guardada o /offline.
//   Así una receta ya abierta se puede seguir cocinando sin cobertura.
// - Estáticos de Next e imágenes: caché primero.
// - API: nada se cachea salvo las lecturas de recetas (red primero).
const VERSION = "v1";
const PAGES = `mambore-pages-${VERSION}`;
const ASSETS = `mambore-assets-${VERSION}`;
const OFFLINE_URL = "/offline";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.add(OFFLINE_URL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => !key.endsWith(VERSION)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) {
      return cached;
    }
    if (fallbackUrl) {
      return (await cache.match(fallbackUrl)) ?? Response.error();
    }
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(ASSETS);
  const cached = await cache.match(request);
  if (cached) {
    return cached;
  }
  const response = await fetch(request);
  if (response.ok || response.type === "opaque") {
    cache.put(request, response.clone());
  }
  return response;
}

function isRecipeRead(url) {
  return url.pathname.startsWith("/api/recipes") || url.pathname === "/api/difficulties";
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") {
    return;
  }
  const url = new URL(request.url);
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, PAGES, OFFLINE_URL));
    return;
  }
  if (url.origin === self.location.origin && url.pathname.startsWith("/api/")) {
    if (isRecipeRead(url)) {
      event.respondWith(networkFirst(request, PAGES));
    }
    return;
  }
  if (url.pathname.startsWith("/_next/static/") || request.destination === "image" || request.destination === "font") {
    event.respondWith(cacheFirst(request));
  }
});
