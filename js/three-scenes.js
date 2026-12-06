/**
 * YKT Transporter (Yerlikaya Transport) — Three.js + WebAssembly 3D WebGL Engine
 * Powers:
 *   1. Hero 5-Scene Synchronized 3D Cinematic Canvas (Truck / Hub / Europe Arcs / Warehouse / Fleet)
 *   2. Interactive 3D International Route Network Globe & WASM Convoy Telemetry
 *   3. Interactive 3D Trailer Pallet Load Optimizer (direct WASM Linear Memory bin-packing)
 *   4. Interactive 3D Showreel & Fleet Inspector
 */
(() => {
  const hasThree = () => typeof window.THREE === "object";

  function makeBrandTrailerTexture(subtitle = "YERLİKAYA TRANSPORT") {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 384;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#F7F8FC";
    ctx.fillRect(0, 0, c.width, c.height);

    // Bold diagonal navy & crimson racing livery matching YKT branding
    ctx.fillStyle = "#16134A";
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(205, 0); ctx.lineTo(130, 384); ctx.lineTo(0, 384);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = "#E3000F";
    ctx.beginPath();
    ctx.moveTo(192, 0); ctx.lineTo(240, 0); ctx.lineTo(165, 384); ctx.lineTo(117, 384);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = "#E3000F";
    ctx.fillRect(0, 336, 1024, 24);
    ctx.fillStyle = "#16134A";
    ctx.fillRect(0, 360, 1024, 24);

    ctx.fillStyle = "#16134A";
    ctx.font = "800 94px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("YKT", 268, 175);
    ctx.fillStyle = "#E3000F";
    ctx.font = "800 66px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("TRANSPORTER", 472, 173);

    ctx.fillStyle = "#5B607A";
    ctx.font = "700 28px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(subtitle + "  ·  KAYSERİ / EUROPE", 272, 232);

    // Subtle tarp ribs
    ctx.strokeStyle = "rgba(22, 19, 74, 0.08)";
    ctx.lineWidth = 2;
    for (let x = 260; x < 1000; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x, 332); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function buildSemiTruck({ trailerTexture, transparentTrailer = false, scale = 1 }) {
    const group = new THREE.Group();
    const wheels = [];

    const navyMat = new THREE.MeshStandardMaterial({ color: 0x181554, metalness: 0.55, roughness: 0.32 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xE3000F, metalness: 0.4, roughness: 0.35 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xDCE1EE, metalness: 0.85, roughness: 0.18 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x11131F, metalness: 0.25, roughness: 0.82 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0A1633, metalness: 0.9, roughness: 0.12 });
    const headLightMat = new THREE.MeshBasicMaterial({ color: 0xFFF5D6 });
    const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xFF1F2D });
    const amberMat = new THREE.MeshBasicMaterial({ color: 0xFFB020 });

    // Chassis frame
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.32, 13.8), darkMat);
    chassis.position.set(0, 0.85, 0);
    group.add(chassis);

    // Cab body (front at +Z)
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.48, 2.75, 2.55), navyMat);
    cab.position.set(0, 2.38, 5.55);
    group.add(cab);

    // Aerodynamic roof spoiler
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.58, 2.0), navyMat);
    spoiler.position.set(0, 3.85, 5.25);
    spoiler.rotation.x = 0.16;
    group.add(spoiler);

    // Red accent side stripes on cab
    const cabStripeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 2.52), redMat);
    cabStripeL.position.set(1.25, 2.05, 5.55);
    const cabStripeR = cabStripeL.clone();
    cabStripeR.position.x = -1.25;
    group.add(cabStripeL, cabStripeR);

    // Red front grille slats
    for (let g = 0; g < 3; g++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.13, 0.12), g === 1 ? redMat : chromeMat);
      slat.position.set(0, 1.38 + g * 0.24, 6.84);
      group.add(slat);
    }

    // Windshield
    const wind = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.96, 0.1), glassMat);
    wind.position.set(0, 2.95, 6.8);
    wind.rotation.x = -0.1;
    group.add(wind);

    // Headlights + subtle volumetric light cones
    [-0.86, 0.86].forEach(x => {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.1), headLightMat);
      lamp.position.set(x, 1.24, 6.84);
      group.add(lamp);

      const beamGeo = new THREE.ConeGeometry(1.6, 12, 16, 1, true);
      beamGeo.rotateX(Math.PI / 2);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xFFECC2,
        transparent: true,
        opacity: 0.09,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(x, 1.05, 12.8);
      group.add(beam);
    });

    // Roof amber beacons
    [-0.7, 0.7].forEach(x => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.16), amberMat);
      b.position.set(x, 3.84, 6.42);
      group.add(b);
    });

    // Side fuel tanks
    [-1.12, 1.12].forEach(x => {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.8, 14), chromeMat);
      tank.rotation.x = Math.PI / 2;
      tank.position.set(x, 0.88, 3.55);
      group.add(tank);
    });

    // Semi-trailer box (10.6m visual length)
    const tex = trailerTexture || makeBrandTrailerTexture();
    const trailerSideMat = transparentTrailer
      ? new THREE.MeshStandardMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.16, roughness: 0.2, depthWrite: false })
      : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.12 });
    const trailerTopMat = transparentTrailer
      ? new THREE.MeshStandardMaterial({ color: 0xC9CBE3, transparent: true, opacity: 0.14, depthWrite: false })
      : new THREE.MeshStandardMaterial({ color: 0xEDEFF7, roughness: 0.5 });

    const trailerMats = [trailerSideMat, trailerSideMat, trailerTopMat, darkMat, trailerTopMat, trailerTopMat];
    const trailer = new THREE.Mesh(new THREE.BoxGeometry(2.54, 2.86, 10.6), trailerMats);
    trailer.position.set(0, 2.52, -1.55);
    group.add(trailer);

    if (transparentTrailer) {
      const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.56, 2.88, 10.62));
      const wire = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xFF5A64, transparent: true, opacity: 0.65 }));
      wire.position.copy(trailer.position);
      group.add(wire);
    }

    // Rear red tail lights
    [-0.95, 0.95].forEach(x => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.08), tailLightMat);
      tl.position.set(x, 1.12, -6.88);
      group.add(tl);
    });

    // 5 axles (2 tractor + 3 trailer) = 10 wheels
    const axleZ = [5.75, 2.75, -3.2, -4.55, -5.9];
    const tireGeo = new THREE.CylinderGeometry(0.54, 0.54, 0.36, 20);
    tireGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.39, 12);
    rimGeo.rotateZ(Math.PI / 2);

    axleZ.forEach(z => {
      [-1.16, 1.16].forEach(x => {
        const wGroup = new THREE.Group();
        wGroup.add(new THREE.Mesh(tireGeo, darkMat));
        wGroup.add(new THREE.Mesh(rimGeo, chromeMat));
        wGroup.position.set(x, 0.54, z);
        group.add(wGroup);
        wheels.push(wGroup);
      });
    });

    group.scale.setScalar(scale);
    return { group, wheels };
  }

  /* =========================================================================
     1. HERO 5-SCENE SYNCHRONIZED 3D WEBGL SCENE
     ========================================================================= */
  function initHero3D(canvas) {
    if (!canvas) return null;
    const compat = window.YKT_COMPAT;
    const settings = compat ? compat.getThreeSettings() : { enabled: true, pixelRatio: 1.5, antialias: true, particles: 200, maxFps: 60 };
    if (!hasThree() || !settings.enabled) {
      canvas.style.display = "none";
      return null;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: settings.antialias, alpha: true, powerPreference: "high-performance" });
    } catch (_) {
      canvas.style.display = "none";
      return null;
    }

    renderer.setPixelRatio(settings.pixelRatio);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0B0924, 0.014);

    const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.5, 220);
    camera.position.set(16.5, 5.2, 18.5);

    // Studio + Dusk Highway Lighting
    const hemi = new THREE.HemisphereLight(0xB8C1FF, 0x1A1554, 1.35);
    const key = new THREE.DirectionalLight(0xFFF3E0, 2.0);
    key.position.set(18, 24, 20);
    const crimsonRim = new THREE.PointLight(0xE3000F, 3.6, 56);
    crimsonRim.position.set(-10, 7, -4);
    const indigoRim = new THREE.PointLight(0x6366F1, 3.2, 60);
    indigoRim.position.set(14, 9, 10);
    scene.add(hemi, key, crimsonRim, indigoRim);

    // Subtle glowing corridor markings (transparent asphalt so alpine twilight backdrop shines through!)
    const roadGroup = new THREE.Group();
    const asphalt = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 220),
      new THREE.MeshStandardMaterial({ color: 0x0D0B2B, metalness: 0.45, roughness: 0.45, transparent: true, opacity: 0.32 })
    );
    asphalt.rotation.x = -Math.PI / 2;
    roadGroup.add(asphalt);

    const grid = new THREE.GridHelper(140, 46, 0x352D8C, 0x1C1854);
    grid.position.y = 0.02;
    grid.material.opacity = 0.35;
    grid.material.transparent = true;
    roadGroup.add(grid);

    const dashes = [];
    const dashGeo = new THREE.PlaneGeometry(0.24, 3.4);
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.55 });
    const redEdgeMat = new THREE.MeshBasicMaterial({ color: 0xE3000F, transparent: true, opacity: 0.85 });

    for (let i = -8; i <= 8; i++) {
      const d = new THREE.Mesh(dashGeo, dashMat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(-4.2, 0.04, i * 8);
      roadGroup.add(d);
      dashes.push(d);

      const d2 = d.clone();
      d2.position.x = 4.2;
      roadGroup.add(d2);
      dashes.push(d2);
    }

    [-8.4, 8.4].forEach(x => {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 160), redEdgeMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(x, 0.04, 0);
      roadGroup.add(strip);
    });
    scene.add(roadGroup);

    // Primary YKT Semi-Truck + Convoy wingmen (for slide 05 Yeni Filo)
    const trailerTex = makeBrandTrailerTexture("YERLİKAYA TRANSPORT");
    const heroTruck = buildSemiTruck({ trailerTexture: trailerTex, scale: 1 });
    heroTruck.group.position.set(1.6, 0, 0);
    scene.add(heroTruck.group);

    const wingTruckL = buildSemiTruck({ trailerTexture: trailerTex, scale: 0.92 });
    wingTruckL.group.position.set(-4.8, 0, -9.5);
    const wingTruckR = buildSemiTruck({ trailerTexture: trailerTex, scale: 0.92 });
    wingTruckR.group.position.set(7.6, 0, -11.5);
    scene.add(wingTruckL.group, wingTruckR.group);

    // 3D Logistics Hub & Warehouse Racks (visible on slides 02 & 04)
    const hubGroup = new THREE.Group();
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x2F2483, metalness: 0.5, roughness: 0.4 });
    const boxMat = new THREE.MeshStandardMaterial({ color: 0xD8A76E, roughness: 0.8 });
    const redAccent = new THREE.MeshBasicMaterial({ color: 0xE3000F });
    for (let r = 0; r < 4; r++) {
      const bay = new THREE.Mesh(new THREE.BoxGeometry(2.2, 5.2, 12), rackMat);
      bay.position.set(-16 - r * 3.8, 2.6, -12);
      hubGroup.add(bay);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.25, 12.05), redAccent);
      stripe.position.set(-16 - r * 3.8, 5.1, -12);
      hubGroup.add(stripe);
      for (let p = 0; p < 4; p++) {
        const crate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.3), boxMat);
        crate.position.set(-14.6, 0.45 + (p % 2) * 1.1, -15 + p * 2.4);
        hubGroup.add(crate);
      }
    }
    scene.add(hubGroup);

    // 3D Orbital Europe-Asia Route Dome (accentuated on slide 03 Avrupa Ağı)
    const globeGroup = new THREE.Group();
    globeGroup.position.set(6, 7.5, -18);
    const sphereWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(7.2, 2),
      new THREE.MeshBasicMaterial({ color: 0x4E44C4, wireframe: true, transparent: true, opacity: 0.24 })
    );
    globeGroup.add(sphereWire);

    const arcMat = new THREE.MeshBasicMaterial({ color: 0xFF4D57, transparent: true, opacity: 0.72 });
    for (let a = 0; a < 6; a++) {
      const ang = (a / 6) * Math.PI * 2;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, -1.2, 7.2),
        new THREE.Vector3(Math.cos(ang) * 6.5, 4.2 + (a % 2) * 1.8, Math.sin(ang) * 6.5),
        new THREE.Vector3(Math.cos(ang) * 7.2, Math.sin(ang * 0.7) * 3.5, Math.sin(ang) * 7.2)
      );
      globeGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.055, 6, false), arcMat));
    }
    scene.add(globeGroup);

    // WASM-Driven Highway Speed-Streak Particles (Zero-Copy Shared WASM Linear Memory!)
    const P_COUNT = Math.min(260, Math.max(48, settings.particles || 180));
    const pGeo = new THREE.BufferGeometry();
    const pPositions = new Float32Array(P_COUNT * 3);
    const pColors = new Float32Array(P_COUNT * 3);
    const localInit = [];
    for (let i = 0; i < P_COUNT; i++) {
      const x = (Math.random() - 0.5) * 44;
      const y = 0.4 + Math.random() * 14;
      const z = (Math.random() - 0.5) * 120;
      const vz = 14 + Math.random() * 24;
      localInit.push({ x, y, z, vz });
      pPositions[i * 3] = x;
      pPositions[i * 3 + 1] = y;
      pPositions[i * 3 + 2] = z;
      const isRed = i % 3 === 0;
      pColors[i * 3] = isRed ? 0.96 : 0.75;
      pColors[i * 3 + 1] = isRed ? 0.25 : 0.78;
      pColors[i * 3 + 2] = isRed ? 0.30 : 1.0;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));
    const pMat = new THREE.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    let wasmEng = null;
    let wasmF32 = null;
    if (window.YKT_WASM) {
      window.YKT_WASM.init().then(eng => {
        wasmEng = eng;
        wasmF32 = new Float32Array(eng.memory.buffer);
        for (let i = 0; i < P_COUNT; i++) {
          const o = i * 8;
          wasmF32[o] = localInit[i].x;
          wasmF32[o + 1] = localInit[i].y;
          wasmF32[o + 2] = localInit[i].z;
          wasmF32[o + 5] = localInit[i].vz;
          wasmF32[o + 6] = Math.random() * 6.28;
        }
      });
    }

    // 5 Choreographed Camera Targets synced to the 5 Hero Slides!
    const CAMERA_PRESETS = [
      { pos: [16.5, 5.2, 18.5], look: [-2.2, 2.2, 0.5], speed: 1.15 },  // 01 Karayolu (wide cinematic 3/4 view)
      { pos: [-9.5, 7.2, 16.5], look: [-7.0, 2.6, -6.5], speed: 0.55 }, // 02 Genel Merkez
      { pos: [15.5, 11.8, 12.0], look: [3.2, 6.0, -14.0], speed: 0.85 },// 03 Avrupa Ağı
      { pos: [-11.5, 5.4, 9.0], look: [-15.5, 2.8, -11.0], speed: 0.35 },// 04 Depolama
      { pos: [3.5, 4.2, 22.0], look: [1.2, 2.2, -3.0], speed: 1.45 }    // 05 Yeni Filo
    ];

    let activeSlide = 0;
    const curLook = new THREE.Vector3(-2.2, 2.2, 0.5);
    let pointerX = 0, pointerY = 0;
    let inView = true;
    let lastTime = performance.now();
    let rafId = 0;

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth || window.innerWidth;
      const h = parent.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", e => {
      pointerX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 1.4;
      pointerY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 0.7;
    }, { passive: true });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => { inView = en.isIntersecting; }).observe(canvas);
    }

    window.addEventListener("ykt:compat-change", () => {
      const s = compat ? compat.getThreeSettings() : settings;
      canvas.style.display = s.enabled ? "block" : "none";
      if (s.enabled) renderer.setPixelRatio(s.pixelRatio);
    });

    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); inView = false; });
    canvas.addEventListener("webglcontextrestored", () => { inView = true; });

    function animate(now) {
      rafId = requestAnimationFrame(animate);
      if (!inView || document.hidden) { lastTime = now; return; }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const preset = CAMERA_PRESETS[activeSlide] || CAMERA_PRESETS[0];
      const tx = preset.pos[0] + pointerX;
      const ty = preset.pos[1] - pointerY * 0.5;
      const tz = preset.pos[2];
      camera.position.x += (tx - camera.position.x) * Math.min(1, dt * 2.4);
      camera.position.y += (ty - camera.position.y) * Math.min(1, dt * 2.4);
      camera.position.z += (tz - camera.position.z) * Math.min(1, dt * 2.4);

      curLook.x += (preset.look[0] - curLook.x) * Math.min(1, dt * 2.8);
      curLook.y += (preset.look[1] - curLook.y) * Math.min(1, dt * 2.8);
      curLook.z += (preset.look[2] - curLook.z) * Math.min(1, dt * 2.8);
      camera.lookAt(curLook);

      // Animate truck wheels & road dashes
      const spd = preset.speed;
      const wheelSpin = dt * 6.5 * spd;
      heroTruck.wheels.forEach(w => { w.rotation.x += wheelSpin; });
      wingTruckL.wheels.forEach(w => { w.rotation.x += wheelSpin; });
      wingTruckR.wheels.forEach(w => { w.rotation.x += wheelSpin; });

      // Subtle engine suspension micro-motion
      heroTruck.group.position.y = Math.sin(now * 0.008) * 0.025;
      dashes.forEach(d => {
        d.position.z -= dt * 19 * spd;
        if (d.position.z < -68) d.position.z += 136;
      });

      // Rotate orbital Europe-Asia globe
      globeGroup.rotation.y += dt * 0.22;

      // Step particles inside WebAssembly linear memory!
      if (wasmEng && wasmF32) {
        wasmEng.step_particles(P_COUNT, dt, spd);
        const attr = pGeo.attributes.position.array;
        for (let i = 0; i < P_COUNT; i++) {
          const o = i * 8;
          attr[i * 3] = wasmF32[o];
          attr[i * 3 + 1] = wasmF32[o + 1];
          attr[i * 3 + 2] = wasmF32[o + 2];
        }
        pGeo.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    }
    rafId = requestAnimationFrame(animate);

    return {
      setSlide(idx) { activeSlide = idx % CAMERA_PRESETS.length; },
      destroy() { cancelAnimationFrame(rafId); renderer.dispose(); }
    };
  }

  /* =========================================================================
     2. INTERACTIVE 3D ROUTE NETWORK MAP (Kayseri -> 11 Countries + WASM)
     ========================================================================= */
  function initRouteGlobe3D(container) {
    if (!container || !hasThree()) return null;
    const compat = window.YKT_COMPAT;
    const settings = compat ? compat.getThreeSettings() : { enabled: true, pixelRatio: 1.5, antialias: true };
    const canvas = container.querySelector(".route3d__canvas");
    const svgFallback = container.querySelector(".routemap");
    if (!canvas || !settings.enabled) {
      if (canvas) canvas.style.display = "none";
      if (svgFallback) svgFallback.style.display = "block";
      return null;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: settings.antialias, alpha: true });
    } catch (_) {
      canvas.style.display = "none";
      if (svgFallback) svgFallback.style.display = "block";
      return null;
    }
    if (svgFallback) svgFallback.style.display = "none";
    canvas.style.display = "block";
    renderer.setPixelRatio(settings.pixelRatio);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 16 / 10, 0.1, 120);
    camera.position.set(0, 14.5, 16.5);
    camera.lookAt(0, 0.5, 0);

    scene.add(new THREE.AmbientLight(0xB4B8E8, 0.9));
    const dl = new THREE.DirectionalLight(0xFFFFFF, 1.1);
    dl.position.set(8, 18, 12);
    scene.add(dl);

    const mapGroup = new THREE.Group();
    scene.add(mapGroup);

    // Subtle glowing tactical base plate & coordinate grid
    const grid = new THREE.GridHelper(22, 22, 0x3D32A8, 0x201B5E);
    grid.material.opacity = 0.45;
    grid.material.transparent = true;
    mapGroup.add(grid);

    const dests = (window.YKT_CONFIG && window.YKT_CONFIG.destinations) || [];
    const hub = (window.YKT_CONFIG && window.YKT_CONFIG.brand.hubCoords) || { lat: 38.7312, lon: 35.4787 };

    // Project (lat, lon) onto 3D map plane centered roughly on Europe-Anatolia-Caucasus
    const project = (lat, lon) => new THREE.Vector3((lon - 32) * 0.24, 0.08, -(lat - 45) * 0.42);

    const hubPos = project(hub.lat, hub.lon);
    // Kayseri Hub Beacon
    const hubPin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.32, 0.7, 16),
      new THREE.MeshBasicMaterial({ color: 0xE3000F })
    );
    hubPin.position.set(hubPos.x, 0.35, hubPos.z);
    mapGroup.add(hubPin);

    const pulseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.58, 32),
      new THREE.MeshBasicMaterial({ color: 0xFF5A64, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.position.set(hubPos.x, 0.05, hubPos.z);
    mapGroup.add(pulseRing);

    const arcs = [];
    const convoyMeshes = [];

    dests.forEach((d, idx) => {
      const end = project(d.lat, d.lon);
      const mid = hubPos.clone().lerp(end, 0.5);
      const dist = hubPos.distanceTo(end);
      const arcH = Math.max(1.4, Math.min(4.6, dist * 0.38));
      mid.y = arcH;

      const curve = new THREE.QuadraticBezierCurve3(hubPos, mid, end);
      const tubeMat = new THREE.MeshBasicMaterial({ color: idx === 1 ? 0xFF4D57 : 0x7A74E8, transparent: true, opacity: idx === 1 ? 0.95 : 0.45 });
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, idx === 1 ? 0.07 : 0.04, 6, false), tubeMat);
      mapGroup.add(tube);

      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 14, 14),
        new THREE.MeshBasicMaterial({ color: idx === 1 ? 0xFF5A64 : 0xFFFFFF })
      );
      node.position.set(end.x, 0.24, end.z);
      mapGroup.add(node);

      const pulse = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 0.16, 0.42),
        new THREE.MeshBasicMaterial({ color: 0xFFE58F })
      );
      mapGroup.add(pulse);
      convoyMeshes.push({ mesh: pulse, start: hubPos, end, arcH, idx });
      arcs.push({ id: d.id, data: d, tubeMat, node, end });
    });

    // Initialize WASM convoy memory buffer @ offset 16384
    let wasmEng = null, wasmF32 = null;
    const CONVOY_BASE = 16384 >> 2;
    if (window.YKT_WASM) {
      window.YKT_WASM.init().then(eng => {
        wasmEng = eng;
        wasmF32 = new Float32Array(eng.memory.buffer);
        convoyMeshes.forEach((c, i) => {
          const o = CONVOY_BASE + i * 8;
          wasmF32[o] = c.start.x;
          wasmF32[o + 1] = c.start.z;
          wasmF32[o + 2] = c.end.x;
          wasmF32[o + 3] = c.end.z;
          wasmF32[o + 4] = (i * 0.13) % 1.0;
          wasmF32[o + 5] = 0.12 + (i % 4) * 0.035;
          wasmF32[o + 6] = c.arcH;
        });
      });
    }

    // Orbit interaction (mouse + touch)
    let rotY = -0.18, targetRotY = -0.18, dragging = false, prevX = 0;
    canvas.addEventListener("pointerdown", e => { dragging = true; prevX = e.clientX; canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointerup", () => { dragging = false; });
    canvas.addEventListener("pointercancel", () => { dragging = false; });
    canvas.addEventListener("pointermove", e => {
      if (!dragging) return;
      targetRotY += (e.clientX - prevX) * 0.008;
      prevX = e.clientX;
    });

    function resize() {
      const w = container.clientWidth || 560;
      const h = Math.max(300, Math.min(420, Math.round(w * 0.64)));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    let inView = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => { inView = en.isIntersecting; }).observe(container);
    }

    let last = performance.now();
    function tick(now) {
      requestAnimationFrame(tick);
      if (!inView || document.hidden) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!dragging) targetRotY += dt * 0.08;
      rotY += (targetRotY - rotY) * Math.min(1, dt * 6);
      mapGroup.rotation.y = Math.sin(rotY) * 0.42;

      const s = 1 + ((now * 0.0012) % 1.0) * 1.6;
      pulseRing.scale.setScalar(s);
      pulseRing.material.opacity = Math.max(0, 1 - (s - 1) / 1.6);

      if (wasmEng && wasmF32) {
        wasmEng.step_convoys(convoyMeshes.length, dt);
        convoyMeshes.forEach((c, i) => {
          const o = CONVOY_BASE + i * 8;
          const t = wasmF32[o + 4];
          const y = wasmF32[o + 7];
          const x = c.start.x + (c.end.x - c.start.x) * t;
          const z = c.start.z + (c.end.z - c.start.z) * t;
          c.mesh.position.set(x, 0.14 + y * 0.5, z);
          c.mesh.lookAt(c.end.x, 0.14, c.end.z);
        });
      }

      renderer.render(scene, camera);
    }
    requestAnimationFrame(tick);

    async function selectDestination(destId) {
      const target = arcs.find(a => a.id === destId) || arcs[1] || arcs[0];
      if (!target) return;
      arcs.forEach(a => {
        const on = a.id === target.id;
        a.tubeMat.color.setHex(on ? 0xFF4D57 : 0x7A74E8);
        a.tubeMat.opacity = on ? 1.0 : 0.36;
        a.node.material.color.setHex(on ? 0xFF5A64 : 0xFFFFFF);
        a.node.scale.setScalar(on ? 1.45 : 1.0);
      });

      const hud = container.querySelector(".route3d__hud");
      if (hud && window.YKT_WASM) {
        const est = await window.YKT_WASM.estimateShipment({
          from: "Kayseri",
          to: target.data.city,
          modeName: 0,
          weightKg: 14000,
          volumeM3: 52,
          customs: 1
        });
        hud.innerHTML = `
          <div><small>WASM ROTA · KAYSERİ → ${target.data.name.toUpperCase()}</small><strong>${target.data.city} · ${est.routeKm.toLocaleString("tr-TR")} km</strong></div>
          <div class="route3d__metrics">
            <span><strong>~${est.transitHours} sa</strong>Transit</span>
            <span><strong>€${est.priceEur.toLocaleString("tr-TR")}</strong>Tahmini FTL</span>
            <span><strong>${est.co2Kg.toLocaleString("tr-TR")} kg</strong>CO₂ Euro-6</span>
          </div>`;
      }
    }

    container.querySelectorAll("[data-route-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        container.querySelectorAll("[data-route-id]").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        selectDestination(btn.dataset.routeId);
      });
    });

    selectDestination("de");
    return { selectDestination };
  }

  /* =========================================================================
     3. INTERACTIVE 3D TRAILER PALLET LOAD OPTIMIZER (WASM Linear Memory)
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

    const VEHICLES = [
      { name: "Tenteli Treyler 13.6m", maxPallets: 33, maxKg: 24000, scaleZ: 1.0 },
      { name: "Mega Treyler (Çift Kat)", maxPallets: 66, maxKg: 24000, scaleZ: 1.0 },
      { name: "40ft HC Konteyner", maxPallets: 48, maxKg: 26500, scaleZ: 0.92 },
      { name: "YKT Ekspres Transporter", maxPallets: 6, maxKg: 1500, scaleZ: 0.42 }
    ];

    let renderer = null, scene = null, camera = null, palletGroup = null, truckObj = null;
    let rotAngle = 0.55, dragging = false, prevX = 0;

    if (canvas && hasThree() && (!window.YKT_COMPAT || window.YKT_COMPAT.getThreeSettings().enabled)) {
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0F0C33);
        camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.2, 120);
        camera.position.set(11.5, 6.2, 12.5);
        camera.lookAt(0, 2.0, -0.5);

        scene.add(new THREE.HemisphereLight(0xCBD2FF, 0x16134A, 1.1));
        const key = new THREE.DirectionalLight(0xFFFFFF, 1.45);
        key.position.set(10, 18, 12);
        scene.add(key);

        const floorGrid = new THREE.GridHelper(28, 28, 0x3D32A8, 0x1F1B52);
        scene.add(floorGrid);

        truckObj = buildSemiTruck({ transparentTrailer: true, scale: 0.85 });
        scene.add(truckObj.group);

        palletGroup = new THREE.Group();
        palletGroup.position.set(0, 0.88, -1.32);
        palletGroup.scale.setScalar(0.68);
        scene.add(palletGroup);

        canvas.addEventListener("pointerdown", e => { dragging = true; prevX = e.clientX; });
        window.addEventListener("pointerup", () => { dragging = false; });
        window.addEventListener("pointermove", e => {
          if (!dragging) return;
          rotAngle += (e.clientX - prevX) * 0.008;
          prevX = e.clientX;
        });

        const resize = () => {
          const w = canvas.parentElement.clientWidth || 640;
          const h = Math.max(280, Math.min(430, Math.round(w * 0.56)));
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
          if (!dragging) rotAngle += 0.0032;
          camera.position.x = Math.cos(rotAngle) * 14.5;
          camera.position.z = Math.sin(rotAngle) * 14.5;
          camera.lookAt(0, 2.0, -0.4);
          renderer.render(scene, camera);
        };
        requestAnimationFrame(loop);
      } catch (_) {
        renderer = null;
      }
    }

    const woodMat = hasThree() ? new THREE.MeshStandardMaterial({ color: 0xC69358, roughness: 0.82 }) : null;
    const boxMat = hasThree() ? new THREE.MeshStandardMaterial({ color: 0xEEF1FA, roughness: 0.45, metalness: 0.08 }) : null;
    const bandMat = hasThree() ? new THREE.MeshBasicMaterial({ color: 0xE3000F }) : null;

    async function updatePacking() {
      const typeIdx = parseInt(typeSelect ? typeSelect.value : "0", 10) || 0;
      const veh = VEHICLES[typeIdx] || VEHICLES[0];
      if (countInput) {
        countInput.max = String(veh.maxPallets);
        if (parseInt(countInput.value, 10) > veh.maxPallets) countInput.value = String(veh.maxPallets);
      }
      const reqCount = parseInt(countInput ? countInput.value : "22", 10) || 0;
      const unitKg = parseFloat(kgInput ? kgInput.value : "520") || 450;

      if (countLabel) countLabel.textContent = `${reqCount} / ${veh.maxPallets} Euro Palet`;
      if (kgLabel) kgLabel.textContent = `${unitKg} kg`;

      const eng = window.YKT_WASM ? await window.YKT_WASM.init() : null;
      if (!eng) return;

      // Call compiled WebAssembly bin-packer -> writes 3D pallet coordinates to linear memory @ 24576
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
        statEngine.textContent = eng.isWasm ? `WebAssembly v${eng.abiVersion} · Aktif` : "JS Uyumluluk Modu";
      }

      // Render 3D pallets directly from WebAssembly Linear Memory!
      if (palletGroup && hasThree()) {
        while (palletGroup.children.length) palletGroup.remove(palletGroup.children[0]);
        const f32 = new Float32Array(eng.memory.buffer);
        const base = 24576 >> 2;
        const pGeo = new THREE.BoxGeometry(0.76, 0.14, 1.12);
        const cGeo = new THREE.BoxGeometry(0.72, 0.92, 1.06);
        const bGeo = new THREE.BoxGeometry(0.74, 0.1, 1.08);
        for (let i = 0; i < packed; i++) {
          const o = base + i * 4;
          const x = f32[o], y = f32[o + 1], z = f32[o + 2];
          const unit = new THREE.Group();
          const baseWood = new THREE.Mesh(pGeo, woodMat);
          baseWood.position.y = -0.45;
          const cargo = new THREE.Mesh(cGeo, boxMat);
          cargo.position.y = 0.08;
          const band = new THREE.Mesh(bGeo, bandMat);
          band.position.y = 0.28;
          unit.add(baseWood, cargo, band);
          unit.position.set(x, y, z);
          palletGroup.add(unit);
        }
      }
    }

    [countInput, kgInput, typeSelect].forEach(el => {
      if (el) el.addEventListener("input", updatePacking);
      if (el) el.addEventListener("change", updatePacking);
    });
    updatePacking();

    return { updatePacking };
  }

  window.YKT_3D = {
    initHero3D,
    initRouteGlobe3D,
    initTrailerOptimizer3D
  };
})();
