// ============================================================================
// 10. SINIF COĞRAFYA — 3.1. TEKTONİK SÜREÇLER VERİ KATMANI
// Tüm metinler, sorular ve koordinatlar 47-70.pdf kaynak alınarak hazırlanmıştır.
// ============================================================================

const MODULES = [
  { id: "m1", num: 1, title: "Giriş, Kimlik & Anahtar Kavramlar", shortTitle: "Giriş & Kavramlar", pages: "s. 46–47" },
  { id: "m2", num: 2, title: "Başlarken: Dünya'nın İç Yapısı", shortTitle: "Başlarken (İç Yapı)", pages: "s. 48" },
  { id: "m3", num: 3, title: "3.1. Tektonik Süreçler & Levhalar", shortTitle: "Tektonik Süreçler", pages: "s. 49–53" },
  { id: "m4", num: 4, title: "Etkinlik: Tektonik Sistemin İşleyişi", shortTitle: "Etkinlik: Tektonik Sistem", pages: "s. 54–56" },
  { id: "m5", num: 5, title: "Yer Şekilleri ve Volkanizma", shortTitle: "Yer Şekilleri & Volkanizma", pages: "s. 56–60" },
  { id: "m6", num: 6, title: "Uygulama: Türkiye Dağları ve Ovaları", shortTitle: "Uygulama: Türkiye Haritası", pages: "s. 61" },
  { id: "m7", num: 7, title: "Volkanların Dağılışı ve Depremler", shortTitle: "Volkan Dağılışı & Deprem", pages: "s. 62–65" },
  { id: "m8", num: 8, title: "Türkiye'nin Tektonik Yapısı & Uygulama", shortTitle: "Türkiye Tektoniği", pages: "s. 66–67" },
  { id: "m9", num: 9, title: "Jeolojik Zamanlar & Ünite Kapanışı", shortTitle: "Jeolojik Zamanlar", pages: "s. 68–70" }
];

// Sayfa 47: 17 Anahtar Kavram
const KEY_CONCEPTS = [
  { id: "aluvyal", term: "alüvyal", def: "Akarsuların taşıyıp eğimin azaldığı yerlerde biriktirdiği kum, çakıl ve mil gibi verimli tortul malzemelere veya bu malzemelerden oluşan topraklara verilen ad." },
  { id: "antroposen", term: "antroposen", def: "İnsan faaliyetlerinin Dünya'nın iklimi, biyoçeşitliliği ve jeolojik süreçleri üzerinde belirleyici etkiye sahip olduğu kabul edilen güncel çağ (İnsan Çağı)." },
  { id: "asinma", term: "aşınma", def: "Yeryüzündeki kayaçların ve yer şekillerinin dış kuvvetler (akarsu, rüzgâr, buzul, dalga vb.) ve atmosfer etkileriyle parçalanıp oyulması süreci." },
  { id: "birikme", term: "birikme", def: "Dış kuvvetlerin taşıdığı toprak, kum, çakıl ve kaya parçalarının hız ve enerjinin azaldığı çukur alanlarda veya kıyılarda yığılması süreci." },
  { id: "cozunme", term: "çözünme", def: "Kayaçların su, oksijen ve karbondioksit gibi kimyasal etkenlerle mineral yapısının değişerek erimesi ve parçalanması süreci." },
  { id: "deprem", term: "deprem", def: "Yer kabuğundaki fay hatları boyunca biriken gerilme enerjisinin ani boşalması sonucu meydana gelen doğal yer sarsıntıları." },
  { id: "fay", term: "fay", def: "Yer kabuğu levhalarının veya kaya tabakalarının tektonik gerilmeler sonucunda kırılarak yer değiştirdiği kırık hatları." },
  { id: "jeolojik_zaman", term: "jeolojik zaman", def: "Dünya'nın yaklaşık 4,6 milyar yıllık oluşum tarihinin fosil kayıtları, kayaç yaşları ve tektonik olaylara göre ayrıldığı zaman dilimleri." },
  { id: "jeotermal", term: "jeotermal", def: "Yer kabuğunun derinliklerindeki magma veya sıcak kayaçlar tarafından ısıtılan yer altı sıcak su ve buhar kaynakları." },
  { id: "karstlasma", term: "karstlaşma", def: "Kalker (kireç taşı), jips ve kaya tuzu gibi suda kolay eriyebilen kayaçların yer altı ve yer üstü suları tarafından kimyasal çözünmeyle şekillenmesi." },
  { id: "kayac_dongusu", term: "kayaç döngüsü (kayaç çevrimi)", def: "Magmatik, tortul ve başkalaşım kayaçlarının levha tektoniği, aşınma ve ergime süreçleriyle sürekli birbirine dönüşmesi." },
  { id: "levha", term: "levha", def: "Yer kabuğunun (litosferin) astenosfer üzerinde hareket eden, kıtasal ve okyanusal kısımlardan oluşan büyük parçaları (plakalar)." },
  { id: "orojenez", term: "orojenez", def: "Levhaların yaklaştığı alanlarda tortul kaya tabakalarının sıkışarak kıvrılması veya kırılarak yükselmesiyle gerçekleşen dağ oluşumu süreci." },
  { id: "tasinma", term: "taşınma", def: "Aşınma sonucu yerinden koparılan kayaç ve toprak parçalarının akarsu, rüzgâr, buzul veya dalgalar aracılığıyla başka alanlara sürüklenmesi." },
  { id: "tektonizma", term: "tektonizma", def: "Mantodaki konveksiyonel akıntıların etkisiyle yer kabuğu levhalarının yatay, dikey ve yanal yönde hareket etmesi ve buna bağlı tüm süreçler." },
  { id: "topografya", term: "topoğrafya", def: "Yeryüzünün dağ, vadi, plato, ova gibi doğal yükselti ve çukurluk özelliklerinin tamamı; yer şekillerinin genel görünümü." },
  { id: "volkanizma", term: "volkanizma", def: "Yer kabuğunun derinliklerindeki magma, gaz ve piroklastik malzemelerin yer kabuğu içine sokulması veya yeryüzüne çıkması süreci." }
];

