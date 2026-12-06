# YKT Transporter (Yerlikaya Transport) — 3D WebGL & WebAssembly Lojistik Platformu

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fquantro11%2Fykt-transporter&project-name=ykt-transporter&repository-name=ykt-transporter)

**YKT Transporter (Yerlikaya Transport)** için Kayseri merkezli uluslararası lojistik tasarım ve işlev mimarisi temel alınarak geliştirilmiş; **Three.js (WebGL)**, gerçek derlenmiş **WebAssembly 1.0 (`.wasm`)** ve **Evrensel Cihaz & Araç İçi Uyumluluk Motoru** ile donatılmış yeni nesil web platformu.

---

## Öne Çıkan Özellikler

### 1. Three.js 3D WebGL Sahneleri (`js/three-scenes.js`)
- **5 Slayt Senkronize 3D Hero Sahnesi:** Karayolu, Genel Merkez, Avrupa Ağı, Depolama ve Yeni Filo slaytlarıyla senkronize hareket eden 3D **YKT Transporter** çekici & treyler, otoyol ışık akışı, lojistik üssü ve yörüngesel rota kubbesi.
- **İnteraktif 3D Uluslararası Rota Ağı:** Kayseri merkezinden Avrupa, Balkanlar, Kafkasya ve Orta Asya'ya uzanan 11 ülke düğümü, sürükle-döndür 3D harita, WebAssembly destekli canlı mesafe/transit/navlun/CO₂ telemetrisi ve otomatik SVG yedekleme.
- **3D Treyler & Euro Palet Yükleme Simülatörü:** Standart Tenteli (33 palet), Mega Treyler (66 palet), 40ft HC Konteyner (48 palet) ve YKT Ekspres Transporter Panelvan (6 palet) araç içi 3D palet yerleşimi.

### 2. Gerçek Derlenmiş WebAssembly 1.0 Çekirdeği (`wasm/ykt_logistics_core.wasm`)
`wasm/ykt_logistics_core.wat` kaynağından derlenen, sıfır dış bağımlılıklı ve V8 `WebAssembly.validate()` doğrulamalı **1.795 baytlık** gerçek `.wasm` modülü:
- `approx_geodesic_km` — 6. derece Taylor kosinüs serisi ile jeodezik mesafe hesabı
- `route_distance_km` — Taşıma moduna göre gerçek karayolu/deniz/hava/demiryolu mesafe katsayıları
- `estimate_transit_hours` — Transit süre ve çift sürücü ekspres hesabı
- `calculate_freight_eur` — Hacimsel ağırlık (Lademetre/IATA/W-M), ADR tehlikeli madde, emtia sigortası ve gümrükleme dahil EUR navlun hesabı
- `calculate_co2_kg` — Euro-6 karayolu ve intermodal demiryolu karbon ayak izi hesabı
- `pack_trailer_pallets` & `calc_load_utilization_pct` — 3D palet koordinatlarını doğrudan **WASM Linear Memory** tamponuna (`offset 24576`) yazar
- `step_particles` & `step_convoys` — Three.js 3D parçacık ve konvoy animasyonlarını doğrudan WASM belleğinde günceller

### 3. Her Türlü Araç ve Cihazla Uyumluluk Entegrasyonu (`js/compat-engine.js`, `sw.js`, `manifest.webmanifest`)
- **Masaüstü / 4K / Ultrawide:** Tam 60fps Three.js WebGL2 + yüksek çözünürlüklü PBR sahne.
- **Mobil (iOS Safari / Android Chrome / Tablet):** Dokunmatik jestler, `viewport-fit=cover` çentik güvenliği, pil ve veri tasarrufu (`Save-Data`, `Battery API`) algılaması.
- **Araç İçi Ekranlar / Kokpit HUD Modu (Android Automotive, CarPlay WebView, Kamyon ELD/MDT Tabletleri):** Tek tıkla veya otomatik devreye giren yüksek kontrastlı gece sürüş paleti, eldiven uyumlu `56px+` dokunmatik hedefler ve sabit alt operasyon komut çubuğu.
- **Eski Tarayıcılar & Çevrimdışı Kullanım (PWA):** WebGL yoksa Canvas/SVG yedekleme, WebAssembly yoksa eşdeğer JS motoru yedekleme, Service Worker ile zayıf otoyol şebekesinde bile çevrimdışı çalışma.

---

## Vercel & GitHub Pages ile Yayınlama

### Vercel (Önerilen)
1. Yukarıdaki **Deploy with Vercel** düğmesine tıklayın veya Vercel Dashboard üzerinden `quantro11/ykt-transporter` reposunu içe aktarın.
2. `vercel.json` dosyası `application/wasm` MIME başlığını, Service Worker kurallarını ve temiz URL yönlendirmelerini otomatik olarak yapılandırır (Build komutu gerektirmez, `Output Directory: .`).

### GitHub Pages
`.github/workflows/deploy-pages.yml` iş akışı her `main` push işleminde `.wasm` ikili dosyasını doğrular ve siteyi otomatik olarak GitHub Pages'e yayınlar.

---

## Kurumsal Bilgileri Özelleştirme

Telefon, e-posta, adres, filo istatistikleri ve sosyal medya bağlantılarının tamamını tek dosyadan değiştirebilirsiniz:
- [`js/config.js`](./js/config.js)

WebAssembly ikili dosyasını yeniden derlemek için:
```powershell
powershell -ExecutionPolicy Bypass -File .\wasm\build_wasm.ps1
```
