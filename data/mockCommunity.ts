
export type CommunityCategory =
    | "Genel"
    | "Soru & Yardım"
    | "Deneyim Paylaşımı"
    | "Üretim & Tasarım"
    | "İş Birliği";

export type CommunityComment = {
    id: string;
    author: string;
    initials: string;
    text: string;
    time: string;
};

export type CommunityPost = {
    id: string;
    author: string;
    business: string;
    initials: string;
    avatarColor: string;
    category: CommunityCategory;
    time: string;
    title: string;
    content: string;
    likes: number;
    comments: CommunityComment[];
};

export const communityCategories: CommunityCategory[] = [
    "Genel",
    "Soru & Yardım",
    "Deneyim Paylaşımı",
    "Üretim & Tasarım",
    "İş Birliği",
];

export const mockCommunityPosts: CommunityPost[] = [
    {
        id: "post-1",
        author: "Ayşe Yılmaz",
        business: "AY Studio",
        initials: "AY",
        avatarColor: "#C98DA6",
        category: "Soru & Yardım",
        time: "2 saat önce",
        title: "El yapımı ürünlerinizi nasıl tanıtıyorsunuz?",
        content:
            "Merhaba! Tekstil ve tasarım alanında üretim yapıyorum. Ürünlerimi daha fazla kişiye ulaştırmak için farklı yöntemler araştırıyorum. Siz kendi çalışmalarınızı tanıtırken hangi yöntemleri kullanıyorsunuz? Deneyimlerinizi paylaşırsanız çok sevinirim.",
        likes: 24,
        comments: [
            {
                id: "comment-1",
                author: "Merve Kaya",
                initials: "MK",
                text: "Ben ürünlerin yapım aşamalarını paylaşmanın oldukça faydalı olduğunu düşünüyorum.",
                time: "1 saat önce",
            },
            {
                id: "comment-2",
                author: "Elif Demir",
                initials: "ED",
                text: "Yerel etkinliklere ve üretici buluşmalarına katılmak da güzel bağlantılar kurmamı sağladı.",
                time: "45 dakika önce",
            },
        ],
    },
    {
        id: "post-2",
        author: "Merve Kaya",
        business: "Doğadan Atölye",
        initials: "MK",
        avatarColor: "#7AAE9A",
        category: "Deneyim Paylaşımı",
        time: "5 saat önce",
        title: "Küçük bir atölyeden öğrendiklerim",
        content:
            "Üretime ilk başladığımda her şeyi tek başıma yapmam gerektiğini düşünüyordum. Zamanla diğer üreticilerle fikir alışverişinde bulunmanın ne kadar değerli olduğunu fark ettim. Özellikle malzeme seçimi ve ürün sunumu konusunda çok şey öğrendim.",
        likes: 38,
        comments: [
            {
                id: "comment-3",
                author: "Ayşe Yılmaz",
                initials: "AY",
                text: "Ben de benzer süreçlerden geçtim. Deneyim paylaşımı gerçekten çok kıymetli.",
                time: "3 saat önce",
            },
        ],
    },
    {
        id: "post-3",
        author: "Elif Demir",
        business: "Seramik Tasarım",
        initials: "ED",
        avatarColor: "#A995C7",
        category: "İş Birliği",
        time: "Dün",
        title: "Ortak bir tasarım atölyesi düzenlemek isteyen var mı?",
        content:
            "İzmir'de seramik üzerine çalışmalar yapıyorum. Farklı alanlarda üretim yapan kadınlarla küçük bir tasarım atölyesi düzenleme fikrim var. Özellikle tekstil, illüstrasyon veya doğal ürünler alanında çalışanlarla tanışmak isterim.",
        likes: 19,
        comments: [],
    },
    {
        id: "post-4",
        author: "Zeynep Arslan",
        business: "Zeynep Tasarım",
        initials: "ZA",
        avatarColor: "#D5A46C",
        category: "Üretim & Tasarım",
        time: "2 gün önce",
        title: "Ürün fotoğrafları için küçük öneriler",
        content:
            "Ürünlerimi fotoğraflarken doğal ışık kullanmanın ve arka planı sade tutmanın büyük fark yarattığını gördüm. Özellikle pencere kenarında çekim yapmak, ürünlerin dokusunu daha iyi göstermeme yardımcı oldu.",
        likes: 46,
        comments: [],
    },
];
