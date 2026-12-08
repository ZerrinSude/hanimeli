
export type Opportunity = {
    id: string;
    title: string;
    organizer: string;
    category: string;
    location: string;
    format: string;
    description: string;
    date: string;
    icon: "education" | "mentorship";
    accent: string;
};

export const mockOpportunities: Opportunity[] = [
    {
        id: "1",
        title: "Kadın Üreticiler İçin Dijital Marka Atölyesi",
        organizer: "Hanımeli Topluluğu",
        category: "Eğitim",
        location: "Çevrim İçi",
        format: "Online",
        description:
            "Ürünlerini ve üretim hikâyeni dijital ortamda daha etkili tanıtmak için marka kimliği, içerik planlama ve sosyal medya iletişimi üzerine hazırlanmış örnek atölye programı.",
        date: "12 Kasım 2026",
        icon: "education",
        accent: "#AD477A",
    },
    {
        id: "2",
        title: "Kadın Girişimciler İçin Deneyim Paylaşımı ve Mentorluk",
        organizer: "Hanımeli Topluluğu",
        category: "Mentorluk",
        location: "Çevrim İçi",
        format: "Online",
        description:
            "Üretim sürecinde karşılaşılan zorluklar, marka geliştirme ve iş ağı oluşturma konularında deneyim paylaşımını teşvik eden örnek mentorluk programı.",
        date: "26 Kasım 2026",
        icon: "mentorship",
        accent: "#C47A9F",
    },
];
