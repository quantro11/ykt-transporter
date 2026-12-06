/**
 * YKT Transporter (Yerlikaya Transport) — 1:10.000 Ölçekli Yüksek Detaylı Harita Motoru
 * Leaflet + OpenStreetMap (Sokak/Bina) + Esri HD Uydu + Carto Koyu Lojistik + Canlı WebAssembly Rota Telemetrisi
 */
(() => {
  function computeScaleDenom(latDeg, zoom) {
    // Meters per pixel at latitude * 3779.5275 px/m (96 DPI standard map scale formula)
    const mPerPx = (156543.03392 * Math.cos((latDeg * Math.PI) / 180)) / Math.pow(2, zoom);
    const denom = Math.round(mPerPx * 3779.5275);
    if (denom < 1000) return denom;
    if (denom < 25000) return Math.round(denom / 500) * 500;
    if (denom < 250000) return Math.round(denom / 5000) * 5000;
    return Math.round(denom / 50000) * 50000;
  }

  function createTileLayers() {
    const osmStreet = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap"
    });
    const esriSat = L.layerGroup([
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        attribution: "&copy; Esri World Imagery"
      }),
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        opacity: 0.85
      }),
      L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
        maxZoom: 19,
        opacity: 0.92
      })
    ]);
    // 100% API-key-free dark 1:10.000 map using real OSM streets/buildings + CSS dark palette on tile pane
    const osmDark = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap"
    });
    return { street: osmStreet, sat: esriSat, dark: osmDark };
  }

  function buildHubIcon() {
    return L.divIcon({
      className: "ykt-map-pin",
      html: `<div class="ykt-pin"><span class="ykt-pin__pulse"></span><span class="ykt-pin__core">YKT</span></div>`,
      iconSize: [44, 44],
      iconAnchor: [22, 22]
    });
  }

  function buildDestIcon(label) {
    return L.divIcon({
      className: "ykt-dest-pin",
      html: `<div class="ykt-dpin"><i></i><span>${label}</span></div>`,
      iconSize: [12, 12],
      iconAnchor: [6, 6]
    });
  }

  /* =========================================================================
     1. ANA SAYFA YÜKSEK DETAYLI LOJİSTİK & 1:10.000 MERKEZ HARİTASI (#agimiz)
     ========================================================================= */
  function initNetworkMap(container) {
    if (!container || typeof window.L !== "object") return null;
    const mapEl = container.querySelector(".ykt-leaflet");
    if (!mapEl) return null;

    const cfg = window.YKT_CONFIG;
    const hub = [cfg.brand.hubCoords.lat, cfg.brand.hubCoords.lon];
    const dests = cfg.destinations || [];

    const layers = createTileLayers();
    const isDarkInit = document.documentElement.dataset.theme === "dark";
    const initLayerKey = isDarkInit ? "dark" : "street";
    // Zoom 15.5 at Kayseri 38.76°N -> literally 1:10.000 street & building detail!
    const map = L.map(mapEl, {
      center: hub,
      zoom: 15.5,
      zoomSnap: 0.5,
      zoomControl: true,
      scrollWheelZoom: false,
      layers: [layers[initLayerKey]]
    });

    L.control.scale({ metric: true, imperial: false, maxWidth: 160, position: "bottomleft" }).addTo(map);

    const scaleBadge = container.querySelector("[data-map-scale]");
    const updateScaleReadout = () => {
      if (!scaleBadge) return;
      const c = map.getCenter();
      const denom = computeScaleDenom(c.lat, map.getZoom());
      scaleBadge.textContent = `1 : ${denom.toLocaleString("tr-TR")} · Z${map.getZoom()}`;
    };
    map.on("zoomend moveend", updateScaleReadout);
    updateScaleReadout();

    // YKT Transporter Hub Marker at exact Anbar Mah. Nakliyeciler Sitesi No:67
    const hubMarker = L.marker(hub, { icon: buildHubIcon() }).addTo(map);
    hubMarker.bindPopup(`
      <div class="ykt-popup">
        <strong>YKT Transporter · Yerlikaya Transport</strong>
        <p>${cfg.contact.address}</p>
        <p>Tel / WhatsApp: <a href="tel:${cfg.contact.phoneHref}">${cfg.contact.phoneDisplay}</a></p>
        <a class="ykt-popup__btn" href="https://www.google.com/maps/dir/?api=1&destination=${cfg.contact.mapsCoords}" target="_blank" rel="noopener">Yol Tarifi Al →</a>
      </div>
    `);

    // Subtle 250m & 500m radius rings around YKT Nakliyeciler Sitesi No:67 visible at 1:10.000 detail
    L.circle(hub, { radius: 180, color: "#E3000F", weight: 2, fillColor: "#E3000F", fillOpacity: 0.08, dashArray: "6 6" }).addTo(map);

    // Draw all real waypoint corridors (Road solid crimson/indigo, Sea dashed cyan-blue)
    const routeLayers = {};
    dests.forEach(d => {
      const isSea = d.mode === 1;
      const poly = L.polyline(d.waypoints, {
        color: isSea ? "#0EA5E9" : "#2F2483",
        weight: 3,
        opacity: 0.55,
        dashArray: isSea ? "8 7" : null
      }).addTo(map);
      const marker = L.marker([d.lat, d.lon], { icon: buildDestIcon(d.name) }).addTo(map);
      marker.on("click", () => focusDestination(d.id, true));
      routeLayers[d.id] = { data: d, poly, marker, isSea };
    });

    const hud = container.querySelector(".route3d__hud");

    async function focusDestination(destId, fitRoute = true) {
      const target = routeLayers[destId];
      if (!target) return;

      Object.values(routeLayers).forEach(r => {
        const active = r.data.id === destId;
        r.poly.setStyle({
          color: active ? (r.isSea ? "#0284C7" : "#E3000F") : (r.isSea ? "#38BDF8" : "#4C44A8"),
          weight: active ? 5 : 2.5,
          opacity: active ? 0.96 : 0.35
        });
        if (active) r.poly.bringToFront();
      });

      container.querySelectorAll("[data-route-id]").forEach(btn => {
        btn.classList.toggle("is-active", btn.dataset.routeId === destId);
      });

      if (fitRoute) {
        map.fitBounds(target.poly.getBounds(), { padding: [36, 36], maxZoom: 6 });
      }

      if (hud && window.YKT_WASM) {
        const est = await window.YKT_WASM.estimateShipment({
          from: "Kayseri",
          to: target.data.city.split("/")[0].trim(),
          modeName: target.data.mode,
          weightKg: 14000,
          volumeM3: 52,
          customs: 0
        });
        const modeLabel = target.isSea ? "DENİZYOLU" : "KARAYOLU";
        hud.innerHTML = `
          <div>
            <small>WASM ${modeLabel} · KAYSERİ → ${target.data.name.toUpperCase()}</small>
            <strong>${target.data.city} · ${est.routeKm.toLocaleString("tr-TR")} km</strong>
          </div>
          <div class="route3d__metrics">
            <span><strong>~${est.transitHours} sa</strong>Transit</span>
            <span><strong>${est.co2Kg.toLocaleString("tr-TR")} kg</strong>CO₂</span>
          </div>`;
      }
    }

    // Layer Switcher buttons (Sokak 1:10.000 / HD Uydu / Koyu) + Theme sync
    let activeBase = layers[initLayerKey];
    let activeKey = initLayerKey;
    mapEl.classList.toggle("ykt-map-dark", initLayerKey === "dark");
    const setLayer = key => {
      if (!layers[key]) return;
      map.removeLayer(activeBase);
      activeBase = layers[key];
      activeKey = key;
      activeBase.addTo(map);
      mapEl.classList.toggle("ykt-map-dark", key === "dark");
      container.querySelectorAll("[data-map-layer]").forEach(b => b.classList.toggle("is-active", b.dataset.mapLayer === key));
    };
    if (isDarkInit) container.querySelectorAll("[data-map-layer]").forEach(b => b.classList.toggle("is-active", b.dataset.mapLayer === "dark"));
    container.querySelectorAll("[data-map-layer]").forEach(btn => {
      btn.addEventListener("click", () => setLayer(btn.dataset.mapLayer));
    });
    window.addEventListener("ykt:theme-change", e => {
      if (activeKey === "sat") return;
      setLayer(e.detail && e.detail.theme === "dark" ? "dark" : "street");
    });

    // Focus YKT HQ at exact 1:10.000 scale (Zoom 15.5)
    container.querySelectorAll("[data-map-focus='hq']").forEach(btn => {
      btn.addEventListener("click", () => {
        map.setView(hub, 15.5, { animate: true });
        hubMarker.openPopup();
        container.querySelectorAll("[data-route-id]").forEach(b => b.classList.remove("is-active"));
      });
    });

    // Focus Full Europe/Sea Network
    container.querySelectorAll("[data-map-focus='network']").forEach(btn => {
      btn.addEventListener("click", () => {
        focusDestination("de", true);
      });
    });

    // Route pill clicks
    container.querySelectorAll("[data-route-id]").forEach(btn => {
      btn.addEventListener("click", () => focusDestination(btn.dataset.routeId, true));
    });

    // Enable scroll wheel zoom after user clicks inside the map
    map.on("click", () => map.scrollWheelZoom.enable());
    mapEl.addEventListener("mouseleave", () => map.scrollWheelZoom.disable());

    // Populate initial WASM HUD for Munich while keeping map zoomed at exact 1:10.000 YKT HQ!
    focusDestination("de", false);
    setTimeout(() => map.invalidateSize(), 350);

    return { map, focusDestination };
  }

  /* =========================================================================
     2. İLETİŞİM SAYFASI 1:10.000 YKT DÜKKAN KONUMU HARİTASI
     ========================================================================= */
  function initContactMap(container) {
    if (!container || typeof window.L !== "object") return null;
    const mapEl = container.querySelector(".ykt-contact-leaflet");
    if (!mapEl) return null;

    const cfg = window.YKT_CONFIG;
    const hub = [cfg.brand.hubCoords.lat, cfg.brand.hubCoords.lon];
    const layers = createTileLayers();
    const isDarkInit = document.documentElement.dataset.theme === "dark";
    const initLayerKey = isDarkInit ? "dark" : "street";

    const map = L.map(mapEl, {
      center: hub,
      zoom: 15.5, // exact 1:10.000 street & building detail at 38.76°N
      zoomSnap: 0.5,
      scrollWheelZoom: false,
      layers: [layers[initLayerKey]]
    });
    L.control.scale({ metric: true, imperial: false, maxWidth: 160, position: "bottomleft" }).addTo(map);

    const scaleEl = container.querySelector("[data-map-scale]");
    const upd = () => {
      if (scaleEl) {
        const d = computeScaleDenom(map.getCenter().lat, map.getZoom());
        scaleEl.textContent = `1 : ${d.toLocaleString("tr-TR")} · Z${map.getZoom()}`;
      }
    };
    map.on("zoomend moveend", upd);
    upd();

    const m = L.marker(hub, { icon: buildHubIcon() }).addTo(map);
    m.bindPopup(`
      <div class="ykt-popup">
        <strong>YKT Transporter · Yerlikaya Transport</strong>
        <p>${cfg.contact.address}</p>
        <p><a href="tel:${cfg.contact.phoneHref}">${cfg.contact.phoneDisplay}</a> · <a href="mailto:${cfg.contact.email}">${cfg.contact.email}</a></p>
        <a class="ykt-popup__btn" href="https://www.google.com/maps/dir/?api=1&destination=${cfg.contact.mapsCoords}" target="_blank" rel="noopener">Google Haritalar Yol Tarifi →</a>
      </div>
    `).openPopup();

    L.circle(hub, { radius: 160, color: "#E3000F", weight: 2, fillColor: "#E3000F", fillOpacity: 0.08, dashArray: "6 6" }).addTo(map);

    let activeBase = layers[initLayerKey];
    let activeKey = initLayerKey;
    mapEl.classList.toggle("ykt-map-dark", initLayerKey === "dark");
    const setLayer = key => {
      if (!layers[key]) return;
      map.removeLayer(activeBase);
      activeBase = layers[key];
      activeKey = key;
      activeBase.addTo(map);
      mapEl.classList.toggle("ykt-map-dark", key === "dark");
      container.querySelectorAll("[data-map-layer]").forEach(b => b.classList.toggle("is-active", b.dataset.mapLayer === key));
    };
    if (isDarkInit) container.querySelectorAll("[data-map-layer]").forEach(b => b.classList.toggle("is-active", b.dataset.mapLayer === "dark"));
    container.querySelectorAll("[data-map-layer]").forEach(btn => {
      btn.addEventListener("click", () => setLayer(btn.dataset.mapLayer));
    });
    window.addEventListener("ykt:theme-change", e => {
      if (activeKey === "sat") return;
      setLayer(e.detail && e.detail.theme === "dark" ? "dark" : "street");
    });

    map.on("click", () => map.scrollWheelZoom.enable());
    setTimeout(() => map.invalidateSize(), 350);
    return map;
  }

  window.YKT_MAP = { initNetworkMap, initContactMap };
})();
