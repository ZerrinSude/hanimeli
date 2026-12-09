
"use client";
import { useSearchParams } from "next/navigation";
import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
} from "react";
import { motion } from "motion/react";
import {
    ArrowLeft,
    Check,
    CheckCheck,
    MessageCircle,
    Search,
    Send,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Profile = {
    id: string;
    first_name: string;
    last_name: string;
    role: "producer" | "customer";
};

type Conversation = {
    id: string;
    participant_one: string;
    participant_two: string;
    created_at: string;
};

type Message = {
    id: string;
    conversation_id: string;
    sender_id: string;
    content: string;
    created_at: string;
    read_at: string | null;
};

function formatTime(value: string) {
    return new Date(value).toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export default function MessagesClient({
    userId,
}: {
    userId: string;
}) {
    const requestedConversationId = useSearchParams().get("conversation");
    return (
        <MessagesWorkspace
            key={requestedConversationId ?? ""}
            userId={userId}
            requestedConversationId={requestedConversationId}
        />
    );
}

function MessagesWorkspace({
    userId,
    requestedConversationId,
}: {
    userId: string;
    requestedConversationId: string | null;
}) {
    const [supabase] = useState(
        () => createSupabaseBrowserClient()
    );

    const [conversations, setConversations] =
        useState<Conversation[]>([]);

    const [profiles, setProfiles] =
        useState<Profile[]>([]);

    const [messages, setMessages] =
        useState<Message[]>([]);


    const [selectedId, setSelectedId] =
        useState<string | null>(requestedConversationId);
    const [search, setSearch] = useState("");
    const [draft, setDraft] = useState("");
    const [mobileChatOpen, setMobileChatOpen] =
        useState(Boolean(requestedConversationId));

    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Konuşmaları ve mesajları yükle
    useEffect(() => {
        let active = true;
        let requestId = 0;

        const loadData = async () => {
            const currentRequest = ++requestId;

            try {
                const [
                    conversationResult,
                    profileResult,
                    messageResult,
                ] = await Promise.all([
                    supabase
                        .from("conversations")
                        .select("*")
                        .order("created_at", {
                            ascending: false,
                        }),

                    supabase.rpc(
                        "get_conversation_profiles"
                    ),

                    supabase
                        .from("messages")
                        .select("*")
                        .order("created_at", {
                            ascending: false,
                        })
                        .limit(500),
                ]);

                if (
                    !active ||
                    currentRequest !== requestId
                ) return;

                if (conversationResult.error)
                    throw conversationResult.error;

                if (profileResult.error)
                    throw profileResult.error;

                if (messageResult.error)
                    throw messageResult.error;

                const rows =
                    (conversationResult.data ?? []) as Conversation[];

                setConversations(rows);

                setProfiles(
                    (profileResult.data ?? []) as Profile[]
                );

                setMessages(
                    ((messageResult.data ?? []) as Message[])
                        .slice()
                        .reverse()
                );

                setSelectedId((current) =>
                    current &&
                        rows.some((row) => row.id === current)
                        ? current
                        : rows[0]?.id ?? null
                );

                setError("");
            } catch (err) {
                if (
                    active &&
                    currentRequest === requestId
                ) {
                    console.error(err);
                    setError(
                        "Mesajlar yüklenemedi. Lütfen tekrar deneyin."
                    );
                }
            } finally {
                if (
                    active &&
                    currentRequest === requestId
                ) {
                    setLoading(false);
                }
            }
        };

        void loadData();

        // Realtime bağlantısı
        const channel = supabase
            .channel(`hanimeli-messages-${userId}`)
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "messages",
                },
                () => {
                    void loadData();
                }
            )
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "conversations",
                },
                () => {
                    void loadData();
                }
            )
            .subscribe((status) => {
                if (status === "SUBSCRIBED") {
                    void loadData();
                }
            });

        return () => {
            active = false;
            void supabase.removeChannel(channel);
        };
    }, [supabase, userId]);

    // Karşı tarafın profilini bul
    const getOtherProfile = (
        conversation: Conversation
    ) => {
        const otherId =
            conversation.participant_one === userId
                ? conversation.participant_two
                : conversation.participant_one;

        return profiles.find(
            (profile) => profile.id === otherId
        );
    };

    const getName = (profile?: Profile) =>
        profile
            ? `${profile.first_name} ${profile.last_name}`.trim()
            : "Hanımeli Kullanıcısı";

    const getInitials = (profile?: Profile) =>
        profile
            ? `${profile.first_name.charAt(0)}${profile.last_name.charAt(0)}`
                .toLocaleUpperCase("tr-TR")
            : "HK";

    const getRole = (profile?: Profile) =>
        profile?.role === "producer"
            ? "Üretici"
            : profile?.role === "customer"
                ? "Müşteri"
                : "Kullanıcı";

    const getMessages = (conversationId: string) =>
        messages.filter(
            (message) =>
                message.conversation_id === conversationId
        );

    const getUnread = (conversationId: string) =>
        messages.filter(
            (message) =>
                message.conversation_id === conversationId &&
                message.sender_id !== userId &&
                !message.read_at
        ).length;
    const selectedConversation = conversations.find(
        (conversation) =>
            conversation.id === selectedId
    );

    const selectedProfile = selectedConversation
        ? getOtherProfile(selectedConversation)
        : undefined;

    const selectedMessages = selectedId
        ? getMessages(selectedId)
        : [];

    const filteredConversations = conversations
        .filter((conversation) =>
            getName(getOtherProfile(conversation))
                .toLocaleLowerCase("tr-TR")
                .includes(
                    search.toLocaleLowerCase("tr-TR")
                )
        )
        .sort((a, b) => {
            const aTime =
                getMessages(a.id).at(-1)?.created_at ??
                a.created_at;

            const bTime =
                getMessages(b.id).at(-1)?.created_at ??
                b.created_at;

            return (
                new Date(bTime).getTime() -
                new Date(aTime).getTime()
            );
        });

    const totalUnread = messages.filter(
        (message) =>
            message.sender_id !== userId &&
            !message.read_at
    ).length;

    // Gelen mesajları okundu olarak işaretle
    useEffect(() => {
        if (!selectedId) return;

        const markAsRead = async () => {
            if (
                document.visibilityState !== "visible" ||
                (
                    window.innerWidth < 768 &&
                    !mobileChatOpen
                )
            ) return;

            const unread = messages.filter(
                (message) =>
                    message.conversation_id === selectedId &&
                    message.sender_id !== userId &&
                    !message.read_at
            );

            if (!unread.length) return;

            const readAt = new Date().toISOString();
            const ids = unread.map(
                (message) => message.id
            );

            const { error } = await supabase
                .from("messages")
                .update({ read_at: readAt })
                .in("id", ids)
                .is("read_at", null);

            if (!error) {
                setMessages((current) =>
                    current.map((message) =>
                        ids.includes(message.id)
                            ? {
                                ...message,
                                read_at: readAt,
                            }
                            : message
                    )
                );
            }
        };

        void markAsRead();

        const handleVisibility = () => {
            void markAsRead();
        };

        document.addEventListener(
            "visibilitychange",
            handleVisibility
        );

        return () => {
            document.removeEventListener(
                "visibilitychange",
                handleVisibility
            );
        };
    }, [
        selectedId,
        messages,
        supabase,
        userId,
        mobileChatOpen,
    ]);

    // Mesaj gönder
    const sendMessage = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        const content = draft.trim();

        if (!content || !selectedId || sending)
            return;

        setSending(true);
        setError("");

        try {
            const { data, error } = await supabase
                .from("messages")
                .insert({
                    conversation_id: selectedId,
                    sender_id: userId,
                    content,
                })
                .select()
                .single();

            if (error) throw error;

            setMessages((current) => {
                if (
                    current.some(
                        (message) =>
                            message.id === data.id
                    )
                ) return current;

                return [...current, data as Message]
                    .sort((a, b) =>
                        a.created_at.localeCompare(
                            b.created_at
                        )
                    );
            });

            setDraft("");
        } catch (err) {
            console.error(err);
            setError(
                "Mesaj gönderilemedi. Tekrar deneyin."
            );
        } finally {
            setSending(false);
        }
    };

    // Yeni mesaj geldiğinde aşağı kaydır
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        });
    }, [selectedId, selectedMessages.length]);

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#FFF5F8] px-4 pb-12 pt-28 sm:px-6 lg:px-10">
                <div className="mx-auto max-w-7xl">

                    {/* Sayfa başlığı */}
                    <div className="mb-7">
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#FBE5EF] px-3 py-1.5 text-xs font-semibold text-[#AD477A]">
                            <MessageCircle size={15} />
                            HANIMELİ MESAJLAR
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h1 className="text-3xl font-bold tracking-tight text-[#37243B] md:text-4xl">
                                    Mesajlarım
                                </h1>

                                <p className="mt-2 text-sm text-slate-500">
                                    Üreticilerle iletişim kur, yeni iş
                                    birliklerine ilk adımı at.
                                </p>
                            </div>

                            {totalUnread > 0 && (
                                <span className="rounded-full border border-[#F0D3DF] bg-white px-4 py-2 text-xs font-semibold text-[#AD477A]">
                                    {totalUnread} okunmamış mesaj
                                </span>
                            )}
                        </div>
                    </div>

                    {error && (
                        <div
                            role="alert"
                            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                        >
                            {error}
                        </div>
                    )}

                    {/* Mesajlaşma paneli */}
                    <div className="grid h-[min(680px,calc(100dvh-145px))] min-h-[420px] overflow-hidden rounded-[26px] border border-[#F0D3DF] bg-white shadow-[0_20px_65px_rgba(55,36,59,0.07)] md:grid-cols-[330px_minmax(0,1fr)] lg:grid-cols-[370px_minmax(0,1fr)]">

                        {/* Konuşma listesi */}
                        <aside
                            className={`min-h-0 min-w-0 flex-col border-r border-[#F4E3EB] ${mobileChatOpen
                                ? "hidden md:flex"
                                : "flex"
                                }`}
                        >
                            <div className="shrink-0 border-b border-[#F4E3EB] p-5">
                                <div className="mb-4 flex items-center justify-between">
                                    <h2 className="text-lg font-bold text-[#37243B]">
                                        Konuşmalar
                                    </h2>

                                    <span className="rounded-full bg-[#FBE5EF] px-3 py-1 text-xs font-semibold text-[#AD477A]">
                                        {conversations.length}
                                    </span>
                                </div>

                                <div className="relative">
                                    <Search
                                        size={18}
                                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#AD477A]"
                                    />

                                    <input
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        placeholder="Konuşmalarda ara..."
                                        aria-label="Konuşmalarda ara"
                                        className="w-full rounded-xl border border-[#F0D3DF] bg-[#FFF8FA] py-3 pl-11 pr-4 text-sm text-[#37243B] outline-none focus:border-[#AD477A]"
                                    />
                                </div>
                            </div>

                            <div className="min-h-0 flex-1 overflow-y-auto">
                                {loading ? (
                                    <p className="p-6 text-center text-sm text-[#AD477A]">
                                        Konuşmalar yükleniyor...
                                    </p>
                                ) : filteredConversations.length === 0 ? (
                                    <div className="px-5 py-12 text-center">
                                        <MessageCircle
                                            size={32}
                                            className="mx-auto text-[#D9A0B9]"
                                        />

                                        <p className="mt-3 text-sm text-slate-500">
                                            {search
                                                ? "Aramanla eşleşen konuşma bulunamadı."
                                                : "Henüz bir konuşman bulunmuyor."}
                                        </p>
                                    </div>
                                ) : (
                                    filteredConversations.map(
                                        (conversation) => {
                                            const profile =
                                                getOtherProfile(conversation);

                                            const lastMessage =
                                                getMessages(conversation.id).at(-1);

                                            const unread =
                                                getUnread(conversation.id);

                                            return (
                                                <button
                                                    key={conversation.id}
                                                    type="button"
                                                    disabled={sending}
                                                    onClick={() => {
                                                        setSelectedId(conversation.id);
                                                        setDraft("");
                                                        setMobileChatOpen(true);
                                                    }}
                                                    className={`flex w-full items-start gap-3 border-b border-[#F7EDF1] px-5 py-4 text-left transition ${selectedId === conversation.id
                                                        ? "bg-[#FFF0F6]"
                                                        : "hover:bg-[#FFF8FA]"
                                                        }`}
                                                >
                                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#AD477A] text-sm font-bold text-white">
                                                        {getInitials(profile)}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <p className="truncate text-sm font-bold text-[#37243B]">
                                                                {getName(profile)}
                                                            </p>

                                                            <span className="shrink-0 text-[10px] text-slate-400">
                                                                {lastMessage &&
                                                                    formatTime(lastMessage.created_at)}
                                                            </span>
                                                        </div>

                                                        <p className="mt-1 text-xs text-slate-500">
                                                            {getRole(profile)}
                                                        </p>

                                                        <div className="mt-2 flex items-center justify-between gap-2">
                                                            <p className="truncate text-xs text-slate-500">
                                                                {lastMessage?.content ??
                                                                    "Henüz mesaj yok"}
                                                            </p>

                                                            {unread > 0 && (
                                                                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#AD477A] px-1 text-[10px] font-bold text-white">
                                                                    {unread}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        }
                                    )
                                )}
                            </div>
                        </aside>

                        {/* Mesaj içerikleri */}
                        <section
                            className={`min-h-0 min-w-0 flex-col ${mobileChatOpen
                                ? "flex"
                                : "hidden md:flex"
                                }`}
                        >
                            {selectedConversation ? (
                                <>
                                    {/* Konuşma başlığı */}
                                    <div className="flex shrink-0 items-center gap-3 border-b border-[#F4E3EB] bg-white px-4 py-4 sm:px-5">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setMobileChatOpen(false)
                                            }
                                            className="mr-1 text-[#AD477A] md:hidden"
                                            aria-label="Konuşmalara dön"
                                        >
                                            <ArrowLeft size={21} />
                                        </button>

                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#AD477A] text-sm font-bold text-white">
                                            {getInitials(selectedProfile)}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <h2 className="truncate text-sm font-bold text-[#37243B]">
                                                {getName(selectedProfile)}
                                            </h2>

                                            <p className="mt-1 text-xs text-[#AD477A]">
                                                {getRole(selectedProfile)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Mesaj balonları */}
                                    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-[#FFFAFC] p-4 sm:p-7">
                                        <div className="mb-6 text-center">
                                            <span className="rounded-full bg-[#FBE5EF] px-3 py-1.5 text-[11px] font-medium text-[#AD477A]">
                                                Konuşma
                                            </span>
                                        </div>

                                        {selectedMessages.length === 0 && (
                                            <p className="text-center text-sm text-slate-400">
                                                İlk mesajını göndererek
                                                konuşmayı başlatabilirsin.
                                            </p>
                                        )}

                                        {selectedMessages.map(
                                            (message) => {
                                                const isMine =
                                                    message.sender_id === userId;

                                                return (
                                                    <motion.div
                                                        key={message.id}
                                                        initial={{
                                                            opacity: 0,
                                                            y: 8,
                                                        }}
                                                        animate={{
                                                            opacity: 1,
                                                            y: 0,
                                                        }}
                                                        transition={{
                                                            duration: 0.2,
                                                        }}
                                                        className={`flex ${isMine
                                                            ? "justify-end"
                                                            : "justify-start"
                                                            }`}
                                                    >
                                                        <div
                                                            className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[75%] ${isMine
                                                                ? "rounded-br-md bg-[#AD477A] text-white"
                                                                : "rounded-bl-md border border-[#F0D3DF] bg-white text-[#37243B]"
                                                                }`}
                                                        >
                                                            <p className="whitespace-pre-wrap break-words text-sm leading-6">
                                                                {message.content}
                                                            </p>

                                                            <div
                                                                className={`mt-1.5 flex items-center justify-end gap-1 text-[10px] ${isMine
                                                                    ? "text-white/75"
                                                                    : "text-slate-400"
                                                                    }`}
                                                            >
                                                                {formatTime(message.created_at)}

                                                                {isMine &&
                                                                    (message.read_at ? (
                                                                        <CheckCheck size={14} />
                                                                    ) : (
                                                                        <Check size={14} />
                                                                    ))}
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                );
                                            }
                                        )}

                                        <div ref={messagesEndRef} />
                                    </div>

                                    {/* Mesaj yazma alanı */}
                                    <form
                                        onSubmit={sendMessage}
                                        className="flex shrink-0 items-center gap-3 border-t border-[#F4E3EB] bg-white p-4 sm:p-5"
                                    >
                                        <input
                                            value={draft}
                                            disabled={sending}
                                            maxLength={5000}
                                            onChange={(event) =>
                                                setDraft(event.target.value)
                                            }
                                            placeholder="Mesajını yaz..."
                                            aria-label="Mesajını yaz"
                                            className="min-w-0 flex-1 rounded-2xl border border-[#F0D3DF] bg-[#FFF8FA] px-4 py-3.5 text-sm text-[#37243B] outline-none focus:border-[#AD477A]"
                                        />

                                        <button
                                            type="submit"
                                            disabled={
                                                !draft.trim() || sending
                                            }
                                            aria-label="Mesaj gönder"
                                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#AD477A] text-white transition hover:bg-[#963A69] disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <Send size={19} />
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <div className="flex flex-1 flex-col items-center justify-center px-5 text-center">
                                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#FBE5EF]">
                                        <MessageCircle
                                            size={38}
                                            className="text-[#AD477A]"
                                        />
                                    </div>

                                    <h3 className="mt-5 text-lg font-bold text-[#37243B]">
                                        Mesajlaşmaya başla
                                    </h3>

                                    <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                                        Konuşmaların burada görünecek.
                                        Yeni bağlantılar kurarak
                                        iletişime geçebilirsin.
                                    </p>
                                </div>
                            )}
                        </section>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
