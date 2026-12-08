
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    Heart,
    MessageCircle,
    Search,
    SlidersHorizontal,
    Sparkles,
    UsersRound,
    PenLine,
    LockKeyhole,
    ChevronDown,
    ChevronUp,
} from "lucide-react";
import { motion } from "motion/react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import {
    communityCategories,
    mockCommunityPosts,
    type CommunityCategory,
    type CommunityPost,
} from "@/data/mockCommunity";

type CategoryFilter = "Tümü" | CommunityCategory;

const filters: CategoryFilter[] = [
    "Tümü",
    ...communityCategories,
];

export default function CommunityPage() {
    const [posts] = useState<CommunityPost[]>(
        mockCommunityPosts
    );

    const [category, setCategory] =
        useState<CategoryFilter>("Tümü");

    const [search, setSearch] = useState("");

    const [expandedComments, setExpandedComments] =
        useState<string[]>([]);

    // Gerçek oturum sistemi henüz bağlı değil.
    // Bu nedenle etkileşimler giriş sayfasına yönlendiriliyor.
    const loginUrl =
        "/giris?redirect=%2Fcommunity";

    const filteredPosts = useMemo(() => {
        const query = search
            .trim()
            .toLocaleLowerCase("tr-TR");

        return posts.filter((post) => {
            const matchesCategory =
                category === "Tümü" ||
                post.category === category;

            const searchableText = [
                post.title,
                post.content,
                post.author,
                post.business,
                post.category,
            ]
                .join(" ")
                .toLocaleLowerCase("tr-TR");

            const matchesSearch =
                !query || searchableText.includes(query);

            return matchesCategory && matchesSearch;
        });
    }, [posts, category, search]);

    const toggleComments = (postId: string) => {
        setExpandedComments((current) =>
            current.includes(postId)
                ? current.filter((id) => id !== postId)
                : [...current, postId]
        );
    };

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#FFF7FA] pb-20 pt-28">
                <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

                    {/* ÜST BAŞLIK */}
                    <div className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                        <div>
                            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#FBE5EF] px-4 py-2 text-xs font-bold tracking-wide text-[#AD477A]">
                                <Sparkles size={15} />
                                HANIMELİ TOPLULUĞU
                            </div>

                            <h1 className="text-3xl font-bold tracking-tight text-[#37243B] sm:text-4xl lg:text-[44px]">
                                Birlikte daha güçlüyüz.
                            </h1>

                            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                                Sorularını paylaş, deneyimlerden ilham al
                                ve senin gibi üreten kadınlarla bağlantı kur.
                            </p>
                        </div>

                        <Link
                            href={loginUrl}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#AD477A] px-5 py-3.5 text-sm font-bold text-white shadow-[0_10px_25px_rgba(173,71,122,0.16)] transition hover:bg-[#963A69]"
                        >
                            <PenLine size={17} />
                            Gönderi Oluştur
                        </Link>
                    </div>

                    <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">

                        {/* SOL: TOPLULUK AKIŞI */}
                        <div className="min-w-0 space-y-5">

                            {/* ARAMA VE FİLTRE */}
                            <div className="rounded-[22px] border border-[#F0DCE5] bg-white p-4 shadow-sm sm:p-5">
                                <div className="relative">
                                    <Search
                                        size={19}
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#AD477A]"
                                    />

                                    <input
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        placeholder="Toplulukta konu veya üretici ara..."
                                        aria-label="Toplulukta ara"
                                        className="w-full rounded-2xl border border-[#F0DCE5] bg-[#FFF9FB] py-3.5 pl-12 pr-4 text-sm text-[#37243B] outline-none transition focus:border-[#AD477A]"
                                    />
                                </div>

                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                    <SlidersHorizontal
                                        size={16}
                                        className="mr-1 text-[#AD477A]"
                                    />

                                    {filters.map((filter) => (
                                        <button
                                            key={filter}
                                            type="button"
                                            onClick={() =>
                                                setCategory(filter)
                                            }
                                            aria-pressed={
                                                category === filter
                                            }
                                            className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${category === filter
                                                ? "bg-[#AD477A] text-white"
                                                : "bg-[#FFF0F6] text-[#8C607A] hover:bg-[#FBE1EC]"
                                                }`}
                                        >
                                            {filter}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* SONUÇ BİLGİSİ */}
                            <div className="flex items-center justify-between px-1">
                                <h2 className="text-sm font-bold text-[#37243B]">
                                    Topluluk Paylaşımları
                                </h2>

                                <span className="text-xs text-slate-400">
                                    {filteredPosts.length} gönderi
                                </span>
                            </div>

                            {/* GÖNDERİLER */}
                            {filteredPosts.length === 0 ? (
                                <div className="rounded-[22px] border border-[#F0DCE5] bg-white px-6 py-16 text-center">
                                    <Search
                                        size={36}
                                        className="mx-auto text-[#D6A1BA]"
                                    />

                                    <h3 className="mt-4 text-lg font-bold text-[#37243B]">
                                        Sonuç bulunamadı
                                    </h3>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Farklı bir kelime veya kategori
                                        deneyebilirsin.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch("");
                                            setCategory("Tümü");
                                        }}
                                        className="mt-5 text-sm font-semibold text-[#AD477A] hover:underline"
                                    >
                                        Filtreleri Temizle
                                    </button>
                                </div>
                            ) : (
                                filteredPosts.map((post, index) => {
                                    const commentsOpen =
                                        expandedComments.includes(post.id);

                                    return (
                                        <motion.article
                                            key={post.id}
                                            initial={{
                                                opacity: 0,
                                                y: 16,
                                            }}
                                            animate={{
                                                opacity: 1,
                                                y: 0,
                                            }}
                                            transition={{
                                                duration: 0.35,
                                                delay: Math.min(
                                                    index * 0.06,
                                                    0.25
                                                ),
                                            }}
                                            className="overflow-hidden rounded-[22px] border border-[#F0DCE5] bg-white shadow-[0_8px_30px_rgba(55,36,59,0.035)]"
                                        >
                                            <div className="p-5 sm:p-7">

                                                {/* YAZAR */}
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <div
                                                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-white"
                                                            style={{
                                                                backgroundColor:
                                                                    post.avatarColor,
                                                            }}
                                                        >
                                                            {post.initials}
                                                        </div>

                                                        <div className="min-w-0">
                                                            <h3 className="truncate text-sm font-bold text-[#37243B]">
                                                                {post.author}
                                                            </h3>

                                                            <p className="mt-1 truncate text-xs text-slate-400">
                                                                {post.business}
                                                                {" · "}
                                                                {post.time}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <span className="shrink-0 rounded-full bg-[#FFF0F6] px-3 py-1.5 text-[11px] font-semibold text-[#AD477A]">
                                                        {post.category}
                                                    </span>
                                                </div>

                                                {/* İÇERİK */}
                                                <div className="mt-5">
                                                    <h3 className="text-lg font-bold leading-snug text-[#37243B] sm:text-xl">
                                                        {post.title}
                                                    </h3>

                                                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                                                        {post.content}
                                                    </p>
                                                </div>

                                                {/* ETKİLEŞİMLER */}
                                                <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-[#F4E6ED] pt-4">

                                                    <Link
                                                        href={loginUrl}
                                                        className="flex items-center gap-2 text-sm text-slate-500 transition hover:text-[#AD477A]"
                                                        aria-label="Beğenmek için giriş yap"
                                                    >
                                                        <Heart size={19} />
                                                        <span>
                                                            {post.likes}
                                                        </span>
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            toggleComments(
                                                                post.id
                                                            )
                                                        }
                                                        className="flex items-center gap-2 text-sm text-slate-500 transition hover:text-[#AD477A]"
                                                    >
                                                        <MessageCircle
                                                            size={19}
                                                        />
                                                        <span>
                                                            {post.comments.length} yorum
                                                        </span>

                                                        {commentsOpen ? (
                                                            <ChevronUp
                                                                size={15}
                                                            />
                                                        ) : (
                                                            <ChevronDown
                                                                size={15}
                                                            />
                                                        )}
                                                    </button>

                                                    <span className="ml-auto flex items-center gap-1.5 text-[11px] text-slate-400">
                                                        <LockKeyhole
                                                            size={13}
                                                        />
                                                        Etkileşim için giriş yap
                                                    </span>
                                                </div>
                                            </div>

                                            {/* YORUMLAR */}
                                            {commentsOpen && (
                                                <div className="border-t border-[#F4E6ED] bg-[#FFFAFC] px-5 py-5 sm:px-7">
                                                    <h4 className="mb-4 text-sm font-bold text-[#37243B]">
                                                        Yorumlar
                                                    </h4>

                                                    {post.comments.length === 0 ? (
                                                        <p className="text-sm text-slate-500">
                                                            Henüz yorum yapılmamış.
                                                        </p>
                                                    ) : (
                                                        <div className="space-y-4">
                                                            {post.comments.map(
                                                                (comment) => (
                                                                    <div
                                                                        key={comment.id}
                                                                        className="flex gap-3"
                                                                    >
                                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F0D7E3] text-[11px] font-bold text-[#AD477A]">
                                                                            {comment.initials}
                                                                        </div>

                                                                        <div className="min-w-0 flex-1 rounded-2xl bg-white px-4 py-3">
                                                                            <div className="flex flex-wrap items-center gap-2">
                                                                                <span className="text-xs font-bold text-[#37243B]">
                                                                                    {comment.author}
                                                                                </span>

                                                                                <span className="text-[10px] text-slate-400">
                                                                                    {comment.time}
                                                                                </span>
                                                                            </div>

                                                                            <p className="mt-1.5 text-sm leading-6 text-slate-600">
                                                                                {comment.text}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                )
                                                            )}
                                                        </div>
                                                    )}

                                                    <Link
                                                        href={loginUrl}
                                                        className="mt-5 flex w-full items-center justify-between rounded-2xl border border-[#F0DCE5] bg-white px-4 py-3 text-sm text-slate-400 transition hover:border-[#DCA5BE]"
                                                    >
                                                        Yorum yazmak için giriş yap
                                                        <ArrowRight
                                                            size={17}
                                                            className="text-[#AD477A]"
                                                        />
                                                    </Link>
                                                </div>
                                            )}
                                        </motion.article>
                                    );
                                })
                            )}
                        </div>

                        {/* SAĞ: TOPLULUK BİLGİLERİ */}
                        <aside className="space-y-5">

                            {/* HOŞ GELDİN */}
                            <div className="overflow-hidden rounded-[22px] bg-[#37243B] p-6 text-white">
                                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                                    <UsersRound
                                        size={25}
                                        className="text-[#E6A7C4]"
                                    />
                                </div>

                                <h2 className="text-xl font-bold leading-snug">
                                    Hanımeli&apos;nde
                                    <br />
                                    söz senin!
                                </h2>

                                <p className="mt-3 text-sm leading-6 text-[#E5CEDB]">
                                    Deneyimlerini paylaş, sorular sor
                                    ve üretici topluluğunun bir parçası ol.
                                </p>

                                <Link
                                    href="/kayit"
                                    className="mt-6 flex items-center justify-between rounded-xl bg-[#AD477A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#963A69]"
                                >
                                    Topluluğa Katıl
                                    <ArrowRight size={17} />
                                </Link>
                            </div>

                            {/* KATEGORİLER */}
                            <div className="rounded-[22px] border border-[#F0DCE5] bg-white p-6">
                                <h3 className="text-base font-bold text-[#37243B]">
                                    Konu Başlıkları
                                </h3>

                                <p className="mt-2 text-xs leading-5 text-slate-500">
                                    İlgi alanına göre paylaşımları keşfet.
                                </p>

                                <div className="mt-5 space-y-2">
                                    {communityCategories.map(
                                        (item) => (
                                            <button
                                                key={item}
                                                type="button"
                                                onClick={() =>
                                                    setCategory(item)
                                                }
                                                className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm transition ${category === item
                                                    ? "bg-[#FFF0F6] font-bold text-[#AD477A]"
                                                    : "text-[#665267] hover:bg-[#FFF7FA]"
                                                    }`}
                                            >
                                                {item}
                                                <ArrowRight
                                                    size={15}
                                                />
                                            </button>
                                        )
                                    )}
                                </div>
                            </div>

                            {/* BİLGİLENDİRME */}
                            <div className="rounded-[22px] border border-[#F0DCE5] bg-white p-6">
                                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0F6]">
                                    <LockKeyhole
                                        size={19}
                                        className="text-[#AD477A]"
                                    />
                                </div>

                                <h3 className="text-sm font-bold text-[#37243B]">
                                    Topluluk Kuralları
                                </h3>

                                <p className="mt-2 text-xs leading-6 text-slate-500">
                                    Saygılı iletişim kur, deneyimlerini
                                    paylaş ve diğer üyelerin çalışmalarına
                                    değer ver.
                                </p>

                                <p className="mt-3 text-xs leading-6 text-slate-500">
                                    Gönderi oluşturma yalnızca üretici
                                    hesaplarına açıktır. Müşteriler
                                    paylaşımlara yorum yapabilir ve
                                    beğenebilir.
                                </p>
                            </div>
                        </aside>
                    </div>

                    <p className="mt-8 text-center text-xs text-slate-400">
                        Topluluk içerikleri şu anda örnek verilerle
                        gösterilmektedir. Gerçek gönderiler ve kullanıcı
                        yetkileri backend entegrasyonuyla etkinleştirilecektir.
                    </p>
                </div>
            </main>

            <Footer />
        </>
    );
}
