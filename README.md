# YKT Transporter (Yerlikaya Transport) — 3D WebGL, WebAssembly & 1:10.000 Harita Lojistik Platformu

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fquantro11%2Fykt-transporter&project-name=ykt-transporter&repository-name=ykt-transporter)

**YKT Transporter (Yerlikaya Transport)** (Anbar Mah. Nakliyeciler Sitesi No:67, Melikgazi / Kayseri) için geliştirilmiş; **Three.js (WebGL + gerçek `.glb` 3D çekici-treyler modeli)**, derlenmiş **WebAssembly 1.0 (`.wasm`)**, **1:10.000 ölçekli yüksek detaylı harita** ve tam kapsamlı **TR / EN / DE** çoklu dil desteğine sahip modern taşımacılık web platformu.

---

## Kurumsal & Hizmet Kapsamı

- **Adres:** Anbar Mah. Nakliyeciler Sitesi No:67, Melikgazi / Kayseri (`38.7595468, 35.3833666`)
- **Telefon & WhatsApp:** `0541 108 62 83`
- **E-posta:** `ykttransport@yerlikayatransport.com`
- **Hizmetler:**
  1. **Karayolu Taşımacılığı** (Komple Tır FTL, Parsiyel LTL, Ekspres)
  2. **Denizyolu Taşımacılığı** (FCL / LCL Konteyner & Liman Bağlantısı)
  3. **Proje Taşımacılığı** (Gabari Dışı & Ağır Lowbed Yükler)
  4. **Uluslararası Ticaret** (İhracat/İthalat Rota & Tedarik Koordinasyonu)

---

## Teknik Özellikler

### 1. 1:10.000 Ölçekli Yüksek Detaylı Harita Motoru (`js/map-engine.js`)
- **Leaflet 1.9.4** ile **Anbar Mah. Nakliyeciler Sitesi No:67** konumunda doğrudan **Zoom 16 (~1:10.000 sokak & yapı ölçeği)** ile açılır ve canlı sayısal ölçek göstergesi (`1 : 10.000 · Z16`) sunar.
- **3 Harita Katmanı:** OpenStreetMap Sokak, Esri World Imagery **HD Uydu** (+ etiket katmanı) ve Carto Koyu Lojistik görünümü.
- **Gerçek Uluslararası Güzergâhlar:** Türkiye, Balkanlar, Avrupa, Avrasya karayolu koridorları ve Akdeniz denizyolu hatları + canlı **WebAssembly** mesafe, transit süre ve CO₂ bilgisi.

### 2. Gerçek 3D GLB Çekici-Treyler & WebAssembly Yükleme Simülatörü (`js/three-scenes.js`)
- `assets/models/ykt-semi-truck.glb` gerçek yüksek poligonlu çekici-treyler 3D modeli (`GLTFLoader` + `OrbitControls` + PMREM stüdyo PBR yansıma + YKT Transport yan giydirme).
- **Kapalı Gövde / Yük İçi X-Ray** geçişi ve **3/4 Ön, Yan, Arka, Üst** kamera açıları.
- Standart Tenteli (33 palet), Mega Treyler Çift Kat (66 palet), 40ft HC Denizyolu Konteyneri (48 palet) ve Ekspres Panelvan (6 palet) araç içi Euro palet yerleşimi doğrudan WebAssembly belleğinde hesaplanır.

### 3. Gerçek Derlenmiş WebAssembly 1.0 Çekirdeği (`wasm/ykt_logistics_core.wasm`)
`wasm/ykt_logistics_core.wat` kaynağından derlenen, sıfır dış bağımlılıklı ve V8 `WebAssembly.validate()` doğrulamalı **1.795 baytlık** gerçek `.wasm` modülü:
- `approx_geodesic_km` & `route_distance_km` — Jeodezik ve taşıma modu katsayılı rota mesafe hesabı
- `estimate_transit_hours` — Transit süre tahmini
- `calculate_freight_eur` — Hacimsel ağırlık, ADR ve sigorta destekli EUR navlun tahmini
- `calculate_co2_kg` — Karbon salım tahmini
- `pack_trailer_pallets` & `calc_load_utilization_pct` — 3D Euro palet koordinatlarını doğrudan **WASM Linear Memory** tamponuna (`offset 24576`) yazar

### 4. Çoklu Dil (TR / EN / DE) & Evrensel Cihaz Uyumluluğu (`js/i18n.js`, `js/compat-engine.js`, `sw.js`)
- Tüm sayfalarda eksiksiz Türkçe, İngilizce ve Almanca dil değişimi (`?lang=tr|en|de` ve `localStorage`).
- Masaüstü, tablet, mobil (iOS/Android `viewport-fit=cover`) ve düşük GPU'lu tarayıcılara arka planda sessizce uyum sağlayan otomatik performans yönetimi, Service Worker (PWA) çevrimdışı önbellekleme ve WebAssembly JS yedeklemesi.

### 5. Bilgilendirici Hizmet Karşılaştırması (`cozumler.html`)
- FTL, LTL, FCL ve LCL terimlerini TR/EN/DE yan yana inceleme; genel görüşme başlıklarından yalnızca cihazda örnek TXT notu oluşturma.
- Fiyat, teklif veya operasyonel taşıma kararı yoktur. Gerçek yük/konum/kişisel veri girişi yapılmaz; seçimler sunucuya gönderilmez veya tarayıcıya kalıcı yazılmaz.
- Yerel doğrulama: `npm test` ve `npm run verify:wasm`.

---

## Yayınlama (Vercel & GitHub Pages)

- **Canlı Adres (Vercel):** https://ykttransport.vercel.app
- **Amaç:** Yalnızca kurumsal tanıtım ve bilgilendirme (site üzerinden teklif/form/satın alma işlemi yapılmaz).
- **Vercel:** `vercel.json` dosyası `application/wasm` ve `model/gltf-binary` başlıklarını otomatik ayarlar.

---

## 3D Model Lisansı & Kaynak

- `assets/models/ykt-semi-truck.glb`: [`ir-engine/ir-engine-assets-basic`](https://github.com/ir-engine/ir-engine-assets-basic) (`assets/cars/SemiTruck.glb`, CPAL-1.0 lisansı).
