const CACHE_NAME = "ykt-transporter-v8";
const OFFLINE_URL = "/offline.html";
const STATIC_ASSETS = [
  OFFLINE_URL,
  "/css/main.css",
  "/js/config.js",
  "/js/wasm-engine.js",
  "/js/compat-engine.js",
  "/js/i18n.js",
  "/js/map-engine.js",
  "/js/three-scenes.js",
  "/js/app.js",
  "/wasm/ykt_logistics_core.wasm",
  "/assets/vendor/three.min.js",
  "/assets/vendor/GLTFLoader.js",
  "/assets/vendor/OrbitControls.js",
  "/assets/vendor/leaflet.js",
  "/assets/vendor/leaflet.css",
  "/assets/img/logo-ykt.png",
  "/assets/img/favicon.png",
  "/manifest.webmanifest"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Online page navigations go straight to network (never cached); offline falls back cleanly to /offline.html
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(OFFLINE_URL))
    );
    return;
  }

  if (url.pathname.endsWith(".html") || url.pathname === "/") return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      const networkFetch = fetch(event.request).then(resp => {
        if (resp && resp.status === 200 && !resp.redirected && resp.type === "basic") {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
        }
        return resp;
      }).catch(() => cached);
      return cached || networkFetch;
    })
  );
});