// Tüm açık uçlu sorular (22 soru — birebir kitap metinleri)
const OPEN_QUESTIONS = [
  // Modül 2 (s. 48)
  { id: "s48_soru1", module: "m2", page: 48, label: "1. Bilim insanları yerkürenin yapısı hakkındaki bilgilere ulaşmada hangi bulgulardan yararlanmış olabilir?" },
  { id: "s48_soru2", module: "m2", page: 48, label: "2. Yerküreyi oluşturan katmanlar hangi özellikleriyle birbirinden ayrılır?" },
  { id: "s48_soru3", module: "m2", page: 48, label: "3. Yerkürenin iç yapısı, kıtaların konumlarının zamanla yer değiştirmesinde nasıl bir rol oynar?" },

  // Modül 3 (s. 49)
  { id: "s49_soru1", module: "m3", page: 49, label: "1. Kıtaların kenarları dikkate alındığında, bir araya gelmeleri durumunda hangi kıtalar birbirine uyum sağlar?" },
  { id: "s49_soru2", module: "m3", page: 49, label: "2. Kıtaların ayrılması veya birleşmesi hakkında neler biliyorsunuz?" },

  // Modül 4 (s. 54-56 Etkinlik)
  { id: "s54_adim1_soru1", module: "m4", page: 54, label: "1. Mantodaki konveksiyonel akıntılar ile tektonizma arasında nasıl bir ilişki vardır? Açıklayınız." },
  { id: "s54_adim1_soru2", module: "m4", page: 54, label: "2. Yer kabuğunda yaşanan tektonik faaliyetler, levhalarda ne tür hareketlerin yaşanmasına neden olmaktadır?" },
  { id: "s55_adim2_soru1", module: "m4", page: 55, label: "Kıtaların bugünkü konumu dikkate alındığında yaşanan levha hareketlerine bağlı olarak hangi kıtaların birbirinden ayrılmış olduğu söylenebilir?" },
  { id: "s55_adim3_soru1", module: "m4", page: 55, label: "1. Kıtasal ve okyanusal kabukta hangi tür levha hareketleri yaşanmaktadır?" },
  { id: "s55_adim3_soru2", module: "m4", page: 55, label: "2. Görselde levha hareketlerine bağlı olarak oluşan yer şekillerinden hangileri bulunmaktadır?" },
  { id: "s55_adim3_soru3", module: "m4", page: 55, label: "3. Yakın çevrenizde gözlemlediğiniz yer şekillerinden hangileri tektonik süreçlere bağlı olarak meydana gelmiş olabilir?" },
  { id: "s56_degerlendirme_soru1", module: "m4", page: 56, label: "1. Levha tektoniği yaşanmamış olsaydı yer kabuğunda yaşanan süreçlerden hangilerinin gerçekleşmesi beklenemezdi?" },
  { id: "s56_degerlendirme_soru2", module: "m4", page: 56, label: "2. Karalardaki bu değişim gelecekte iklimi, canlı türlerini ve insan yaşamını nasıl etkileyebilir? Açıklayınız." },

  // Modül 7 (s. 65 Uygulama)
  { id: "s65_uygulama_soru1", module: "m7", page: 65, label: "1. Haritada gösterilen levha sınırları ve hareket yönleri, dünya üzerindeki hangi önemli jeolojik süreci göstermektedir?" },
  { id: "s65_uygulama_soru2", module: "m7", page: 65, label: "2. Haritada işaretlenmiş olan \"Orta Atlantik Sırtı\" ve \"Rift Vadisi\" gibi yapılar, yer kabuğunun hangi tür hareketleri sonucunda oluşmaktadır?" },
  { id: "s65_uygulama_soru3", module: "m7", page: 65, label: "3. Himalaya Dağları, Alp Dağları ve And Dağları gibi büyük dağ sıralarının oluşumu haritada gösterilen hangi levha hareketleriyle ilişkilendirilebilir?" },

  // Modül 8 (s. 67 Uygulama)
  { id: "s67_uygulama_soru1", module: "m8", page: 67, label: "1. Türkiye arazisinin tektonik yapısı ile Türkiye’deki deprem riski yüksek bölgeler, volkanik alanlar ve jeotermal alanlar arasında nasıl bir ilişki vardır? Açıklayınız." },
  { id: "s67_uygulama_soru2", module: "m8", page: 67, label: "2. Türkiye'nin tektonik yapısı dikkate alındığında gelecekte afete neden olabilecek farklı büyüklükte depremlerin meydana gelme olasılığı nedir? Açıklayınız." },
  { id: "s67_uygulama_soru3", module: "m8", page: 67, label: "3. Her iki harita göz önünde bulundurulduğunda ekonomik ve sosyal alanlarla ilgili yatırımlar için yer seçiminde nerelere öncelik verilmesi doğru olur?" },

  // Modül 9 (s. 68 Uygulama & s. 69 Değerlendirme)
  { id: "s68_uygulama_soru1", module: "m9", page: 68, label: "Fosile dönüşen canlının yaşadığı dönem ile fosil olarak bulunduğu dönem arasında doğal çevrede görülen değişimler nelerdir?" },
  { id: "s69_degerlendirme_soru1", module: "m9", page: 69, label: "1. Gelecekteki jeolojik zamanın hangi isimle adlandırılabileceğini düşünüyorsunuz? Açıklayınız." },
  { id: "s69_degerlendirme_soru2", module: "m9", page: 69, label: "2. Bu isimlendirdiğiniz dönemde hangi olayların yaşanabileceğini düşünüyorsunuz?" }
];

