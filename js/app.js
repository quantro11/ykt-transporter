/**
 * YKT Transporter (Yerlikaya Transport) — Ana Etkileşim Denetleyicisi
 * unallojistik.com.tr tüm etkileşimleri + Three.js 3D sahneleri + WebAssembly canlı hesaplama
 */
(() => {
  const d = document, root = d.documentElement, body = d.body;
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cfg = window.YKT_CONFIG;

  /* 0. Merkezi Kurumsal Config Bind (js/config.js) — İç SVG/tooltip etiketlerini korur */
  if (cfg) {
    d.querySelectorAll("[data-cfg-phone]").forEach(el => {
      if (el.tagName === "A") el.href = "tel:" + cfg.contact.phoneHref;
      if (!el.children.length) el.textContent = cfg.contact.phoneDisplay;
    });
    d.querySelectorAll("[data-cfg-email]").forEach(el => {
      if (el.tagName === "A") el.href = "mailto:" + cfg.contact.email;
      if (!el.children.length) el.textContent = cfg.contact.email;
    });
    d.querySelectorAll("[data-cfg-address]").forEach(el => {
      if (!el.children.length) el.textContent = cfg.contact.address;
    });
    d.querySelectorAll("[data-cfg-wa]").forEach(el => {
      const msg = encodeURIComponent(cfg.contact.whatsappMessage);
      if (el.tagName === "A") el.href = `https://wa.me/${cfg.contact.whatsappHref}?text=${msg}`;
    });
  }

  /* 1. Yapışkan Başlık + Okuma İlerleme Halkası + Yukarı Çık */
  const header = d.querySelector(".site-header");
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("is-stuck", y > 140);
    body.classList.toggle("show-top", y > 620);
    const max = root.scrollHeight - window.innerHeight;
    root.style.setProperty("--scroll", max > 0 ? Math.min(1, y / max).toFixed(4) : "0");
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  const toTop = d.querySelector(".float-actions__top");
  if (toTop) {
    toTop.addEventListener("click", e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  /* 2. Mobil Menü & Alt Menü */
  const burger = d.querySelector(".burger");
  const nav = d.getElementById("menu");
  const closeMenu = () => {
    body.classList.remove("menu-open");
    if (burger) {
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Menüyü aç");
    }
  };
  if (burger) {
    burger.addEventListener("click", () => {
      const open = body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    });
  }
  d.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
  d.addEventListener("click", e => {
    if (body.classList.contains("menu-open") && nav && !nav.contains(e.target) && burger && !burger.contains(e.target)) {
      closeMenu();
    }
  });
  if (nav) {
    nav.querySelectorAll(".menu-item-has-children > a").forEach(a => {
      a.addEventListener("click", e => {
        if (window.innerWidth > 1040) return;
        const sub = a.nextElementSibling;
        if (sub && !sub.classList.contains("is-open")) {
          e.preventDefault();
          sub.classList.add("is-open");
        }
      });
    });
  }

  /* 3. Kaydırma ile Beliren Öğeler */
  const reveals = d.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("is-in"));
  }

  /* 4. Sayaç Animasyonları */
  const counters = d.querySelectorAll("[data-count]");
  const fmt = n => n.toLocaleString("tr-TR");
  const runCount = el => {
    const target = parseInt(String(el.dataset.count).replace(/\D/g, ""), 10);
    if (!target || reduce) return;
    const t0 = performance.now(), dur = 1500;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur);
      const ease = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(target * ease));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); }
    }), { threshold: 0.5 });
    counters.forEach(el => co.observe(el));
  }

  /* 5. Anasayfa & Alt Sayfa SEO Metni Aç/Kapa */
  d.querySelectorAll(".seo-text__more").forEach(btn => {
    const box = btn.previousElementSibling;
    if (!box) return;
    btn.addEventListener("click", () => {
      const open = box.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Daha az göster" : "Devamını oku";
    });
  });

  /* 6. Three.js Sahnelerini Başlat & Hero 5-Slayt Senkronizasyonu */
  const heroCanvas = d.querySelector(".hero__canvas");
  const hero3d = heroCanvas && window.YKT_3D ? window.YKT_3D.initHero3D(heroCanvas) : null;

  const hs = d.querySelector(".hs");
  if (hs) {
    const slides = [...hs.querySelectorAll(".hs__slide")];
    const tabs = [...hs.querySelectorAll(".hs__tab")];
    const intervalMs = parseInt(hs.dataset.interval, 10) || 6500;
    hs.style.setProperty("--hs-int", intervalMs + "ms");
    let idx = 0, timer;

    hs.classList.add("is-initial");
    const showSlide = (n, isFirst = false) => {
      idx = (n + slides.length) % slides.length;
      if (!isFirst) hs.classList.remove("is-initial");
      slides.forEach((s, k) => {
        const on = k === idx;
        s.classList.toggle("is-active", on);
        s.setAttribute("aria-hidden", on ? "false" : "true");
        s.querySelectorAll("a").forEach(a => on ? a.removeAttribute("tabindex") : a.setAttribute("tabindex", "-1"));
      });
      tabs.forEach((t, k) => {
        t.classList.remove("is-active");
        t.classList.toggle("is-done", k < idx);
        t.setAttribute("aria-selected", k === idx ? "true" : "false");
      });
      void hs.offsetWidth;
      if (tabs[idx]) tabs[idx].classList.add("is-active");
      if (hero3d) hero3d.setSlide(idx);
      clearTimeout(timer);
      if (!reduce) timer = setTimeout(() => showSlide(idx + 1), intervalMs);
    };
    tabs.forEach((t, k) => t.addEventListener("click", () => showSlide(k)));
    d.addEventListener("visibilitychange", () => {
      if (d.hidden) clearTimeout(timer);
      else showSlide(idx);
    });
    showSlide(0, true);
  }

  // 3D Route Network Globe + 3D Trailer Pallet Optimizer
  d.querySelectorAll("[data-route-3d]").forEach(el => {
    if (window.YKT_3D) window.YKT_3D.initRouteGlobe3D(el);
  });
  d.querySelectorAll("[data-optimizer-3d]").forEach(el => {
    if (window.YKT_3D) window.YKT_3D.initTrailerOptimizer3D(el);
  });

  /* 7. WASM Canlı Durum Rozeti & Hero Hızlı Teklif WASM Hesaplayıcı */
  if (window.YKT_WASM) {
    window.YKT_WASM.init().then(eng => {
      const label = eng.isWasm ? `WASM v${eng.abiVersion} · Aktif` : "JS Uyumlu";
      d.querySelectorAll("[data-wasm-badge]").forEach(el => {
        el.innerHTML = `<i></i>${label}`;
      });
    });

    const quickForm = d.querySelector(".quick");
    if (quickForm) {
      const sel = quickForm.querySelector('[name="hizmet"]');
      const inpFrom = quickForm.querySelector('[name="nereden"]');
      const inpTo = quickForm.querySelector('[name="nereye"]');
      const outKm = quickForm.querySelector("[data-q-km]");
      const outHrs = quickForm.querySelector("[data-q-hrs]");
      const outEur = quickForm.querySelector("[data-q-eur]");

      const recalcQuick = async () => {
        const est = await window.YKT_WASM.estimateShipment({
          from: (inpFrom && inpFrom.value.trim()) || "Kayseri",
          to: (inpTo && inpTo.value.trim()) || "Münih",
          modeName: sel ? sel.value : "Karayolu Taşımacılığı",
          weightKg: 9500,
          volumeM3: 38,
          customs: 1
        });
        if (outKm) outKm.textContent = est.routeKm.toLocaleString("tr-TR") + " km";
        if (outHrs) outHrs.textContent = `~${est.transitHours} sa`;
        if (outEur) outEur.textContent = "€" + est.priceEur.toLocaleString("tr-TR");
      };
      [sel, inpFrom, inpTo].forEach(el => {
        if (!el) return;
        el.addEventListener("input", recalcQuick);
        el.addEventListener("change", recalcQuick);
      });
      recalcQuick();
    }
  }

  /* 8. Teklif Alın Sayfası: URL Parametreleri + Canlı WASM Fiyat Hesabı + Form Gönderimi */
  const quoteForm = d.getElementById("ykt-quote-form");
  if (quoteForm) {
    const params = new URLSearchParams(location.search);
    const pHizmet = params.get("hizmet");
    const pFrom = params.get("nereden");
    const pTo = params.get("nereye");
    if (pHizmet) {
      const r = quoteForm.querySelector(`input[name="hizmet"][value="${pHizmet}"]`);
      if (r) r.checked = true;
    }
    if (pFrom) {
      const f = quoteForm.querySelector('input[name="nereden"]');
      if (f) f.value = pFrom;
    }
    if (pTo) {
      const t = quoteForm.querySelector('input[name="nereye"]');
      if (t) t.value = pTo;
    }

    const liveBox = d.getElementById("wasm-quote-live");
    const updateQuoteLive = async () => {
      if (!window.YKT_WASM || !liveBox) return;
      const fd = new FormData(quoteForm);
      const kg = parseFloat(String(fd.get("agirlik") || "8500").replace(",", ".")) || 8500;
      const adet = parseInt(String(fd.get("adet") || "12"), 10) || 12;
      const est = await window.YKT_WASM.estimateShipment({
        from: fd.get("nereden") || "Kayseri",
        to: fd.get("nereye") || "Münih",
        modeName: fd.get("hizmet") || "Karayolu Taşımacılığı",
        weightKg: kg,
        volumeM3: Math.max(8, adet * 2.2),
        hazmat: fd.get("tehlikeli") === "Evet" ? 1 : 0,
        insured: fd.get("sigorta") === "Evet" ? 1 : 0,
        customs: fd.get("gumruk") === "Evet" ? 1 : 0
      });
      liveBox.innerHTML = `
        <p class="side-cta__eyebrow">CANLI WEBASSEMBLY TAHMİNİ (${est.isWasm ? "WASM" : "JS"})</p>
        <p class="side-cta__title" style="margin-bottom:14px">€${est.priceEur.toLocaleString("tr-TR")} <small style="font-size:14px;opacity:.75">tahmini navlun</small></p>
        <ul class="checks checks--sm" style="color:#E5E7F5">
          <li>Mesafe: <strong>${est.routeKm.toLocaleString("tr-TR")} km</strong></li>
          <li>Tahmini Transit: <strong>~${est.transitHours} saat (${est.transitDays} gün)</strong></li>
          <li>Karbon Ayak İzi: <strong>${est.co2Kg.toLocaleString("tr-TR")} kg CO₂</strong></li>
          <li>İntermodal Tasarruf Potansiyeli: <strong>%${est.intermodalSavingsPct}</strong></li>
        </ul>`;
    };
    quoteForm.addEventListener("input", updateQuoteLive);
    quoteForm.addEventListener("change", updateQuoteLive);
    updateQuoteLive();

    quoteForm.addEventListener("submit", e => {
      e.preventDefault();
      const notice = d.getElementById("quote-notice");
      const refNo = "YKT-" + Math.floor(100000 + Math.random() * 900000);
      const fd = new FormData(quoteForm);
      if (notice) {
        notice.className = "notice notice--ok is-show";
        notice.innerHTML = `Teklif talebiniz alındı! Referans No: <strong>${refNo}</strong> (${fd.get("hizmet")} · ${fd.get("nereden")} → ${fd.get("nereye")}). Operasyon ekibimiz en kısa sürede dönüş yapacaktır.`;
        notice.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      quoteForm.reset();
    });
  }

  /* 9. İletişim Formu Gönderimi */
  const contactForm = d.getElementById("ykt-contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", e => {
      e.preventDefault();
      const notice = d.getElementById("contact-notice");
      const refNo = "MSG-" + Math.floor(10000 + Math.random() * 90000);
      if (notice) {
        notice.className = "notice notice--ok is-show";
        notice.innerHTML = `Mesajınız YKT Transporter operasyon merkezine ulaştı (Kayıt No: <strong>${refNo}</strong>). En kısa sürede sizinle iletişime geçeceğiz.`;
      }
      contactForm.reset();
    });
  }

  /* 10. Galeri Lightbox */
  const gal = d.querySelector("[data-lightbox]");
  const box = d.querySelector(".lightbox");
  if (gal && box && box.showModal) {
    const links = [...gal.querySelectorAll("a")];
    const img = box.querySelector("img");
    let cur = 0;
    const show = n => {
      cur = (n + links.length) % links.length;
      img.src = links[cur].href;
      img.alt = links[cur].querySelector("img")?.alt || "";
    };
    links.forEach((a, n) => a.addEventListener("click", e => { e.preventDefault(); show(n); box.showModal(); }));
    box.querySelector(".lightbox__close")?.addEventListener("click", () => box.close());
    box.querySelector(".lightbox__prev")?.addEventListener("click", () => show(cur - 1));
    box.querySelector(".lightbox__next")?.addEventListener("click", () => show(cur + 1));
    box.addEventListener("click", e => { if (e.target === box) box.close(); });
    box.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
  }

  /* 11. Çözümler Sayfası Sekmeli İçerik Geçişi */
  const svcTabs = d.querySelectorAll("[data-svc-tab]");
  const svcPanels = d.querySelectorAll("[data-svc-panel]");
  if (svcTabs.length && svcPanels.length) {
    const openSvc = slug => {
      const exists = [...svcPanels].some(p => p.dataset.svcPanel === slug);
      const target = exists ? slug : "karayolu";
      svcTabs.forEach(li => li.classList.toggle("is-active", li.dataset.svcTab === target));
      svcPanels.forEach(p => { p.hidden = p.dataset.svcPanel !== target; });
    };
    svcTabs.forEach(li => {
      const btn = li.querySelector("button");
      if (btn) btn.addEventListener("click", () => {
        openSvc(li.dataset.svcTab);
        history.replaceState(null, "", "#" + li.dataset.svcTab);
      });
    });
    const hash = location.hash.replace("#", "");
    openSvc(hash || "karayolu");
  }

  /* 12. Blog Kategori Filtreleme + Arama + Makale Okuyucu */
  const blogCards = d.querySelectorAll("[data-blog-card]");
  const catBtns = d.querySelectorAll("[data-blog-cat]");
  const searchInp = d.getElementById("blog-search");
  if (blogCards.length) {
    let activeCat = "all";
    const filterBlog = () => {
      const q = (searchInp ? searchInp.value : "").trim().toLowerCase();
      blogCards.forEach(c => {
        const matchCat = activeCat === "all" || c.dataset.blogCat === activeCat;
        const matchQ = !q || c.textContent.toLowerCase().includes(q);
        c.style.display = matchCat && matchQ ? "" : "none";
      });
    };
    catBtns.forEach(btn => btn.addEventListener("click", () => {
      catBtns.forEach(b => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      activeCat = btn.dataset.blogCat;
      filterBlog();
    }));
    if (searchInp) searchInp.addEventListener("input", filterBlog);

    const dlg = d.getElementById("article-reader");
    if (dlg && dlg.showModal) {
      d.querySelectorAll("[data-open-article]").forEach(btn => {
        btn.addEventListener("click", e => {
          e.preventDefault();
          const card = btn.closest("[data-blog-card]");
          if (!card) return;
          dlg.querySelector("[data-art-title]").textContent = card.dataset.title || "";
          dlg.querySelector("[data-art-meta]").textContent = card.dataset.meta || "";
          dlg.querySelector("[data-art-body]").innerHTML = card.dataset.body || "";
          dlg.showModal();
        });
      });
      dlg.querySelector(".article-dialog__close")?.addEventListener("click", () => dlg.close());
      dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    }
  }

  /* 13. Cihaz & Araç Uyumluluk Profili Butonları */
  d.querySelectorAll("[data-compat-btn]").forEach(btn => {
    btn.addEventListener("click", () => {
      if (window.YKT_COMPAT) window.YKT_COMPAT.setProfile(btn.dataset.compatBtn);
    });
  });
})();
