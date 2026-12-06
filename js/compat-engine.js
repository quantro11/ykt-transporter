/**
 * YKT Transporter (Yerlikaya Transport) — Universal Device, Browser & Vehicle Compatibility Engine
 * Adapts Three.js GPU tier, WebAssembly runtime, touch targets, viewport ergonomics, and In-Vehicle Cockpit HUD
 * across Desktop (4K/Ultrawide), Laptop, Tablet, Mobile (iOS/Android), Legacy Webviews, and Truck/Car Displays.
 */
(() => {
  const STORAGE_KEY = "ykt_compat_profile_v1";

  function probeWebGL() {
    try {
      const c = document.createElement("canvas");
      const gl2 = c.getContext("webgl2", { powerPreference: "high-performance", failIfMajorPerformanceCaveat: false });
      if (gl2) {
        const dbg = gl2.getExtension("WEBGL_debug_renderer_info");
        const renderer = dbg ? gl2.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "WebGL2";
        return { supported: true, version: 2, renderer: String(renderer) };
      }
      const gl1 = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (gl1) return { supported: true, version: 1, renderer: "WebGL1" };
    } catch (_) {}
    return { supported: false, version: 0, renderer: "Canvas2D" };
  }

  function detectEnvironment() {
    const ua = navigator.userAgent || "";
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    const aspect = w / Math.max(h, 1);
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || {};
    const saveData = Boolean(conn.saveData || /2g/i.test(conn.effectiveType || ""));
    const cores = navigator.hardwareConcurrency || 4;
    const memGB = navigator.deviceMemory || 4;
    const isVehicleUA = /AndroidAutomotive|CarPlay|Tesla|QtCarBrowser|Tizen|Automotive|IVI|InVehicle/i.test(ua);
    const isUltrawideCockpit = isVehicleUA || (aspect >= 2.25 && h <= 540 && coarse);
    const isMobile = w <= 767;
    const isTablet = !isMobile && (w <= 1100 || coarse);
    const webgl = probeWebGL();
    const wasm = typeof WebAssembly === "object";

    let deviceClass = "desktop";
    if (isUltrawideCockpit) deviceClass = "vehicle-hud";
    else if (isMobile) deviceClass = "mobile";
    else if (isTablet) deviceClass = "tablet";

    let autoTier = "high";
    if (!webgl.supported || reducedMotion) autoTier = "minimal";
    else if (saveData || memGB <= 2 || cores <= 2 || (isMobile && (window.devicePixelRatio || 1) < 2)) autoTier = "eco";
    else if (isMobile || isTablet || webgl.version === 1) autoTier = "balanced";

    return {
      deviceClass,
      isVehicleUA,
      isMobile,
      isTablet,
      coarse,
      reducedMotion,
      saveData,
      effectiveNet: conn.effectiveType || "4g",
      cores,
      memGB,
      webgl,
      wasm,
      autoTier,
      viewport: `${w}×${h}`
    };
  }

  function getStoredProfile() {
    try {
      return localStorage.getItem(STORAGE_KEY) || "auto";
    } catch (_) {
      return "auto";
    }
  }

  function saveProfile(p) {
    try {
      localStorage.setItem(STORAGE_KEY, p);
    } catch (_) {}
  }

  const state = {
    env: detectEnvironment(),
    profile: getStoredProfile(),
    effectiveTier: "high"
  };

  function computeEffectiveTier() {
    const e = state.env;
    if (state.profile === "ultra3d") return e.webgl.supported ? "high" : "minimal";
    if (state.profile === "eco") return "eco";
    if (state.profile === "vehicle") return e.webgl.supported ? "balanced" : "minimal";
    return e.autoTier;
  }

  function applyClasses() {
    state.env = detectEnvironment();
    state.effectiveTier = computeEffectiveTier();
    const root = document.documentElement;
    root.dataset.device = state.env.deviceClass;
    root.dataset.gpuTier = state.effectiveTier;
    root.dataset.compatProfile = state.profile;

    const vehicleOn = state.profile === "vehicle" || (state.profile === "auto" && state.env.deviceClass === "vehicle-hud");
    root.classList.toggle("is-vehicle-mode", vehicleOn);
    root.classList.toggle("is-eco-mode", state.effectiveTier === "eco" || state.effectiveTier === "minimal");
    root.classList.toggle("is-coarse-pointer", state.env.coarse || vehicleOn);

    // Update any compat UI widgets
    document.querySelectorAll("[data-compat-btn]").forEach(btn => {
      const active = btn.dataset.compatBtn === state.profile;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const summaryEl = document.getElementById("compat-live-status");
    if (summaryEl) {
      const labels = {
        auto: "Otomatik",
        ultra3d: "3D Ultra",
        eco: "Mobil / Ekonomik",
        vehicle: "Araç İçi Kokpit HUD"
      };
      const gpuLabel = state.env.webgl.supported ? `WebGL${state.env.webgl.version}` : "2D Fallback";
      const wasmLabel = state.env.wasm ? "WASM Aktif" : "JS Fallback";
      summaryEl.textContent = `${labels[state.profile] || "Otomatik"} · ${gpuLabel} · ${wasmLabel} · ${state.env.viewport}`;
    }

    window.dispatchEvent(new CustomEvent("ykt:compat-change", {
      detail: { profile: state.profile, tier: state.effectiveTier, env: state.env, vehicleMode: vehicleOn }
    }));
  }

  function setProfile(profile) {
    if (!["auto", "ultra3d", "eco", "vehicle"].includes(profile)) return;
    state.profile = profile;
    saveProfile(profile);
    applyClasses();
  }

  function getThreeSettings() {
    const t = state.effectiveTier;
    const dpr = window.devicePixelRatio || 1;
    if (t === "minimal") return { enabled: false, pixelRatio: 1, antialias: false, particles: 0, maxFps: 30 };
    if (t === "eco") return { enabled: true, pixelRatio: Math.min(dpr, 1.25), antialias: false, particles: 64, maxFps: 30 };
    if (t === "balanced") return { enabled: true, pixelRatio: Math.min(dpr, 1.5), antialias: true, particles: 140, maxFps: 45 };
    return { enabled: true, pixelRatio: Math.min(dpr, 2), antialias: true, particles: 260, maxFps: 60 };
  }

  function registerPWA() {
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      }, { once: true });
    }
  }

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(applyClasses, 220);
  }, { passive: true });

  window.addEventListener("orientationchange", () => setTimeout(applyClasses, 250), { passive: true });

  // Battery-aware auto-downgrade if below 15% and discharging
  if (navigator.getBattery) {
    navigator.getBattery().then(bat => {
      const check = () => {
        if (!bat.charging && bat.level <= 0.15 && state.profile === "auto") {
          state.env.autoTier = "eco";
          applyClasses();
        }
      };
      bat.addEventListener("levelchange", check);
      check();
    }).catch(() => {});
  }

  window.YKT_COMPAT = {
    get state() { return state; },
    setProfile,
    getThreeSettings,
    refresh: applyClasses
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { applyClasses(); registerPWA(); });
  } else {
    applyClasses();
    registerPWA();
  }
})();
