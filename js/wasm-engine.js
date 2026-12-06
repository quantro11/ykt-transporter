/**
 * YKT Transporter (Yerlikaya Transport) — WebAssembly Engine Loader & Universal Fallback
 * 1. Primary: Streams compiled ./wasm/ykt_logistics_core.wasm via WebAssembly.instantiateStreaming (HTTP/Vercel/GH Pages)
 * 2. Secondary: Instantiates identical verified binary inline if launched offline via file:// protocol
 * 3. Tertiary: Pure-JS math fallback for legacy browsers/vehicle webviews without WebAssembly support
 */
(() => {
  const EMBEDDED_WASM_B64 = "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";

  const MODE_MAP = {
    "Karayolu Taşımacılığı": 0,
    "Road Freight": 0,
    "Straßentransport": 0,
    "Denizyolu Taşımacılığı": 1,
    "Sea Freight": 1,
    "Seefracht": 1,
    "Proje Taşımacılığı": 4,
    "Project Cargo": 4,
    "Projektlogistik": 4,
    "Uluslararası Ticaret": 0,
    "International Trade": 0,
    "Außenhandel": 0
  };

  function createFallbackEngine() {
    const memory = { buffer: new ArrayBuffer(65536) };
    const f32 = new Float32Array(memory.buffer);
    return {
      isWasm: false,
      source: "js-fallback",
      abiVersion: 202601,
      memory,
      approx_geodesic_km(lat1, lon1, lat2, lon2) {
        const mid = 0.5 * (lat1 + lat2) * 0.017453292519943295;
        const m2 = mid * mid, m4 = m2 * m2;
        const cosMid = 1 - m2 * 0.5 + m4 / 24 - (m4 * m2) / 720;
        const dlat = (lat2 - lat1) * 111.195;
        const dlon = (lon2 - lon1) * 111.195 * cosMid;
        return Math.sqrt(dlat * dlat + dlon * dlon) * 1.002;
      },
      route_distance_km(km, mode) {
        if (mode === 0) return km * 1.24 + 35;
        if (mode === 1) return km * 1.48 + 120;
        if (mode === 2) return km * 1.05 + 20;
        if (mode === 3) return km * 1.19 + 50;
        return km * 1.32 + 65;
      },
      estimate_transit_hours(km, mode, express) {
        if (mode === 0) return express ? km / 76 + 5 : km / 58 + 10;
        if (mode === 1) return km / 28 + 48;
        if (mode === 2) return km / 680 + 12;
        if (mode === 3) return km / 46 + 18;
        return km / 38 + 26;
      },
      calculate_freight_eur(km, kg, m3, mode, hazmat, insured, customs) {
        const vf = mode === 1 ? 1000 : mode === 2 ? 167 : mode === 4 ? 450 : 333;
        const rate = mode === 0 ? 0.145 : mode === 1 ? 0.068 : mode === 2 ? 0.88 : mode === 3 ? 0.095 : 0.24;
        const base = mode === 0 ? 240 : mode === 1 ? 420 : mode === 2 ? 380 : mode === 3 ? 290 : 650;
        const chg = Math.max(kg, m3 * vf, 300);
        let total = base + (chg / 1000) * km * rate + km * 0.28;
        if (hazmat) total *= 1.18;
        if (insured) total += total * 0.035 + 45;
        if (customs) total += 165;
        return Math.ceil(total);
      },
      calculate_co2_kg(km, kg, mode) {
        const f = mode === 0 ? 0.062 : mode === 1 ? 0.015 : mode === 2 ? 0.602 : mode === 3 ? 0.022 : 0.095;
        return Math.ceil(km * (Math.max(kg, 500) / 1000) * f);
      },
      pack_trailer_pallets(count, type, unitKg) {
        const cfg = type === 0 ? [3, 11, 1] : type === 1 ? [3, 11, 2] : type === 2 ? [2, 12, 2] : [2, 3, 1];
        const [cols, rows, layers] = cfg;
        const cap = cols * rows * layers;
        const n = Math.max(0, Math.min(count | 0, cap));
        const baseF32 = 24576 >> 2;
        for (let i = 0; i < n; i++) {
          const layer = Math.floor(i / (cols * rows));
          const rem = i % (cols * rows);
          const row = Math.floor(rem / cols);
          const col = rem % cols;
          const o = baseF32 + i * 4;
          f32[o] = (col - (cols - 1) * 0.5) * 0.82;
          f32[o + 1] = 0.65 + layer * 1.15;
          f32[o + 2] = (row - (rows - 1) * 0.5) * 1.22;
          f32[o + 3] = unitKg;
        }
        return n;
      },
      calc_load_utilization_pct(totalKg, maxKg) {
        return (totalKg / Math.max(maxKg, 1)) * 100;
      },
      step_particles(count, dt, speedMult) {
        for (let i = 0; i < count; i++) {
          const o = i * 8;
          let z = f32[o + 2] + f32[o + 5] * dt * speedMult;
          if (z > 60) z -= 120;
          f32[o + 2] = z;
          f32[o + 6] += dt * 1.6;
        }
      },
      step_convoys(count, dt) {
        const base = 16384 >> 2;
        for (let i = 0; i < count; i++) {
          const o = base + i * 8;
          let t = f32[o + 4] + f32[o + 5] * dt;
          if (t >= 1) t -= 1;
          f32[o + 4] = t;
          f32[o + 7] = 4 * t * (1 - t) * f32[o + 6];
        }
      }
    };
  }

  function wrapInstance(instance, source, t0) {
    const ex = instance.exports;
    return {
      isWasm: true,
      source,
      loadMs: +(performance.now() - t0).toFixed(2),
      abiVersion: ex.wasm_abi_version(),
      memory: ex.memory,
      approx_geodesic_km: ex.approx_geodesic_km,
      route_distance_km: ex.route_distance_km,
      estimate_transit_hours: ex.estimate_transit_hours,
      calculate_freight_eur: ex.calculate_freight_eur,
      calculate_co2_kg: ex.calculate_co2_kg,
      pack_trailer_pallets: ex.pack_trailer_pallets,
      calc_load_utilization_pct: ex.calc_load_utilization_pct,
      step_particles: ex.step_particles,
      step_convoys: ex.step_convoys
    };
  }

  let readyPromise = null;

  async function initWasmEngine() {
    if (readyPromise) return readyPromise;
    readyPromise = (async () => {
      const t0 = performance.now();
      if (typeof WebAssembly !== "object") {
        const fb = createFallbackEngine();
        fb.loadMs = +(performance.now() - t0).toFixed(2);
        return fb;
      }

      // 1) Try HTTP streaming load of ./wasm/ykt_logistics_core.wasm
      if (location.protocol !== "file:") {
        try {
          const url = new URL("./wasm/ykt_logistics_core.wasm", document.baseURI).href;
          const resp = await fetch(url);
          if (resp.ok) {
            const ctype = resp.headers.get("content-type") || "";
            if (typeof WebAssembly.instantiateStreaming === "function" && ctype.includes("application/wasm")) {
              const res = await WebAssembly.instantiateStreaming(resp);
              return wrapInstance(res.instance, "wasm-streaming", t0);
            }
            const buf = await resp.arrayBuffer();
            const res = await WebAssembly.instantiate(buf);
            return wrapInstance(res.instance, "wasm-fetch", t0);
          }
        } catch (_) {
          // Fall through to embedded binary instantiation
        }
      }

      // 2) Instantiate identical verified WebAssembly binary inline (works under file:// & offline webviews)
      try {
        const raw = atob(EMBEDDED_WASM_B64);
        const bytes = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
        const res = await WebAssembly.instantiate(bytes.buffer);
        return wrapInstance(res.instance, "wasm-inline", t0);
      } catch (err) {
        const fb = createFallbackEngine();
        fb.loadMs = +(performance.now() - t0).toFixed(2);
        fb.fallbackReason = String(err && err.message ? err.message : err);
        return fb;
      }
    })();
    return readyPromise;
  }

  const CITIES = {
    kayseri: [38.7595, 35.3834], istanbul: [41.0082, 28.9784], ankara: [39.9334, 32.8597],
    izmir: [38.4237, 27.1428], mersin: [36.8121, 34.6415], bursa: [40.1885, 29.0610],
    gaziantep: [37.0662, 37.3833], konya: [37.8746, 32.4932], adana: [37.0000, 35.3213],
    munih: [48.1351, 11.5820], munich: [48.1351, 11.5820], almanya: [50.1109, 8.6821],
    frankfurt: [50.1109, 8.6821], berlin: [52.5200, 13.4050], hamburg: [53.5511, 9.9937],
    rotterdam: [51.9244, 4.4777], hollanda: [52.3676, 4.9041], amsterdam: [52.3676, 4.9041],
    milano: [45.4642, 9.1900], italya: [44.4949, 11.3426], roma: [41.9028, 12.4964],
    viyana: [48.2082, 16.3738], avusturya: [48.2082, 16.3738], varsova: [52.2297, 21.0122],
    polonya: [52.2297, 21.0122], sofya: [42.6977, 23.3219], bulgaristan: [42.6977, 23.3219],
    bukres: [44.4268, 26.1025], romanya: [44.4268, 26.1025], belgrad: [44.7866, 20.4489],
    sirbistan: [44.7866, 20.4489], atina: [37.9838, 23.7275], yunanistan: [37.9838, 23.7275],
    budapeste: [47.4979, 19.0402], macaristan: [47.4979, 19.0402], prag: [50.0755, 14.4378],
    cekya: [50.0755, 14.4378], bruksel: [50.8503, 4.3517], belcika: [50.8503, 4.3517],
    paris: [48.8566, 2.3522], fransa: [48.8566, 2.3522], londra: [51.5072, -0.1276],
    ingiltere: [51.5072, -0.1276], moskova: [55.7558, 37.6173], rusya: [55.7558, 37.6173],
    baku: [40.4093, 49.8671], azerbaycan: [40.4093, 49.8671], tiflis: [41.7151, 44.8271],
    gurcistan: [41.7151, 44.8271], almati: [43.2220, 76.8512], kazakistan: [43.2220, 76.8512]
  };

  function normalizeCity(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s")
      .replace(/ı/g, "i").replace(/İ/g, "i").replace(/ö/g, "o").replace(/ç/g, "c")
      .replace(/[^a-z0-9]/g, "");
  }

  function resolveCoords(name, fallback) {
    const key = normalizeCity(name);
    if (!key) return fallback;
    if (CITIES[key]) return CITIES[key];
    for (const k of Object.keys(CITIES)) {
      if (key.includes(k) || k.includes(key)) return CITIES[k];
    }
    return fallback;
  }

  window.YKT_WASM = {
    init: initWasmEngine,
    MODE_MAP,
    resolveCoords,
    async estimateShipment({ from, to, modeName, weightKg = 8500, volumeM3 = 36, hazmat = 0, insured = 0, customs = 1, express = 0 }) {
      const eng = await initWasmEngine();
      const mode = typeof modeName === "number" ? modeName : (MODE_MAP[modeName] ?? 0);
      const c1 = resolveCoords(from, [38.7595, 35.3834]);
      const c2 = resolveCoords(to, [48.1351, 11.5820]);
      const straight = eng.approx_geodesic_km(c1[0], c1[1], c2[0], c2[1]);
      const routeKm = Math.round(eng.route_distance_km(Math.max(straight, 85), mode));
      const hours = Math.round(eng.estimate_transit_hours(routeKm, mode, express ? 1 : 0));
      const eur = Math.round(eng.calculate_freight_eur(routeKm, weightKg, volumeM3, mode, hazmat ? 1 : 0, insured ? 1 : 0, customs ? 1 : 0));
      const co2 = Math.round(eng.calculate_co2_kg(routeKm, weightKg, mode));
      const railCo2 = Math.round(eng.calculate_co2_kg(routeKm, weightKg, 3));
      return {
        isWasm: eng.isWasm,
        source: eng.source,
        abiVersion: eng.abiVersion,
        straightKm: Math.round(straight),
        routeKm,
        transitHours: hours,
        transitDays: +(hours / 24).toFixed(1),
        priceEur: eur,
        co2Kg: co2,
        intermodalSavingsPct: co2 > 0 ? Math.max(0, Math.round((1 - railCo2 / co2) * 100)) : 0
      };
    }
  };
})();
