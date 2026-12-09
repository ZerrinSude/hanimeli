
export type OpportunityCategory =
    | "Eğitim"
    | "Destek"
    | "Etkinlik"
    | "Mentorluk";

export type OpportunitySource =
    | "KOSGEB"
    | "TOBB"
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
