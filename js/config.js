/**
 * YKT Transporter (Yerlikaya Transport) — Merkezi Kurumsal Yapılandırma
 * Tüm iletişim, adres, konum ve rota bilgilerini buradan tek noktadan güncelleyebilirsiniz.
 */
window.YKT_CONFIG = {
  brand: {
    shortName: "YKT Transporter",
    fullName: "YKT Transporter (Yerlikaya Transport)",
    legalName: "Yerlikaya Transport",
    tagline: "Kayseri'den Türkiye, Avrupa ve dünyaya güvenle taşıyoruz",
    city: "Kayseri",
    region: "Melikgazi / Kayseri",
    // Anbar Mah. Nakliyeciler Sitesi No:67, Melikgazi / Kayseri (OpenStreetMap doğrulanmış konum)
    hubCoords: { lat: 38.7595468, lon: 35.3833666 }
  },
  contact: {
    phoneDisplay: "0541 108 62 83",
    phoneHref: "+905411086283",
    whatsappDisplay: "0541 108 62 83",
    whatsappHref: "905411086283",
    whatsappMessage: "Merhaba, YKT Transporter (Yerlikaya Transport) taşımacılık hizmetleri hakkında bilgi ve teklif almak istiyorum.",
    email: "ykttransport@yerlikayatransport.com",
    address: "Anbar Mah. Nakliyeciler Sitesi No:67, Melikgazi / Kayseri",
    mapsQuery: "Anbar+Mah.+Nakliyeciler+Sitesi+No:67+Melikgazi+Kayseri",
    mapsCoords: "38.7595468,35.3833666",
    workingHours: "7/24 Kesintisiz Operasyon Desteği"
  },
  destinations: [
    { id: "de", name: "Almanya", nameEn: "Germany", nameDe: "Deutschland", city: "Münih", region: "Avrupa", mode: 0, lat: 48.1351, lon: 11.5820, waypoints: [[38.7595,35.3834],[39.9334,32.8597],[41.0082,28.9784],[41.7166,26.3556],[42.6977,23.3219],[44.7866,20.4489],[47.4979,19.0402],[48.2082,16.3738],[48.1351,11.5820]] },
    { id: "nl", name: "Hollanda", nameEn: "Netherlands", nameDe: "Niederlande", city: "Rotterdam", region: "Avrupa", mode: 0, lat: 51.9244, lon: 4.4777, waypoints: [[38.7595,35.3834],[39.9334,32.8597],[41.0082,28.9784],[41.7166,26.3556],[42.6977,23.3219],[47.4979,19.0402],[48.2082,16.3738],[50.1109,8.6821],[51.9244,4.4777]] },
    { id: "it", name: "İtalya", nameEn: "Italy", nameDe: "Italien", city: "Milano / Trieste", region: "Avrupa · Denizyolu Ro-Ro", mode: 1, lat: 45.4642, lon: 9.1900, waypoints: [[38.7595,35.3834],[36.8000,34.6333],[36.3500,29.0000],[37.5000,21.5000],[40.5000,18.2000],[45.6495,13.7768],[45.4642,9.1900]] },
    { id: "pl", name: "Polonya", nameEn: "Poland", nameDe: "Polen", city: "Varşova", region: "Avrupa", mode: 0, lat: 52.2297, lon: 21.0122, waypoints: [[38.7595,35.3834],[41.0082,28.9784],[41.7166,26.3556],[44.4268,26.1025],[47.4979,19.0402],[50.0647,19.9450],[52.2297,21.0122]] },
    { id: "at", name: "Avusturya", nameEn: "Austria", nameDe: "Österreich", city: "Viyana", region: "Avrupa", mode: 0, lat: 48.2082, lon: 16.3738, waypoints: [[38.7595,35.3834],[39.9334,32.8597],[41.0082,28.9784],[41.7166,26.3556],[42.6977,23.3219],[44.7866,20.4489],[47.4979,19.0402],[48.2082,16.3738]] },
    { id: "bg", name: "Bulgaristan", nameEn: "Bulgaria", nameDe: "Bulgarien", city: "Sofya", region: "Balkanlar", mode: 0, lat: 42.6977, lon: 23.3219, waypoints: [[38.7595,35.3834],[39.9334,32.8597],[41.0082,28.9784],[41.7166,26.3556],[42.1354,24.7453],[42.6977,23.3219]] },
    { id: "ro", name: "Romanya", nameEn: "Romania", nameDe: "Rumänien", city: "Bükreş", region: "Balkanlar", mode: 0, lat: 44.4268, lon: 26.1025, waypoints: [[38.7595,35.3834],[41.0082,28.9784],[41.9700,26.6400],[43.8356,25.9657],[44.4268,26.1025]] },
    { id: "sea_mersin", name: "Mersin → Akdeniz", nameEn: "Mersin → Mediterranean", nameDe: "Mersin → Mittelmeer", city: "Mersin / Pire / Marsilya", region: "Denizyolu Konteyner", mode: 1, lat: 43.2965, lon: 5.3698, waypoints: [[38.7595,35.3834],[36.8000,34.6333],[36.2000,28.0000],[37.9420,23.6462],[38.2000,15.6000],[43.2965,5.3698]] },
    { id: "az", name: "Azerbaycan", nameEn: "Azerbaijan", nameDe: "Aserbaidschan", city: "Bakü", region: "Kafkasya", mode: 0, lat: 40.4093, lon: 49.8671, waypoints: [[38.7595,35.3834],[39.7477,37.0179],[39.9043,41.2679],[41.5200,41.5450],[41.7151,44.8271],[40.4093,49.8671]] },
    { id: "kz", name: "Kazakistan", nameEn: "Kazakhstan", nameDe: "Kasachstan", city: "Almatı", region: "Orta Asya", mode: 0, lat: 43.2220, lon: 76.8512, waypoints: [[38.7595,35.3834],[39.9043,41.2679],[41.7151,44.8271],[40.4093,49.8671],[43.6500,51.1600],[43.2220,76.8512]] }
  ]
};
