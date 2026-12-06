/**
 * YKT Transporter (Yerlikaya Transport) — Three.js + WebAssembly 3D Filo & Yükleme Motoru
 * Yüksek detaylı gerçek .glb tır modeli (assets/models/ykt-semi-truck.glb),
 * PBR stüdyo aydınlatması, OrbitControls kamera kontrolü, X-Ray yük içi görünüm ve
 * WebAssembly Linear Memory tabanlı 3D Euro-Palet yerleştirme simülasyonu.
 */
(() => {
  const hasThree = () => typeof window.THREE === "object";

  // Generate crisp studio HDR-like environment cube reflection via PMREMGenerator
  function buildStudioEnv(renderer) {
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x141836);
      const box1 = new THREE.Mesh(new THREE.PlaneGeometry(24, 10), new THREE.MeshBasicMaterial({ color: 0xFFFFFF, side: THREE.DoubleSide }));
      box1.position.set(0, 12, 0); box1.rotation.x = Math.PI / 2;
      const box2 = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), new THREE.MeshBasicMaterial({ color: 0xDCE6FF, side: THREE.DoubleSide }));
      box2.position.set(14, 5, 10); box2.lookAt(0, 0, 0);
      const box3 = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), new THREE.MeshBasicMaterial({ color: 0xFF8C5A, side: THREE.DoubleSide }));
      box3.position.set(-14, 4, -8); box3.lookAt(0, 0, 0);
      envScene.add(box1, box2, box3);
      const envRT = pmrem.fromScene(envScene, 0.04);
      pmrem.dispose();
      return envRT.texture;
    } catch (_) {
      return null;
    }
  }

  // Branded trailer side decal matching user's YKT Transport Orange + Navy logo palette
  function makeYktDecalTexture() {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 320;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);

    // Sleek satin white panel with bold YKT orange & navy stripes
    ctx.fillStyle = "#F5F7FB";
    ctx.fillRect(0, 0, 1024, 320);

    ctx.fillStyle = "#153052";
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(185, 0); ctx.lineTo(125, 320); ctx.lineTo(0, 320);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = "#EE5A14";
    ctx.beginPath();
    ctx.moveTo(175, 0); ctx.lineTo(222, 0); ctx.lineTo(162, 320); ctx.lineTo(115, 320);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = "#EE5A14";
    ctx.fillRect(0, 276, 1024, 22);
    ctx.fillStyle = "#153052";
    ctx.fillRect(0, 298, 1024, 22);

    ctx.fillStyle = "#153052";
    ctx.font = "900 96px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("YKT", 252, 158);
    ctx.fillStyle = "#EE5A14";
    ctx.font = "800 72px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("TRANSPORT", 464, 156);

    ctx.fillStyle = "#4A5572";
    ctx.font = "700 28px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("YERLİKAYA TRANSPORT  ·  KAYSERİ / AVRUPA", 256, 214);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
  }

  // Apply realistic multi-zone PBR vertex coloring (navy metallic cab, dark glass, rubber tires, white trailer, orange accents)
  function applyRealisticTruckPBR(mesh, xrayMode) {
    const geo = mesh.geometry;
    if (!geo.attributes.position) return;
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const pos = geo.attributes.position;
    const count = pos.count;
    const colors = new Float32Array(count * 3);

    const minZ = bb.min.z, maxZ = bb.max.z, lenZ = Math.max(maxZ - minZ, 0.001);
    const minY = bb.min.y, maxY = bb.max.y, lenY = Math.max(maxY - minY, 0.001);
    const minX = bb.min.x, maxX = bb.max.x, halfX = Math.max((maxX - minX) * 0.5, 0.001);
    const midX = (minX + maxX) * 0.5;

    const cNavy = new THREE.Color(0x0D2144);
    const cOrange = new THREE.Color(0xEE5A14);
    const cWhite = new THREE.Color(0xEAEEF6);
    const cRubber = new THREE.Color(0x161922);
    const cChrome = new THREE.Color(0xC6D0E0);
    const cGlass = new THREE.Color(0x081120);
    const cTmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const nz = (z - minZ) / lenZ; // 0 = rear of trailer, 1 = front of cab (verified visually on SemiTruck.glb)
      const ny = (y - minY) / lenY; // 0 = bottom of tires, 1 = top of cab/trailer
      const nx = Math.abs(x - midX) / halfX;

      if (ny < 0.25) {
        // Tires, rims, under-chassis
        cTmp.copy(nx > 0.78 && ny > 0.09 && ny < 0.20 ? cChrome : cRubber);
      } else if (nz > 0.62) {
        // Sculpted Tractor Cab
        if (nz > 0.965 && ny > 0.25 && ny < 0.50) {
          cTmp.copy(cChrome); // Front chrome grille & bumper
        } else if (ny > 0.52 && ny < 0.70 && nz > 0.72 && nz < 0.86) {
          cTmp.copy(cGlass); // Windshield & side windows
        } else if (ny > 0.34 && ny < 0.39 && nx > 0.72) {
          cTmp.copy(cOrange); // Cab orange accent stripe
        } else {
          cTmp.copy(cNavy); // Rich metallic YKT Deep Navy cab paint
        }
      } else {
        // Long Semi-Trailer
        if (ny < 0.33) cTmp.copy(cNavy);
        else if (ny < 0.37) cTmp.copy(cOrange);
        else cTmp.copy(cWhite);
      }
      colors[i * 3] = cTmp.r;
      colors[i * 3 + 1] = cTmp.g;
      colors[i * 3 + 2] = cTmp.b;
    }

    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    mesh.material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      metalness: xrayMode ? 0.12 : 0.28,
      roughness: xrayMode ? 0.35 : 0.42,
      transparent: xrayMode,
      opacity: xrayMode ? 0.24 : 1.0,
      depthWrite: !xrayMode
    });
  }

  /* =========================================================================
     INTERACTIVE 3D GLB SEMI-TRUCK SHOWROOM & WASM EURO-PALLET OPTIMIZER
     ========================================================================= */
  function initTrailerOptimizer3D(rootEl) {
    if (!rootEl) return null;
    const canvas = rootEl.querySelector(".opt3d__canvas");
    const countInput = rootEl.querySelector("[data-opt-count]");
    const kgInput = rootEl.querySelector("[data-opt-kg]");
    const typeSelect = rootEl.querySelector("[data-opt-type]");
    const statPacked = rootEl.querySelector("[data-stat-packed]");
    const statWeight = rootEl.querySelector("[data-stat-weight]");
    const statUtil = rootEl.querySelector("[data-stat-util]");
    const statEngine = rootEl.querySelector("[data-stat-engine]");
    const countLabel = rootEl.querySelector("[data-count-val]");
    const kgLabel = rootEl.querySelector("[data-kg-val]");
    const statusBadge = rootEl.querySelector(".opt3d__badge");

    const VEHICLES = [
      { name: "Standart Tenteli 13.6m", maxPallets: 33, maxKg: 24000 },
      { name: "Mega Treyler (Çift Kat)", maxPallets: 66, maxKg: 24000 },
      { name: "40ft HC Denizyolu Konteyneri", maxPallets: 48, maxKg: 26500 },
      { name: "YKT Ekspres Panelvan", maxPallets: 6, maxKg: 1500 }
    ];

    let renderer = null, scene = null, camera = null, controls = null;
    let truckRoot = null, truckMeshes = [], decalMeshes = [], palletGroup = null, wireframeOverlay = null;
    let xrayMode = false;

    if (canvas && hasThree() && (!window.YKT_COMPAT || window.YKT_COMPAT.getThreeSettings().enabled)) {
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
        renderer.outputEncoding = THREE.sRGBEncoding;

        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0E132B);
        scene.fog = new THREE.FogExp2(0x0E132B, 0.022);

        const envTex = buildStudioEnv(renderer);
        if (envTex) scene.environment = envTex;

        camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 160);
        camera.position.set(10.5, 4.4, 9.8);

        // High-craft automotive studio 3-point lighting
        const hemi = new THREE.HemisphereLight(0xC8D8FF, 0x10142C, 0.75);
        const keyLight = new THREE.DirectionalLight(0xFFF6EB, 1.45);
        keyLight.position.set(12, 18, 14);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 2;
        keyLight.shadow.camera.far = 45;
        keyLight.shadow.camera.left = -10;
        keyLight.shadow.camera.right = 10;
        keyLight.shadow.camera.top = 10;
        keyLight.shadow.camera.bottom = -10;
        keyLight.shadow.bias = -0.0005;
        const rimBlue = new THREE.DirectionalLight(0x527BFF, 0.85);
        rimBlue.position.set(-14, 9, -12);
        const rimOrange = new THREE.PointLight(0xEE5A14, 1.35, 34);
        rimOrange.position.set(-8, 3.5, 9);
        scene.add(hemi, keyLight, rimBlue, rimOrange);

        // Sleek dark obsidian studio turntable floor + subtle grid
        const floor = new THREE.Mesh(
          new THREE.CircleGeometry(16, 64),
          new THREE.MeshStandardMaterial({ color: 0x0B0F24, metalness: 0.25, roughness: 0.65 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        scene.add(floor);

        const ring = new THREE.Mesh(
          new THREE.RingGeometry(6.8, 6.96, 72),
          new THREE.MeshBasicMaterial({ color: 0xEE5A14, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.015;
        scene.add(ring);

        const grid = new THREE.GridHelper(28, 28, 0x242D60, 0x151B3D);
        grid.position.y = 0.01;
        scene.add(grid);

        if (typeof THREE.OrbitControls === "function") {
          controls = new THREE.OrbitControls(camera, canvas);
          controls.enableDamping = true;
          controls.dampingFactor = 0.06;
          controls.autoRotate = true;
          controls.autoRotateSpeed = 0.7;
          controls.minDistance = 5.5;
          controls.maxDistance = 24;
          controls.maxPolarAngle = Math.PI * 0.485;
          controls.target.set(0, 1.45, 0);
        }

        // Load real high-poly sculpted Semi-Truck GLB model!
        truckRoot = new THREE.Group();
        scene.add(truckRoot);

        palletGroup = new THREE.Group();
        palletGroup.position.set(0, 0.72, -1.65);
        palletGroup.scale.set(0.56, 0.54, 0.52);
        palletGroup.visible = false;
        scene.add(palletGroup);

        if (typeof THREE.GLTFLoader === "function") {
          const loader = new THREE.GLTFLoader();
          const modelUrl = "/assets/models/ykt-semi-truck.glb";
          loader.load(
            modelUrl,
            gltf => {
              const model = gltf.scene;
              const box = new THREE.Box3().setFromObject(model);
              const size = box.getSize(new THREE.Vector3());
              const center = box.getCenter(new THREE.Vector3());
              const maxDim = Math.max(size.x, size.y, size.z) || 1;
              const s = 11.4 / maxDim;
              model.scale.setScalar(s);
              model.position.set(-center.x * s, -box.min.y * s, -center.z * s);

              model.traverse(node => {
                if (node.isMesh) {
                  applyRealisticTruckPBR(node, xrayMode);
                  node.castShadow = true;
                  node.receiveShadow = true;
                  truckMeshes.push(node);
                }
              });
              truckRoot.add(model);

              // Add crisp YKT TRANSPORT side decal panels flush along the trailer sides
              const decalTex = makeYktDecalTexture();
              const decalMat = new THREE.MeshStandardMaterial({
                map: decalTex,
                roughness: 0.32,
                metalness: 0.08,
                polygonOffset: true,
                polygonOffsetFactor: -2
              });
              const sideGeo = new THREE.PlaneGeometry(6.25, 1.72);
              const leftDecal = new THREE.Mesh(sideGeo, decalMat);
              leftDecal.position.set(1.145, 2.08, -1.92);
              leftDecal.rotation.y = Math.PI / 2;

              const rightDecal = new THREE.Mesh(sideGeo, decalMat);
              rightDecal.position.set(-1.145, 2.08, -1.92);
              rightDecal.rotation.y = -Math.PI / 2;

              truckRoot.add(leftDecal, rightDecal);
              decalMeshes.push(leftDecal, rightDecal);

              // Subtle X-Ray wireframe bounding frame for cargo bay
              const bayEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.26, 2.25, 7.15));
              wireframeOverlay = new THREE.LineSegments(
                bayEdges,
                new THREE.LineBasicMaterial({ color: 0xEE5A14, transparent: true, opacity: 0.85 })
              );
              wireframeOverlay.position.set(0, 2.16, -1.78);
              wireframeOverlay.visible = xrayMode;
              truckRoot.add(wireframeOverlay);

              if (statusBadge) statusBadge.textContent = "Gerçek 3D GLB Tır · Sürükle & Yakınlaştır";
            },
            undefined,
            () => {
              if (statusBadge) statusBadge.textContent = "3D Model Yükleniyor";
            }
          );
        }

        // View Mode Switcher (Kapalı Gövde vs Yük İçi X-Ray)
        const setXray = on => {
          xrayMode = on;
          truckMeshes.forEach(m => applyRealisticTruckPBR(m, xrayMode));
          decalMeshes.forEach(d => { d.visible = !xrayMode; });
          if (palletGroup) palletGroup.visible = xrayMode;
          if (wireframeOverlay) wireframeOverlay.visible = xrayMode;
          rootEl.querySelectorAll("[data-3d-mode]").forEach(b => {
            b.classList.toggle("is-active", (b.dataset["3dMode"] === "xray") === xrayMode);
          });
        };

        rootEl.querySelectorAll("[data-3d-mode]").forEach(btn => {
          btn.addEventListener("click", () => setXray(btn.dataset["3dMode"] === "xray"));
        });

        // Camera preset buttons
        const CAM_VIEWS = {
          front: [10.5, 4.4, 9.8],
          side: [14.5, 3.2, -0.5],
          rear: [-8.5, 4.0, -10.5],
          top: [0.5, 15.5, 3.5]
        };
        rootEl.querySelectorAll("[data-3d-cam]").forEach(btn => {
          btn.addEventListener("click", () => {
            const p = CAM_VIEWS[btn.dataset["3dCam"]];
            if (!p) return;
            camera.position.set(p[0], p[1], p[2]);
            if (controls) { controls.autoRotate = false; controls.update(); }
          });
        });

        const resize = () => {
          const w = canvas.parentElement.clientWidth || 680;
          const h = Math.max(320, Math.min(460, Math.round(w * 0.6)));
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        window.addEventListener("resize", resize, { passive: true });

        let visible = true;
        if ("IntersectionObserver" in window) {
          new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);
        }

        const loop = () => {
          requestAnimationFrame(loop);
          if (!visible || document.hidden) return;
          if (controls) controls.update();
          else camera.lookAt(0, 1.45, 0);
          renderer.render(scene, camera);
        };
        requestAnimationFrame(loop);
      } catch (_) {
        renderer = null;
      }
    }

    const woodMat = hasThree() ? new THREE.MeshStandardMaterial({ color: 0xC69358, roughness: 0.8 }) : null;
    const boxMat = hasThree() ? new THREE.MeshStandardMaterial({ color: 0xF1F4FA, roughness: 0.42 }) : null;
    const bandMat = hasThree() ? new THREE.MeshBasicMaterial({ color: 0xEE5A14 }) : null;

    async function updatePacking() {
      const typeIdx = parseInt(typeSelect ? typeSelect.value : "0", 10) || 0;
      const veh = VEHICLES[typeIdx] || VEHICLES[0];
      if (countInput) {
        countInput.max = String(veh.maxPallets);
        if (parseInt(countInput.value, 10) > veh.maxPallets) countInput.value = String(veh.maxPallets);
      }
      const reqCount = parseInt(countInput ? countInput.value : "24", 10) || 0;
      const unitKg = parseFloat(kgInput ? kgInput.value : "520") || 450;

      if (countLabel) countLabel.textContent = `${reqCount} / ${veh.maxPallets} Euro Palet`;
      if (kgLabel) kgLabel.textContent = `${unitKg} kg`;

      const eng = window.YKT_WASM ? await window.YKT_WASM.init() : null;
      if (!eng) return;

      const packed = eng.pack_trailer_pallets(reqCount, typeIdx, unitKg);
      const totalKg = packed * unitKg;
      const utilPct = eng.calc_load_utilization_pct(totalKg, veh.maxKg);

      if (statPacked) statPacked.textContent = `${packed} / ${veh.maxPallets}`;
      if (statWeight) statWeight.textContent = `${totalKg.toLocaleString("tr-TR")} kg`;
      if (statUtil) {
        statUtil.textContent = `%${Math.round(utilPct)}`;
        statUtil.className = utilPct > 100 ? "is-overload" : (utilPct > 85 ? "is-warn" : "is-ok");
      }
      if (statEngine) {
        const l = window.YKT_I18N ? window.YKT_I18N.get() : "tr";
        const okW = l === "en" ? "Active" : l === "de" ? "Aktiv" : "Aktif";
        statEngine.textContent = eng.isWasm ? `WebAssembly v${eng.abiVersion} · ${okW}` : "JS Engine";
      }

      // Visually scale 3D model proportions per selected vehicle profile
      if (truckRoot) {
        const scales = [[1.0, 1.0, 1.0], [1.0, 1.12, 1.04], [1.0, 1.06, 0.96], [0.84, 0.78, 0.56]];
        const sc = scales[typeIdx] || scales[0];
        truckRoot.scale.set(sc[0], sc[1], sc[2]);
      }

      if (palletGroup && hasThree()) {
        while (palletGroup.children.length) palletGroup.remove(palletGroup.children[0]);
        const f32 = new Float32Array(eng.memory.buffer);
        const base = 24576 >> 2;
        const pGeo = new THREE.BoxGeometry(0.76, 0.14, 1.12);
        const cGeo = new THREE.BoxGeometry(0.72, 0.92, 1.06);
        const bGeo = new THREE.BoxGeometry(0.74, 0.1, 1.08);
        for (let i = 0; i < packed; i++) {
          const o = base + i * 4;
          const unit = new THREE.Group();
          const baseWood = new THREE.Mesh(pGeo, woodMat); baseWood.position.y = -0.45;
          const cargo = new THREE.Mesh(cGeo, boxMat); cargo.position.y = 0.08;
          const band = new THREE.Mesh(bGeo, bandMat); band.position.y = 0.28;
          unit.add(baseWood, cargo, band);
          unit.position.set(f32[o], f32[o + 1], f32[o + 2]);
          palletGroup.add(unit);
        }
      }
    }

    [countInput, kgInput, typeSelect].forEach(el => {
      if (el) {
        el.addEventListener("input", updatePacking);
        el.addEventListener("change", updatePacking);
      }
    });
    updatePacking();

    return { updatePacking };
  }

  window.YKT_3D = { initTrailerOptimizer3D };
})();
