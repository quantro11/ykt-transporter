/* YKT Transporter — informational, local-only service comparison.
 * No route, cargo, price, lead, safety determination, or personal data.
 */
(function () {
  "use strict";
  const IDS = Object.freeze(["ftl", "ltl", "fcl", "lcl"]);
  const TEXT = {
    tr: {
      eyebrow: "HİZMET REHBERİ", title: "Taşıma türlerini yan yana tanıyın.",
      intro: "Karayolu ve denizyolundaki dört terimin anlamını karşılaştırın; görüşmek istediğiniz genel başlıkları seçin.",
      notice: "Bilgilendirme amaçlıdır. Fiyat, teklif, müsaitlik, süre, kapasite, rota veya güvenli taşıma kararı üretmez. Gerçek gönderi bilgisi girilmez.",
      first: "İlk taşıma türü", second: "İkinci taşıma türü", distinct: "Karşılaştırmak için iki farklı taşıma türü seçin.",
      table: "Taşıma türlerinin karşılaştırması", field: "Başlık", mode: "Taşıma ortamı", scope: "Alan kullanımı", meaning: "Kavram",
      road: "Karayolu", sea: "Denizyolu", dedicated: "Komple kullanım", shared: "Paylaşımlı kullanım",
      checklist: "Görüşme başlıklarını seçin", choiceHelp: "İşaretlediğiniz başlıklardan cihazınızda bir örnek görüşme notu oluşturabilirsiniz.",
      noData: "Seçimler bu sayfada kalır, sunucuya gönderilmez ve tarayıcı depolamasına yazılmaz.",
      count: n => n + " / 5 başlık seçildi.", noteTitle: "YKT Transporter — örnek hizmet görüşmesi notu",
      ready: "Karşılaştırma hazır.", reset: "Seçimleri sıfırla", download: "Örnek notu indir (.txt)", selected: "Seçilen genel görüşme başlıkları",
      empty: "Başlık seçilmedi.", noScript: "Etkileşimli karşılaştırma için JavaScript gerekir. Yukarıda hizmet açıklamalarını inceleyebilirsiniz.",
      topics: [
        "Hizmet kapsamında neler yer alıyor?",
        "Ara hizmetlerin kapsamı nasıl açıklanıyor?",
        "Süreçte hangi bilgilendirmeler sağlanıyor?",
        "Planlama varsayımları nerede teyit ediliyor?",
        "Ücret kalemlerinin kapsamı nasıl açıklanıyor?",
      ],
      types: {
        ftl: ["FTL · Komple araç", "Bir karayolu aracının komple kullanımını ifade eden hizmet terimi."],
        ltl: ["LTL · Parsiyel yük", "Birden fazla yükün karayolunda paylaşımlı taşınmasını ifade eden hizmet terimi."],
        fcl: ["FCL · Tam konteyner", "Bir konteynerin komple kullanımını ifade eden denizyolu hizmet terimi."],
        lcl: ["LCL · Parsiyel konteyner", "Konteyner alanının farklı yüklerce paylaşıldığı denizyolu hizmet terimi."],
      },
    },
    en: {
      eyebrow: "SERVICE GUIDE", title: "Understand transport types side by side.",
      intro: "Compare four road and sea freight terms, then select general topics for a discussion.",
      notice: "For information only. This does not provide a price, quote, availability, transit time, capacity, route or transport safety decision. No real shipment details are entered.",
      first: "First transport type", second: "Second transport type", distinct: "Select two different transport types to compare.",
      table: "Transport type comparison", field: "Topic", mode: "Transport mode", scope: "Space usage", meaning: "Meaning",
      road: "Road", sea: "Sea", dedicated: "Dedicated use", shared: "Shared use",
      checklist: "Select discussion topics", choiceHelp: "Create a sample discussion note on your device from the topics you select.",
      noData: "Selections stay on this page; they are not sent to a server or saved in browser storage.",
      count: n => n + " / 5 topics selected.", noteTitle: "YKT Transporter — sample service discussion note",
      ready: "Comparison ready.", reset: "Reset selections", download: "Download sample note (.txt)", selected: "Selected general discussion topics",
      empty: "No topics selected.", noScript: "JavaScript is required for the interactive comparison. The service descriptions above remain available.",
      topics: [
        "What is included in the service?",
        "How is the scope of ancillary services described?",
        "What updates are provided during the process?",
        "Where are the planning assumptions confirmed?",
        "How is the scope of cost items explained?",
      ],
      types: {
        ftl: ["FTL · Full truckload", "A road freight service term for dedicated use of a vehicle."],
        ltl: ["LTL · Less than truckload", "A road freight service term for transporting multiple loads in shared space."],
        fcl: ["FCL · Full container load", "A sea freight service term for dedicated use of a container."],
        lcl: ["LCL · Less than container load", "A sea freight service term where different loads share container space."],
      },
    },
    de: {
      eyebrow: "LEISTUNGSLEITFADEN", title: "Transportarten im direkten Vergleich.",
      intro: "Vergleichen Sie vier Begriffe aus Straßen- und Seefracht und wählen Sie allgemeine Gesprächsthemen aus.",
      notice: "Nur zur Information. Keine Preisangabe, kein Angebot und keine Aussage zu Verfügbarkeit, Laufzeit, Kapazität, Route oder Transportsicherheit. Es werden keine realen Sendungsdaten eingegeben.",
      first: "Erste Transportart", second: "Zweite Transportart", distinct: "Wählen Sie zwei unterschiedliche Transportarten aus.",
      table: "Vergleich der Transportarten", field: "Thema", mode: "Verkehrsträger", scope: "Raumnutzung", meaning: "Bedeutung",
      road: "Straße", sea: "See", dedicated: "Exklusive Nutzung", shared: "Gemeinsame Nutzung",
      checklist: "Gesprächsthemen auswählen", choiceHelp: "Erstellen Sie aus den ausgewählten Themen eine Beispiel-Gesprächsnotiz auf Ihrem Gerät.",
      noData: "Die Auswahl bleibt auf dieser Seite; sie wird weder an einen Server gesendet noch im Browserspeicher abgelegt.",
      count: n => n + " / 5 Themen ausgewählt.", noteTitle: "YKT Transporter — Beispiel-Gesprächsnotiz",
      ready: "Vergleich bereit.", reset: "Auswahl zurücksetzen", download: "Beispielnotiz herunterladen (.txt)", selected: "Ausgewählte allgemeine Gesprächsthemen",
      empty: "Keine Themen ausgewählt.", noScript: "Für den interaktiven Vergleich ist JavaScript erforderlich. Die Leistungsbeschreibungen oben bleiben verfügbar.",
      topics: [
        "Was ist im Leistungsumfang enthalten?",
        "Wie wird der Umfang ergänzender Leistungen beschrieben?",
        "Welche Informationen werden im Verlauf bereitgestellt?",
        "Wo werden die Planungsannahmen bestätigt?",
        "Wie wird der Umfang der Kostenpositionen erläutert?",
      ],
      types: {
        ftl: ["FTL · Komplettladung", "Ein Begriff der Straßenfracht für die exklusive Nutzung eines Fahrzeugs."],
        ltl: ["LTL · Teilladung", "Ein Begriff der Straßenfracht für mehrere Ladungen im gemeinsam genutzten Raum."],
        fcl: ["FCL · Vollcontainer", "Ein Begriff der Seefracht für die exklusive Nutzung eines Containers."],
        lcl: ["LCL · Containerteilladung", "Ein Begriff der Seefracht, bei dem verschiedene Ladungen Containerraum gemeinsam nutzen."],
      },
    },
  };

  function language(lang) {
    return Object.prototype.hasOwnProperty.call(TEXT, lang) ? lang : "tr";
  }

  function compare(first, second, lang) {
    if (!IDS.includes(first) || !IDS.includes(second) || first === second) return null;
    const t = TEXT[language(lang)];
    const make = id => {
      const [name, meaning] = t.types[id];
      return { id, name, meaning, mode: (id === "ftl" || id === "ltl") ? t.road : t.sea,
        scope: (id === "ftl" || id === "fcl") ? t.dedicated : t.shared };
    };
    return [make(first), make(second)];
  }

  function note(first, second, checked, lang) {
    const pair = compare(first, second, lang);
    if (!pair || !Array.isArray(checked) || checked.length > 5 ||
        checked.some(i => !Number.isInteger(i) || i < 0 || i > 4) ||
        new Set(checked).size !== checked.length) return null;
    const t = TEXT[language(lang)];
    return [t.noteTitle, "", t.notice, "", ...pair.map(row => [row.name, row.mode, row.scope, row.meaning].join(" | ")),
      "", t.selected, ...(checked.length ? checked.map(i => "- " + t.topics[i]) : [t.empty]), "", t.noData, ""].join("\n");
  }

  // Fragment-only entry points contain no shipment or personal data.
  function presetForHash(hash) {
    if (hash === "#tasima-karsilastir-road") return ["ftl", "ltl"];
    if (hash === "#tasima-karsilastir-sea") return ["fcl", "lcl"];
    return null;
  }

  function mount(root, win) {
    if (!root || root.dataset.compareMounted === "1") return;
    const doc = root.ownerDocument;
    const first = root.querySelector("#compare-first");
    const second = root.querySelector("#compare-second");
    const table = root.querySelector("#compare-table");
    const tableBody = table.querySelector("tbody");
    const status = root.querySelector("#compare-status");
    const count = root.querySelector("#compare-count");
    const checklist = root.querySelector("#compare-checklist");
    const download = root.querySelector("#compare-download");
    const reset = root.querySelector("#compare-reset");
    let current = language(win.YKT_I18N?.get());
    let chosen = [false, false, false, false, false];
    let initialPair = presetForHash(win.location.hash) || ["ftl", "ltl"];
    let [left, right] = initialPair;

    function checkedIndices() {
      return chosen.flatMap((selected, i) => selected ? [i] : []);
    }
    function updateCount() {
      count.textContent = TEXT[current].count(checkedIndices().length);
    }
    function renderComparison() {
      const t = TEXT[current];
      const pair = compare(left, right, current);
      table.hidden = !pair;
      download.disabled = !pair;
      status.textContent = pair ? t.ready : t.distinct;
      tableBody.replaceChildren();
      if (!pair) return;
      table.querySelector("[data-compare-head='first']").textContent = pair[0].name;
      table.querySelector("[data-compare-head='second']").textContent = pair[1].name;
      [["mode", t.mode], ["scope", t.scope], ["meaning", t.meaning]].forEach(([key, label]) => {
        const row = doc.createElement("tr");
        const th = doc.createElement("th");
        th.scope = "row"; th.textContent = label; row.append(th);
        pair.forEach(item => {
          const td = doc.createElement("td"); td.textContent = item[key]; row.append(td);
        });
        tableBody.append(row);
      });
    }
    function renderLanguage() {
      const t = TEXT[current];
      root.querySelectorAll("[data-compare-text]").forEach(el => { el.textContent = t[el.dataset.compareText]; });
      doc.querySelectorAll("[data-compare-link]").forEach(el => { el.textContent = t.eyebrow; });
      [first, second].forEach((select, i) => {
        select.replaceChildren(...IDS.map(id => {
          const option = doc.createElement("option");
          option.value = id; option.textContent = t.types[id][0]; return option;
        }));
        select.value = i === 0 ? left : right;
      });
      checklist.replaceChildren(...t.topics.map((topic, i) => {
        const label = doc.createElement("label");
        const input = doc.createElement("input");
        input.type = "checkbox"; input.checked = chosen[i];
        const span = doc.createElement("span"); span.textContent = topic;
        input.addEventListener("change", () => { chosen[i] = input.checked; updateCount(); });
        label.append(input, span);
        return label;
      }));
      renderComparison();
      updateCount();
    }
    first.addEventListener("change", () => { left = first.value; renderComparison(); });
    second.addEventListener("change", () => { right = second.value; renderComparison(); });
    reset.addEventListener("click", () => {
      [left, right] = initialPair; chosen = [false, false, false, false, false]; renderLanguage();
    });
    download.addEventListener("click", () => {
      const data = note(left, right, checkedIndices(), current);
      if (!data) return;
      const url = win.URL.createObjectURL(new win.Blob([data], { type: "text/plain;charset=utf-8" }));
      const anchor = doc.createElement("a");
      anchor.href = url; anchor.download = "YKT-service-guide-" + current + ".txt";
      anchor.hidden = true; doc.body.append(anchor); anchor.click(); anchor.remove();
      win.setTimeout(() => win.URL.revokeObjectURL(url), 1000);
    });
    win.addEventListener("ykt:lang-change", ev => {
      current = language(ev.detail?.lang); renderLanguage();
    });
    function enterGuide() {
      const hash = win.location.hash;
      const preset = presetForHash(hash);
      if (!preset && hash !== "#tasima-karsilastir") return;
      if (preset) {
        initialPair = preset;
        [left, right] = preset;
        first.value = left;
        second.value = right;
        renderComparison();
      }
      // Focus the section heading before Tab reaches the first select; offset
      // accounts for the sticky site header, without animated scrolling.
      const heading = root.querySelector("#compare-title");
      win.requestAnimationFrame(() => {
        root.scrollIntoView({ block: "start", behavior: "instant" });
        heading.focus({ preventScroll: true });
      });
    }
    win.addEventListener("hashchange", enterGuide);
    // An ordinary repeat activation of the current guide fragment does not
    // emit hashchange. Re-enter the same informational preset and focus its
    // heading, while preserving chosen topics and native modified/link navigation.
    doc.addEventListener("click", ev => {
      const link = ev.target.closest?.("a[href]");
      if (!link || ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey ||
          ev.metaKey || ev.shiftKey || ev.altKey || (link.target && link.target !== "_self")) return;
      const dest = new URL(link.href, win.location.href);
      if (dest.origin !== win.location.origin || dest.pathname !== win.location.pathname ||
          dest.search !== win.location.search || dest.hash !== win.location.hash ||
          (!presetForHash(dest.hash) && dest.hash !== "#tasima-karsilastir")) return;
      ev.preventDefault();
      enterGuide();
    });
    renderLanguage();
    root.querySelector("[data-compare-interactive]").hidden = false;
    doc.querySelectorAll("[data-compare-link]").forEach(el => { el.hidden = false; });
    root.dataset.compareMounted = "1";
    enterGuide();
  }

  if (typeof module === "object" && module.exports) module.exports = { IDS, TEXT, compare, note, mount, presetForHash };
  if (typeof window !== "undefined" && typeof document !== "undefined") {
    mount(document.getElementById("tasima-karsilastir"), window);
  }
})();
