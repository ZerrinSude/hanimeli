
"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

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
    LoaderCircle,
    Send,
    Trash2,
} from "lucide-react";

import { motion } from "motion/react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HanimeliPageIntro from "@/components/ui/HanimeliPageIntro";
import CreatePostModal from "@/components/community/CreatePostModal";
import { normalizeSearchText } from "@/lib/search/normalize-text";

import {
    communityCategories,
    type CommunityCategory,
} from "@/data/mockCommunity";

import {
    getCommunityFeed,
    toggleCommunityLike,
    createCommunityComment,
    deleteCommunityPost,
    deleteCommunityComment,
    type RealCommunityPost,
} from "@/lib/repositories/community";

import {
    createSupabaseBrowserClient,
} from "@/lib/supabase/client";

type CategoryFilter = "Tümü" | CommunityCategory;

type CurrentUser = {
    id: string;
    role: "producer" | "customer";
};

const filters: CategoryFilter[] = [
    "Tümü",
    ...communityCategories,
];

const loginUrl = "/giris?redirect=%2Fcommunity";

function highlightSearchMatches(text: string, terms: string[]) {
    if (terms.length === 0) return text;

    return text.split(/(\s+)/).map((part, index) =>
        terms.some((term) => normalizeSearchText(part).includes(term)) ? (
            <mark key={index} className="rounded bg-[#FBE5EF] text-[#803158]">
                {part}
            </mark>
        ) : part
    );
}