// Modül 2 görsel etkileşim noktaları (s. 48)
const EARTH_HOTSPOTS = [
  { id: "sial", num: 1, x: 42.5, y: 12.0, title: "Kıtasal Kabuk (Sial)", text: "Yoğunluğu 2,7 gr/cm³ olan, silisyum ve alüminyumca zengin, karaların altında daha kalın olan üst yer kabuğu katmanı." },
  { id: "sima", num: 2, x: 67.0, y: 26.5, title: "Okyanusal Kabuk (Sima)", text: "Yoğunluğu 3,3 gr/cm³ olan, silisyum ve magnezyumca zengin, okyanus tabanlarını oluşturan daha yoğun katman." },
  { id: "ust_manto", num: 3, x: 43.0, y: 40.5, title: "Üst Manto (Astenosfer)", text: "70 km derinlikten başlar, yoğunluğu 3,3–4,7 gr/cm³ arasındadır. Eriyik/plastik yapısıyla konveksiyonel akıntıların gerçekleştiği katmandır." },
  { id: "alt_manto", num: 4, x: 44.5, y: 53.5, title: "Alt Manto", text: "Yoğunluğu 4,8–5,7 gr/cm³ arasında olan ve 2.900 km derinliğe kadar uzanan yüksek sıcaklıktaki katman." },
  { id: "dis_cekirdek", num: 5, x: 52.0, y: 70.5, title: "Dış Çekirdek", text: "2.900–5.100 km derinlikler arasında bulunur. Yoğunluğu 10 gr/cm³ olup eriyik (sıvı) hâldedir." },
  { id: "ic_cekirdek", num: 6, x: 52.0, y: 84.5, title: "İç Çekirdek", text: "5.100–6.378 km arasında yer alan Dünya'nın merkezi. Yoğunluğu 13 gr/cm³ olup yüksek basınç nedeniyle katı hâldedir." }
];

