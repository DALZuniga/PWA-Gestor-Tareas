const STATIC_CACHE = "pwa-supreme-static-v1";
const DYNAMIC_CACHE = "pwa-supreme-dynamic-v1";

const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/styles.css",
  "/manifest.json",

  // JS principal
  "/src/app.js",

  // Vistas
  "/src/pages/home.js",
  "/src/pages/splash.js",

  // Componentes
  "/src/components/header.js",

  // DB + utils
  "/src/db/indexedDB.js",
  "/src/utils/notifications.js",

  // Íconos (asegúrate de que existan)
  "/assets/icons/icon-192.png",
  "/assets/icons/icon-512.png"
];

// INSTALL – precache de assets estáticos
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// ACTIVATE – limpiar caches viejas
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== STATIC_CACHE && key !== DYNAMIC_CACHE)
          .map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// FETCH – estrategias de caché
self.addEventListener("fetch", (event) => {
  const req = event.request;

  // Solo manejamos GET
  if (req.method !== "GET") return;

  // Navegación: Network First (para que la app se actualice)
  if (req.mode === "navigate") {
    event.respondWith(networkFirst(req));
    return;
  }

  const url = new URL(req.url);

  // Archivos estáticos de nuestro origen → Cache First
  if (
    url.origin === self.location.origin &&
    (url.pathname.endsWith(".css") ||
      url.pathname.endsWith(".js") ||
      url.pathname.endsWith(".png") ||
      url.pathname.endsWith(".jpg") ||
      url.pathname.endsWith(".jpeg") ||
      url.pathname.endsWith(".svg") ||
      url.pathname.startsWith("/assets/"))
  ) {
    event.respondWith(cacheFirst(req));
    return;
  }

  // Por defecto: Network First
  event.respondWith(networkFirst(req));
});

// Estrategia: Cache First
async function cacheFirst(req) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(req);
  if (cached) return cached;

  const res = await fetch(req);
  cache.put(req, res.clone());
  return res;
}

// Estrategia: Network First con fallback a caché
async function networkFirst(req) {
  const cache = await caches.open(DYNAMIC_CACHE);

  try {
    const fresh = await fetch(req);
    cache.put(req, fresh.clone());
    return fresh;
  } catch (err) {
    const cached = await cache.match(req);
    if (cached) return cached;

    // Fallback final: si es navegación, devolvemos el index.html
    if (req.mode === "navigate") {
      const staticCache = await caches.open(STATIC_CACHE);
      const indexCached = await staticCache.match("/index.html");
      if (indexCached) return indexCached;
    }

    // Si no hay nada, devolvemos un error normal
    return new Response("Sin conexión y sin recurso en caché.", {
      status: 503,
      headers: { "Content-Type": "text/plain" },
    });
  }
}
