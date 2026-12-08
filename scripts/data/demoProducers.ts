/**
 * Kurgusal (demo) üretici verisi.
 *
 * KURALLAR
 *  - Tüm kayıtlar kurgusaldır. Gerçek kişi, gerçek marka ve gerçek
 *    fotoğraf kullanılmaz; avatar yerine initials + accentColor kullanılır.
 *  - E-posta adresleri @example.com, telefonlar 0555 000 00 00 (RFC 2606
 *    uyarınca example.com hiçbir zaman gerçek bir adrese ait olamaz).
 *  - Her kayıt veritabanına is_demo = true ile yazılır ve slug'ı "-demo"
 *    ile biter; böylece `npm run clear-demo` ile tek komutta silinebilir.
 *  - accentColor değerleri mevcut arayüz paletinden seçilmiştir.
 *
 * DAĞILIM
 *  - 12 sektör (4 sektörde 4, 8 sektörde 3 kayıt)
 *  - 26 şehir  (14 şehirde 2, 12 şehirde 1 kayıt)
 *  - Ölçek: small 20 · medium 14 · large 6
 */

export type DemoCapacity = "small" | "medium" | "large";

export type DemoProducer = {
    slug: string;
    displayName: string;
    brand: string;
    /** CITIES listesindeki `name` ile birebir aynı olmalı. */
    city: string;
    /** SECTORS listesindeki `name` ile birebir aynı olmalı. */
    sector: string;
    capacity: DemoCapacity;
    shortDescription: string;
    story: string;
    initials: string;
    accentColor: string;
    contactEmail: string;
    specialties: string[];
    interests: string[];
    publishedAt: string;
};

/** Tüm demo kayıtlarda aynı, açıkça sahte telefon numarası. */
export const DEMO_PHONE = "0555 000 00 00";

export const CITIES = [
    { name: "Afyonkarahisar", slug: "afyonkarahisar" },
    { name: "Ankara", slug: "ankara" },
    { name: "Antalya", slug: "antalya" },
    { name: "Balıkesir", slug: "balikesir" },
    { name: "Bursa", slug: "bursa" },
    { name: "Çanakkale", slug: "canakkale" },
    { name: "Denizli", slug: "denizli" },
    { name: "Diyarbakır", slug: "diyarbakir" },
    { name: "Edirne", slug: "edirne" },
    { name: "Eskişehir", slug: "eskisehir" },
    { name: "Gaziantep", slug: "gaziantep" },
    { name: "Hatay", slug: "hatay" },
    { name: "Isparta", slug: "isparta" },
    { name: "İstanbul", slug: "istanbul" },
    { name: "İzmir", slug: "izmir" },
    { name: "Kastamonu", slug: "kastamonu" },
    { name: "Kütahya", slug: "kutahya" },
    { name: "Mardin", slug: "mardin" },
    { name: "Muğla", slug: "mugla" },
    { name: "Nevşehir", slug: "nevsehir" },
    { name: "Ordu", slug: "ordu" },
    { name: "Rize", slug: "rize" },
    { name: "Sivas", slug: "sivas" },
    { name: "Şanlıurfa", slug: "sanliurfa" },
    { name: "Trabzon", slug: "trabzon" },
    { name: "Van", slug: "van" },
];

export const SECTORS = [
    { name: "Gıda & Tarım", slug: "gida-tarim" },
    { name: "Kurutulmuş Gıda", slug: "kurutulmus-gida" },
    { name: "Tekstil & Dokuma", slug: "tekstil-dokuma" },
    { name: "Örgü & El İşi", slug: "orgu-el-isi" },
    { name: "Seramik", slug: "seramik" },
    { name: "Takı & Aksesuar", slug: "taki-aksesuar" },
    { name: "Doğal Kozmetik & Sabun", slug: "dogal-kozmetik-sabun" },
    { name: "Ahşap & Oyma", slug: "ahsap-oyma" },
    { name: "Cam & Mozaik", slug: "cam-mozaik" },
    { name: "Deri & Keçe", slug: "deri-kece" },
    { name: "Kâğıt & Ciltleme", slug: "kagit-ciltleme" },
    { name: "Dijital Tasarım & İllüstrasyon", slug: "dijital-tasarim-illustrasyon" },
];

