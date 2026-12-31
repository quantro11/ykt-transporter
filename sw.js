const CACHE_NAME = "ykt-transporter-v18";
const OFFLINE_URL = "/offline.html";
const STATIC_ASSETS = [
  OFFLINE_URL,
  "/css/fonts.css",
  "/css/main.css",
  "/js/theme-init.js",
  "/js/config.js",
  "/js/wasm-engine.js",
  "/js/compat-engine.js",
  "/js/i18n.js",
  "/js/lazy-media.js",
  "/js/app.js",
  "/js/solution-compare.js",
  "/wasm/ykt_logistics_core.wasm",
  "/assets/fonts/inter-latin.woff2",
  "/assets/fonts/inter-latin-ext.woff2",
  "/assets/fonts/plus-jakarta-sans-latin.woff2",
  "/assets/fonts/plus-jakarta-sans-latin-ext.woff2",
  "/assets/img/logo-ykt.png",
  "/assets/img/favicon.png",
  "/manifest.webmanifest"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_ASSETS.map(asset =>
        new Request(asset, {credentials: "omit", cache: "reload"})
      )))
      .then(() => self.skipWaiting())
      .catch(async error => {
        // An incomplete new shell must never replace the active one.
        await caches.delete(CACHE_NAME);
        throw error;
      })
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => /^ykt-transporter-v\d+$/.test(k) && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => caches.open(CACHE_NAME).then(c => c.match(OFFLINE_URL)))
    );
    return;
  }

  // Only precached exact public asset paths may be served from this cache.
  // Other GETs, query variants, and range requests use normal networking
  // without reading or storing data in Cache Storage.
  if (!STATIC_ASSETS.includes(url.pathname) || url.search || event.request.headers.has("Range")) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(cache =>
      cache.match(event.request).then(cached => cached || fetch(event.request))
    )
  );
});