export default function CommunityPage() {
    const router = useRouter();

    const [supabase] = useState(
        () => createSupabaseBrowserClient()
    );

    const [posts, setPosts] =
        useState<RealCommunityPost[]>([]);

    const [currentUser, setCurrentUser] =
        useState<CurrentUser | null>(null);

    const [authLoading, setAuthLoading] = useState(true);
    const canCreatePost = !authLoading && currentUser?.role === "producer";
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [category, setCategory] =
        useState<CategoryFilter>("Tümü");

    const [search, setSearch] = useState("");
    const searchInputRef = useRef<HTMLInputElement>(null);
    const [modalOpen, setModalOpen] = useState(false);

    const [expandedComments, setExpandedComments] =
        useState<string[]>([]);

    const [commentDrafts, setCommentDrafts] =
        useState<Record<string, string>>({});

    const [busyAction, setBusyAction] =
        useState<string | null>(null);

    const requestId = useRef(0);
    const actionLock = useRef(false);
    const invalidatePostRequests = useCallback(() => {
        requestId.current++;
    }, []);

    // Gerçek topluluk gönderilerini getir.
    const loadPosts = useCallback(async () => {
        const request = ++requestId.current;

        try {
            const data = await getCommunityFeed();

            if (request !== requestId.current) return;

            setPosts(data);
        } catch (err) {
            if (request !== requestId.current) return;

            console.error("Topluluk yüklenemedi:", err);

            setError(
                "Gönderiler yüklenemedi. Lütfen tekrar dene."
            );
        } finally {
            if (request === requestId.current) {
                setLoading(false);
            }
        }
    }, []);

    // Kullanıcının oturumunu ve rolünü öğren.
    useEffect(() => {
        let mounted = true;
        let authRequest = 0;

        const loadUser = async () => {
            const request = ++authRequest;

            try {
                const {
                    data: { user },
                    error: userError,
                } = await supabase.auth.getUser();

                if (!mounted || request !== authRequest) {
                    return;
                }

                if (!user) {
                    setCurrentUser(null);
                    return;
                }

                if (userError) throw userError;

                const { data, error } = await supabase
                    .from("profiles")
                    .select("id, role")
                    .eq("id", user.id)
                    .single();

                if (error) throw error;

                if (mounted && request === authRequest) {
                    setCurrentUser(data as CurrentUser);
                }
            } catch (err) {
                console.error("Oturum hatası:", err);

                if (mounted && request === authRequest) {
                    setCurrentUser(null);
                    setError("Hesap bilgileri alınamadı.");
                }
            } finally {
                if (mounted && request === authRequest) {
                    setAuthLoading(false);
                    void loadPosts();
                }
            }
        };

        void loadUser();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event) => {
            if (!mounted) return;

            if (event === "SIGNED_OUT") {
                authRequest++;
                setCurrentUser(null);
                setModalOpen(false);
                setAuthLoading(false);

                setPosts((current) =>
                    current.map((post) => ({
                        ...post,
                        isLiked: false,
                    }))
                );

                setTimeout(() => {
                    if (mounted) void loadPosts();
                }, 0);

                return;
            }

            setTimeout(() => {
                if (mounted) void loadUser();
            }, 0);
        });

        return () => {
            mounted = false;
            invalidatePostRequests();
            subscription.unsubscribe();
        };
    }, [supabase, loadPosts, invalidatePostRequests]);

    // Arama ve kategori filtreleri.
    const searchQuery = search.trim();
    const searchTerms = useMemo(
        () => normalizeSearchText(searchQuery).split(/\s+/).filter(Boolean),
        [searchQuery]
    );

    const filteredPosts = useMemo(() => {
        return posts.filter((post) => {
            if (category !== "Tümü" && post.category !== category) return false;
            if (searchTerms.length === 0) return true;

            const searchableText = normalizeSearchText([
                post.title,
                post.content,
                post.author,
                post.business,
                post.category,
            ].join(" "));

            return searchTerms.every((term) => searchableText.includes(term));
        });
    }, [posts, category, searchTerms]);

    const toggleComments = (postId: string) => {
        setExpandedComments((current) =>
            current.includes(postId)
                ? current.filter((id) => id !== postId)
                : [...current, postId]
        );
    };

    // Gönderi oluşturma yetkisi.
    const handleCreatePost = () => {
        if (!canCreatePost) return;

        setError("");
        setModalOpen(true);
    };

    // Ortak işlem yöneticisi.
    const runAction = async (
        actionId: string,
        action: () => Promise<void>
    ) => {
        if (authLoading || actionLock.current) return;

        if (!currentUser) {
            router.push(loginUrl);
            return;
        }

        actionLock.current = true;
        setBusyAction(actionId);
        setError("");

        try {
            await action();
            await loadPosts();
        } catch (err) {
            console.error("Topluluk işlem hatası:", err);

            setError(
                "İşlem tamamlanamadı. Lütfen tekrar dene."
            );
        } finally {
            actionLock.current = false;
            setBusyAction(null);
        }
    };

    // Beğen veya beğeniyi geri al.
    const handleLike = (post: RealCommunityPost) => {
        void runAction(`like-${post.id}`, async () => {
            await toggleCommunityLike(
                post.id,
                post.isLiked
            );
        });
    };

    // Yorum gönder.
    const handleComment = (postId: string) => {
        const content =
            commentDrafts[postId]?.trim();

        if (!content) return;

        void runAction(`comment-${postId}`, async () => {
            await createCommunityComment(
                postId,
                content
            );

            setCommentDrafts((current) => ({
                ...current,
                [postId]: "",
            }));
        });
    };

    // Gönderiyi sil.
    const handleDeletePost = (postId: string) => {
        if (actionLock.current) return;

        const confirmed = window.confirm(
            "Bu gönderiyi silmek istediğine emin misin? Gönderiye ait yorumlar ve beğeniler de silinecek."
        );

        if (!confirmed) return;

        void runAction(`delete-${postId}`, async () => {
            await deleteCommunityPost(postId);
        });
    };

    // Yorumu sil.
    const handleDeleteComment = (commentId: string) => {
        if (actionLock.current) return;

        const confirmed = window.confirm(
            "Bu yorumu silmek istediğine emin misin?"
        );

        if (!confirmed) return;

        void runAction(`delete-${commentId}`, async () => {
            await deleteCommunityComment(commentId);
        });
    };

    return (
        <>
            <Navbar />

            <CreatePostModal
                open={canCreatePost && modalOpen}
                onClose={() => setModalOpen(false)}
                onCreated={() => {
                    setSearch("");
                    setCategory("Tümü");
                    setError("");
                    void loadPosts();
                }}
            />

            <main className="min-h-screen bg-soft-bg pt-20">
                <HanimeliPageIntro
                    label="HANIMELİ TOPLULUĞU"
                    icon={<Sparkles size={15} />}
                    title="Birlikte daha güçlüyüz."
                    description="Sorularını paylaş, deneyimlerden ilham al ve senin gibi üreten kadınlarla bağlantı kur."
                    action={canCreatePost && (
                        <button
                            type="button"
                            onClick={handleCreatePost}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[#E6A7C4]/40 bg-brand px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                        >
                            <PenLine size={17} aria-hidden="true" />
                            Gönderi Oluştur
                        </button>
                    )}
                />
                <div className="mx-auto max-w-7xl px-5 pb-20 pt-6 sm:px-8 sm:pt-8 lg:px-10">

                    {/* HATA MESAJI */}
                    {error && (
                        <div
                            role="alert"
                            className="mb-6 flex items-center justify-between gap-4 rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-600"
                        >
                            {error}

                            <button
                                type="button"
                                onClick={() => {
                                    setError("");
                                    void loadPosts();
                                }}
                                className="shrink-0 font-semibold underline"
                            >
                                Yenile
                            </button>
                        </div>
                    )}

                    <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">

                        {/* SOL: TOPLULUK AKIŞI */}
                        <div className="min-w-0 space-y-5">

                            {/* ARAMA VE FİLTRE */}
                            <div className="rounded-[28px] border border-soft-border bg-white p-4 shadow-sm sm:p-5">
                                <div className="relative">
                                    <Search
                                        size={19}
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#AD477A]"
                                    />

                                    <input
                                        ref={searchInputRef}
                                        type="search"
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
                            <div className={searchTerms.length
                                ? "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-soft-border bg-white p-4"
                                : "flex items-center justify-between px-1"}>
                                {searchTerms.length ? (
                                    <>
                                        <div className="min-w-0">
                                            <h2 className="text-sm font-bold text-heading">Arama sonuçları</h2>
                                            <p role="status" className="mt-1 break-words text-sm text-muted-text">
                                                <span className="font-semibold text-heading">“{searchQuery}”</span>
                                                {loading ? " aranıyor…" : ` için ${filteredPosts.length} eşleşme`}
                                                {category !== "Tümü" && ` · ${category}`}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSearch("");
                                                searchInputRef.current?.focus();
                                            }}
                                            className="rounded-full border border-soft-border px-3 py-2 text-xs font-semibold text-brand hover:bg-soft-bg focus-visible:outline-2 focus-visible:outline-brand"
                                        >
                                            Aramayı temizle
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <h2 className="text-sm font-bold text-heading">Topluluk Paylaşımları</h2>
                                        <span role="status" className="text-xs text-muted-text">
                                            {loading ? "Yükleniyor..." : `${filteredPosts.length} gönderi`}
                                        </span>
                                    </>
                                )}
                            </div>

                            {/* YÜKLENİYOR */}
                            {loading ? (
                                <div className="rounded-[22px] border border-[#F0DCE5] bg-white px-6 py-16 text-center">
                                    <LoaderCircle
                                        size={32}
                                        className="mx-auto animate-spin text-[#AD477A]"
                                    />

                                    <p className="mt-4 text-sm text-slate-500">
                                        Gönderiler yükleniyor...
                                    </p>
                                </div>
                            ) : filteredPosts.length === 0 ? (

                                /* BOŞ DURUM */
                                <div className="rounded-[22px] border border-[#F0DCE5] bg-white px-6 py-16 text-center">
                                    <MessageCircle
                                        size={38}
                                        className="mx-auto text-[#D6A1BA]"
                                    />

                                    <h3 className="mt-4 text-lg font-bold text-[#37243B]">
                                        {posts.length === 0
                                            ? "Henüz paylaşım bulunmuyor"
                                            : "Sonuç bulunamadı"}
                                    </h3>

                                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                        {posts.length === 0
                                            ? "Topluluğun ilk paylaşımıyla yeni bağlantıların başlangıcını yap."
                                            : "Farklı bir kelime veya kategori deneyebilirsin."}
                                    </p>

                                    {posts.length === 0 ? (
                                        canCreatePost && (
                                            <button
                                                type="button"
                                                onClick={handleCreatePost}
                                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#AD477A] px-5 py-3 text-sm font-bold text-white hover:bg-[#963A69]"
                                            >
                                                <PenLine size={17} />
                                                İlk Gönderiyi Oluştur
                                            </button>
                                        )
                                    ) : (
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
                                    )}
                                </div>
                            ) : (

                                /* GERÇEK GÖNDERİLER */
                                filteredPosts.map((post, index) => {
                                    const commentsOpen =
                                        expandedComments.includes(post.id);

                                    const isOwner =
                                        currentUser?.id === post.authorId;

                                    return (
                                        <motion.article
                                            key={post.id}
                                            initial={{ opacity: 0, y: 16 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                duration: 0.35,
                                                delay: Math.min(
                                                    index * 0.06,
                                                    0.25
                                                ),
                                            }}
                                            className="overflow-hidden rounded-[28px] border border-soft-border bg-white shadow-[0_8px_30px_rgba(55,36,59,0.035)]"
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
                                                                {highlightSearchMatches(post.author, searchTerms)}
                                                            </h3>

                                                            <p className="mt-1 truncate text-xs text-slate-400">
                                                                {highlightSearchMatches(post.business, searchTerms)}
                                                                {" · "}
                                                                {post.time}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                                                        <span className="rounded-full bg-[#FFF0F6] px-3 py-1.5 text-[11px] font-semibold text-[#AD477A]">
                                                            {highlightSearchMatches(post.category, searchTerms)}
                                                        </span>

                                                        {isOwner && (
                                                            <button
                                                                type="button"
                                                                title="Gönderiyi sil"
                                                                aria-label="Gönderiyi sil"
                                                                disabled={busyAction !== null}
                                                                onClick={() =>
                                                                    handleDeletePost(post.id)
                                                                }
                                                                className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* İÇERİK */}
                                                <div className="mt-5">
                                                    <h3 className="break-words text-lg font-bold leading-snug text-[#37243B] sm:text-xl">
                                                        {highlightSearchMatches(post.title, searchTerms)}
                                                    </h3>

                                                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                                                        {highlightSearchMatches(post.content, searchTerms)}
                                                    </p>
                                                </div>

                                                {/* ETKİLEŞİMLER */}
                                                <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-[#F4E6ED] pt-4">

                                                    {currentUser && !authLoading ? (
                                                    <button
                                                        type="button"
                                                        disabled={busyAction !== null}
                                                        onClick={() =>
                                                            handleLike(post)
                                                        }
                                                        aria-pressed={post.isLiked}
                                                        aria-label={
                                                            post.isLiked
                                                                ? "Beğeniyi geri al"
                                                                : "Gönderiyi beğen"
                                                        }
                                                        className={`flex items-center gap-2 text-sm transition disabled:opacity-60 ${post.isLiked
                                                                ? "font-semibold text-[#AD477A]"
                                                                : "text-slate-500 hover:text-[#AD477A]"
                                                            }`}
                                                    >
                                                        {busyAction ===
                                                            `like-${post.id}` ? (
                                                            <LoaderCircle
                                                                size={19}
                                                                className="animate-spin"
                                                            />
                                                        ) : (
                                                            <Heart
                                                                size={19}
                                                                fill={
                                                                    post.isLiked
                                                                        ? "currentColor"
                                                                        : "none"
                                                                }
                                                            />
                                                        )}

                                                        <span>{post.likes}</span>
                                                    </button>
                                                    ) : (
                                                        <span className="flex items-center gap-2 text-sm text-slate-500">
                                                            <Heart size={19} aria-hidden="true" />
                                                            {post.likes} beğeni
                                                        </span>
                                                    )}

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            toggleComments(post.id)
                                                        }
                                                        aria-expanded={commentsOpen}
                                                        className="flex items-center gap-2 text-sm text-slate-500 transition hover:text-[#AD477A]"
                                                    >
                                                        <MessageCircle size={19} />

                                                        <span>
                                                            {post.comments.length} yorum
                                                        </span>

                                                        {commentsOpen ? (
                                                            <ChevronUp size={15} />
                                                        ) : (
                                                            <ChevronDown size={15} />
                                                        )}
                                                    </button>

                                                    {!authLoading &&
                                                        !currentUser && (
                                                            <Link href={loginUrl} className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline">
                                                                <LockKeyhole size={13} aria-hidden="true" />
                                                                Etkileşim için giriş yap
                                                            </Link>
                                                        )}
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

                                                                                {currentUser?.id ===
                                                                                    comment.authorId && (
                                                                                        <button
                                                                                            type="button"
                                                                                            title="Yorumu sil"
                                                                                            aria-label="Yorumu sil"
                                                                                            disabled={busyAction !== null}
                                                                                            onClick={() =>
                                                                                                handleDeleteComment(
                                                                                                    comment.id
                                                                                                )
                                                                                            }
                                                                                            className="ml-auto text-slate-400 hover:text-red-500 disabled:opacity-50"
                                                                                        >
                                                                                            <Trash2 size={14} />
                                                                                        </button>
                                                                                    )}
                                                                            </div>

                                                                            <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                                                                                {comment.text}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                )
                                                            )}
                                                        </div>
                                                    )}

                                                    {/* YORUM YAZMA */}
                                                    {authLoading ? null : currentUser ? (
                                                        <form
                                                            onSubmit={(event) => {
                                                                event.preventDefault();
                                                                handleComment(post.id);
                                                            }}
                                                            className="mt-5 flex items-end gap-3"
                                                        >
                                                            <textarea
                                                                rows={2}
                                                                maxLength={1000}
                                                                aria-label="Yorumun"
                                                                placeholder="Bir yorum yaz..."
                                                                value={
                                                                    commentDrafts[post.id] ?? ""
                                                                }
                                                                disabled={busyAction !== null}
                                                                onChange={(event) =>
                                                                    setCommentDrafts(
                                                                        (current) => ({
                                                                            ...current,
                                                                            [post.id]:
                                                                                event.target.value,
                                                                        })
                                                                    )
                                                                }
                                                                className="min-w-0 flex-1 resize-y rounded-2xl border border-[#F0DCE5] bg-white px-4 py-3 text-sm text-[#37243B] outline-none transition focus:border-[#AD477A]"
                                                            />

                                                            <button
                                                                type="submit"
                                                                aria-label="Yorumu gönder"
                                                                disabled={
                                                                    busyAction !== null ||
                                                                    !commentDrafts[post.id]?.trim()
                                                                }
                                                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#AD477A] text-white transition hover:bg-[#963A69] disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                {busyAction ===
                                                                    `comment-${post.id}` ? (
                                                                    <LoaderCircle
                                                                        size={19}
                                                                        className="animate-spin"
                                                                    />
                                                                ) : (
                                                                    <Send size={19} />
                                                                )}
                                                            </button>
                                                        </form>
                                                    ) : (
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
                                                    )}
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
                            <div className="overflow-hidden rounded-[28px] bg-heading p-6 text-white">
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

                                {!authLoading &&
                                    (canCreatePost ? (
                                        <button
                                            type="button"
                                            onClick={handleCreatePost}
                                            className="mt-6 flex w-full items-center justify-between rounded-xl bg-[#AD477A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#963A69]"
                                        >
                                            Bir Şeyler Paylaş
                                            <PenLine size={17} />
                                        </button>
                                    ) : currentUser ? (
                                        <div className="mt-6 rounded-xl bg-white/10 px-4 py-3 text-xs leading-6 text-[#F3C5DA]">
                                            Topluluğun bir parçasısın.
                                            Gönderilere yorum yapabilir
                                            ve beğenebilirsin.
                                        </div>
                                    ) : (
                                        <Link
                                            href="/kayit"
                                            className="mt-6 flex items-center justify-between rounded-xl bg-[#AD477A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#963A69]"
                                        >
                                            Topluluğa Katıl
                                            <ArrowRight size={17} />
                                        </Link>
                                    ))}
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
                                    {communityCategories.map((item) => (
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
                                            <ArrowRight size={15} />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* TOPLULUK KURALLARI */}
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
                </div>
            </main>

            <Footer />
        </>
    );
}
