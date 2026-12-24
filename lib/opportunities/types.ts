
export type OpportunityCategory =
    | "Eğitim"
    | "Destek"
    | "Etkinlik"
    | "Mentorluk";

export type OpportunitySource =
    | "KOSGEB"
    | "TOBB"
    | "TOBB Kadın Girişimciler Kurulu"
    | "Ticaret Bakanlığı"
    | "Hepsiburada"
    | "Kadın Gücüyle Kalkınma Projesi";

export type AudienceStatus =
    | "verified"
    | "review"
    | "irrelevant";

export type ApplicationStatus =
    | "open"
    | "closed"
    | "upcoming"
    | "unknown";

export type Opportunity = {
    title: string;
    url: string;
    publishedAt: string;
    source: OpportunitySource;
    sourceStatus?: string;
    category: OpportunityCategory;

    // Eski API ve arayüzle uyumluluk için korunuyor.
    applicationStatus: string;

    // Kadın üreticilere uygunluk
    audienceStatus?: AudienceStatus;
    audienceNote?: string;

    // Başvuru durumu
    applicationState?: ApplicationStatus;
    applicationNote?: string;
    applicationDeadline?: string;
    linkLabel?: string;

    featured?: boolean;
};

/**
 * Fırsat değil, haber.
 *
 * TOBB Kadın Girişimciler Kurulu arşivi bir haber arşivi: kayıtların
 * çoğu geçmiş etkinlik ("toplantı yapıldı"). Bunları fırsat listesine
 * karıştırmak yanıltıcı olurdu, bu yüzden Fırsatlar sayfasında ayrı bir
 * "Kadın Girişimciliğinden Haberler" bölümünde gösteriliyorlar.
 *
 * Başvuru durumu, kategori, uygunluk gibi alanlar taşımaz — haberin
 * böyle bir iddiası yok.
 */
export type ExternalNewsItem = {
    title: string;
    url: string;
    publishedAt: string;
    source: OpportunitySource;
    summary: string | null;
};
