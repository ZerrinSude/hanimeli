/**
 * Toplayıcı (collector) tipleri.
 *
 * Bu klasör, duyuruları dış kaynaklardan çekip Supabase'e yazan
 * `npm run collect-opportunities` script'i içindir. Sitenin canlı
 * Fırsatlar sayfası bu kodu ÇALIŞTIRMAZ; o, tabloyu okuyan
 * lib/opportunities/external.ts üzerinden besleniyor.
 *
 * Neden ayrı: lib/opportunities/kosgeb.ts canlı istek yolunda çalışmaya
 * devam ediyor (tablo boş kalsa bile sayfa bozulmasın diye yedek olarak
 * bırakıldı). Onu değiştirmek çalışan sayfayı riske atardı.
 *
 * ---------------------------------------------------------------------
 * KAYNAK SEÇİMİ
 *
 * Tarım ve Orman Bakanlığı BİLEREK kapsam dışı. robots.txt dosyası:
 *
 *     User-agent: *
 *     Disallow: /
 *
 * Adı geçen arama motorları (Googlebot, Bingbot, Yandex...) dışında tüm
 * botlara site tamamen kapalı; bizim toplayıcımız `*` kapsamına girer.
 * Oradan veri çekmek robots.txt ihlali olurdu, bu yüzden eklenmedi.
 *
 * Aynı kontrolde elenen diğer adaylar:
 *   ticaret.gov.tr  -> robots.txt yerine Internal Server Error dönüyor
 *   sanayi.gov.tr   -> `User-agent: *` bloğu hiç tanımlanmamış; standarda
 *                      göre serbest ama niyet Tarım/Orman'la aynı yöne
 *                      işaret ediyor, gri alan olduğu için alınmadı
 * ---------------------------------------------------------------------
 */

/** Veritabanında saklanan kaynak anahtarı. ASCII; Türkçe etiket arayüzde. */
export type SourceSlug = "kosgeb" | "tobb_kgk";

/**
 * Kategori anahtarı. ASCII olması bilinçli: CHECK kısıtlarında Türkçe
 * karakter bulunmasın. Türkçe etiketler lib/opportunities/external.ts
 * içindeki eşlemeden geliyor.
 */
export type CategorySlug =
    | "destek"
    | "egitim"
    | "etkinlik"
    | "mentorluk";

/**
 * Kadın girişimcilere uygunluğun NEREDEN geldiği.
 *
 *   source  — kaynağın kendisi kadın girişimcilere özel (TOBB Kadın
 *             Girişimciler Kurulu arşivi). Doğrulanmış sayılır.
 *   keyword — yalnızca başlık/özet metninde anahtar kelime eşleşti.
 *             Kanıt değildir; sayfada "kontrol edilmeli" notuyla gösterilir.
 *   none    — eşleşme yok.
 *
 * Bu ayrım olmadan, otomatik toplanan veri elle doğrulanmış veriyle aynı
 * güven seviyesinde sunulmuş olurdu.
 */
export type AudienceConfidence = "source" | "keyword" | "none";

/** Bir kaynaktan çıkarılan tek duyuru. */
export type CollectedAnnouncement = {
    source: SourceSlug;

    /** Tekillik anahtarı. Tabloda `unique (source_url)`. */
    sourceUrl: string;

    title: string;
    summary: string | null;

    /** ISO tarih (YYYY-MM-DD). Ayrıştırılamazsa null. */
    publishedAt: string | null;

    /** Sitede yazdığı hâliyle tarih; ayrıştırma başarısız olursa kanıt. */
    rawDateText: string | null;

    /** KOSGEB'in "Aktif" gibi kendi durum etiketi. */
    statusText: string | null;

    category: CategorySlug | null;
    keywords: string[];
    audienceWomen: boolean;
    audienceConfidence: AudienceConfidence;
};

/** Bir kaynağın tek çalıştırma sonucu. */
export type SourceResult = {
    source: SourceSlug;
    /** Ekranda görünen ad. */
    label: string;
    url: string;
    announcements: CollectedAnnouncement[];
};
