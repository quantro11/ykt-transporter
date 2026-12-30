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

  /* 0b. Light / Dark Mod Değiştirici (Tüm Sayfalar + Harita Senkronizasyonu) */
  (() => {
    const THEME_KEY = "ykt_theme";
    const ICON_MOON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`;
    const ICON_SUN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`;
    const getTheme = () => (root.dataset.theme === "dark" ? "dark" : "light");
    const getLabel = theme => {
      const l = window.YKT_I18N ? window.YKT_I18N.get() : "tr";
      if (l === "en") return theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      if (l === "de") return theme === "dark" ? "Zum hellen Modus wechseln" : "Zum dunklen Modus wechseln";
      return theme === "dark" ? "Açık moda geç" : "Koyu moda geç";
    };
    const updateButtons = theme => {
      const lbl = getLabel(theme);
      d.querySelectorAll(".theme-toggle").forEach(btn => {
        btn.innerHTML = theme === "dark" ? ICON_SUN : ICON_MOON;
        btn.setAttribute("aria-label", lbl);
        btn.setAttribute("title", lbl);
        btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      });
      const metaTheme = d.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#0B0D1D" : "#16134A");
    };
    const setTheme = theme => {
      if (theme === "dark") root.dataset.theme = "dark";
      else delete root.dataset.theme;
      try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
      updateButtons(theme);
      window.dispatchEvent(new CustomEvent("ykt:theme-change", { detail: { theme } }));
    };

    d.querySelectorAll(".site-header__cta").forEach(cta => {
      if (cta.querySelector(".theme-toggle")) return;
      const btn = d.createElement("button");
      btn.type = "button";
      btn.className = "theme-toggle";
      btn.addEventListener("click", () => setTheme(getTheme() === "dark" ? "light" : "dark"));
      const langSw = cta.querySelector(".lang-switch");
      if (langSw) langSw.insertAdjacentElement("afterend", btn);
      else cta.prepend(btn);
    });
    updateButtons(getTheme());
    window.addEventListener("ykt:lang-change", () => updateButtons(getTheme()));
    window.YKT_THEME = { get: getTheme, set: setTheme };
  })();

  /* 1. Yapışkan Başlık + Okuma İlerleme Halkası + Yukarı Çık */
  const header = d.querySelector(".site-header");
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header && !header.classList.contains("is-solid")) header.classList.toggle("is-stuck", y > 130);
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
  const menuLabels = {
    tr: ["Menüyü aç", "Menüyü kapat"],
    en: ["Open menu", "Close menu"],
    de: ["Menü öffnen", "Menü schließen"]
  };
  const mobileMenu = window.matchMedia("(max-width: 1040px)");
  const updateMenuLabel = open => {
    if (nav) nav.inert = mobileMenu.matches && !open;
    if (!burger) return;
    const labels = menuLabels[document.documentElement.lang] || menuLabels.tr;
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", labels[open ? 1 : 0]);
  };
  const closeMenu = (restoreFocus = false) => {
    body.classList.remove("menu-open");
    updateMenuLabel(false);
    if (restoreFocus && burger) burger.focus();
  };
  if (burger) {
    updateMenuLabel(false);
    window.addEventListener("ykt:lang-change", () => updateMenuLabel(body.classList.contains("menu-open")));
    const onMobileBreakpoint = () => closeMenu();
    if (mobileMenu.addEventListener) mobileMenu.addEventListener("change", onMobileBreakpoint);
    else if (mobileMenu.addListener) mobileMenu.addListener(onMobileBreakpoint);
    burger.addEventListener("click", () => {
      const open = body.classList.toggle("menu-open");
      updateMenuLabel(open);
      if (open && nav) {
        const firstLink = nav.querySelector("a, button");
        const focusFirst = () => {
          if (!body.classList.contains("menu-open") || !firstLink ||
              (d.activeElement !== burger && d.activeElement !== body)) return;
          firstLink.focus({ preventScroll: true });
        };
        // Flush the newly visible drawer before attempting focus, then retry
        // at animation completion (or its bounded fallback). Never steal a
        // focus the user has already moved into the drawer or elsewhere.
        nav.getBoundingClientRect();
        focusFirst();
        window.requestAnimationFrame(focusFirst);
        const onDrawerTransition = event => {
          if (event.target !== nav || event.propertyName !== "transform") return;
          nav.removeEventListener("transitionend", onDrawerTransition);
          focusFirst();
        };
        nav.addEventListener("transitionend", onDrawerTransition);
        window.setTimeout(() => {
          nav.removeEventListener("transitionend", onDrawerTransition);
          focusFirst();
        }, 500);
      }
    });
  }
  d.addEventListener("keydown", e => {
    if (e.key === "Escape" && body.classList.contains("menu-open")) {
      closeMenu(true);
      return;
    }
    // Cycle through the actual visible drawer controls; hidden submenus and
    // closed navigation never enter the keyboard sequence.
    if (e.key === "Tab" && body.classList.contains("menu-open") && nav) {
      const focusables = [burger, ...nav.querySelectorAll("a[href], button:not([disabled])")]
        .filter(el => el && el.getClientRects().length && getComputedStyle(el).visibility === "visible");
      if (!focusables.length) return;
      const index = focusables.indexOf(d.activeElement);
      const next = index < 0 ? (e.shiftKey ? focusables.length - 1 : 0) :
        (index + (e.shiftKey ? -1 : 1) + focusables.length) % focusables.length;
      e.preventDefault();
      focusables[next].focus();
    }
  });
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

  /* 5. Hero Slider + WCAG 2.2.2 Duraklat / Oynat Kontrolü */
  const hs = d.querySelector(".hs");
  if (hs) {
    const slides = [...hs.querySelectorAll(".hs__slide")];
    const tabs = [...hs.querySelectorAll(".hs__tab")];
    const bgImgs = [...d.querySelectorAll(".hero__bg-img")];
    const intervalMs = parseInt(hs.dataset.interval, 10) || 6500;
    hs.style.setProperty("--hs-int", intervalMs + "ms");
    hs.classList.add("is-initial");
    let idx = 0, timer, paused = false;

    const pauseBtn = hs.querySelector(".hs__pause");
    const syncPauseBtn = () => {
      if (!pauseBtn) return;
      const l = window.YKT_I18N ? window.YKT_I18N.get() : "tr";
      const pack = window.YKT_I18N && window.YKT_I18N.dict[l];
      const lbl = paused
        ? (pack && pack.play_slides) || "Slaytları oynat"
        : (pack && pack.pause_slides) || "Slaytları duraklat";
      pauseBtn.setAttribute("aria-pressed", paused ? "true" : "false");
      pauseBtn.setAttribute("aria-label", lbl);
      pauseBtn.setAttribute("title", lbl);
      pauseBtn.innerHTML = paused
        ? `<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20"/></svg>`
        : `<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
    };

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
      if (!reduce && !paused) timer = setTimeout(() => showSlide(idx + 1), intervalMs);
    };
    tabs.forEach((t, k) => t.addEventListener("click", () => showSlide(k)));
    if (pauseBtn) {
      pauseBtn.addEventListener("click", () => {
        paused = !paused;
        hs.classList.toggle("is-paused", paused);
        clearTimeout(timer);
        if (!paused && !reduce) timer = setTimeout(() => showSlide(idx + 1), intervalMs);
        syncPauseBtn();
      });
      window.addEventListener("ykt:lang-change", syncPauseBtn);
      syncPauseBtn();
    }
    d.addEventListener("visibilitychange", () => {
      if (d.hidden) clearTimeout(timer);
      else if (!paused) showSlide(idx);
    });
    showSlide(0, true);
  }

  /* 6. Harita ve 3D Modüller js/lazy-media.js tarafından görünür alana yaklaşınca yüklenir */

  /* 7. WASM Canlı Durum Rozeti */
  if (window.YKT_WASM) {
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
  }

  /* 8. Galeri Lightbox */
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
    // Only known service slugs affect the panel. Guide links have their own
    // fragments and must not reset a service chosen immediately beforehand.
    const knownSvc = slug => [...svcPanels].some(p => p.dataset.svcPanel === slug);
    const openSvc = (slug, moveFocus = false) => {
      const target = knownSvc(slug) ? slug : "karayolu";
      svcTabs.forEach(li => {
        const active = li.dataset.svcTab === target;
        li.classList.toggle("is-active", active);
        li.querySelector("button")?.setAttribute("aria-pressed", String(active));
      });
      svcPanels.forEach(p => { p.hidden = p.dataset.svcPanel !== target; });
      if (!moveFocus) return;
      const panel = [...svcPanels].find(p => p.dataset.svcPanel === target);
      const heading = panel?.querySelector("h2");
      if (!heading) return;
      heading.tabIndex = -1;
      window.requestAnimationFrame(() => {
        if (panel.hidden) return;
        panel.scrollIntoView({ block: "start", behavior: "instant" });
        heading.focus({ preventScroll: true });
      });
    };
    svcTabs.forEach(li => {
      const btn = li.querySelector("button");
      if (btn) btn.addEventListener("click", () => {
        openSvc(li.dataset.svcTab);
        history.replaceState(null, "", "#" + li.dataset.svcTab);
      });
    });
    const hash = location.hash.slice(1);
    openSvc(knownSvc(hash) ? hash : "karayolu", knownSvc(hash));
    window.addEventListener("hashchange", () => {
      const slug = location.hash.slice(1);
      if (knownSvc(slug)) openSvc(slug, true);
      else if (!slug) openSvc("karayolu");
    });
    // Mobile/desktop same-document nav service anchors must select the panel
    // before moving focus; a second click of the current hash works as well.
    nav?.addEventListener("click", e => {
      const link = e.target.closest("a[href]");
      if (!link || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const dest = new URL(link.href, location.href);
      const slug = dest.hash.slice(1);
      if (dest.origin !== location.origin || dest.pathname !== location.pathname ||
          !knownSvc(slug)) return;
      e.preventDefault();
      if (location.hash !== dest.hash) history.pushState(null, "", dest.hash);
      if (body.classList.contains("menu-open")) closeMenu();
      openSvc(slug, true);
    });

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

  /* 13. İletişim Kartlarında Tek Tıkla Kopyala + Toast Bildirimi */
  (() => {
    const cards = d.querySelectorAll(".contact-cards li");
    if (!cards.length || !navigator.clipboard) return;
    let toast = d.querySelector(".ykt-toast");
    if (!toast) {
      toast = d.createElement("div");
      toast.className = "ykt-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      body.appendChild(toast);
    }
    let toastTimer = null;
    const tStr = (k, fb) => {
      const l = window.YKT_I18N ? window.YKT_I18N.get() : "tr";
      return (window.YKT_I18N && window.YKT_I18N.dict[l] && window.YKT_I18N.dict[l][k]) || fb;
    };
    const showToast = msg => {
      toast.textContent = msg;
      toast.classList.add("is-show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2200);
    };
    cards.forEach(li => {
      const link = li.querySelector("a");
      const wrap = li.querySelector("div");
      if (!link || !wrap || wrap.querySelector(".copy-btn")) return;
      const val = link.textContent.trim();
      const btn = d.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.setAttribute("data-i18n", "copy_btn");
      btn.textContent = tStr("copy_btn", "Kopyala");
      btn.addEventListener("click", () => {
        navigator.clipboard.writeText(val)
          .then(() => showToast(`${tStr("copied_msg", "Panoya kopyalandı")}: ${val}`))
          .catch(() => {});
      });
      wrap.appendChild(btn);
    });
  })();

  /* 14. Şeffaf KVKK / Takipsiz Gizlilik Bilgi Şeridi */
  (() => {
    if (d.querySelector(".error-page")) return;
    const KEY = "ykt_privacy_ack_v1";
    try { if (localStorage.getItem(KEY) === "1") return; } catch (_) {}
    const bar = d.createElement("aside");
    bar.className = "privacy-bar";
    bar.setAttribute("aria-label", "Gizlilik bildirimi");
    bar.innerHTML = `
      <span><span data-i18n="priv_msg">Bu site reklam veya takip çerezi kullanmaz; yalnızca dil ve tema tercihinizi tarayıcınızda saklar.</span> <a href="/kvkk.html" data-i18n="ft_kvkk">KVKK</a></span>
      <button type="button" data-i18n="priv_ok">Anladım</button>`;
    bar.querySelector("button").addEventListener("click", () => {
      try { localStorage.setItem(KEY, "1"); } catch (_) {}
      bar.remove();
    });
    body.appendChild(bar);
    if (window.YKT_I18N) window.YKT_I18N.set(window.YKT_I18N.get());
  })();
})();
