
export type Message = {
    id: string;
    sender: "me" | "other";
    text: string;
    time: string;
};

export type Conversation = {
    id: string;
    producerId: string;
    name: string;
    business: string;
    initials: string;
    avatarColor: string;
    online: boolean;
    unreadCount: number;
    messages: Message[];
};

export const mockConversations: Conversation[] = [
    {
        id: "conversation-1",
        producerId: "1",
        name: "Ayşe Yılmaz",
        business: "AY Studio · Tekstil & Tasarım",
        initials: "AY",
        avatarColor: "#D9A0A5",
        online: true,
        unreadCount: 2,
        messages: [
            {
                id: "m1",
                sender: "other",
                text: "Merhaba! Profilinizi inceledim, çalışmalarınızı çok beğendim.",
                time: "10:30",
            },
            {
                id: "m2",
                sender: "me",
                text: "Merhaba Ayşe Hanım, çok teşekkür ederim!",
                time: "10:32",
            },
            {
                id: "m3",
                sender: "other",
                text: "Birlikte bir koleksiyon hazırlama fikrini değerlendirmek ister misiniz?",
                time: "10:35",
            },
        ],
    },
    {
        id: "conversation-2",
        producerId: "2",
        name: "Merve Kaya",
        business: "Doğadan Atölye · Doğal Ürünler",
        initials: "MK",
        avatarColor: "#7AB6A9",
        online: false,
        unreadCount: 0,
        messages: [
            {
                id: "m4",
                sender: "me",
                text: "Merhaba, doğal ürünleriniz hakkında bilgi almak istiyorum.",
                time: "Dün",
            },
            {
                id: "m5",
                sender: "other",
                text: "Tabii ki, size yardımcı olmaktan mutluluk duyarım.",
                time: "Dün",
            },
        ],
    },
    {
        id: "conversation-3",
        producerId: "3",
        name: "Elif Demir",
        business: "Seramik Tasarım · İzmir",
        initials: "ED",
        avatarColor: "#A995C7",
        online: true,
        unreadCount: 1,
        messages: [
            {
                id: "m6",
                sender: "other",
                text: "Merhaba! Önümüzdeki ay düzenlenecek atölye etkinliğine katılmayı düşünüyor musunuz?",
                time: "09:15",
            },
        ],
    },
];