// Modül 3 Mini Pekiştirme
const PLATE_QUIZ = [
  { id: "pq1", prompt: "Doğu Afrika Rift Hattı ve Kızıldeniz'in oluşumu", answer: "ayrilma", explain: "Yer kabuğu levhalarının birbirinden uzaklaşması (ayrılma) ile rift vadisi ve yeni deniz tabanı oluşur." },
  { id: "pq2", prompt: "Kuzey Amerika batısındaki San Andreas transform fay hattı", answer: "yanal", explain: "Levhaların birbirine sürtünerek ters yönde kaydığı yanal kayma (transform) sınırlarında şiddetli depremler görülür." },
  { id: "pq3", prompt: "Hint Levhası ile Avrasya Levhası arasında Himalaya Dağları'nın yükselmesi", answer: "yaklasma", explain: "İki kıtasal levhanın yaklaşması (çarpışması) sonucu tortul tabakalar kıvrılarak orojenezle dağ sıralarını oluşturur." },
  { id: "pq4", prompt: "Okyanus tabanı yayılması ile Okyanus Ortası Sırtları'nın meydana gelmesi", answer: "ayrilma", explain: "Ayrılma sınırında magma yüzeye çıkarak yeni okyanusal kabuk ve okyanus ortası sırtları oluşturur." },
  { id: "pq5", prompt: "Okyanusal kabuğun kıtasal kabuğun altına dalıp derin okyanus hendeği oluşturması", answer: "yaklasma", explain: "Yaklaşma sınırındaki dalma-batma zonunda daha ağır okyanusal kabuk dalar ve derin hendekler oluşur." },
  { id: "pq6", prompt: "Şiddetli depremlerin yanında jeotermal alanların oluştuğu ters yönde sürtünme sınırı", answer: "yanal", explain: "Yanal kayma (transform) fayları boyunca gerilme birikir, şiddetli depremler ve yer yer jeotermal alanlar görülür." }
];

// Modül 5 Mini Eşleştirme (Yer Şekilleri & Volkanizma)
const VOLCANO_LANDFORM_QUIZ = [
  { id: "vq1", prompt: "Kıvrım dağlarının yüksekte kalan kubbe şeklindeki kesimleri", answer: "Antiklinal" },
  { id: "vq2", prompt: "Kırık dağlarında fay hatları arasında yükselmiş dağ blokları", answer: "Horst" },
  { id: "vq3", prompt: "Akışkanlığı az lav ve piroklastik malzemenin üst üste yığıldığı dik yamaçlı volkan (Etna, Fuji)", answer: "Tabakalı Volkan" },
  { id: "vq4", prompt: "Akışkan bazaltik lavların yayılmasıyla oluşan yayvan şekilli volkan (Mauna Loa)", answer: "Kalkan Volkan" },
  { id: "vq5", prompt: "Dar ve uzun çatlaklardan çıkan lavların geniş lav platoları oluşturması", answer: "Çizgisel Püskürme (Fisür)" },
  { id: "vq6", prompt: "Magmanın yer kabuğu içinde geniş tabanlı büyük kütleler hâlinde katılaşması", answer: "Batolit" },
  { id: "vq7", prompt: "Magmanın kaya tabakaları arasına sokularak oluşturduğu mantar görünümlü kütle", answer: "Lakolit" },
  { id: "vq8", prompt: "Kaya tabakaları arasına yatay (sill) veya tabakaları dikey kesen damar (dayk) sokulumları", answer: "Sill ve Dayk" }
];

const VOLCANO_LANDFORM_OPTIONS = [
  "Antiklinal",
  "Horst",
  "Tabakalı Volkan",
  "Kalkan Volkan",
  "Çizgisel Püskürme (Fisür)",
  "Batolit",
  "Lakolit",
  "Sill ve Dayk"
];

