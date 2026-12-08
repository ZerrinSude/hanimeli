
export type Collaboration = {
    id: string;
    title: string;
    brand: string;
    producerId: string;
    city: string;
    category: string;
    type: string;
    description: string;
    details: string;
    expectations: string[];
    benefits: string[];
    date: string;
    accent: string;
    initials: string;
};

export const mockCollaborations: Collaboration[] = [
    {
        id: "1",
        title: "Sürdürülebilir Tekstil Koleksiyonu İçin Tasarım Ortağı",
        brand: "AY Studio",
        producerId: "1",
        city: "İstanbul",
        category: "Tekstil & Tasarım",
        type: "Ortak Üretim",
        description:
            "Sürdürülebilir kumaşlarla hazırlanacak yeni bir koleksiyon için tasarım ve üretim süreçlerinde birlikte çalışabileceğimiz kadın üreticiler arıyoruz.",
        details:
            "AY Studio olarak sürdürülebilir tekstil alanında yeni bir koleksiyon geliştirmeyi hedefliyoruz. Bu süreçte yaratıcı fikirler üretebileceğimiz, tasarım ve üretim deneyimlerini paylaşabileceğimiz kadın üreticilerle bir araya gelmek istiyoruz. Ortak çalışmayla özgün ürünler geliştirmek ve uzun vadeli bağlantılar kurmak önceliğimiz.",
        expectations: [
            "Tekstil, moda veya ürün tasarımı alanına ilgi duymak",
            "Ortak fikir geliştirme ve üretim süreçlerine katkı sağlamak",
            "Sürdürülebilir üretim yaklaşımını benimsemek",
        ],
        benefits: [
            "Ortak koleksiyon geliştirme deneyimi",
            "Yeni üretici bağlantıları kurma",
            "Bilgi ve tasarım deneyimi paylaşımı",
        ],
        date: "15 Ekim 2026",
        accent: "#C77C9B",
        initials: "AY",
    },
    {
        id: "2",
        title: "Doğal Ürünler İçin Ambalaj Tasarım İş Birliği",
        brand: "Doğadan Atölye",
        producerId: "2",
        city: "Mersin",
        category: "Doğal Ürünler",
        type: "Tasarım Desteği",
        description:
            "El yapımı doğal bakım ürünlerimiz için çevre dostu ambalaj tasarımları geliştirmek üzere yaratıcı kadın üreticilerle iş birliği yapmak istiyoruz.",
        details:
            "Doğadan Atölye olarak doğal içeriklerle geliştirdiğimiz ürünlerin ambalajlarını daha sürdürülebilir ve özgün hale getirmek istiyoruz. Bu amaçla grafik tasarım, ambalaj geliştirme veya marka kimliği alanlarında deneyimi olan kadın üreticilerle ortak bir çalışma gerçekleştirmeyi planlıyoruz.",
        expectations: [
            "Ambalaj veya grafik tasarımına ilgi duymak",
            "Çevre dostu malzemeler hakkında fikir geliştirebilmek",
            "Ortak tasarım sürecine yaratıcı katkı sağlamak",
        ],
        benefits: [
            "Gerçek bir ürün için tasarım geliştirme deneyimi",
            "Farklı sektörlerden üreticilerle tanışma",
            "Uzun vadeli iş birliği fırsatları",
        ],
        date: "18 Ekim 2026",
        accent: "#B9759A",
        initials: "MK",
    },
];
