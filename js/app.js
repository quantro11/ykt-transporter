/**
 * YKT Transporter (Yerlikaya Transport) — Ana Etkileşim Denetleyicisi
 * Hero slaytları (temiz görsel geçiş), 1:10.000 Leaflet Harita, 3D GLB Tır & WebAssembly Simülatörü, Formlar ve Blog.
 */
(() => {
  const d = document, root = d.documentElement, body = d.body;
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cfg = window.YKT_CONFIG;

  /* 0. Merkezi Kurumsal Config Bind (js/config.js) */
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
      if (!el.children.length) el.textContent = cfg.contact.whatsappDisplay;
    });
    d.querySelectorAll("[data-cfg-dir]").forEach(el => {
      if (el.tagName === "A") el.href = `https://www.google.com/maps/dir/?api=1&destination=${cfg.contact.mapsCoords}`;
    });
  }

  /* 1. Yapışkan Başlık + Okuma İlerleme Halkası + Yukarı Çık */
  const header = d.querySelector(".site-header");
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle("is-stuck", y > 130);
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

  /* 3. Kaydırma ile Beliren Öğeler (Hash atlaması ve mobil ekranlar dahil) */
  const reveals = d.querySelectorAll(".reveal");
  const revealInViewport = () => {
    const vh = window.innerHeight || 900;
    reveals.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < vh + 120 && r.bottom > -120) el.classList.add("is-in");
    });
  };
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), { rootMargin: "80px 0px 80px 0px", threshold: 0.01 });
    reveals.forEach(el => io.observe(el));
    setTimeout(revealInViewport, 200);
    window.addEventListener("hashchange", () => setTimeout(revealInViewport, 120));
  } else {
    reveals.forEach(el => el.classList.add("is-in"));
  }

  /* 4. Tanıtım Metni Aç/Kapa */
  d.querySelectorAll(".seo-text__more").forEach(btn => {
    const box = btn.previousElementSibling;
    if (!box) return;
    btn.addEventListener("click", () => {
      const open = box.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Daha az göster" : "Devamını oku";
    });
  });

  /* 5. Hero Slider (Temiz Tam Ekran Fotoğraf Geçişi — WebGL Çakışması Yok!) */
  const hs = d.querySelector(".hs");
  if (hs) {
    const slides = [...hs.querySelectorAll(".hs__slide")];
    const tabs = [...hs.querySelectorAll(".hs__tab")];
    const bgImgs = [...d.querySelectorAll(".hero__bg-img")];
    const intervalMs = parseInt(hs.dataset.interval, 10) || 6500;
    hs.style.setProperty("--hs-int", intervalMs + "ms");
    hs.classList.add("is-initial");
    let idx = 0, timer;

    const showSlide = (n, isFirst = false) => {
      idx = (n + slides.length) % slides.length;
      if (!isFirst) hs.classList.remove("is-initial");
      slides.forEach((s, k) => {
        const on = k === idx;
        s.classList.toggle("is-active", on);
        s.setAttribute("aria-hidden", on ? "false" : "true");
        s.querySelectorAll("a").forEach(a => on ? a.removeAttribute("tabindex") : a.setAttribute("tabindex", "-1"));
      });
      bgImgs.forEach((img, k) => img.classList.toggle("is-active", k === idx));
      tabs.forEach((t, k) => {
        t.classList.remove("is-active");
        t.classList.toggle("is-done", k < idx);
        t.setAttribute("aria-selected", k === idx ? "true" : "false");
      });
      void hs.offsetWidth;
      if (tabs[idx]) tabs[idx].classList.add("is-active");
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

  /* 6. 1:10.000 Yüksek Detaylı Haritalar & Gerçek 3D GLB Tır Simülatörü */
  d.querySelectorAll("[data-network-map]").forEach(el => {
    if (window.YKT_MAP) window.YKT_MAP.initNetworkMap(el);
  });
  d.querySelectorAll("[data-contact-map]").forEach(el => {
    if (window.YKT_MAP) window.YKT_MAP.initContactMap(el);
  });
  d.querySelectorAll("[data-optimizer-3d]").forEach(el => {
    if (window.YKT_3D) window.YKT_3D.initTrailerOptimizer3D(el);
  });

  /* 7. WASM Canlı Durum Rozeti & Hero Hızlı Teklif WASM Hesaplayıcı */
  if (window.YKT_WASM) {
    const hourUnit = () => {
      const l = window.YKT_I18N ? window.YKT_I18N.get() : "tr";
      return l === "en" ? "h" : l === "de" ? "Std." : "sa";
    };
    const updateWasmBadges = eng => {
      const l = window.YKT_I18N ? window.YKT_I18N.get() : "tr";
      const okWord = l === "en" ? "Active" : l === "de" ? "Aktiv" : "Aktif";
      const label = eng.isWasm ? `WASM v${eng.abiVersion} · ${okWord}` : "JS Engine";
      d.querySelectorAll("[data-wasm-badge]").forEach(el => {
        el.innerHTML = `<i></i>${label}`;
      });
    };
    let lastWasmEng = null;
    window.YKT_WASM.init().then(eng => {
      lastWasmEng = eng;
      updateWasmBadges(eng);
    });
    window.addEventListener("ykt:lang-change", () => {
      if (lastWasmEng) updateWasmBadges(lastWasmEng);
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
          customs: 0
        });
        if (outKm) outKm.textContent = est.routeKm.toLocaleString("tr-TR") + " km";
        if (outHrs) outHrs.textContent = `~${est.transitHours} ${hourUnit()}`;
        if (outEur) outEur.textContent = "€" + est.priceEur.toLocaleString("tr-TR");
      };
      [sel, inpFrom, inpTo].forEach(el => {
        if (!el) return;
        el.addEventListener("input", recalcQuick);
        el.addEventListener("change", recalcQuick);
      });
      window.addEventListener("ykt:lang-change", recalcQuick);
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
    if (pFrom) { const f = quoteForm.querySelector('input[name="nereden"]'); if (f) f.value = pFrom; }
    if (pTo) { const t = quoteForm.querySelector('input[name="nereye"]'); if (t) t.value = pTo; }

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
        customs: 0
      });
      liveBox.innerHTML = `
        <p class="side-cta__eyebrow">CANLI WEBASSEMBLY TAHMİNİ (${est.isWasm ? "WASM" : "JS"})</p>
        <p class="side-cta__title" style="margin-bottom:14px">€${est.priceEur.toLocaleString("tr-TR")} <small style="font-size:14px;opacity:.75">tahmini navlun</small></p>
        <ul class="checks checks--sm">
          <li>Mesafe: <strong>${est.routeKm.toLocaleString("tr-TR")} km</strong></li>
          <li>Tahmini Transit: <strong>~${est.transitHours} saat (${est.transitDays} gün)</strong></li>
          <li>Karbon Ayak İzi: <strong>${est.co2Kg.toLocaleString("tr-TR")} kg CO₂</strong></li>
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
        notice.innerHTML = `Teklif talebiniz alındı! Referans No: <strong>${refNo}</strong> (${fd.get("hizmet")} · ${fd.get("nereden")} → ${fd.get("nereye")}). Operasyon ekibimiz 0541 108 62 83 hattımızdan en kısa sürede dönüş yapacaktır.`;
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
        notice.innerHTML = `Mesajınız YKT Transporter operasyon merkezine ulaştı (Kayıt No: <strong>${refNo}</strong>). En kısa sürede dönüş yapacağız.`;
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
    const show = n => { cur = (n + links.length) % links.length; img.src = links[cur].href; img.alt = links[cur].querySelector("img")?.alt || ""; };
    links.forEach((a, n) => a.addEventListener("click", e => { e.preventDefault(); show(n); box.showModal(); }));
    box.querySelector(".lightbox__close")?.addEventListener("click", () => box.close());
    box.querySelector(".lightbox__prev")?.addEventListener("click", () => show(cur - 1));
    box.querySelector(".lightbox__next")?.addEventListener("click", () => show(cur + 1));
    box.addEventListener("click", e => { if (e.target === box) box.close(); });
    box.addEventListener("keydown", e => { if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
  }

  /* 11. Çözümler Sayfası Sekmeli Geçiş */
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

  /* 12. Blog Kategori Filtreleme + Arama + Okuyucu Modal */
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
})();