// Sayfa 61: Türkiye Dağları ve Tektonik Ovaları (37 pin — PyMuPDF ile çıkarılan kesin % koordinatlar)
const TURKEY_PINS = {
  orojenik: [
    { n: 1, x: 9.77, y: 7.07, name: "Yıldız (Istranca) Dağları", hint: "Marmara Bölgesi'nin kuzeybatısında, Trakya'da Karadeniz kıyısına paralel uzanır." },
    { n: 2, x: 6.24, y: 33.29, name: "Kaz Dağları", hint: "Çanakkale–Balıkesir sınırında (Biga Yarımadası güneyi) yer alan horst dağıdır." },
    { n: 3, x: 12.17, y: 51.24, name: "Bozdağlar", hint: "Gediz ve Küçük Menderes grabenleri arasında uzanan Ege kırık dağıdır." },
    { n: 4, x: 12.17, y: 55.82, name: "Aydın Dağları", hint: "Küçük Menderes ve Büyük Menderes grabenleri arasında doğu-batı uzanır." },
    { n: 5, x: 12.17, y: 62.41, name: "Menteşe Dağları", hint: "Güneybatı Anadolu'da (Muğla) kırıklı yapıya sahip dağ kütlesidir." },
    { n: 6, x: 18.00, y: 30.73, name: "Uludağ", hint: "Bursa güneyinde bulunan, iç püskürük (batolit) çekirdekli yüksek dağdır." },
    { n: 7, x: 20.27, y: 45.67, name: "Murat Dağı", hint: "İç Batı Anadolu'da Kütahya–Uşak arasında yer alır." },
    { n: 8, x: 52.26, y: 36.88, name: "Akdağlar", hint: "Yozgat–Sivas arasında uzanan İç Anadolu kıvrım dağlarıdır." },
    { n: 9, x: 70.00, y: 36.88, name: "Munzur (Mercan) Dağları", hint: "Erzincan–Tunceli arasında uzanan yüksek Doğu Anadolu kıvrım sırasıdır." },
    { n: 10, x: 78.07, y: 33.29, name: "Palandöken Dağları", hint: "Erzurum güneyinde uzanan yüksek dağ sırasıdır." },
    { n: 11, x: 85.43, y: 32.20, name: "Allahuekber Dağları", hint: "Erzurum–Kars–Ardahan doğrultusunda uzanır." },
    { n: 12, x: 93.07, y: 58.49, name: "Cilo (Hakkâri) Dağları", hint: "Güneydoğu Toroslar'ın en doğusunda güncel buzullara sahip yüksek dağlardır." }
  ],
  volkanik: [
    { n: 1, x: 38.26, y: 62.73, name: "Karadağ", hint: "Karaman kuzeyinde yer alan volkanik kütle." },
    { n: 2, x: 41.37, y: 59.15, name: "Karacadağ (Konya)", hint: "Konya–Karapınar çevresindeki sönmüş volkan." },
    { n: 3, x: 44.01, y: 54.03, name: "Hasan Dağı", hint: "Aksaray–Niğde sınırındaki ikiz zirveli tabakalı volkan." },
    { n: 4, x: 46.23, y: 50.25, name: "Erciyes Dağı", hint: "Kayseri'de 3.917 m yükseltisiyle İç Anadolu'nun en yüksek volkanıdır." },
    { n: 5, x: 46.91, y: 55.56, name: "Melendiz Dağı", hint: "Niğde–Aksaray arasında, Hasan Dağı'nın doğusunda yer alır." },
    { n: 6, x: 73.13, y: 60.94, name: "Karacadağ (Güneydoğu)", hint: "Şanlıurfa–Diyarbakır arasında yayvan kalkan volkanı örneğidir." },
    { n: 7, x: 85.30, y: 47.54, name: "Nemrut Dağı", hint: "Van Gölü batısında geniş kalderası ve gölü bulunan volkan." },
    { n: 8, x: 88.09, y: 44.51, name: "Süphan Dağı", hint: "Van Gölü kuzeyinde 4.058 m yüksekliğindeki volkanik dağ." },
    { n: 9, x: 92.12, y: 40.61, name: "Tendürek Dağı", hint: "Van–Ağrı sınırındaki kalkan tipli volkanik dağ." },
    { n: 10, x: 96.09, y: 35.09, name: "Ağrı Dağı", hint: "5.137 m yükseltisiyle Türkiye'nin en yüksek volkanik dağıdır." }
  ],
  ova: [
    { n: 1, x: 15.00, y: 28.61, name: "Bursa Ovası", hint: "Uludağ'ın kuzey eteklerinde yer alan Güney Marmara tektonik ovası." },
    { n: 2, x: 12.17, y: 35.69, name: "Balıkesir Ovası", hint: "Güney Marmara'da yer alan tektonik çöküntü ovası." },
    { n: 3, x: 8.62, y: 42.72, name: "Bakırçay Ovası", hint: "Kuzey Ege'de graben alanında oluşmuş tektonik ova." },
    { n: 4, x: 10.72, y: 47.66, name: "Gediz Ovası", hint: "Manisa–İzmir doğrultusunda uzanan graben çöküntü ovası." },
    { n: 5, x: 9.45, y: 59.40, name: "Büyük Menderes Ovası", hint: "Aydın–Denizli arasında uzanan en güneydeki büyük Ege grabeni." },
    { n: 6, x: 21.22, y: 54.64, name: "Afyonkarahisar Ovası", hint: "İç Batı Anadolu'daki tektonik çöküntü ovası." },
    { n: 7, x: 24.51, y: 21.55, name: "Adapazarı / Düzce Ovası", hint: "Kuzey Anadolu Fay Sistemi (KAF) batı kesimindeki tektonik ova." },
    { n: 8, x: 28.63, y: 20.74, name: "Bolu Ovası", hint: "Kuzey Anadolu Fay Sistemi üzerinde bulunan Batı Karadeniz ovası." },
    { n: 9, x: 55.38, y: 75.85, name: "Amik Ovası", hint: "Hatay'da Doğu Anadolu Fay Sistemi güney ucundaki graben ovası." },
    { n: 10, x: 51.31, y: 21.04, name: "Tosya / Suluova Ovası", hint: "KAF hattı boyunca Orta Karadeniz iç kesiminde yer alan tektonik ova." },
    { n: 11, x: 60.09, y: 26.55, name: "Niksar (Erbaa) Ovası", hint: "Tokat'ta KAF üzerinde yer alan tektonik çöküntü ovası." },
    { n: 12, x: 64.93, y: 48.45, name: "Elâzığ / Malatya Ovası", hint: "Doğu Anadolu Fay Sistemi üzerinde uzanan tektonik ova." },
    { n: 13, x: 73.13, y: 35.69, name: "Erzincan Ovası", hint: "KAF üzerinde yer alan doğu tektonik çöküntü ovası." },
    { n: 14, x: 81.49, y: 45.09, name: "Muş Ovası", hint: "Doğu Anadolu'daki geniş tektonik çöküntü ovası." },
    { n: 15, x: 94.97, y: 31.40, name: "Iğdır Ovası", hint: "Ağrı Dağı kuzeyinde KAF uzantısındaki çöküntü ovası." }
  ]
};

