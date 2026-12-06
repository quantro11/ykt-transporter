/**
 * YKT Transporter — Akıllı Lazy-Load Motoru
 * Leaflet (147 KB) ve Three.js + GLTFLoader + OrbitControls (737 KB) + 3D GLB modelini
 * yalnızca kullanıcı ilgili bölüme yaklaştığında (550px) yükleyerek ilk açılış hızını maksimize eder.
 */
(() => {
  const loaded = new Map();

  function loadScript(src) {
    if (loaded.has(src)) return loaded.get(src);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Failed to load " + src));
      document.head.appendChild(s);
    });
    loaded.set(src, p);
    return p;
  }

  function loadCss(href) {
    if (loaded.has(href)) return loaded.get(href);
    const p = new Promise(resolve => {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = href;
      l.onload = () => resolve();
      l.onerror = () => resolve();
      document.head.appendChild(l);
    });
    loaded.set(href, p);
    return p;
  }

  async function bootMap(el, kind) {
    if (el.dataset.yktMapBooted) return;
    el.dataset.yktMapBooted = "1";
    await loadCss("/assets/vendor/leaflet.css");
    if (typeof window.L !== "object") await loadScript("/assets/vendor/leaflet.js");
    if (!window.YKT_MAP) await loadScript("/js/map-engine.js");
    if (window.YKT_MAP) {
      if (kind === "network") window.YKT_MAP.initNetworkMap(el);
      else window.YKT_MAP.initContactMap(el);
    }
  }

  async function boot3D(el) {
    if (el.dataset.ykt3dBooted) return;
    el.dataset.ykt3dBooted = "1";
    if (typeof window.THREE !== "object") await loadScript("/assets/vendor/three.min.js");
    if (typeof window.THREE.GLTFLoader !== "function") await loadScript("/assets/vendor/GLTFLoader.js");
    if (typeof window.THREE.OrbitControls !== "function") await loadScript("/assets/vendor/OrbitControls.js");
    if (!window.YKT_3D) await loadScript("/js/three-scenes.js");
    if (window.YKT_3D) window.YKT_3D.initTrailerOptimizer3D(el);
  }

  function observeAndBoot(selector, fn) {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(fn);
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          io.unobserve(en.target);
          fn(en.target);
        }
      });
    }, { rootMargin: "550px 0px" });
    els.forEach(el => io.observe(el));
  }

  function init() {
    observeAndBoot("[data-network-map]", el => bootMap(el, "network"));
    observeAndBoot("[data-contact-map]", el => bootMap(el, "contact"));
    observeAndBoot("[data-optimizer-3d]", el => boot3D(el));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
