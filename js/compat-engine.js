/**
 * YKT Transporter (Yerlikaya Transport) — Arka Plan Cihaz & Tarayıcı Uyumluluk Motoru
 * Masaüstü, mobil, tablet ve eski tarayıcılarda WebGL/WASM performansını sessizce optimize eder ve PWA kaydeder.
 */
(() => {
  function probeWebGL() {
    try {
      const c = document.createElement("canvas");
      if (c.getContext("webgl2")) return { supported: true, version: 2 };
      if (c.getContext("webgl") || c.getContext("experimental-webgl")) return { supported: true, version: 1 };
    } catch (_) {}
    return { supported: false, version: 0 };
  }

  const webgl = probeWebGL();
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conn = navigator.connection || {};
  const saveData = Boolean(conn.saveData || /2g/i.test(conn.effectiveType || ""));
  const isMobile = (window.innerWidth || 1280) <= 767;

  let tier = "high";
  if (!webgl.supported) tier = "minimal";
  else if (saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2)) tier = "eco";
  else if (isMobile || webgl.version === 1) tier = "balanced";

  document.documentElement.dataset.gpuTier = tier;

  function getThreeSettings() {
    const dpr = window.devicePixelRatio || 1;
    if (tier === "minimal") return { enabled: false, pixelRatio: 1, antialias: false };
    if (tier === "eco") return { enabled: true, pixelRatio: Math.min(dpr, 1.25), antialias: false };
    if (tier === "balanced") return { enabled: true, pixelRatio: Math.min(dpr, 1.5), antialias: true };
    return { enabled: true, pixelRatio: Math.min(dpr, 2), antialias: true };
  }

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
        .then(reg => { if (reg && reg.update) reg.update().catch(() => {}); })
        .catch(() => {});
    }, { once: true });
  }

  window.YKT_COMPAT = { tier, webgl, reducedMotion, getThreeSettings };
})();