// Modül 9: Ünite Sonu Jeolojik Zaman Eşleştirme ve Kronoloji
const GEO_EVENT_MATCH = [
  { id: "ge1", event: "İlk kıta çekirdeklerinin, atmosferin ve okyanusların oluşumu; alg ve bakterilerin başlaması", answer: "Prekambriyen" },
  { id: "ge2", event: "Pangea kıtasının tek parça olması; taş kömürü yatakları ve İskandinav–Ural–Appalaş Dağları'nın oluşumu", answer: "Paleozoyik" },
  { id: "ge3", event: "Pangea'nın parçalanmaya başlaması, Tethys Denizi'nin oluşumu ve dinozorların yaşaması", answer: "Mezozoyik" },
  { id: "ge4", event: "Alp-Himalaya Orojenezi, Türkiye'de Kuzey Anadolu ve Toros Dağları'nın oluşumu, linyit–petrol–bor yatakları", answer: "Senozoyik (Paleojen-Neojen)" },
  { id: "ge5", event: "İnsanın yaşamaya başlaması, buzul dönemleri ve İstanbul–Çanakkale boğazlarının oluşumu", answer: "Senozoyik (Kuvaterner)" }
];

const GEO_TIME_OPTIONS = [
  "Prekambriyen",
  "Paleozoyik",
  "Mezozoyik",
  "Senozoyik (Paleojen-Neojen)",
  "Senozoyik (Kuvaterner)"
];

const GEO_ERAS_CORRECT = [
  { id: "prekambriyen", name: "Prekambriyen (4,6 milyar – 541 milyon yıl önce)", sub: "Hadeen, Arkeen, Proterozoyik" },
  { id: "paleozoyik", name: "Paleozoyik (541 – 251,9 milyon yıl önce)", sub: "Kambriyen, Ordovisyen, Silüriyen, Devoniyen, Karbonifer, Permiyen" },
  { id: "mezozoyik", name: "Mezozoyik (251,9 – 66 milyon yıl önce)", sub: "Triyas, Jura, Kretase" },
  { id: "senozoyik", name: "Senozoyik (66 milyon yıl önce – Günümüz)", sub: "Paleojen, Neojen, Kuvaterner" }
];
