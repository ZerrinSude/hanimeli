
export type ProductionCapacity = "Small" | "Medium" | "Large";

export type Producer = {
    id: string;
    name: string;
    brand: string;
    city: string;
    sector: string;
    capacity: ProductionCapacity;
    description: string;
    story: string;
    specialties: string[];
    collaborations: string[];
    initials: string;
    accent: string;
    instagram?: string;
    website?: string;
};

export const capacityLabels: Record<
    ProductionCapacity | "small" | "medium" | "large",
    string
> = {
    Small: "Küçük Ölçekli",
    Medium: "Orta Ölçekli",
    Large: "Büyük Ölçekli",
    small: "Küçük Ölçekli",
    medium: "Orta Ölçekli",
    large: "Büyük Ölçekli",
};

export const mockProducers: Producer[] = [
    {
        id: "1",
        name: "Ayşe Yılmaz",
        brand: "AY Studio",
        city: "İstanbul",
        sector: "Tekstil & Tasarım",
        capacity: "Small",
        description:
            "Sürdürülebilir kumaşlar ve özgün tasarımlarla üretim yapan bir atölye.",
        story:
            "AY Studio, sürdürülebilir üretim anlayışını yaratıcı tasarımlarla bir araya getiren bir tekstil atölyesidir. Ayşe, özgün tasarımlar geliştirerek kadın üreticilerle ortak projelerde yer almayı hedefliyor.",
        specialties: [
            "Sürdürülebilir tekstil",
            "Özgün ürün tasarımı",
            "Butik koleksiyonlar",
        ],
        collaborations: [
            "Ortak koleksiyon geliştirme",
            "Tasarım iş birlikleri",
        ],
        initials: "AY",
        accent: "#E7A99E",
    },
    {
        id: "2",
        name: "Merve Kaya",
        brand: "Doğadan Atölye",
        city: "Mersin",
        sector: "Doğal Ürünler",
        capacity: "Medium",
        description:
            "Doğal içeriklerle el yapımı bakım ve yaşam ürünleri geliştiriyor.",
        story:
            "Doğadan Atölye, doğal içeriklerle el yapımı ürünler geliştirmek amacıyla kuruldu. Merve, farklı üreticilerle deneyim paylaşmayı ve ortak çalışmalar gerçekleştirmeyi amaçlıyor.",
        specialties: [
            "Doğal bakım ürünleri",
            "El yapımı üretim",
            "Ürün geliştirme",
        ],
        collaborations: [
            "Ortak ürün geliştirme",
            "Ambalaj ve marka tasarımı",
        ],
        initials: "MK",
        accent: "#72B8AC",
    },
];
