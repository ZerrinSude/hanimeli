
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
    UserRound,
    Store,
    CalendarDays,
    Heart,
    MessageCircle,
    PenLine,
    ArrowUpRight,
    ArrowRight,
    LayoutDashboard,
    LoaderCircle,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HanimeliPageIntro from "@/components/ui/HanimeliPageIntro";
import Button from "@/components/ui/Button";
import LevelBadge from "@/components/ui/LevelBadge";

import {
    createSupabaseBrowserClient,
} from "@/lib/supabase/client";

import {
    getCommunityFeed,
    type RealCommunityPost,
} from "@/lib/repositories/community";

import {
    getMyActivitySummary,
    type ActivitySummary,
} from "@/lib/repositories/activity";

type Profile = {
    id: string;
    first_name: string;
    last_name: string;
    role: "producer" | "customer";
    created_at: string;
};

type Producer = {
    slug: string;
    brand: string;
    is_published: boolean;
};

type Statistics = {
    posts: number;
    comments: number;
    likes: number;
};

export default function ProfilePage() {
    const router = useRouter();

    const [supabase] = useState(
        () => createSupabaseBrowserClient()
    );

    const [profile, setProfile] =
        useState<Profile | null>(null);

    const [producer, setProducer] =
        useState<Producer | null>(null);

    const [posts, setPosts] =
        useState<RealCommunityPost[]>([]);

    const [statistics, setStatistics] =
        useState<Statistics>({
            posts: 0,
            comments: 0,
            likes: 0,
        });

    /** Üretici hesaplarında dolu; müşteride null kalır. */
    const [activity, setActivity] =
        useState<ActivitySummary | null>(null);

    /**
     * Müşteri rozeti. Puan sistemi dışındadır: son 30 gündeki topluluk
     * etkinliğinden türetilir, deftere hiç satır yazılmaz.
     */
    const [isActiveMember, setIsActiveMember] = useState(false);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let mounted = true;

        const loadProfile = async () => {
            try {
                const {
                    data: { user },
                    error: authError,
                } = await supabase.auth.getUser();

                if (authError || !user) {
                    router.replace("/giris?redirect=%2Fprofile");
                    return;
                }

                const {
                    data: profileData,
                    error: profileError,
                } = await supabase
                    .from("profiles")
                    .select(
                        "id, first_name, last_name, role, created_at"
                    )
                    .eq("id", user.id)
                    .single();

                if (profileError) throw profileError;

                // "Aktif üye" penceresi: son 30 gün.
                const since = new Date(
                    Date.now() - 30 * 24 * 60 * 60 * 1000
                ).toISOString();

                const [
                    postsResult,
                    commentsResult,
                    likesResult,
                    recentPostsResult,
                    recentCommentsResult,
                    summary,
                    feed,
                ] = await Promise.all([
                    supabase
                        .from("community_posts")
                        .select("id", {
                            count: "exact",
                            head: true,
                        })
                        .eq("author_id", user.id),

                    supabase
                        .from("community_comments")
                        .select("id", {
                            count: "exact",
                            head: true,
                        })
                        .eq("author_id", user.id),

                    supabase
                        .from("community_likes")
                        .select("post_id", {
                            count: "exact",
                            head: true,
                        })
                        .eq("user_id", user.id),

                    supabase
                        .from("community_posts")
                        .select("id", {
                            count: "exact",
                            head: true,
                        })
                        .eq("author_id", user.id)
                        .gte("created_at", since),

                    supabase
                        .from("community_comments")
                        .select("id", {
                            count: "exact",
                            head: true,
                        })
                        .eq("author_id", user.id)
                        .gte("created_at", since),

                    // Müşteri hesabında null döner; ayrı dal gerekmez.
                    getMyActivitySummary(supabase),

                    getCommunityFeed(),
                ]);

                if (postsResult.error) {
                    throw postsResult.error;
                }

                if (commentsResult.error) {
                    throw commentsResult.error;
                }

                if (likesResult.error) {
                    throw likesResult.error;
                }

                if (recentPostsResult.error) {
                    throw recentPostsResult.error;
                }

                if (recentCommentsResult.error) {
                    throw recentCommentsResult.error;
                }

                let producerData: Producer | null = null;

                if (profileData.role === "producer") {
                    const { data, error } = await supabase
                        .from("producers")
                        .select(
                            "slug, brand, is_published"
                        )
                        .eq("user_id", user.id)
                        .maybeSingle();

                    if (error) throw error;

                    producerData = data;
                }

                if (!mounted) return;

                setProfile(profileData as Profile);
                setProducer(producerData);

                setStatistics({
                    posts: postsResult.count ?? 0,
                    comments: commentsResult.count ?? 0,
                    likes: likesResult.count ?? 0,
                });

                setActivity(summary);

                // Son 30 günde en az bir paylaşım ya da üç yorum.
                setIsActiveMember(
                    (recentPostsResult.count ?? 0) >= 1 ||
                        (recentCommentsResult.count ?? 0) >= 3
                );

                setPosts(
                    feed.filter(
                        (post) => post.authorId === user.id
                    )
                );
            } catch (err) {
                console.error("Profil yüklenemedi:", err);

                if (mounted) {
                    setError(
                        "Profil bilgileri yüklenemedi. Lütfen tekrar dene."
                    );
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        void loadProfile();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(
            (event) => {
                if (event === "SIGNED_OUT") {
                    mounted = false;
                    setProfile(null);
                    router.replace("/giris");
                }
            }
        );

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, [supabase, router]);

    const initials = profile
        ? `${profile.first_name.charAt(0)}${profile.last_name.charAt(0)}`
            .toLocaleUpperCase("tr-TR")
        : "";

    const fullName = profile
        ? `${profile.first_name} ${profile.last_name}`
        : "";

    const isProducer = profile?.role === "producer";

    const memberSince = profile
        ? new Date(profile.created_at).toLocaleDateString(
            "tr-TR",
            {
                day: "numeric",
                month: "long",
                year: "numeric",
            }
        )
        : "";

    const statItems = [
        {
            label: "Paylaşımlarım",
            value: statistics.posts,
            icon: PenLine,
        },
        {
            label: "Yorumlarım",
            value: statistics.comments,
            icon: MessageCircle,
        },
        {
            label: "Beğenilerim",
            value: statistics.likes,
            icon: Heart,
        },
    ];

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-soft-bg pt-20">
                <HanimeliPageIntro
                    label="HANIMELİ HESABIM"
                    icon={<UserRound size={15} />}
                    title="Profilim"
                    description="Hesap bilgilerini ve topluluktaki etkinliklerini görüntüle."
                />
                <div className="mx-auto max-w-7xl px-5 pb-20 pt-6 sm:px-8 sm:pt-8 lg:px-10">

                    {loading ? (
                        <div className="rounded-[24px] border border-[#F0DCE5] bg-white px-6 py-20 text-center">
                            <LoaderCircle
                                size={32}
                                className="mx-auto animate-spin text-[#AD477A]"
                            />

                            <p className="mt-4 text-sm text-slate-500">
                                Profil bilgileri yükleniyor...
                            </p>
                        </div>
                    ) : error ? (
                        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-sm text-red-600">
                            {error}

                            <button
                                type="button"
                                onClick={() =>
                                    window.location.reload()
                                }
                                className="ml-3 font-bold underline"
                            >
                                Tekrar Dene
                            </button>
                        </div>
                    ) : profile ? (
                        <div className="space-y-6">

                            {/* PROFİL KARTI */}
                            <section className="rounded-[26px] border border-soft-border bg-white p-5 shadow-sm sm:p-7">


                                <div>

                                    <div className="flex flex-wrap items-center justify-between gap-4">

                                        <div className="flex min-w-0 items-center gap-4">
                                            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-brand text-xl font-bold text-white">
                                                {initials}
                                            </div>

                                            <div className="min-w-0">
                                                <h2 className="break-words text-2xl font-bold text-heading">
                                                    {fullName}
                                                </h2>

                                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F6] px-3 py-1.5 text-xs font-semibold text-[#AD477A]">
                                                        {isProducer ? (
                                                            <Store size={14} />
                                                        ) : (
                                                            <UserRound size={14} />
                                                        )}

                                                        {isProducer
                                                            ? "Üretici hesabı"
                                                            : "Müşteri hesabı"}
                                                    </span>

                                                    {/* Üretici: puandan gelen seviye.
                                                        Müşteri: puansız "aktif üye" rozeti. */}
                                                    {isProducer ? (
                                                        <LevelBadge
                                                            level={activity?.level}
                                                        />
                                                    ) : (
                                                        isActiveMember && (
                                                            <span
                                                                title="Son 30 günde toplulukta etkin oldun."
                                                                className="inline-flex items-center rounded-full border border-soft-border bg-[#FFF0F5] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-brand"
                                                            >
                                                                Aktif Üye
                                                            </span>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                    </div>

                                    <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
                                        <CalendarDays
                                            size={16}
                                            className="text-[#AD477A]"
                                        />
                                        {memberSince} tarihinden beri üye
                                    </div>

                                    {/* İSTATİSTİKLER */}
                                    <div className="mt-6 grid grid-cols-3 gap-2 border-t border-soft-border pt-5 sm:gap-3">
                                        {statItems.map((item) => {
                                            const Icon = item.icon;

                                            return (
                                                <div
                                                    key={item.label}
                                                    className="rounded-2xl bg-soft-bg px-1 py-4 text-center sm:px-4"
                                                >
                                                    <Icon
                                                        size={20}
                                                        className="mx-auto text-[#AD477A]"
                                                    />

                                                    <p className="mt-2 text-2xl font-bold text-[#37243B]">
                                                        {item.value}
                                                    </p>

                                                    <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-xs">
                                                        {item.label}
                                                    </p>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </section>

                            {/* ÜRETİCİ PROFİLİ */}
                            {isProducer && (
                                <section className="relative isolate overflow-hidden rounded-[26px] bg-heading p-5 text-white sm:p-7">

                                    <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 -z-10 size-64 rounded-full bg-brand/35 blur-3xl" />
                                    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">

                                        <div>
                                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                                                <Store
                                                    size={24}
                                                    className="text-[#E6A7C4]"
                                                />
                                            </div>

                                            <h2 className="text-xl font-bold">
                                                Üretici Profilim
                                            </h2>

                                            <p className="mt-2 text-sm leading-6 text-[#E5CEDB]">
                                                {producer
                                                    ? producer.brand
                                                    : "Henüz yayınlanmış bir üretici profilin bulunmuyor."}
                                            </p>

                                            <p className="mt-1 text-xs leading-6 text-[#D5B8CD]">
                                                Atölyeni tanıt, üretim
                                                bilgilerini düzenle ve
                                                yeni bağlantılar kur.
                                            </p>

                                            {activity && (
                                                <p className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#E5CEDB]">
                                                    <LevelBadge
                                                        level={activity.level}
                                                        tone="dark"
                                                    />

                                                    {activity.nextLevel
                                                        ? `${activity.nextLevel} seviyesine ${Math.ceil(
                                                              activity.pointsToNext
                                                          )} puan kaldı.`
                                                        : "En üst seviyedesin."}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap gap-3">

                                            {producer?.is_published && (
                                                <Link
                                                    href={`/producers/${producer.slug}`}
                                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#AD477A] px-4 py-3 text-sm font-bold transition hover:bg-[#963A69]"
                                                >
                                                    Profilimi Görüntüle
                                                    <ArrowUpRight size={17} />
                                                </Link>
                                            )}

                                            <Button href="/producer-panel" variant="primary" size="sm">
                                                <LayoutDashboard size={17} />

                                                {producer
                                                    ? "Üretici Panelim"
                                                    : "Profilimi Yönet"}
                                            </Button>
                                        </div>
                                    </div>
                                </section>
                            )}

                            {/* TOPLULUK PAYLAŞIMLARI */}
                            <section className="rounded-[26px] border border-soft-border bg-white p-5 shadow-sm sm:p-7">

                                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-bold text-[#37243B]">
                                            Topluluk Paylaşımlarım
                                        </h2>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Toplulukta yayınladığın son gönderiler.
                                        </p>
                                    </div>

                                    <Link
                                        href="/community"
                                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#AD477A] hover:underline"
                                    >
                                        Topluluğa Git
                                        <ArrowRight size={15} />
                                    </Link>
                                </div>

                                {posts.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-brand-soft bg-soft-bg px-5 py-10 text-center">

                                        <PenLine
                                            size={28}
                                            className="mx-auto text-[#D6A1BA]"
                                        />

                                        <h3 className="mt-3 text-sm font-bold text-[#37243B]">
                                            Henüz gösterilecek paylaşım yok
                                        </h3>

                                        <p className="mt-2 text-xs leading-6 text-slate-500">
                                            {isProducer
                                                ? "Toplulukta paylaşım yaparak deneyimlerini diğer üreticilere aktarabilirsin."
                                                : "Topluluk gönderilerini keşfedebilir, beğenebilir ve yorum yapabilirsin."}
                                        </p>

                                        <Link
                                            href="/community"
                                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#AD477A]"
                                        >
                                            Topluluğu Keşfet
                                            <ArrowRight size={15} />
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {posts.map((post) => (
                                            <article
                                                key={post.id}
                                                className="rounded-2xl border border-[#F0DCE5] p-5 transition hover:border-[#DCA5BE]"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">

                                                    <span className="rounded-full bg-[#FFF0F6] px-3 py-1.5 text-[11px] font-semibold text-[#AD477A]">
                                                        {post.category}
                                                    </span>

                                                    <span className="text-xs text-slate-400">
                                                        {post.time}
                                                    </span>
                                                </div>

                                                <h3 className="mt-3 break-words text-base font-bold text-[#37243B]">
                                                    {post.title}
                                                </h3>

                                                <p className="mt-2 line-clamp-2 break-words text-sm leading-6 text-slate-500">
                                                    {post.content}
                                                </p>

                                                <div className="mt-4 flex items-center gap-5 text-xs text-slate-500">

                                                    <span className="flex items-center gap-1.5">
                                                        <Heart
                                                            size={16}
                                                            className="text-[#AD477A]"
                                                        />
                                                        {post.likes} beğeni
                                                    </span>

                                                    <span className="flex items-center gap-1.5">
                                                        <MessageCircle
                                                            size={16}
                                                            className="text-[#AD477A]"
                                                        />
                                                        {post.comments.length} yorum
                                                    </span>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </div>
                    ) : null}
                </div>
            </main>

            <Footer />
        </>
    );
}
