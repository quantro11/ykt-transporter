/**
 * YKT Transporter (Yerlikaya Transport) — Tam Kapsamlı TR / EN / DE Çeviri Motoru
 * Tüm sayfalar, navigasyon, menüler, hero slaytları, hizmet kartları, formlar, harita, SSS ve footer eksiksiz çevrilir.
 */
(() => {
  const KEY = "ykt_lang_v2";
  const DICT = {
    tr: {
      topbar_tag: "Kayseri'den Türkiye, Avrupa ve dünyaya güvenle taşıyoruz",
      nav_home: "Anasayfa",
      nav_about: "Kurumsal",
      nav_solutions: "Lojistik Çözümler",
      nav_fleet: "Filomuz",
      nav_blog: "Blog",
      nav_contact: "İletişim",
      svc_road: "Karayolu Taşımacılığı",
      svc_sea: "Denizyolu Taşımacılığı",
      svc_project: "Proje Taşımacılığı",
      svc_trade: "Uluslararası Ticaret",
      cta_solutions: "Çözümlerimiz",
      cta_contact: "Bize Ulaşın",
      cta_know_us: "Bizi Tanıyın",
      cta_see_fleet: "Filomuzu görün",
      cta_all_gallery: "Tüm Galeri",
      cta_all_posts: "Tüm Yazılar",
      cta_read_more: "Devamını oku",
      call_us: "Bize Ulaşın",
      /* Hero Slides */
      s0_eyebrow: "YKT Transporter · Yerlikaya Transport",
      s0_title: 'Yükünüzü <span class="hl">güvenle</span> ve tam zamanında taşıyoruz.',
      s0_lead: "YKT Transporter (Yerlikaya Transport); Kayseri merkezli uluslararası ve yurt içi karayolu, denizyolu ve proje taşımacılığında güvenilir lojistik çözüm ortağınız.",
      s1_eyebrow: "Anbar Nakliyeciler Sitesi No:67 · Kayseri",
      s1_title: 'Kayseri\'deki <span class="hl">merkezimizden</span> dünyaya.',
      s1_lead: "Kayseri Melikgazi'deki operasyon merkezimizden Türkiye'nin 81 iline ve Avrupa'nın başlıca ticaret merkezlerine kesintisiz sevkiyat yönetiyoruz.",
      s2_eyebrow: "Avrupa, Balkanlar & Avrasya Hattı",
      s2_title: 'Balkanlar\'dan Avrupa\'ya <span class="hl">kesintisiz</span> rota.',
      s2_lead: "Almanya, İtalya, Hollanda, Polonya ve tüm Balkanlar'a komple (FTL), parsiyel (LTL) ve ekspres yükleriniz için GPS takipli düzenli seferler.",
      s3_eyebrow: "FCL & LCL Konteyner · Liman Bağlantısı",
      s3_title: 'Denizyolu ve proje yükünde <span class="hl">güçlü</span> çözüm.',
      s3_lead: "Mersin, İzmir ve Marmara limanlarından uluslararası konteyner taşımacılığı ve ağır/gabari dışı proje yükleriniz için uçtan uca planlama.",
      tab_0: "Karayolu",
      tab_1: "Genel Merkez",
      tab_2: "Avrupa Ağı",
      tab_3: "Denizyolu & Proje",
      /* About */
      about_eyebrow: "Kurumsal · Yerlikaya Transport",
      about_h2: 'Güçlü saha tecrübesi, <span class="text-red">yeni nesil</span> lojistik anlayışı.',
      about_lead: "Kayseri Melikgazi Anbar Nakliyeciler Sitesi No:67 adresinde faaliyet gösteren YKT Transporter (Yerlikaya Transport); yurt içi ve uluslararası karayolu, denizyolu ve proje taşımacılığında güvenilir çözüm ortağınızdır.",
      about_p2: "Her yükü kendi yükümüz gibi sahiplenen uzman operasyon ekibimiz, uydu takipli modern araçlarımız ve şeffaf iletişim prensibimizle ticaretinize hız ve güven katıyoruz.",
      chk_1: "Uydu (GPS) takipli, modern ve bakımlı araçlar",
      chk_2: "Türkiye'nin 81 iline ve Avrupa'ya düzenli seferler",
      chk_3: "Komple tır (FTL), parsiyel (LTL) ve ekspres taşıma",
      chk_4: "Denizyolu FCL/LCL ve gabari dışı proje çözümleri",
      /* Services */
      services_eyebrow: "Lojistik Çözümler",
      services_h2: 'Her yük için <span class="text-red">doğru rota</span>, doğru taşıma modu.',
      services_sub: "Tek bir paletten ağır proje yüklerine kadar; karayolu, denizyolu ve dış ticaret çözümlerimizle yükünüzü güvenle ulaştırıyoruz.",
      svc_road_desc: "GPS takipli çekicilerle komple tır (FTL), parsiyel (LTL) ve ekspres yükleriniz Türkiye ve Avrupa'ya zamanında.",
      svc_sea_desc: "FCL ve LCL konteyner çözümleri, liman ön-son taşıma ve uluslararası denizyolu forwarding hizmeti.",
      svc_proj_desc: "Gabari dışı, ağır ve özel lowbed ekipman gerektiren sanayi yükleriniz için mühendislik odaklı planlama.",
      svc_trade_desc: "İhracat ve ithalat süreçlerinizde rota danışmanlığı, risk yönetimi ve tedarik zinciri koordinasyonu.",
      /* Why Us */
      why_eyebrow: "Neden YKT Transporter?",
      why_h2: 'Standartları korumak değil, <span class="hl">yükseltmek</span> için çalışıyoruz.',
      why_lead: "Deneyimli kadromuz, şeffaf iletişimimiz ve güçlü operasyon ağımızla yüklerinizi yalnızca taşımıyor, ticaretinizin her adımında yanınızda oluyoruz.",
      why_1_t: "Anlık GPS Takibi",
      why_1_p: "Uydu takipli araçlarımızla yükünüzün konumunu ve tahmini varış saatini her an şeffaf biçimde paylaşıyoruz.",
      why_2_t: "Hasarsız Teslimat",
      why_2_p: "Bakımlı araçlar, standartlara uygun yük sabitleme ve deneyimli sürücülerle yükleriniz kapıdan kapıya güvende.",
      why_3_t: "Çevreci & Verimli Rota",
      why_3_p: "WebAssembly destekli yük ve güzergâh optimizasyonuyla yakıt tasarrufu ve daha düşük karbon salımı sağlıyoruz.",
      why_4_t: "7/24 Ulaşılabilir Ekip",
      why_4_p: "Çağrı merkezi değil, doğrudan sevkiyatınızı yöneten Kayseri operasyon ekibimize 0541 108 62 83 üzerinden ulaşabilirsiniz.",
      /* Process */
      process_eyebrow: "Nasıl çalışıyoruz?",
      process_h2: '4 adımda <span class="text-red">sorunsuz</span> taşımacılık',
      step_1_t: "İhtiyaç & Analiz",
      step_1_p: "Yükünüzün türünü, hacmini ve varış noktasını Kayseri operasyon ekibimizle birlikte değerlendirelim.",
      step_2_t: "Rota Planlama",
      step_2_p: "En uygun taşıma modunu, 3D yük yerleşimini ve güzergâh takvimini birlikte netleştirelim.",
      step_3_t: "Güvenli Taşıma",
      step_3_p: "Yükünüz GPS takipli YKT Transporter araçlarıyla yola çıkar, süreç boyunca düzenli bilgilendirilirsiniz.",
      step_4_t: "Zamanında Teslim",
      step_4_p: "Teslimat işlemleri eksiksiz tamamlanır, yükünüz söz verdiğimiz zamanda alıcısına ulaşır.",
      /* Network & Map */
      network_eyebrow: "1:10.000 Detaylı Harita & Uluslararası Ağ",
      network_h2: 'Kayseri\'den Avrupa\'ya <span class="text-red">kesintisiz</span> lojistik ağı.',
      network_lead: "Anbar Mah. Nakliyeciler Sitesi No:67 adresindeki merkezimizden başlayarak Türkiye, Balkanlar, Avrupa ve Avrasya hatlarına karayolu ve denizyolu bağlantıları kuruyoruz.",
      reg_1_t: "Balkanlar",
      reg_1_c: "6 ülke",
      reg_2_t: "Avrupa",
      reg_2_c: "11 ülke",
      reg_3_t: "Avrasya & Akdeniz Limanları",
      reg_3_c: "Deniz & Kara",
      map_hq_btn: "YKT Merkez (1:10.000)",
      map_net_btn: "Avrupa Ağı",
      map_layer_street: "Sokak",
      map_layer_sat: "HD Uydu",
      map_layer_dark: "Koyu",
      /* Sectors */
      sec_eyebrow: "Hizmet Verdiğimiz Sektörler",
      sec_h2: 'Sektörünüzün <span class="text-red">dilinden</span> anlıyoruz.',
      sec_sub: "Her sektörün yükü, ambalajı ve teslim beklentisi farklıdır. Operasyonlarımızı işinizin doğasına göre planlıyoruz.",
      sec_1: "E-Ticaret", sec_2: "Tekstil", sec_3: "Otomotiv", sec_4: "Perakende", sec_5: "Kozmetik", sec_6: "Elektronik", sec_7: "Sağlık",
      /* 3D Simulator */
      sim_eyebrow: "İnteraktif 3D GLB Tır & WebAssembly Simülatörü",
      sim_h2: 'YKT Transporter yükünüzü <span class="text-red">3D inceleyin</span>.',
      sim_sub: "Gerçek 3D çekici-treyler modeli üzerinde WebAssembly ile hesaplanan Euro palet yerleşimini ve tonaj dengesini inceleyin.",
      sim_h3: "3D Treyler & Palet Optimizasyonu",
      sim_p: "Gövdeyi 360° döndürün, X-Ray moduna geçerek treyler içi palet yerleşimini görün.",
      sim_closed: "Kapalı Gövde",
      sim_xray: "Yük İçi X-Ray",
      sim_cam_front: "3/4 Ön",
      sim_cam_side: "Yan",
      sim_cam_rear: "Arka",
      sim_cam_top: "Üst",
      sim_veh_lbl: "Araç / Ekipman Tipi",
      sim_pal_lbl: "Euro Palet Adedi",
      sim_kg_lbl: "Palet Başı Ağırlık",
      sim_s1: "Yerleşen Palet",
      sim_s2: "Toplam Yük",
      sim_s3: "Tonaj Doluluğu",
      /* Fleet */
      fleet_eyebrow: "Filomuz",
      fleet_h2: 'Yollarda <span class="text-red">YKT</span> imzası.',
      /* Blog */
      blog_eyebrow: "Blog & Haberler",
      blog_h2: 'Lojistik dünyasından <span class="text-red">güncel</span> bilgiler',
      blog_chip: "Lojistik Rehberi",
      b1_t: "Parsiyel Taşımacılık Nedir? Komple Tırdan Farkı ve Avantajları",
      b1_p: "Bir tırı dolduramayan yükleriniz için en ekonomik yol: parsiyel (LTL) taşımacılık ve yükleme optimizasyonu.",
      b2_t: "Denizyolu Konteyner Taşımacılığında FCL ve LCL Farkları",
      b2_p: "İhracat ve ithalat yüklerinizde tam konteyner (FCL) ile parsiyel konteyner (LCL) seçiminde dikkat edilmesi gerekenler.",
      b3_t: "Incoterms Teslim Şekilleri: 11 Kuralın Pratik Rehberi",
      b3_p: "EXW'den DAP'ye tüm Incoterms kurallarını, risk ve masraf paylaşımını ihracatçılar için net örneklerle özetledik.",
      seo_h2: "Kayseri Lojistik Sektöründe Güvenilir Çözüm Ortağınız: YKT Transporter (Yerlikaya Transport)",
      seo_p1: "YKT Transporter (Yerlikaya Transport), Anbar Mah. Nakliyeciler Sitesi No:67 Melikgazi / Kayseri adresindeki merkezinden Türkiye'nin 81 iline ve Avrupa, Balkanlar, Kafkasya ile Orta Asya hatlarına güvenilir karayolu, denizyolu ve proje taşımacılığı hizmetleri sunar.",
      /* FAQ */
      faq_eyebrow: "Sıkça Sorulan Sorular",
      faq_h2: 'Aklınıza takılan <span class="text-red">sorular</span>',
      faq_lead: "Burada yanıtını bulamadığınız her soru için YKT Transporter ekibimiz bir telefon uzağınızda.",
      faq_q1: "Hangi ülkelere uluslararası taşımacılık yapıyorsunuz?",
      faq_a1: "Başta Almanya, İtalya, Polonya, Avusturya ve Hollanda olmak üzere Avrupa'nın büyük bölümüne; Bulgaristan, Romanya, Sırbistan gibi Balkan ülkelerine ve Azerbaycan, Gürcistan, Kazakistan hatlarına düzenli taşıma yapıyoruz.",
      faq_q2: "Parsiyel (kısmi) ve komple yük taşıyor musunuz?",
      faq_a2: "Evet. Komple tır (FTL) yüklerinin yanı sıra parsiyel (LTL) grupaj ve acil ekspres gönderileriniz için esnek çözümler sunuyoruz.",
      faq_q3: "Denizyolu konteyner taşımacılığı yapıyor musunuz?",
      faq_a3: "Evet. Mersin, İzmir ve Marmara limanları üzerinden FCL (tam konteyner) ve LCL (parsiyel konteyner) denizyolu taşımacılığı hizmeti sunuyoruz.",
      faq_q4: "Yükümü taşıma sırasında takip edebilir miyim?",
      faq_a4: "Araçlarımız uydu (GPS) takip sistemiyle izlenir. 0541 108 62 83 numaralı telefon ve WhatsApp hattımızdan yükünüzün güncel durumunu anlık öğrenebilirsiniz.",
      faq_q5: "Merkez ofisiniz nerede ve nasıl ulaşabilirim?",
      faq_a5: "Merkezimiz Anbar Mah. Nakliyeciler Sitesi No:67, Melikgazi / Kayseri adresinde yer almaktadır. 0541 108 62 83 numaralı telefon ve WhatsApp hattımızdan ya da ykttransport@yerlikayatransport.com adresinden doğrudan ulaşabilirsiniz.",
      /* CTA & Footer */
      cta_ready: "YKT Transporter · Yerlikaya Transport",
      cta_band_h2: 'Kayseri operasyon ekibimizle <span>doğrudan iletişime</span> geçin.',
      ft_desc: "Kayseri Anbar Nakliyeciler Sitesi No:67 merkezli YKT Transporter (Yerlikaya Transport); karayolu, denizyolu ve proje taşımacılığında güvenilir çözüm ortağınızdır.",
      ft_solutions: "Lojistik Çözümler",
      ft_corporate: "Kurumsal",
      ft_contact: "İletişim",
      ft_kvkk: "KVKK Aydınlatma Metni",
      ft_copy: "© 2026 YKT Transporter (Yerlikaya Transport). Tüm hakları saklıdır."
    },
    en: {
      topbar_tag: "Delivering safely from Kayseri across Turkey, Europe & worldwide",
      nav_home: "Home",
      nav_about: "Corporate",
      nav_solutions: "Logistics Solutions",
      nav_fleet: "Our Fleet",
      nav_blog: "Blog",
      nav_contact: "Contact",
      svc_road: "Road Freight",
      svc_sea: "Sea Freight",
      svc_project: "Project Cargo",
      svc_trade: "International Trade",
      cta_solutions: "Our Solutions",
      cta_contact: "Contact Us",
      cta_know_us: "About Us",
      cta_see_fleet: "View Our Fleet",
      cta_all_gallery: "Full Gallery",
      cta_all_posts: "All Articles",
      cta_read_more: "Read more",
      call_us: "Call Us",
      s0_eyebrow: "YKT Transporter · Yerlikaya Transport",
      s0_title: 'We deliver your cargo <span class="hl">safely</span> and right on time.',
      s0_lead: "YKT Transporter (Yerlikaya Transport) is your trusted Kayseri-based partner for domestic & international road freight, sea container shipping, and heavy project transport.",
      s1_eyebrow: "Anbar Nakliyeciler Sitesi No:67 · Kayseri",
      s1_title: 'From our <span class="hl">Kayseri hub</span> to the world.',
      s1_lead: "From our operations center in Melikgazi, Kayseri, we manage seamless shipments across all 81 Turkish provinces and major European trade corridors.",
      s2_eyebrow: "Europe, Balkans & Eurasia Corridors",
      s2_title: 'Uninterrupted routes from the <span class="hl">Balkans</span> to Europe.',
      s2_lead: "GPS-tracked scheduled FTL, LTL groupage, and express road departures to Germany, Italy, the Netherlands, Poland, and across the Balkans.",
      s3_eyebrow: "FCL & LCL Containers · Port Connections",
      s3_title: '<span class="hl">Reliable</span> sea freight & heavy project cargo.',
      s3_lead: "International sea container forwarding via Mersin, Izmir, and Marmara ports alongside engineered heavy-haul & out-of-gauge project logistics.",
      tab_0: "Road Freight",
      tab_1: "Headquarters",
      tab_2: "Europe Network",
      tab_3: "Sea & Project",
      about_eyebrow: "Corporate · Yerlikaya Transport",
      about_h2: 'Proven field experience, <span class="text-red">next-gen</span> logistics.',
      about_lead: "Headquartered at Anbar Mah. Nakliyeciler Sitesi No:67, Melikgazi / Kayseri, YKT Transporter (Yerlikaya Transport) is your reliable partner for domestic & international road, sea, and project freight.",
      about_p2: "With our dedicated operations specialists, GPS-tracked modern fleet, and transparent communication, we bring speed and certainty to your supply chain.",
      chk_1: "GPS-tracked, modern and well-maintained fleet",
      chk_2: "Regular departures across Turkey & Europe",
      chk_3: "Full truckload (FTL), partial (LTL) & express service",
      chk_4: "Sea freight FCL/LCL & out-of-gauge project transport",
      services_eyebrow: "Logistics Solutions",
      services_h2: 'The <span class="text-red">right route</span> and mode for every shipment.',
      services_sub: "From a single pallet to oversized industrial machinery, we deliver your freight reliably via road, sea, and global trade coordination.",
      svc_road_desc: "Timely FTL, LTL partial, and express road shipments across Turkey and Europe with GPS-tracked tractors.",
      svc_sea_desc: "FCL & LCL ocean container solutions, port pre/on-carriage, and door-to-door international sea forwarding.",
      svc_proj_desc: "Engineered route planning, special lowbed equipment, and escorts for oversized & heavy industrial cargo.",
      svc_trade_desc: "Export/import logistics advisory, Incoterms guidance, risk control, and end-to-end supply chain coordination.",
      why_eyebrow: "Why YKT Transporter?",
      why_h2: 'We don\'t just keep standards — we <span class="hl">raise</span> them.',
      why_lead: "With experienced professionals, transparent tracking, and reliable international corridors, we stand beside your business at every kilometer.",
      why_1_t: "Live GPS Tracking",
      why_1_p: "Our satellite-tracked vehicles keep you informed with real-time location updates and accurate ETAs.",
      why_2_t: "Damage-Free Delivery",
      why_2_p: "Well-maintained trailers, strict cargo lashing standards, and certified drivers keep every shipment protected.",
      why_3_t: "Efficient Smart Routing",
      why_3_p: "WebAssembly-powered load & route optimization lowers fuel consumption and reduces carbon footprint.",
      why_4_t: "24/7 Direct Operations",
      why_4_p: "No call centers — reach our Kayseri dispatch specialists directly at 0541 108 62 83 anytime.",
      process_eyebrow: "How we work",
      process_h2: 'Seamless transport in <span class="text-red">4 steps</span>',
      step_1_t: "Needs & Analysis",
      step_1_p: "Review your cargo specifications, dimensions, and destination directly with our Kayseri operations team.",
      step_2_t: "Route Planning",
      step_2_p: "Together we finalize the optimal transport mode, 3D load layout, and departure schedule.",
      step_3_t: "Secure Transit",
      step_3_p: "Your cargo departs on GPS-tracked YKT Transporter trucks with continuous milestone updates.",
      step_4_t: "On-Time Delivery",
      step_4_p: "Delivery is completed smoothly and on schedule with full proof-of-delivery confirmation.",
      network_eyebrow: "1:10,000 High-Detail Map & Global Network",
      network_h2: 'A <span class="text-red">seamless</span> corridor from Kayseri to Europe.',
      network_lead: "Starting from our hub at Anbar Mah. Nakliyeciler Sitesi No:67 in Kayseri, we connect Turkey, the Balkans, Europe, and Eurasia via road and sea routes.",
      reg_1_t: "Balkans",
      reg_1_c: "6 countries",
      reg_2_t: "Europe",
      reg_2_c: "11 countries",
      reg_3_t: "Eurasia & Mediterranean Ports",
      reg_3_c: "Sea & Road",
      map_hq_btn: "YKT Hub (1:10,000)",
      map_net_btn: "Europe Network",
      map_layer_street: "Street",
      map_layer_sat: "HD Satellite",
      map_layer_dark: "Dark",
      sec_eyebrow: "Industries We Serve",
      sec_h2: 'We speak the <span class="text-red">language</span> of your industry.',
      sec_sub: "Every industry has unique packaging, handling, and lead-time needs. We tailor every operation to your sector.",
      sec_1: "E-Commerce", sec_2: "Textile", sec_3: "Automotive", sec_4: "Retail", sec_5: "Cosmetics", sec_6: "Electronics", sec_7: "Healthcare",
      sim_eyebrow: "Interactive 3D GLB Truck & WebAssembly Simulator",
      sim_h2: 'Inspect your cargo in <span class="text-red">3D</span>.',
      sim_sub: "Explore our high-detail 3D tractor-trailer model with real-time WebAssembly Euro-pallet bin-packing and payload balance.",
      sim_h3: "3D Trailer & Pallet Optimization",
      sim_p: "Orbit 360° around the semi-truck or switch to X-Ray mode to inspect the packed Euro-pallets inside.",
      sim_closed: "Solid Body",
      sim_xray: "Cargo X-Ray",
      sim_cam_front: "3/4 Front",
      sim_cam_side: "Side",
      sim_cam_rear: "Rear",
      sim_cam_top: "Top",
      sim_veh_lbl: "Vehicle / Equipment Type",
      sim_pal_lbl: "Euro Pallet Count",
      sim_kg_lbl: "Weight per Pallet",
      sim_s1: "Packed Pallets",
      sim_s2: "Total Payload",
      sim_s3: "Capacity Load",
      fleet_eyebrow: "Our Fleet",
      fleet_h2: 'The <span class="text-red">YKT</span> signature on every highway.',
      blog_eyebrow: "Blog & News",
      blog_h2: 'Latest <span class="text-red">insights</span> from logistics',
      blog_chip: "Logistics Guide",
      b1_t: "What Is Partial (LTL) Freight? Key Differences & Benefits",
      b1_p: "The smartest way to ship less-than-truckload freight: LTL consolidation and Euro-pallet optimization.",
      b2_t: "FCL vs. LCL in Ocean Container Shipping",
      b2_p: "How to choose between Full Container Load (FCL) and Less than Container Load (LCL) for your export/import cargo.",
      b3_t: "Incoterms Delivery Rules: Practical Guide to All 11 Terms",
      b3_p: "Clear cost, risk, and delivery responsibility breakdown from EXW to DAP for exporters and importers.",
      seo_h2: "Your Trusted Kayseri Logistics Partner: YKT Transporter (Yerlikaya Transport)",
      seo_p1: "From our operations hub at Anbar Mah. Nakliyeciler Sitesi No:67, Melikgazi / Kayseri, YKT Transporter (Yerlikaya Transport) provides reliable road freight, sea container shipping, and project transport across Turkey, Europe, the Balkans, and Eurasia.",
      faq_eyebrow: "Frequently Asked Questions",
      faq_h2: 'Questions on your <span class="text-red">mind</span>',
      faq_lead: "Can't find what you're looking for? Our YKT Transporter operations team is just one call away.",
      faq_q1: "Which countries do you ship to internationally?",
      faq_a1: "We run scheduled road and sea corridors across Europe (Germany, Italy, Poland, Austria, Netherlands), the Balkans (Bulgaria, Romania, Serbia), and Eurasia (Azerbaijan, Georgia, Kazakhstan).",
      faq_q2: "Do you handle both partial (LTL) and full truckload (FTL) cargo?",
      faq_a2: "Yes. Alongside full truckload (FTL) shipments, we offer cost-effective LTL groupage and fast express options.",
      faq_q3: "Do you provide sea container shipping?",
      faq_a3: "Yes. We provide FCL (Full Container Load) and LCL (Less than Container Load) sea freight via Mersin, Izmir, and Marmara ports.",
      faq_q4: "Can I track my cargo during transit?",
      faq_a4: "All trucks are GPS-monitored. Contact our operations desk anytime via phone or WhatsApp at 0541 108 62 83 for instant status updates.",
      faq_q5: "Where is your headquarters located and how can I reach you?",
      faq_a5: "Our headquarters is located at Anbar Mah. Nakliyeciler Sitesi No:67, Melikgazi / Kayseri. Reach us directly by phone or WhatsApp at 0541 108 62 83, or via email at ykttransport@yerlikayatransport.com.",
      cta_ready: "YKT Transporter · Yerlikaya Transport",
      cta_band_h2: 'Get in <span>direct contact</span> with our Kayseri operations team.',
      ft_desc: "Based at Anbar Mah. Nakliyeciler Sitesi No:67, Kayseri — YKT Transporter (Yerlikaya Transport) delivers reliable road, sea, and project cargo solutions.",
      ft_solutions: "Logistics Solutions",
      ft_corporate: "Corporate",
      ft_contact: "Contact",
      ft_kvkk: "Privacy & KVKK Notice",
      ft_copy: "© 2026 YKT Transporter (Yerlikaya Transport). All rights reserved."
    },
    de: {
      topbar_tag: "Sicher von Kayseri in die Türkei, nach Europa und weltweit",
      nav_home: "Startseite",
      nav_about: "Unternehmen",
      nav_solutions: "Logistiklösungen",
      nav_fleet: "Fuhrpark",
      nav_blog: "Blog",
      nav_contact: "Kontakt",
      svc_road: "Straßentransport",
      svc_sea: "Seefracht",
      svc_project: "Projektlogistik",
      svc_trade: "Außenhandel",
      cta_solutions: "Lösungen",
      cta_contact: "Kontakt",
      cta_know_us: "Über uns",
      cta_see_fleet: "Fuhrpark ansehen",
      cta_all_gallery: "Alle Fotos",
      cta_all_posts: "Alle Beiträge",
      cta_read_more: "Weiterlesen",
      call_us: "Kontakt",
      s0_eyebrow: "YKT Transporter · Yerlikaya Transport",
      s0_title: 'Wir liefern Ihre Fracht <span class="hl">sicher</span> und pünktlich.',
      s0_lead: "YKT Transporter (Yerlikaya Transport) ist Ihr zuverlässiger Logistikpartner ab Kayseri für Straßen-, See- und Projekttransporte.",
      s1_eyebrow: "Anbar Nakliyeciler Sitesi Nr. 67 · Kayseri",
      s1_title: 'Von unserem <span class="hl">Standort Kayseri</span> in die Welt.',
      s1_lead: "Von unserer Zentrale in Melikgazi / Kayseri steuern wir zuverlässige Transporte in alle 81 türkischen Provinzen und nach ganz Europa.",
      s2_eyebrow: "Europa-, Balkan- & Eurasien-Korridore",
      s2_title: 'Nahtlose Routen vom <span class="hl">Balkan</span> nach Europa.',
      s2_lead: "GPS-überwachte Komplettladungen (FTL), Teilladungen (LTL) und Expressfahrten nach Deutschland, Italien, in die Niederlande und nach Polen.",
      s3_eyebrow: "FCL & LCL Container · Hafenanbindung",
      s3_title: '<span class="hl">Starke</span> Seefracht & Schwerlastlogistik.',
      s3_lead: "Internationale Seecontainer ab den Häfen Mersin, Izmir und Marmara sowie maßgeschneiderte Projekttransporte für Schwergut.",
      tab_0: "Straße",
      tab_1: "Zentrale",
      tab_2: "Europa-Netz",
      tab_3: "See & Projekt",
      about_eyebrow: "Unternehmen · Yerlikaya Transport",
      about_h2: 'Starke Praxiserfahrung, <span class="text-red">moderne</span> Logistik.',
      about_lead: "Mit Sitz in Anbar Mah. Nakliyeciler Sitesi Nr. 67, Melikgazi / Kayseri ist YKT Transporter (Yerlikaya Transport) Ihr starker Partner für Straßen-, See- und Projekttransporte.",
      about_p2: "Unser erfahrenes Dispositionsteam, GPS-überwachte Fahrzeuge und transparente Kommunikation sorgen für maximale Planungssicherheit.",
      chk_1: "GPS-überwachte, moderne und gewartete Fahrzeuge",
      chk_2: "Regelmäßige Abfahrten in die Türkei und nach Europa",
      chk_3: "Komplettladungen (FTL), Teilladungen (LTL) & Express",
      chk_4: "Seefracht FCL/LCL & Schwerlast-Projekttransporte",
      services_eyebrow: "Logistiklösungen",
      services_h2: 'Die <span class="text-red">richtige Route</span> für jede Fracht.',
      services_sub: "Von der einzelnen Europalette bis zur Industrieanlage bieten wir passgenaue Straßen-, See- und Projektlösungen.",
      svc_road_desc: "Termintreue FTL-, LTL- und Express-Straßentransporte zwischen der Türkei und Europa mit GPS-Tracking.",
      svc_sea_desc: "FCL- und LCL-Seecontainerlösungen, Hafenvorlauf und internationale Seefracht-Spedition.",
      svc_proj_desc: "Ingenieurtechnische Planung und Tieflader-Transporte für überdimensionale und schwere Projektgüter.",
      svc_trade_desc: "Beratung für Export/Import, Incoterms, Risikomanagement und Lieferkettenkoordination.",
      why_eyebrow: "Warum YKT Transporter?",
      why_h2: 'Wir halten Standards nicht nur — wir <span class="hl">heben</span> sie an.',
      why_lead: "Mit erfahrenen Spezialisten, klarer Kommunikation und starken internationalen Korridoren begleiten wir Ihren Handel auf jedem Kilometer.",
      why_1_t: "Live GPS-Tracking",
      why_1_p: "Durch Satellitenortung informieren wir Sie jederzeit transparent über Standort und Ankunftszeit.",
      why_2_t: "Schadensfreie Lieferung",
      why_2_p: "Geprüfte Ladungssicherung, gepflegte Auflieger und erfahrene Berufskraftfahrer schützen Ihre Ware.",
      why_3_t: "Effiziente Routenplanung",
      why_3_p: "WebAssembly-gestützte Laderaum- und Routenoptimierung senkt Kraftstoffverbrauch und Emissionen.",
      why_4_t: "24/7 Direkter Kontakt",
      why_4_p: "Kein Callcenter — erreichen Sie unsere Disposition in Kayseri direkt unter 0541 108 62 83.",
      process_eyebrow: "Unser Prozess",
      process_h2: 'Reibungsloser Transport in <span class="text-red">4 Schritten</span>',
      step_1_t: "Bedarf & Analyse",
      step_1_p: "Stimmen Sie Frachtart, Volumen und Zielort direkt mit unserem Dispositionsteam in Kayseri ab.",
      step_2_t: "Routenplanung",
      step_2_p: "Gemeinsam planen wir Transportart, 3D-Laderaumverteilung und Ihren genauen Zeitplan.",
      step_3_t: "Sicherer Transport",
      step_3_p: "Ihre Fracht startet mit GPS-überwachten YKT-Fahrzeugen inklusive laufender Statusmeldungen.",
      step_4_t: "Pünktliche Zustellung",
      step_4_p: "Zuverlässige Übergabe beim Empfänger inklusive lückenloser Abliefernachweise.",
      network_eyebrow: "1:10.000 Detailkarte & Internationales Netz",
      network_h2: 'Ein <span class="text-red">starkes Netz</span> von Kayseri nach Europa.',
      network_lead: "Ab Anbar Mah. Nakliyeciler Sitesi Nr. 67 in Kayseri verbinden wir die Türkei, den Balkan, Europa und Eurasien per Straße und Seeweg.",
      reg_1_t: "Balkan",
      reg_1_c: "6 Länder",
      reg_2_t: "Europa",
      reg_2_c: "11 Länder",
      reg_3_t: "Eurasien & Mittelmeerhäfen",
      reg_3_c: "See & Straße",
      map_hq_btn: "YKT Zentrale (1:10.000)",
      map_net_btn: "Europa-Netz",
      map_layer_street: "Straße",
      map_layer_sat: "HD Satellit",
      map_layer_dark: "Dunkel",
      sec_eyebrow: "Unsere Branchen",
      sec_h2: 'Wir sprechen die <span class="text-red">Sprache</span> Ihrer Branche.',
      sec_sub: "Jede Branche hat eigene Anforderungen an Verpackung und Lieferzeit — wir richten jede Fahrt danach aus.",
      sec_1: "E-Commerce", sec_2: "Textil", sec_3: "Automobil", sec_4: "Einzelhandel", sec_5: "Kosmetik", sec_6: "Elektronik", sec_7: "Gesundheit",
      sim_eyebrow: "Interaktiver 3D GLB LKW & WebAssembly Simulator",
      sim_h2: 'Prüfen Sie Ihre Ladung in <span class="text-red">3D</span>.',
      sim_sub: "Entdecken Sie unser hochdetailliertes 3D-Sattelzugmodell mit WebAssembly-Europaletten-Beladung in Echtzeit.",
      sim_h3: "3D Auflieger- & Palettenoptimierung",
      sim_p: "Drehen Sie den LKW um 360° oder wechseln Sie in den X-Ray-Modus für die Innenansicht.",
      sim_closed: "Geschlossen",
      sim_xray: "Laderaum X-Ray",
      sim_cam_front: "3/4 Vorne",
      sim_cam_side: "Seite",
      sim_cam_rear: "Hinten",
      sim_cam_top: "Oben",
      sim_veh_lbl: "Fahrzeug- / Containertyp",
      sim_pal_lbl: "Anzahl Europaletten",
      sim_kg_lbl: "Gewicht pro Palette",
      sim_s1: "Geladene Paletten",
      sim_s2: "Gesamtgewicht",
      sim_s3: "Auslastung",
      fleet_eyebrow: "Fuhrpark",
      fleet_h2: 'Das <span class="text-red">YKT</span>-Zeichen auf Europas Straßen.',
      blog_eyebrow: "Blog & Neuigkeiten",
      blog_h2: 'Aktuelles aus der <span class="text-red">Logistikwelt</span>',
      blog_chip: "Logistik-Ratgeber",
      b1_t: "Was ist Teilladung (LTL)? Unterschiede & Vorteile",
      b1_p: "Die wirtschaftlichste Lösung für Sendungen unter einer Komplettladung: LTL-Sammelgut und Palettenoptimierung.",
      b2_t: "FCL vs. LCL in der Seecontainer-Logistik",
      b2_p: "Wann sich ein Vollcontainer (FCL) lohnt und wann Sammelcontainer (LCL) die bessere Wahl sind.",
      b3_t: "Incoterms Lieferbedingungen: Praxis-Leitfaden",
      b3_p: "Übersichtliche Erklärung der Kosten- und Risikoübergänge von EXW bis DAP für Exporteure.",
      seo_h2: "Ihr zuverlässiger Logistikpartner in Kayseri: YKT Transporter (Yerlikaya Transport)",
      seo_p1: "Von unserem Standort Anbar Mah. Nakliyeciler Sitesi Nr. 67, Melikgazi / Kayseri bietet YKT Transporter (Yerlikaya Transport) zuverlässige Straßen-, See- und Projekttransporte in die gesamte Türkei, nach Europa, auf den Balkan und nach Eurasien.",
      faq_eyebrow: "Häufige Fragen",
      faq_h2: 'Ihre <span class="text-red">Fragen</span> klar beantwortet',
      faq_lead: "Für alle weiteren Fragen ist unser YKT Transporter Team jederzeit telefonisch für Sie da.",
      faq_q1: "In welche Länder transportieren Sie international?",
      faq_a1: "Wir fahren regelmäßig nach Deutschland, Italien, Polen, Österreich, in die Niederlande, in die Balkanstaaten sowie nach Aserbaidschan, Georgien und Kasachstan.",
      faq_q2: "Bieten Sie sowohl Teil- (LTL) als auch Komplettladungen (FTL) an?",
      faq_a2: "Ja. Neben Komplettladungen bieten wir wirtschaftliche Sammelgut- (LTL) und schnelle Expresslösungen.",
      faq_q3: "Bieten Sie Seecontainer-Transporte an?",
      faq_a3: "Ja. Über die Häfen Mersin, Izmir und Marmara realisieren wir FCL- und LCL-Seefracht weltweit.",
      faq_q4: "Kann ich meine Sendung unterwegs verfolgen?",
      faq_a4: "Unsere Fahrzeuge sind GPS-überwacht. Über 0541 108 62 83 (Telefon & WhatsApp) erhalten Sie jederzeit den Live-Status.",
      faq_q5: "Wo befindet sich Ihr Standort und wie erreiche ich Sie?",
      faq_a5: "Unser Standort befindet sich in Anbar Mah. Nakliyeciler Sitesi Nr. 67, Melikgazi / Kayseri. Sie erreichen uns direkt per Telefon oder WhatsApp unter 0541 108 62 83 oder per E-Mail an ykttransport@yerlikayatransport.com.",
      cta_ready: "YKT Transporter · Yerlikaya Transport",
      cta_band_h2: 'Nehmen Sie <span>direkt Kontakt</span> mit unserem Team in Kayseri auf.',
      ft_desc: "YKT Transporter (Yerlikaya Transport), Anbar Mah. Nakliyeciler Sitesi Nr. 67, Kayseri — Ihr Partner für Straßen-, See- und Projekttransporte.",
      ft_solutions: "Logistiklösungen",
      ft_corporate: "Unternehmen",
      ft_contact: "Kontakt",
      ft_kvkk: "Datenschutz (KVKK)",
      ft_copy: "© 2026 YKT Transporter (Yerlikaya Transport). Alle Rechte vorbehalten."
    }
  };

  const FLAGS = {
    tr: { code: "TR", label: "Türkçe", svg: `<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="12" fill="#E30A17"/><circle cx="10.2" cy="12" r="5" fill="#fff"/><circle cx="11.6" cy="12" r="4" fill="#E30A17"/><polygon fill="#fff" points="14.5,12 16.7,12.7 15.3,10.8 15.3,13.2 16.7,11.3"/></svg>` },
    en: { code: "EN", label: "English", svg: `<svg viewBox="0 0 24 24" width="22" height="22"><clipPath id="fl-en"><circle cx="12" cy="12" r="12"/></clipPath><g clip-path="url(#fl-en)"><rect width="24" height="24" fill="#012169"/><path d="M0 0l24 24M24 0L0 24" stroke="#fff" stroke-width="4"/><path d="M0 0l24 24M24 0L0 24" stroke="#C8102E" stroke-width="2"/><path d="M12 0v24M0 12h24" stroke="#fff" stroke-width="6"/><path d="M12 0v24M0 12h24" stroke="#C8102E" stroke-width="3.6"/></g></svg>` },
    de: { code: "DE", label: "Deutsch", svg: `<svg viewBox="0 0 24 24" width="22" height="22"><clipPath id="fl-de"><circle cx="12" cy="12" r="12"/></clipPath><g clip-path="url(#fl-de)"><rect width="24" height="8" fill="#111"/><rect y="8" width="24" height="8" fill="#DD0000"/><rect y="16" width="24" height="8" fill="#FFCE00"/></g></svg>` }
  };

  let current = "tr";
  try {
    const urlLang = new URLSearchParams(location.search).get("lang");
    const saved = urlLang || localStorage.getItem(KEY);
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
    document.querySelectorAll("[data-i18n-ph]").forEach(el => {
      const k = el.dataset.i18nPh;
      if (pack[k] !== undefined) el.setAttribute("placeholder", pack[k]);
    });

    document.querySelectorAll(".lang-switch").forEach(sw => {
      const curBtn = sw.querySelector(".lang-switch__btn");
      if (curBtn) curBtn.innerHTML = `${FLAGS[lang].svg}<span class="lang-switch__code">${FLAGS[lang].code}</span>`;
      sw.querySelectorAll("[data-lang]").forEach(opt => {
        opt.classList.toggle("is-current", opt.dataset.lang === lang);
      });
    });

    window.dispatchEvent(new CustomEvent("ykt:lang-change", { detail: { lang } }));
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

  window.YKT_I18N = { set: applyLang, get: () => current, dict: DICT };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountSwitchers);
  else mountSwitchers();
})();