export const DEMO_PRODUCERS: DemoProducer[] = [
    // --- Seramik -----------------------------------------------------
    {
        slug: "kutahya-toprak-izi-atolyesi-demo",
        displayName: "Zerrin Akgün",
        brand: "Toprak İzi Atölyesi",
        city: "Kütahya",
        sector: "Seramik",
        capacity: "small",
        shortDescription:
            "Geleneksel motifleri sade formlarla yeniden yorumlayan küçük ölçekli seramik atölyesi.",
        story:
            "Zerrin, çini boyama kurslarında başladığı yolculuğunu evinin bir odasına kurduğu küçük çark ve fırınla sürdürüyor. Sipariş üzerine servis takımları ve dekoratif tabaklar üretiyor; motifleri kendi çizip tek tek elde boyuyor. Üretim hacmini büyütmek yerine farklı şehirlerdeki tasarımcılarla ortak koleksiyonlar geliştirmeyi hedefliyor.",
        initials: "ZA",
        accentColor: "#C77C9B",
        contactEmail: "toprak-izi.demo@example.com",
        specialties: [
            "El boyama çini motifleri",
            "Sırlı servis takımları",
            "Sipariş üzerine özel üretim",
        ],
        interests: ["Ortak koleksiyon geliştirme", "Butik satış noktalarıyla çalışma"],
        publishedAt: "2026-03-14",
    },
    {
        slug: "izmir-mavi-firin-seramik-demo",
        displayName: "Elif Tanrıkulu",
        brand: "Mavi Fırın Seramik",
        city: "İzmir",
        sector: "Seramik",
        capacity: "small",
        shortDescription:
            "Mat sırlar ve sade formlarla günlük kullanıma yönelik seramik üreten tek kişilik atölye.",
        story:
            "Elif, grafik tasarım işini bıraktıktan sonra seramiğe geçti ve küçük bir atölyede kendi sır denemelerini yapmaya başladı. Bugün ağırlıklı olarak kahve fincanı, kâse ve saksı üretiyor; her serinin sır reçetesini not defterinde tutuyor. Kendi öğrendiklerini aktarabileceği atölye çalışmaları düzenlemek ve başka üreticilerle sır bilgisi paylaşmak istiyor.",
        initials: "ET",
        accentColor: "#D8A1C0",
        contactEmail: "mavi-firin.demo@example.com",
        specialties: ["Mat sır denemeleri", "Günlük kullanım seramiği", "Küçük seri üretim"],
        interests: ["Atölye eğitimi verme", "Sır ve pişirim bilgisi paylaşımı"],
        publishedAt: "2026-01-22",
    },
    {
        slug: "eskisehir-kil-ve-kalem-demo",
        displayName: "Nazlı Ardıç",
        brand: "Kil ve Kalem",
        city: "Eskişehir",
        sector: "Seramik",
        capacity: "medium",
        shortDescription:
            "Lületaşı geleneğinden ilham alan desenleri seramik yüzeylere taşıyan altı kişilik atölye.",
        story:
            "Nazlı, üniversitede seramik bölümünü bitirdikten sonra beş kişiyle birlikte küçük bir üretim atölyesi kurdu. Atölye hem kendi koleksiyonunu üretiyor hem de tasarımcılara fason üretim yapıyor. Hedefleri üretim kapasitesini korurken kendi markalarının tanınırlığını artırmak ve sergi alanı olan bir dükkâna taşınmak.",
        initials: "NA",
        accentColor: "#C77C9B",
        contactEmail: "kil-ve-kalem.demo@example.com",
        specialties: ["Yüzey deseni tasarımı", "Fason seramik üretimi", "Sergi ve stand kurulumu"],
        interests: ["Tasarımcılarla fason iş birliği", "Ortak sergi düzenleme"],
        publishedAt: "2026-02-05",
    },
    {
        slug: "canakkale-comlek-ocagi-demo",
        displayName: "Cemile Bilge",
        brand: "Çömlek Ocağı",
        city: "Çanakkale",
        sector: "Seramik",
        capacity: "medium",
        shortDescription:
            "Yerel kil kullanarak odun fırınında pişirilen çömlek ve testi üreten aile atölyesi.",
        story:
            "Cemile, köyünde kuşaklardır sürdürülen çömlek üretimini kendi atölyesinde devam ettiriyor ve yanında dört kadın çalışıyor. Odun fırınında pişirilen testi, güveç ve saksı üretiyorlar; üretimin tamamı yerel kilden. Cemile geleneksel formları koruyarak şehirli alıcıya ulaşacak yeni bir ürün hattı geliştirmek istiyor.",
        initials: "CB",
        accentColor: "#EFC6B5",
        contactEmail: "comlek-ocagi.demo@example.com",
        specialties: ["Odun fırını pişirimi", "Yerel kil hazırlama", "Geleneksel testi ve güveç"],
        interests: ["Yeni ürün hattı geliştirme", "Şehirli satış kanalları"],
        publishedAt: "2026-04-18",
    },

    // --- Doğal Kozmetik & Sabun --------------------------------------
    {
        slug: "isparta-gul-dalinda-uretim-kooperatifi-demo",
        displayName: "Hatice Sarıgül",
        brand: "Gül Dalında Üretim Kooperatifi",
        city: "Isparta",
        sector: "Doğal Kozmetik & Sabun",
        capacity: "medium",
        shortDescription:
            "Yerel gül ve lavanta hasadından soğuk işlem sabun ve bitkisel yağ üreten 14 kadınlı kooperatif.",
        story:
            "Hatice, köyündeki gül hasadında çalışan kadınlarla birlikte küçük bir üretim birimi kurdu. Bugün 14 üyeli kooperatif soğuk işlem sabun, gül suyu ve lavanta yağı üretiyor; etiket ve ambalaj tasarımını dışarıdan destekle çözüyor. Hedefleri ihracata uygun sertifikasyon süreçlerini tamamlamak ve başka şehirlerdeki kooperatiflerle ortak lojistik kurmak.",
        initials: "HS",
        accentColor: "#72B8AC",
        contactEmail: "gul-dalinda.demo@example.com",
        specialties: [
            "Soğuk işlem sabun üretimi",
            "Bitkisel yağ ve gül suyu",
            "Kooperatif ölçekli üretim planlama",
        ],
        interests: [
            "Ortak ambalaj ve marka çalışması",
            "Şehirler arası ortak lojistik",
        ],
        publishedAt: "2026-02-08",
    },
    {
        slug: "isparta-lavanta-rafi-demo",
        displayName: "Bahar Özkaya",
        brand: "Lavanta Rafı",
        city: "Isparta",
        sector: "Doğal Kozmetik & Sabun",
        capacity: "small",
        shortDescription:
            "Küçük partiler hâlinde kuru lavanta, oda kokusu ve bitkisel merhem hazırlayan ev atölyesi.",
        story:
            "Bahar, kendi bahçesinde yetiştirdiği lavantayı kurutup küçük partiler hâlinde satmaya başladı. Zamanla ürün yelpazesini oda kokusu, keseler ve bitkisel merhemlerle genişletti; tüm etiketleri elde yazıyor. Üretimi tek başına sürdürdüğü için paketleme ve kargo süreçlerinde iş birliği arıyor.",
        initials: "BÖ",
        accentColor: "#E6A7C4",
        contactEmail: "lavanta-rafi.demo@example.com",
        specialties: ["Lavanta kurutma", "Bitkisel merhem hazırlama", "El yazısı etiketleme"],
        interests: ["Ortak paketleme ve kargo", "Hediyelik set iş birliği"],
        publishedAt: "2026-05-02",
    },
    {
        slug: "antalya-sabun-tezgahi-demo",
        displayName: "Esra Dağlı",
        brand: "Sabun Tezgâhı",
        city: "Antalya",
        sector: "Doğal Kozmetik & Sabun",
        capacity: "small",
        shortDescription:
            "Zeytinyağı bazlı sabunları kalıpsız, elde kesme yöntemiyle üreten butik atölye.",
        story:
            "Esra, cilt hassasiyeti nedeniyle kendi sabununu yapmaya başladı ve iki yıl sonra bunu küçük bir işe dönüştürdü. Zeytinyağı ve defne bazlı sabunları elde kesiyor, hiçbir ürününde sentetik koku kullanmıyor. Pazar tezgâhından çıkıp düzenli satış kanalı kurmak için ambalaj ve içerik etiketi konusunda destek arıyor.",
        initials: "ED",
        accentColor: "#72B8AC",
        contactEmail: "sabun-tezgahi.demo@example.com",
        specialties: ["Zeytinyağı sabunu", "Elde kesme yöntemi", "Katkısız içerik"],
        interests: ["Ambalaj ve etiket tasarımı", "Düzenli satış kanalı kurma"],
        publishedAt: "2026-03-29",
    },
    {
        slug: "kutahya-cicek-suyu-uretim-demo",
        displayName: "Perihan Oğuz",
        brand: "Çiçek Suyu Üretim",
        city: "Kütahya",
        sector: "Doğal Kozmetik & Sabun",
        capacity: "large",
        shortDescription:
            "Damıtma tesisiyle çiçek suyu ve bitkisel tonik üreten, 30 kişinin çalıştığı üretim birimi.",
        story:
            "Perihan, aile işletmesini devraldıktan sonra üretimi damıtma odaklı yeniden kurdu ve kadın istihdamını önceliğe aldı. Bugün 30 kişilik ekiple çiçek suyu, tonik ve hidrosol üretip yurt içi markalara tedarik ediyorlar. Büyüyen kapasiteyi küçük üreticilerle paylaşmak, onlara fason damıtma hizmeti vermek istiyor.",
        initials: "PO",
        accentColor: "#72B8AC",
        contactEmail: "cicek-suyu.demo@example.com",
        specialties: ["Damıtma ve hidrosol", "Fason üretim kapasitesi", "Tedarik zinciri yönetimi"],
        interests: ["Küçük üreticilere fason damıtma", "Ortak hammadde alımı"],
        publishedAt: "2026-01-09",
    },

    // --- Gıda & Tarım ------------------------------------------------
    {
        slug: "gaziantep-bereket-sofrasi-demo",
        displayName: "Nurcan Özdemir",
        brand: "Bereket Sofrası",
        city: "Gaziantep",
        sector: "Gıda & Tarım",
        capacity: "medium",
        shortDescription:
            "Yöresel tarhana, salça ve bulgur üretimini sekiz kadınla birlikte sürdüren üretim evi.",
        story:
            "Nurcan, mahalledeki kadınlarla birlikte mevsiminde tarhana ve salça üretip tanıdıklara satmaya başladı. Talep artınca küçük bir üretim evi kiraladılar ve gıda üretim izinlerini tamamladılar. Şimdi hedefleri ürünleri yıl boyu satılabilir hâle getirmek ve şehir dışına düzenli gönderi yapmak.",
        initials: "NÖ",
        accentColor: "#EFC6B5",
        contactEmail: "bereket-sofrasi.demo@example.com",
        specialties: ["Yöresel tarhana", "Ev usulü salça", "Gıda üretim izni süreçleri"],
        interests: ["Şehir dışına düzenli gönderi", "Ortak depolama çözümü"],
        publishedAt: "2026-02-26",
    },
    {
        slug: "mugla-zeytin-deresi-uretim-demo",
        displayName: "Sultan Güvenç",
        brand: "Zeytin Deresi Üretim",
        city: "Muğla",
        sector: "Gıda & Tarım",
        capacity: "medium",
        shortDescription:
            "Kendi bahçesinden soğuk sıkım zeytinyağı ve salamura zeytin üreten aile işletmesi.",
        story:
            "Sultan, babasından kalan zeytinliği işletirken hasadı kendi imkânlarıyla soğuk sıkım yağa dönüştürmeye karar verdi. Bugün hem yağ hem salamura zeytin üretiyor, şişeleme ve etiketlemeyi kendi deposunda yapıyor. Asit oranı raporlarını her hasatta yenileyerek alıcıya şeffaf bilgi vermeyi önemsiyor.",
        initials: "SG",
        accentColor: "#72B8AC",
        contactEmail: "zeytin-deresi.demo@example.com",
        specialties: ["Soğuk sıkım zeytinyağı", "Salamura zeytin", "Hasat ve şişeleme planlama"],
        interests: ["Ortak sevkiyat", "Restoran ve kafe tedariki"],
        publishedAt: "2026-04-03",
    },
    {
        slug: "bursa-koy-receli-uretim-demo",
        displayName: "Semra Aksoy",
        brand: "Köy Reçeli Üretim",
        city: "Bursa",
        sector: "Gıda & Tarım",
        capacity: "large",
        shortDescription:
            "Mevsim meyvelerinden reçel ve meyve püresi üreten, 25 kişilik ekibi olan tesis.",
        story:
            "Semra, küçük bir mutfakta başladığı reçel üretimini on yılda 25 kişilik bir tesise dönüştürdü. Üretimin tamamı mevsim meyvesiyle yapılıyor ve her partinin kayıtları tutuluyor. Semra kapasitesinin bir bölümünü küçük markaların fason üretimine ayırmak ve genç üreticilere danışmanlık yapmak istiyor.",
        initials: "SA",
        accentColor: "#AD477A",
        contactEmail: "koy-receli.demo@example.com",
        specialties: ["Reçel ve meyve püresi", "Parti takip kayıtları", "Fason gıda üretimi"],
        interests: ["Küçük markalara fason üretim", "Genç üreticilere danışmanlık"],
        publishedAt: "2026-01-15",
    },
    {
        slug: "ordu-tarla-payi-kooperatifi-demo",
        displayName: "Saliha Budak",
        brand: "Tarla Payı Kooperatifi",
        city: "Ordu",
        sector: "Gıda & Tarım",
        capacity: "large",
        shortDescription:
            "Fındık ve fındık ezmesi üretiminde 40 üyesi olan kadın üretici kooperatifi.",
        story:
            "Saliha, bölgedeki kadın üreticileri bir araya getirerek fındığı ham satmak yerine işleyip satan bir kooperatif kurdu. Kooperatif bugün 40 üyeyle fındık ezmesi ve kavrulmuş fındık üretiyor, satışı kendi kanallarından yapıyor. Öncelikleri üyelerin gelirini düzenli hâle getirmek ve paketleme kapasitesini artırmak.",
        initials: "SB",
        accentColor: "#EFC6B5",
        contactEmail: "tarla-payi.demo@example.com",
        specialties: ["Fındık işleme", "Kooperatif yönetimi", "Doğrudan satış kanalları"],
        interests: ["Ortak paketleme yatırımı", "Diğer kooperatiflerle deneyim paylaşımı"],
        publishedAt: "2026-02-19",
    },

    // --- Tekstil & Dokuma --------------------------------------------
    {
        slug: "denizli-ipek-tezgah-demo",
        displayName: "Sevgi Erkan",
        brand: "İpek Tezgâh",
        city: "Denizli",
        sector: "Tekstil & Dokuma",
        capacity: "large",
        shortDescription:
            "El tezgâhı ve makine dokumayı birlikte kullanan, 35 kişilik ev tekstili üreticisi.",
        story:
            "Sevgi, uzun yıllar tekstil fabrikasında çalıştıktan sonra kendi atölyesini kurdu ve işe altı tezgâhla başladı. Bugün 35 kişiyle havlu, peştemal ve masa örtüsü üretiyor; el tezgâhı serilerini ayrı bir koleksiyon olarak sürdürüyor. Tasarımcılarla çalışarak el dokuması serilerini daha geniş kitleye ulaştırmayı planlıyor.",
        initials: "SE",
        accentColor: "#AD477A",
        contactEmail: "ipek-tezgah.demo@example.com",
        specialties: ["El tezgâhı dokuma", "Peştemal ve havlu", "Seri üretim planlama"],
        interests: ["Tasarımcılarla koleksiyon geliştirme", "Yurt dışı fuar katılımı"],
        publishedAt: "2026-01-28",
    },
    {
        slug: "hatay-kok-boya-atolyesi-demo",
        displayName: "Yasemin Korkut",
        brand: "Kök Boya Atölyesi",
        city: "Hatay",
        sector: "Tekstil & Dokuma",
        capacity: "medium",
        shortDescription:
            "Bitkisel kök boyalarla iplik boyayıp el dokuması kilim üreten yedi kişilik atölye.",
        story:
            "Yasemin, kaybolmakta olan kök boya tariflerini yaşlı dokumacılardan kayda geçirerek öğrendi. Atölyesinde ceviz kabuğu, kökboya ve nar kabuğuyla iplik boyuyor, ardından el tezgâhında kilim dokuyorlar. Yasemin bu bilgiyi yazılı bir arşive dönüştürmek ve genç dokumacılara aktarmak istiyor.",
        initials: "YK",
        accentColor: "#E7A99E",
        contactEmail: "kok-boya.demo@example.com",
        specialties: ["Bitkisel kök boya", "El dokuması kilim", "Doğal boya arşivi"],
        interests: ["Eğitim ve bilgi aktarımı", "Ortak sergi ve arşiv projesi"],
        publishedAt: "2026-03-07",
    },
    {
        slug: "gaziantep-dokuma-avlu-demo",
        displayName: "Serpil Yalçın",
        brand: "Dokuma Avlu",
        city: "Gaziantep",
        sector: "Tekstil & Dokuma",
        capacity: "large",
        shortDescription:
            "Kutnu dokumayı çağdaş ürünlere uyarlayan, 28 kişinin çalıştığı dokuma işletmesi.",
        story:
            "Serpil, bölgenin kutnu dokuma geleneğini yalnızca kumaş olarak değil çanta ve ceket gibi ürünlerde de kullanmaya başladı. İşletme bugün 28 kişiyle çalışıyor ve üretimin bir bölümünü butik markalara tedarik ediyor. Serpil üretimi büyütmek yerine ürün çeşitliliğini artırmayı ve tasarım ortaklıkları kurmayı hedefliyor.",
        initials: "SY",
        accentColor: "#B9759A",
        contactEmail: "dokuma-avlu.demo@example.com",
        specialties: ["Kutnu dokuma", "Kumaştan ürün geliştirme", "Butik markalara tedarik"],
        interests: ["Tasarım ortaklıkları", "Ürün çeşitliliği geliştirme"],
        publishedAt: "2026-02-12",
    },
    {
        slug: "hatay-keten-perde-atolyesi-demo",
        displayName: "Nilgün Sertkaya",
        brand: "Keten Perde Atölyesi",
        city: "Hatay",
        sector: "Tekstil & Dokuma",
        capacity: "small",
        shortDescription:
            "Ölçüye göre keten perde ve masa tekstili diken iki kişilik terzi atölyesi.",
        story:
            "Nilgün, mahalle terziliğinden başlayıp ev tekstiline yöneldi ve kız kardeşiyle birlikte küçük bir atölye açtı. Ağırlıklı olarak keten ve pamuk kullanarak ölçüye göre perde, runner ve yastık kılıfı dikiyorlar. İç mimarlarla çalışarak düzenli iş akışı kurmak en büyük hedefleri.",
        initials: "NS",
        accentColor: "#E7A99E",
        contactEmail: "keten-perde.demo@example.com",
        specialties: ["Ölçüye göre perde", "Keten masa tekstili", "Numune dikimi"],
        interests: ["İç mimarlarla çalışma", "Ortak numune kataloğu"],
        publishedAt: "2026-05-11",
    },

    // --- Kurutulmuş Gıda ---------------------------------------------
    {
        slug: "canakkale-dag-kokusu-kurutma-evi-demo",
        displayName: "Gülbahar Yüce",
        brand: "Dağ Kokusu Kurutma Evi",
        city: "Çanakkale",
        sector: "Kurutulmuş Gıda",
        capacity: "small",
        shortDescription:
            "Güneşte kurutma yöntemiyle domates, biber ve bitki çayı hazırlayan ev üretimi.",
        story:
            "Gülbahar, bahçesinde fazla gelen ürünleri kurutarak saklamaya başladı ve zamanla bunu küçük bir gelir kaynağına çevirdi. Kurutma işini tamamen güneşte, katkı kullanmadan yapıyor ve her ürünü ayrı ayrı etiketliyor. Kış aylarında üretimin durmaması için kapalı kurutma alanı kurmak istiyor.",
        initials: "GY",
        accentColor: "#CDA9B9",
        contactEmail: "dag-kokusu.demo@example.com",
        specialties: ["Güneşte kurutma", "Bitki çayı harmanlama", "Katkısız saklama"],
        interests: ["Kapalı kurutma alanı kurma", "Ortak satış standı"],
        publishedAt: "2026-04-25",
    },
    {
        slug: "sanliurfa-harman-kurusu-demo",
        displayName: "Emine Bozkurt",
        brand: "Harman Kurusu",
        city: "Şanlıurfa",
        sector: "Kurutulmuş Gıda",
        capacity: "medium",
        shortDescription:
            "Kurutulmuş patlıcan, biber ve isot üretimini on kadınla birlikte yapan üretim birimi.",
        story:
            "Emine, bölgede yaygın olan kurutma işini düzenli bir üretime dönüştürmek için komşularıyla ortak bir birim kurdu. Bugün on kadın birlikte kurutmalık dolma biberi, patlıcan ve isot hazırlıyor. Hijyen koşullarını belgelemek ve ürünleri marka kimliğiyle satmak önümüzdeki hedefleri.",
        initials: "EB",
        accentColor: "#EFC6B5",
        contactEmail: "harman-kurusu.demo@example.com",
        specialties: ["Kurutmalık sebze", "İsot hazırlama", "Toplu üretim organizasyonu"],
        interests: ["Marka kimliği oluşturma", "Belgelendirme desteği"],
        publishedAt: "2026-03-20",
    },
    {
        slug: "nevsehir-kayisi-bahcesi-kurutma-demo",
        displayName: "Fatma Güneş",
        brand: "Kayısı Bahçesi Kurutma",
        city: "Nevşehir",
        sector: "Kurutulmuş Gıda",
        capacity: "large",
        shortDescription:
            "Kükürtsüz kuru meyve üretiminde 22 kişinin çalıştığı kurutma ve paketleme tesisi.",
        story:
            "Fatma, aileden gelen kurutma işini kükürtsüz üretime geçirerek farklılaştırdı ve bir paketleme hattı kurdu. Tesis bugün 22 kişiyle kuru kayısı, dut ve elma üretip yurt içi marketlere veriyor. Fatma küçük üreticilerin ürünlerini de aynı hatta paketleyerek onlara pazar açmayı düşünüyor.",
        initials: "FG",
        accentColor: "#EFC6B5",
        contactEmail: "kayisi-bahcesi.demo@example.com",
        specialties: ["Kükürtsüz kurutma", "Paketleme hattı", "Market tedariki"],
        interests: ["Küçük üreticilere paketleme hizmeti", "Ortak pazarlama"],
        publishedAt: "2026-01-31",
    },

    // --- Takı & Aksesuar ---------------------------------------------
    {
        slug: "mardin-gumus-dizi-taki-demo",
        displayName: "Şermin Balcı",
        brand: "Gümüş Dizi Takı",
        city: "Mardin",
        sector: "Takı & Aksesuar",
        capacity: "small",
        shortDescription:
            "Telkâri tekniğiyle gümüş küpe ve kolye üreten tek kişilik takı atölyesi.",
        story:
            "Şermin, telkâri ustalarının yanında çırak olarak başladı ve yedi yıl sonra kendi tezgâhını kurdu. Her parçayı tek tek elde örüyor, bir küpe çifti bazen iki gün sürüyor. Üretim hızını artırmak yerine tasarım çeşitliliğini büyütmek ve sergi fırsatları bulmak istiyor.",
        initials: "ŞB",
        accentColor: "#B9759A",
        contactEmail: "gumus-dizi.demo@example.com",
        specialties: ["Telkâri tekniği", "Gümüş kolye ve küpe", "Tek parça üretim"],
        interests: ["Sergi ve fuar katılımı", "Tasarım çeşitliliği geliştirme"],
        publishedAt: "2026-02-02",
    },
    {
        slug: "mardin-telkari-dugum-demo",
        displayName: "Melek Doğru",
        brand: "Telkâri Düğüm",
        city: "Mardin",
        sector: "Takı & Aksesuar",
        capacity: "small",
        shortDescription:
            "Gümüş telkâriyi makrome düğümlerle birleştiren deneysel takı atölyesi.",
        story:
            "Melek, geleneksel telkâri parçalarını ip ve düğüm teknikleriyle birleştirerek daha hafif takılar yapmaya başladı. Bu birleşim sayesinde hem fiyatı erişilebilir hem tasarımı farklı ürünler çıkıyor. Melek birlikte koleksiyon geliştirebileceği metal ve tekstil üreticileri arıyor.",
        initials: "MD",
        accentColor: "#AD477A",
        contactEmail: "telkari-dugum.demo@example.com",
        specialties: ["Telkâri ve makrome", "Hafif takı tasarımı", "Erişilebilir fiyatlama"],
        interests: ["Metal üreticileriyle ortak koleksiyon", "Tekstil üreticileriyle deneme"],
        publishedAt: "2026-05-23",
    },
    {
        slug: "eskisehir-boncuk-sira-taki-demo",
        displayName: "Sibel Üner",
        brand: "Boncuk Sıra Takı",
        city: "Eskişehir",
        sector: "Takı & Aksesuar",
        capacity: "small",
        shortDescription:
            "Cam boncuk ve doğal taş dizerek bileklik ve gözlük zinciri üreten ev atölyesi.",
        story:
            "Sibel, hobi olarak başladığı boncuk dizme işini internet üzerinden satışa açtı ve siparişler artınca üretimi düzenli hâle getirdi. Cam boncuk, doğal taş ve pirinç aksesuar kullanıyor; her ürün için ayrı renk kartı hazırlıyor. Üretim kapasitesi sınırlı olduğu için toptan talepleri karşılayabilmek adına birlikte çalışacağı üreticiler arıyor.",
        initials: "SÜ",
        accentColor: "#D8A1C0",
        contactEmail: "boncuk-sira.demo@example.com",
        specialties: ["Cam boncuk dizimi", "Doğal taş seçimi", "Renk kartı hazırlama"],
        interests: ["Toptan siparişler için ortak üretim", "Online satış deneyimi paylaşımı"],
        publishedAt: "2026-04-09",
    },

    // --- Ahşap & Oyma ------------------------------------------------
    {
        slug: "kastamonu-ceviz-dali-ahsap-demo",
        displayName: "Dilek Aydoğan",
        brand: "Ceviz Dalı Ahşap",
        city: "Kastamonu",
        sector: "Ahşap & Oyma",
        capacity: "small",
        shortDescription:
            "Ceviz ve kayın ağacından mutfak gereçleri oyan küçük ahşap atölyesi.",
        story:
            "Dilek, marangoz olan babasının atölyesinde büyüdü ve mobilya yerine küçük mutfak gereçlerine yöneldi. Kesme tahtası, kaşık ve kâse üretiyor; tamamını zeytinyağı ve balmumuyla bitiriyor. Atölyeyi büyütmek yerine ürünlerini daha fazla butik dükkâna ulaştırmayı hedefliyor.",
        initials: "DA",
        accentColor: "#EFC6B5",
        contactEmail: "ceviz-dali.demo@example.com",
        specialties: ["Ahşap oyma", "Mutfak gereçleri", "Doğal yüzey bitirme"],
        interests: ["Butik dükkânlara ulaşma", "Ortak hediyelik set hazırlama"],
        publishedAt: "2026-03-02",
    },
    {
        slug: "bursa-ahsap-kasik-evi-demo",
        displayName: "Zeynep Üstün",
        brand: "Ahşap Kaşık Evi",
        city: "Bursa",
        sector: "Ahşap & Oyma",
        capacity: "small",
        shortDescription:
            "Atık ahşabı yeniden kullanarak servis tabağı ve kaşık üreten atölye.",
        story:
            "Zeynep, mobilya atölyelerinden çıkan atık ahşap parçalarını toplayıp küçük ürünlere dönüştürmeye başladı. Bugün servis tabağı, kaşık ve kesme tahtası üretiyor; her ürünün hangi atölyeden geldiğini not ediyor. Hedefi atık ahşap tedarikini düzenli bir sisteme bağlamak.",
        initials: "ZÜ",
        accentColor: "#CDA9B9",
        contactEmail: "ahsap-kasik.demo@example.com",
        specialties: ["Atık ahşap dönüşümü", "Servis tabağı üretimi", "Malzeme izlenebilirliği"],
        interests: ["Düzenli atık ahşap tedariki", "Sürdürülebilirlik odaklı iş birlikleri"],
        publishedAt: "2026-05-16",
    },
    {
        slug: "mugla-zeytin-agaci-oyma-demo",
        displayName: "Havva Erdem",
        brand: "Zeytin Ağacı Oyma",
        city: "Muğla",
        sector: "Ahşap & Oyma",
        capacity: "small",
        shortDescription:
            "Budama sonrası kalan zeytin ağacı dallarından havan ve kâse oyan atölye.",
        story:
            "Havva, bölgedeki zeytin bahçelerinde budamadan sonra yakılan dalları görünce bunları ürüne dönüştürmeyi denedi. Zeytin ağacının sert dokusunu havan, kâse ve tuzluk üretiminde kullanıyor. Üretimi mevsime bağlı olduğu için yıl boyu düzenli çalışabilmek adına ortak depolama arıyor.",
        initials: "HE",
        accentColor: "#CDA9B9",
        contactEmail: "zeytin-agaci.demo@example.com",
        specialties: ["Zeytin ağacı oyma", "Havan ve kâse", "Mevsimsel üretim planlama"],
        interests: ["Ortak depolama alanı", "Zeytinyağı üreticileriyle hediyelik set"],
        publishedAt: "2026-04-14",
    },

    // --- Cam & Mozaik ------------------------------------------------
    {
        slug: "antalya-camalti-mozaik-demo",
        displayName: "Meryem Çetin",
        brand: "Camaltı Mozaik",
        city: "Antalya",
        sector: "Cam & Mozaik",
        capacity: "small",
        shortDescription:
            "Kırık cam parçalarından mozaik ayna ve lamba üreten tek kişilik atölye.",
        story:
            "Meryem, cam atölyelerinden çıkan kırık parçaları toplayarak mozaik çalışmaya başladı. Bugün ayna çerçevesi, lamba ve tabak üretiyor; her işin deseni önce kâğıda çiziliyor. Daha büyük ölçekli duvar işleri yapabilmek için mimarlarla tanışmak istiyor.",
        initials: "MÇ",
        accentColor: "#72B8AC",
        contactEmail: "camalti-mozaik.demo@example.com",
        specialties: ["Cam mozaik", "Ayna ve lamba üretimi", "Desen çizimi"],
        interests: ["Mimarlarla duvar işleri", "Ortak atölye alanı"],
        publishedAt: "2026-02-23",
    },
    {
        slug: "izmir-vitray-pencere-atolyesi-demo",
        displayName: "Hülya Peker",
        brand: "Vitray Pencere Atölyesi",
        city: "İzmir",
        sector: "Cam & Mozaik",
        capacity: "medium",
        shortDescription:
            "Tarihî yapılara vitray onarımı ve yeni vitray üretimi yapan beş kişilik atölye.",
        story:
            "Hülya, restorasyon projelerinde vitray onarımı yaparak başladı ve zamanla kendi atölyesini kurdu. Beş kişilik ekip hem onarım hem yeni üretim yapıyor; kurşun çubuk tekniğini koruyorlar. Hülya mesleğin sürmesi için düzenli çırak yetiştirme programı kurmak istiyor.",
        initials: "HP",
        accentColor: "#72B8AC",
        contactEmail: "vitray-pencere.demo@example.com",
        specialties: ["Vitray onarımı", "Kurşun çubuk tekniği", "Restorasyon projeleri"],
        interests: ["Çırak yetiştirme programı", "Restorasyon firmalarıyla çalışma"],
        publishedAt: "2026-01-19",
    },
    {
        slug: "diyarbakir-mozaik-avlu-demo",
        displayName: "Derya Toprak",
        brand: "Mozaik Avlu",
        city: "Diyarbakır",
        sector: "Cam & Mozaik",
        capacity: "medium",
        shortDescription:
            "Bazalt ve cam karışımıyla zemin ve duvar mozaiği üreten altı kişilik atölye.",
        story:
            "Derya, şehrin bazalt taşı geleneğini cam mozaikle birleştiren bir teknik geliştirdi ve küçük bir atölye kurdu. Bugün altı kişiyle kafe ve otel projelerine zemin ve duvar mozaiği üretiyorlar. Derya tekniğin anlatıldığı bir uygulama kılavuzu hazırlamak ve başka şehirlerde uygulayıcı bulmak istiyor.",
        initials: "DT",
        accentColor: "#72B8AC",
        contactEmail: "mozaik-avlu.demo@example.com",
        specialties: ["Bazalt ve cam mozaik", "Zemin uygulaması", "Proje bazlı üretim"],
        interests: ["Uygulama kılavuzu hazırlama", "Başka şehirlerde uygulayıcı ağı"],
        publishedAt: "2026-03-26",
    },

    // --- Deri & Keçe -------------------------------------------------
    {
        slug: "afyonkarahisar-kece-izi-demo",
        displayName: "Fadime Uzun",
        brand: "Keçe İzi",
        city: "Afyonkarahisar",
        sector: "Deri & Keçe",
        capacity: "medium",
        shortDescription:
            "Yerel yünden keçe çanta, terlik ve halı üreten yedi kişilik atölye.",
        story:
            "Fadime, keçe yapımını annesinden öğrendi ve köydeki kadınlarla birlikte bir atölye kurdu. Yün tamamen yerel çobanlardan alınıyor, yıkama ve tepme işlemleri atölyede yapılıyor. Fadime üretimi sürdürebilmek için yün tedarikini sözleşmeli hâle getirmek istiyor.",
        initials: "FU",
        accentColor: "#CDA9B9",
        contactEmail: "kece-izi.demo@example.com",
        specialties: ["Keçe tepme", "Yerel yün işleme", "Çanta ve terlik üretimi"],
        interests: ["Sözleşmeli yün tedariki", "Tasarımcılarla ürün geliştirme"],
        publishedAt: "2026-02-16",
    },
    {
        slug: "denizli-deri-ve-dikis-demo",
        displayName: "Rabia Söylemez",
        brand: "Deri ve Dikiş",
        city: "Denizli",
        sector: "Deri & Keçe",
        capacity: "medium",
        shortDescription:
            "Bitkisel tabaklanmış deriden çanta ve cüzdan diken sekiz kişilik atölye.",
        story:
            "Rabia, deri atölyesinde kalfalık yaptıktan sonra kendi işini kurdu ve yalnızca bitkisel tabaklanmış deri kullanmaya karar verdi. Bugün sekiz kişiyle çanta, cüzdan ve kemer üretiyor; dikişlerin tamamı el dikişi. Küçük markalara fason üretim yaparak kapasitesini değerlendirmeyi planlıyor.",
        initials: "RS",
        accentColor: "#E7A99E",
        contactEmail: "deri-ve-dikis.demo@example.com",
        specialties: ["El dikişi deri", "Bitkisel tabaklama seçimi", "Kalıp hazırlama"],
        interests: ["Küçük markalara fason üretim", "Kalıp ve numune paylaşımı"],
        publishedAt: "2026-04-30",
    },
    {
        slug: "sivas-kece-oyuncak-atolyesi-demo",
        displayName: "Ayla Çamlıca",
        brand: "Keçe Oyuncak Atölyesi",
        city: "Sivas",
        sector: "Deri & Keçe",
        capacity: "small",
        shortDescription:
            "Boyasız yünden bebek oyuncakları ve duvar süsleri üreten ev atölyesi.",
        story:
            "Ayla, kendi çocuğu için yaptığı keçe oyuncakların ilgi görmesiyle küçük bir üretime başladı. Boyasız yün kullanıyor ve her oyuncağın içine kullanılan malzemelerin listesini koyuyor. Anaokulları ve oyuncak kütüphaneleriyle çalışarak üretimi düzenli hâle getirmeyi umuyor.",
        initials: "AÇ",
        accentColor: "#E6A7C4",
        contactEmail: "kece-oyuncak.demo@example.com",
        specialties: ["Boyasız yün keçe", "Çocuk güvenliğine uygun üretim", "Duvar süsü tasarımı"],
        interests: ["Anaokullarıyla çalışma", "Ortak hediye kutusu projesi"],
        publishedAt: "2026-05-28",
    },

    // --- Kâğıt & Ciltleme --------------------------------------------
    {
        slug: "istanbul-dikisli-sayfa-ciltevi-demo",
        displayName: "Aynur Demirtaş",
        brand: "Dikişli Sayfa Ciltevi",
        city: "İstanbul",
        sector: "Kâğıt & Ciltleme",
        capacity: "small",
        shortDescription:
            "El dikişi defter ve kitap onarımı yapan iki kişilik ciltleme atölyesi.",
        story:
            "Aynur, kütüphane arşivinde çalışırken kitap onarımını öğrendi ve emekli olduktan sonra küçük bir cilthane açtı. Bir asistanla birlikte el dikişi defter üretiyor ve eski kitapların onarımını yapıyor. Üniversitelerle çalışarak arşiv onarımı konusunda düzenli iş almak istiyor.",
        initials: "AD",
        accentColor: "#C47A9F",
        contactEmail: "dikisli-sayfa.demo@example.com",
        specialties: ["El dikişi ciltleme", "Kitap onarımı", "Arşiv malzemesi bakımı"],
        interests: ["Üniversite arşivleriyle çalışma", "Ciltleme atölyesi verme"],
        publishedAt: "2026-01-12",
    },
    {
        slug: "ankara-elyazi-kitap-atolyesi-demo",
        displayName: "Canan Yetkin",
        brand: "Elyazı Kitap Atölyesi",
        city: "Ankara",
        sector: "Kâğıt & Ciltleme",
        capacity: "small",
        shortDescription:
            "Ebru ve el yapımı kâğıt kullanarak sınırlı sayıda defter üreten atölye.",
        story:
            "Canan, ebru sanatını öğrendikten sonra desenlerini defter kapaklarında kullanmaya başladı. Kâğıdın bir kısmını kendi üretiyor, kalanını küçük üreticilerden alıyor ve her seriyi numaralandırıyor. Sınırlı sayıda ürettiği için üretimi büyütmek yerine müze ve sergi dükkânlarına ulaşmayı hedefliyor.",
        initials: "CY",
        accentColor: "#D8A1C0",
        contactEmail: "elyazi-kitap.demo@example.com",
        specialties: ["Ebru deseni", "El yapımı kâğıt", "Numaralı sınırlı seri"],
        interests: ["Müze dükkânlarına ulaşma", "Kâğıt üreticileriyle iş birliği"],
        publishedAt: "2026-03-11",
    },
    {
        slug: "edirne-kagit-kati-demo",
        displayName: "Şule Karaman",
        brand: "Kâğıt Katı",
        city: "Edirne",
        sector: "Kâğıt & Ciltleme",
        capacity: "medium",
        shortDescription:
            "Geri dönüştürülmüş kâğıttan ambalaj ve kutu üreten altı kişilik atölye.",
        story:
            "Şule, küçük üreticilerin ambalaj bulmakta zorlandığını görünce geri dönüştürülmüş kâğıttan kutu üretmeye başladı. Atölye bugün altı kişiyle çalışıyor ve düşük adetli özel ölçü siparişleri alıyor. Şule başka kadın üreticilerin ambalaj ihtiyacını tek bir ortak siparişte toplayarak maliyeti düşürmek istiyor.",
        initials: "ŞK",
        accentColor: "#C47A9F",
        contactEmail: "kagit-kati.demo@example.com",
        specialties: [
            "Geri dönüştürülmüş kâğıt",
            "Düşük adetli özel ölçü kutu",
            "Ambalaj prototipi",
        ],
        interests: ["Ortak ambalaj siparişi", "Üreticilere ambalaj danışmanlığı"],
        publishedAt: "2026-04-21",
    },

    // --- Dijital Tasarım & İllüstrasyon ------------------------------
    {
        slug: "istanbul-cizgi-mevsimi-studyo-demo",
        displayName: "Pelin Soydan",
        brand: "Çizgi Mevsimi Stüdyo",
        city: "İstanbul",
        sector: "Dijital Tasarım & İllüstrasyon",
        capacity: "small",
        shortDescription:
            "Küçük üreticilere marka kimliği ve ambalaj illüstrasyonu hazırlayan tek kişilik stüdyo.",
        story:
            "Pelin, ajans işinden ayrılıp doğrudan üreticilerle çalışmaya başladı ve işlerinin çoğunu kadın üreticilerden alıyor. Logo, etiket ve ambalaj illüstrasyonu hazırlıyor; küçük bütçeler için sabit fiyatlı paketler sunuyor. Üretim yapan kadınlarla takas usulü çalışmayı da deniyor.",
        initials: "PS",
        accentColor: "#AD477A",
        contactEmail: "cizgi-mevsimi.demo@example.com",
        specialties: ["Marka kimliği tasarımı", "Ambalaj illüstrasyonu", "Sabit fiyatlı paketler"],
        interests: ["Üreticilerle takas usulü çalışma", "Ortak ambalaj projeleri"],
        publishedAt: "2026-02-28",
    },
    {
        slug: "ankara-piksel-tarla-demo",
        displayName: "İrem Başaran",
        brand: "Piksel Tarla",
        city: "Ankara",
        sector: "Dijital Tasarım & İllüstrasyon",
        capacity: "small",
        shortDescription:
            "Üretici hikâyelerini kısa video ve animasyonla anlatan iki kişilik dijital stüdyo.",
        story:
            "İrem, belgesel kurgu işinden geldikten sonra küçük üreticilerin tanıtım videolarını çekmeye başladı. Arkadaşıyla birlikte hem çekim hem animasyon yapıyorlar; videoları sosyal medyaya uygun kısa formatta teslim ediyorlar. Birkaç üreticinin bir araya gelip ortak tanıtım dosyası hazırlamasını istiyorlar.",
        initials: "İB",
        accentColor: "#C47A9F",
        contactEmail: "piksel-tarla.demo@example.com",
        specialties: ["Kısa tanıtım videosu", "Animasyon", "Sosyal medya formatları"],
        interests: ["Ortak tanıtım dosyası", "Üretici hikâyesi arşivi"],
        publishedAt: "2026-05-07",
    },
    {
        slug: "trabzon-murekkep-ve-ekran-demo",
        displayName: "Burcu Alemdar",
        brand: "Mürekkep ve Ekran",
        city: "Trabzon",
        sector: "Dijital Tasarım & İllüstrasyon",
        capacity: "small",
        shortDescription:
            "Elde çizip dijitalde renklendirdiği desenleri tekstil ve ambalaja uyarlayan illüstratör.",
        story:
            "Burcu, deseni önce mürekkeple kâğıda çizip sonra dijitalde renklendiren bir yöntem geliştirdi. Desenlerini tekstil üreticilerine ve ambalaj baskısına uygun dosyalar hâlinde teslim ediyor. Dokuma ve baskı yapan üreticilerle doğrudan çalışıp desenlerini ürüne dönüştürmek istiyor.",
        initials: "BA",
        accentColor: "#AD477A",
        contactEmail: "murekkep-ve-ekran.demo@example.com",
        specialties: ["Yüzey deseni", "Mürekkep ve dijital teknik", "Baskıya hazır dosya"],
        interests: ["Dokuma üreticileriyle ortak desen", "Baskı atölyeleriyle çalışma"],
        publishedAt: "2026-03-18",
    },

    // --- Örgü & El İşi -----------------------------------------------
    {
        slug: "rize-orgu-sepet-kolektifi-demo",
        displayName: "Hanife Kurt",
        brand: "Örgü Sepet Kolektifi",
        city: "Rize",
        sector: "Örgü & El İşi",
        capacity: "medium",
        shortDescription:
            "Hasır ve ip örgüyle sepet, saksı kılıfı üreten dokuz kişilik kolektif.",
        story:
            "Hanife, çay toplama sepetleri ören kadınları bir araya getirip ürün yelpazesini genişletti. Kolektif bugün dokuz kişi ve hasır sepetin yanında ip örgü saksı kılıfı, çanta üretiyor. Hanife sipariş takibini kolaylaştıracak basit bir dijital sistem kurmak istiyor.",
        initials: "HK",
        accentColor: "#D8A1C0",
        contactEmail: "orgu-sepet.demo@example.com",
        specialties: ["Hasır örgü", "İp örgü saksı kılıfı", "Kolektif üretim organizasyonu"],
        interests: ["Sipariş takibi için dijital destek", "Ortak satış kanalı"],
        publishedAt: "2026-01-25",
    },
    {
        slug: "van-yun-yolu-orgu-demo",
        displayName: "Nebahat Koçak",
        brand: "Yün Yolu Örgü",
        city: "Van",
        sector: "Örgü & El İşi",
        capacity: "medium",
        shortDescription:
            "El örgüsü kazak, patik ve şal üretiminde on iki kadının çalıştığı örgü birimi.",
        story:
            "Nebahat, mahalle kadınlarının evde ördüğü ürünleri toplayıp düzenli satışa açmak için bir birim kurdu. Bugün on iki kişi birlikte çalışıyor ve siparişleri aralarında paylaşıyorlar; ücret parça başına hesaplanıyor. Nebahat kış dışındaki aylarda da gelir sağlayacak yeni ürünler geliştirmek istiyor.",
        initials: "NK",
        accentColor: "#B9759A",
        contactEmail: "yun-yolu.demo@example.com",
        specialties: ["El örgüsü kazak ve şal", "Parça başı iş organizasyonu", "Yün seçimi"],
        interests: ["Mevsim dışı ürün geliştirme", "Tasarım desteği"],
        publishedAt: "2026-02-10",
    },
    {
        slug: "balikesir-dantel-dukkan-demo",
        displayName: "Gülay Sönmez",
        brand: "Dantel Dükkân",
        city: "Balıkesir",
        sector: "Örgü & El İşi",
        capacity: "small",
        shortDescription:
            "İğne oyası ve mekik dantelini modern ev tekstiline uygulayan ev atölyesi.",
        story:
            "Gülay, çeyiz geleneğinden gelen iğne oyası bilgisini bugünün ürünlerine uyarlamak istedi. Masa örtüsü kenarı, yastık kılıfı ve kitap ayracı gibi küçük ürünlerde dantel kullanıyor. Genç kuşağa bu tekniği öğretmek için küçük gruplara kurs vermeyi planlıyor.",
        initials: "GS",
        accentColor: "#D8A1C0",
        contactEmail: "dantel-dukkan.demo@example.com",
        specialties: ["İğne oyası", "Mekik danteli", "Ev tekstiline uygulama"],
        interests: ["Küçük gruplara kurs verme", "Tekstil üreticileriyle ortak ürün"],
        publishedAt: "2026-04-07",
    },
];
