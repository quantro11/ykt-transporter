/**
 * YKT Transporter (Yerlikaya Transport) — Lightweight TR / EN / DE Language Engine
 * Matches unallojistik.com.tr header flag switcher without third-party tracking dependencies.
 */
(() => {
  const KEY = "ykt_lang_v1";
  const DICT = {
    tr: {
      topbar_tag: "Kayseri'den Avrupa ve dünyaya güvenle taşıyoruz",
      nav_home: "Anasayfa",
      nav_about: "Kurumsal",
      nav_solutions: "Lojistik Çözümler",
      nav_fleet: "Filomuz",
      nav_blog: "Blog",
      nav_contact: "İletişim",
      cta_quote: "Teklif Al",
      cta_free_quote: "Ücretsiz Teklif Al",
      cta_solutions: "Çözümlerimiz",
      call_us: "Bize Ulaşın",
      quick_title: "Hızlı Teklif · WASM Hesaplama",
      quick_mode: "Taşıma türü",
      quick_from: "Nereden",
      quick_to: "Nereye",
      quick_submit: "Teklif Formuna Devam Et",
      quick_note: "Ücretsiz ve bağlayıcı değildir · Anlık WASM rota tahmini",
      stat_tractors: "Çekici",
      stat_trailers: "Treyler",
      stat_partners: "Sözleşmeli Tedarikçi",
      stat_warehouse: "Depolama Alanı",
      hero_title_0: 'Yükünüzü <span class="hl">güvenle</span> ve tam zamanında taşıyoruz.',
      hero_lead_0: "YKT Transporter (Yerlikaya Transport); karayolu, denizyolu, havayolu ve demiryolu taşımacılığı, depolama ve gümrük hizmetlerini tek çatı altında sunan yeni nesil lojistik ortağınız.",
      services_eyebrow: "Lojistik Çözümler",
      services_h2: 'Her yük için <span class="text-red">doğru rota</span>, doğru taşıma modu.',
      why_eyebrow: "Neden YKT Transporter?",
      why_h2: 'Standartları korumak değil, <span class="hl">yükseltmek</span> için çalışıyoruz.',
      process_eyebrow: "Nasıl çalışıyoruz?",
      process_h2: '4 adımda <span class="text-red">sorunsuz</span> taşımacılık',
      network_eyebrow: "3D Hizmet Ağımız · WebGL + WASM",
      network_h2: 'Balkanlar\'dan Orta Asya\'ya <span class="text-red">geniş</span> bir coğrafya.',
      cta_ready: "Yükünüz hazır mı?",
      cta_band_h2: 'Yükünüz için size özel <span>taşıma teklifi</span> alın.'
    },
    en: {
      topbar_tag: "Delivering safely from Kayseri to Europe & worldwide",
      nav_home: "Home",
      nav_about: "Corporate",
      nav_solutions: "Logistics Solutions",
      nav_fleet: "Our Fleet",
      nav_blog: "Blog",
      nav_contact: "Contact",
      cta_quote: "Get Quote",
      cta_free_quote: "Free Quote",
      cta_solutions: "Solutions",
      call_us: "Call Us",
      quick_title: "Quick Quote · WASM Estimator",
      quick_mode: "Transport mode",
      quick_from: "Origin",
      quick_to: "Destination",
      quick_submit: "Continue to Quote Form",
      quick_note: "Free & non-binding · Instant WebAssembly route estimate",
      stat_tractors: "Tractor Units",
      stat_trailers: "Trailers",
      stat_partners: "Contracted Partners",
      stat_warehouse: "Warehouse Capacity",
      hero_title_0: 'We move your cargo <span class="hl">safely</span> and right on time.',
      hero_lead_0: "YKT Transporter (Yerlikaya Transport) is your integrated logistics partner uniting road, sea, air and rail freight, warehousing and customs clearance under one roof.",
      services_eyebrow: "Logistics Solutions",
      services_h2: 'The <span class="text-red">right route</span> and transport mode for every load.',
      why_eyebrow: "Why YKT Transporter?",
      why_h2: 'We don\'t just maintain standards — we <span class="hl">elevate</span> them.',
      process_eyebrow: "How we work",
      process_h2: 'Seamless logistics in <span class="text-red">4 steps</span>',
      network_eyebrow: "3D Global Network · WebGL + WASM",
      network_h2: 'A <span class="text-red">wide network</span> from the Balkans to Central Asia.',
      cta_ready: "Ready to ship?",
      cta_band_h2: 'Get a tailored <span>freight quote</span> for your cargo.'
    },
    de: {
      topbar_tag: "Sicher von Kayseri nach Europa und weltweit unterwegs",
      nav_home: "Startseite",
      nav_about: "Unternehmen",
      nav_solutions: "Logistiklösungen",
      nav_fleet: "Fuhrpark",
      nav_blog: "Blog",
      nav_contact: "Kontakt",
      cta_quote: "Angebot",
      cta_free_quote: "Kostenloses Angebot",
      cta_solutions: "Lösungen",
      call_us: "Kontakt",
      quick_title: "Schnellangebot · WASM Rechner",
      quick_mode: "Transportart",
      quick_from: "Von",
      quick_to: "Nach",
      quick_submit: "Zum Angebotsformular",
      quick_note: "Kostenlos & unverbindlich · Sofortige WASM-Routenschätzung",
      stat_tractors: "Zugmaschinen",
      stat_trailers: "Auflieger",
      stat_partners: "Vertragspartner",
      stat_warehouse: "Lagerfläche",
      hero_title_0: 'Wir transportieren Ihre Fracht <span class="hl">sicher</span> und pünktlich.',
      hero_lead_0: "YKT Transporter (Yerlikaya Transport) vereint Straßen-, See-, Luft- und Schienenfracht sowie Lagerhaltung und Zollabfertigung unter einem Dach.",
      services_eyebrow: "Logistiklösungen",
      services_h2: 'Die <span class="text-red">richtige Route</span> für jede Fracht.',
      why_eyebrow: "Warum YKT Transporter?",
      why_h2: 'Wir halten Standards nicht nur — wir <span class="hl">heben</span> sie an.',
      process_eyebrow: "Unser Prozess",
      process_h2: 'Reibungsloser Transport in <span class="text-red">4 Schritten</span>',
      network_eyebrow: "3D Netzwerk · WebGL + WASM",
      network_h2: 'Ein <span class="text-red">starkes Netz</span> vom Balkan bis Zentralasien.',
      cta_ready: "Fracht bereit?",
      cta_band_h2: 'Fordern Sie Ihr individuelles <span>Transportangebot</span> an.'
    }
  };

  const FLAGS = {
    tr: { code: "TR", label: "Türkçe", svg: `<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="12" fill="#E30A17"/><circle cx="10.2" cy="12" r="5" fill="#fff"/><circle cx="11.6" cy="12" r="4" fill="#E30A17"/><polygon fill="#fff" points="14.5,12 16.7,12.7 15.3,10.8 15.3,13.2 16.7,11.3"/></svg>` },
    en: { code: "EN", label: "English", svg: `<svg viewBox="0 0 24 24" width="24" height="24"><clipPath id="fl-en"><circle cx="12" cy="12" r="12"/></clipPath><g clip-path="url(#fl-en)"><rect width="24" height="24" fill="#012169"/><path d="M0 0l24 24M24 0L0 24" stroke="#fff" stroke-width="4"/><path d="M0 0l24 24M24 0L0 24" stroke="#C8102E" stroke-width="2"/><path d="M12 0v24M0 12h24" stroke="#fff" stroke-width="6"/><path d="M12 0v24M0 12h24" stroke="#C8102E" stroke-width="3.6"/></g></svg>` },
    de: { code: "DE", label: "Deutsch", svg: `<svg viewBox="0 0 24 24" width="24" height="24"><clipPath id="fl-de"><circle cx="12" cy="12" r="12"/></clipPath><g clip-path="url(#fl-de)"><rect width="24" height="8" fill="#111"/><rect y="8" width="24" height="8" fill="#DD0000"/><rect y="16" width="24" height="8" fill="#FFCE00"/></g></svg>` }
  };

  let current = "tr";
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && DICT[saved]) current = saved;
  } catch (_) {}

  function applyLang(lang) {
    if (!DICT[lang]) return;
    current = lang;
    try { localStorage.setItem(KEY, lang); } catch (_) {}
    document.documentElement.lang = lang;
    const pack = DICT[lang];
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const k = el.dataset.i18n;
      if (pack[k] !== undefined) el.textContent = pack[k];
    });
    document.querySelectorAll("[data-i18n-html]").forEach(el => {
      const k = el.dataset.i18nHtml;
      if (pack[k] !== undefined) el.innerHTML = pack[k];
    });
    document.querySelectorAll(".lang-switch").forEach(sw => {
      const curBtn = sw.querySelector(".lang-switch__btn");
      if (curBtn) curBtn.innerHTML = `${FLAGS[lang].svg}<span class="lang-switch__code">${FLAGS[lang].code}</span>`;
      sw.querySelectorAll("[data-lang]").forEach(a => {
        a.classList.toggle("is-current", a.dataset.lang === lang);
      });
    });
  }

  function mountSwitchers() {
    document.querySelectorAll(".lang-switch").forEach(sw => {
      sw.innerHTML = `
        <button class="lang-switch__btn" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="Dil seçin">
          ${FLAGS[current].svg}<span class="lang-switch__code">${FLAGS[current].code}</span>
        </button>
        <div class="lang-switch__menu" role="listbox">
          ${Object.keys(FLAGS).map(k => `
            <button type="button" data-lang="${k}" class="${k === current ? "is-current" : ""}">
              ${FLAGS[k].svg}<span>${FLAGS[k].label}</span>
            </button>`).join("")}
        </div>`;
      const btn = sw.querySelector(".lang-switch__btn");
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const open = sw.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      sw.querySelectorAll("[data-lang]").forEach(opt => {
        opt.addEventListener("click", () => {
          applyLang(opt.dataset.lang);
          sw.classList.remove("is-open");
          btn.setAttribute("aria-expanded", "false");
        });
      });
    });
    document.addEventListener("click", () => {
      document.querySelectorAll(".lang-switch.is-open").forEach(sw => {
        sw.classList.remove("is-open");
        const b = sw.querySelector(".lang-switch__btn");
        if (b) b.setAttribute("aria-expanded", "false");
      });
    });
    applyLang(current);
  }

  window.YKT_I18N = { set: applyLang, get: () => current };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountSwitchers);
  else mountSwitchers();
})();
