/* RONI · service worker. Lo genera el build (src/pwa/swBuild.ts): no editar dist/sw.js a mano. */
const VERSION = "__VERSION__";
const PRECACHE = `roni-precache-${VERSION}`;
const FONTS = "roni-fonts";
const FILES = __FILES__;

self.addEventListener("install", (event) => {
  // La app completa se guarda al instalar: después funciona sin conexión.
  event.waitUntil(caches.open(PRECACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith("roni-precache-") && key !== PRECACHE) await caches.delete(key);
      }
      await self.clients.claim();
    })(),
  );
});

// Tipografía de la marca (Google Fonts): se guarda la primera vez y se actualiza en segundo plano.
const staleWhileRevalidate = async (request) => {
  const cache = await caches.open(FONTS);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);
  return cached || (await network) || Response.error();
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  // Navegación: siempre la app guardada (es una sola página); sin red, igual abre.
  // ignoreVary: algunos servidores responden «Vary: Origin» y, sin esto, el navegador no reconoce lo guardado.
  if (request.mode === "navigate") {
    event.respondWith(caches.match("/index.html", { ignoreVary: true }).then((hit) => hit || fetch(request)));
    return;
  }
  if (url.origin === self.location.origin) {
    event.respondWith(caches.match(request, { ignoreVary: true }).then((hit) => hit || fetch(request)));
    return;
  }
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(staleWhileRevalidate(request));
  }
});
