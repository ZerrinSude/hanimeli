
"use client";

import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
} from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowLeft,
    CheckCheck,
    Circle,
    MessageCircle,
    Search,
    Send,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import {
    mockConversations,
    type Conversation,
} from "@/data/mockMessages";

export default function MessagesClient() {
    const [conversations, setConversations] =
        useState<Conversation[]>(() =>
            mockConversations.map((conversation) => ({
                ...conversation,
                messages: [...conversation.messages],
            }))
        );

    const [selectedId, setSelectedId] = useState<string | null>(
        mockConversations[0]?.id ?? null
    );

    const [search, setSearch] = useState("");
    const [draft, setDraft] = useState("");
    const [mobileChatOpen, setMobileChatOpen] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const selectedConversation = conversations.find(
        (conversation) => conversation.id === selectedId
    );

    const filteredConversations = conversations.filter(
        (conversation) =>
            `${conversation.name} ${conversation.business}`
                .toLocaleLowerCase("tr-TR")
                .includes(search.toLocaleLowerCase("tr-TR"))
    );

    const totalUnread = conversations.reduce(
        (total, conversation) =>
            total + conversation.unreadCount,
        0
    );

    const selectConversation = (id: string) => {
        setSelectedId(id);
        setDraft("");
        setMobileChatOpen(true);

        setConversations((current) =>
            current.map((conversation) =>
                conversation.id === id
                    ? {
                        ...conversation,
                        unreadCount: 0,
                    }
                    : conversation
            )
        );
    };

    const sendMessage = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const text = draft.trim();

        if (!text || !selectedId) return;

        const time = new Date().toLocaleTimeString("tr-TR", {
            hour: "2-digit",
            minute: "2-digit",
        });

        setConversations((current) =>
            current.map((conversation) => {
                if (conversation.id !== selectedId) {
                    return conversation;
                }

                return {
                    ...conversation,
                    messages: [
                        ...conversation.messages,
                        {
                            id: crypto.randomUUID(),
                            sender: "me",
                            text,
                            time,
                        },
                    ],
                };
            })
        );

        setDraft("");
    };

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        });
    }, [selectedId, selectedConversation?.messages.length]);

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
                                {filteredConversations.length === 0 ? (
                                    <div className="px-5 py-12 text-center">
                                        <Search
                                            size={30}
                                            className="mx-auto text-[#D9A0B9]"
                                        />

                                        <p className="mt-3 text-sm text-slate-500">
                                            Aramanla eşleşen konuşma bulunamadı.
                                        </p>
                                    </div>
                                ) : (
                                    filteredConversations.map(
                                        (conversation) => {
                                            const lastMessage =
                                                conversation.messages.at(-1);

                                            const isSelected =
                                                conversation.id === selectedId;

                                            return (
                                                <button
                                                    key={conversation.id}
                                                    type="button"
                                                    onClick={() =>
                                                        selectConversation(
                                                            conversation.id
                                                        )
                                                    }
                                                    className={`flex w-full items-start gap-3 border-b border-[#F7EDF1] px-5 py-4 text-left transition ${isSelected
                                                            ? "bg-[#FFF0F6]"
                                                            : "hover:bg-[#FFF8FA]"
                                                        }`}
                                                >
                                                    <div className="relative shrink-0">
                                                        <div
                                                            className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold text-white"
                                                            style={{
                                                                backgroundColor:
                                                                    conversation.avatarColor,
                                                            }}
                                                        >
                                                            {conversation.initials}
                                                        </div>

                                                        {conversation.online && (
                                                            <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-emerald-400" />
                                                        )}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <p className="truncate text-sm font-bold text-[#37243B]">
                                                                {conversation.name}
                                                            </p>

                                                            <span className="shrink-0 text-[10px] text-slate-400">
                                                                {lastMessage?.time}
                                                            </span>
                                                        </div>

                                                        <p className="mt-1 truncate text-xs text-slate-500">
                                                            {conversation.business}
                                                        </p>

                                                        <div className="mt-2 flex items-center justify-between gap-2">
                                                            <p className="truncate text-xs text-slate-500">
                                                                {lastMessage?.text ??
                                                                    "Henüz mesaj yok"}
                                                            </p>

                                                            {conversation.unreadCount > 0 && (
                                                                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#AD477A] px-1 text-[10px] font-bold text-white">
                                                                    {conversation.unreadCount}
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

                                        <div
                                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-white"
                                            style={{
                                                backgroundColor:
                                                    selectedConversation.avatarColor,
                                            }}
                                        >
                                            {selectedConversation.initials}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <h2 className="truncate text-sm font-bold text-[#37243B]">
                                                {selectedConversation.name}
                                            </h2>

                                            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                                <Circle
                                                    size={8}
                                                    fill={
                                                        selectedConversation.online
                                                            ? "#34D399"
                                                            : "#CBD5E1"
                                                    }
                                                    stroke="none"
                                                />

                                                {selectedConversation.online
                                                    ? "Çevrimiçi"
                                                    : "Çevrimdışı"}
                                            </p>
                                        </div>

                                        <Link
                                            href={`/producers/${selectedConversation.producerId}`}
                                            className="shrink-0 rounded-xl border border-[#F0D3DF] px-3 py-2 text-xs font-semibold text-[#AD477A] transition hover:bg-[#FFF0F6]"
                                        >
                                            Profili Gör
                                        </Link>
                                    </div>

                                    {/* Mesaj balonları */}
                                    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-[#FFFAFC] p-4 sm:p-7">
                                        <div className="mb-6 text-center">
                                            <span className="rounded-full bg-[#FBE5EF] px-3 py-1.5 text-[11px] font-medium text-[#AD477A]">
                                                Konuşma
                                            </span>
                                        </div>

                                        {selectedConversation.messages.map(
                                            (message) => {
                                                const isMine =
                                                    message.sender === "me";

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
                                                                {message.text}
                                                            </p>

                                                            <div
                                                                className={`mt-1.5 flex items-center justify-end gap-1 text-[10px] ${isMine
                                                                        ? "text-white/75"
                                                                        : "text-slate-400"
                                                                    }`}
                                                            >
                                                                {message.time}

                                                                {isMine && (
                                                                    <CheckCheck
                                                                        size={13}
                                                                    />
                                                                )}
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
                                            onChange={(event) =>
                                                setDraft(event.target.value)
                                            }
                                            placeholder="Mesajını yaz..."
                                            aria-label="Mesajını yaz"
                                            className="min-w-0 flex-1 rounded-2xl border border-[#F0D3DF] bg-[#FFF8FA] px-4 py-3.5 text-sm text-[#37243B] outline-none focus:border-[#AD477A]"
                                        />

                                        <button
                                            type="submit"
                                            disabled={!draft.trim()}
                                            aria-label="Mesaj gönder"
                                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#AD477A] text-white transition hover:bg-[#963A69] disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            <Send size={19} />
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <div className="flex flex-1 flex-col items-center justify-center px-5 text-center">
                                    <MessageCircle
                                        size={42}
                                        className="text-[#AD477A]"
                                    />

                                    <p className="mt-4 text-sm text-slate-500">
                                        Henüz bir konuşma seçilmedi.
                                    </p>
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Demo açıklaması */}
                    <p className="mt-4 text-center text-xs text-slate-400">
                        Bu mesajlaşma ekranı örnek verilerle hazırlanmıştır.
                        Gerçek mesajlaşma backend entegrasyonuyla etkinleştirilecektir.
                    </p>
                </div>
            </main>

            <Footer />
        </>
    );
}
