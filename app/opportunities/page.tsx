
"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import {
    AlertTriangle,
    ArrowRight,
    BookOpen,
    CalendarDays,
    ChevronDown,
    ExternalLink,
    FilterX,
    GraduationCap,
    Lightbulb,
    Loader2,
    Newspaper,
    Search,
    SlidersHorizontal,
    Sparkles,
    Target,
    Users,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Button from "@/components/ui/Button";
import InViewReveal from "@/components/ui/InViewReveal";
import SearchResultSummary from "@/components/search/SearchResultSummary";
import SearchTermHighlight from "@/components/search/SearchTermHighlight";
import { normalizeSearchText } from "@/lib/search/normalize-text";

import type {
    ExternalNewsItem,
    Opportunity,
    OpportunityCategory,
} from "@/lib/opportunities/types";

type OpportunitiesResponse = {
    success: boolean;
    opportunities: Opportunity[];
    /** Fırsat değil, haber. Ayrı bölümde gösterilir. */
    news?: ExternalNewsItem[];
};

const categoryIcons: Record<
    OpportunityCategory,
    typeof BookOpen
> = {
    Eğitim: BookOpen,
    Destek: Target,
    Etkinlik: CalendarDays,
    Mentorluk: Users,
};

const categoryColors: Record<
    OpportunityCategory,
    string
> = {
    Eğitim: "#AD477A",
    Destek: "#704A85",
    Etkinlik: "#B76A88",
    Mentorluk: "#79527D",
};

/** Haber bölümünde ilk açılışta gösterilen kart sayısı. */
const NEWS_PREVIEW_COUNT = 6;

function getStatusLabel(item: Opportunity): string {
    switch (item.applicationState) {
        case "open":
            return "Başvurular açık";
        case "closed":
            return "Başvurular kapalı";
        case "upcoming":
            return "Yakında başlayacak";
        default:
            return "Başvuru durumu doğrulanmadı";
    }
}

export default function OpportunitiesPage() {
    return (
        <Suspense fallback={null}>
            <OpportunityFilters />
        </Suspense>
    );
}

const categorySlugs: Record<OpportunityCategory, string> = {
    "Eğitim": "egitim",
    "Destek": "destek",
    "Mentorluk": "mentorluk",
    "Etkinlik": "etkinlik",
};

const categoryNames = Object.keys(categorySlugs) as OpportunityCategory[];

function OpportunityFilters() {
    const params = useSearchParams();
    const category = categoryNames.find(
        (name) => categorySlugs[name] === params.get("category")
    ) ?? "All";

    function setCategory(value: string) {
        const url = new URL(window.location.href);
        const name = categoryNames.find((item) => item === value);
        if (name) url.searchParams.set("category", categorySlugs[name]);
        else url.searchParams.delete("category");
        window.history.replaceState(null, "", url);
    }

    const [opportunities, setOpportunities] = useState<
        Opportunity[]
    >([]);

    /**
     * Kadın girişimciliği haberleri. Fırsat listesinden ayrı tutuluyor:
     * TOBB Kadın Girişimciler Kurulu arşivi ağırlıklı olarak geçmiş
     * etkinlik haberi içeriyor, bunları "fırsat" diye göstermek
     * yanıltıcı olurdu. Arama ve kategori filtresine de dahil değil.
     */
    const [news, setNews] = useState<ExternalNewsItem[]>([]);

    /** Haberler ilk açılışta kısıtlı; "Tümünü göster" ile genişler. */
    const [showAllNews, setShowAllNews] = useState(false);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const searchInputRef = useRef<HTMLInputElement>(null);
    const searchQuery = search.trim();
    const terms = useMemo(() => normalizeSearchText(searchQuery).split(/\s+/).filter(Boolean), [searchQuery]);

    useEffect(() => {
        const controller = new AbortController();

        async function loadOpportunities() {
            setLoading(true);
            setError(null);

            try {
                const response = await fetch(
                    "/api/opportunities",
                    {
                        signal: controller.signal,
                        cache: "no-store",
                    }
                );

                if (!response.ok) {
                    throw new Error(
                        "Fırsatlar yüklenirken bir sorun oluştu."
                    );
                }

                const data: OpportunitiesResponse =
                    await response.json();

                if (!Array.isArray(data.opportunities)) {
                    throw new Error(
                        "Fırsat verileri beklenen formatta değil."
                    );
                }

                if (!controller.signal.aborted) {
                    setOpportunities(data.opportunities);
                    setNews(
                        Array.isArray(data.news) ? data.news : []
                    );
                }
            } catch (err) {
                if (controller.signal.aborted) return;

                console.error("Fırsatlar hatası:", err);

                setError(
                    err instanceof Error
                        ? err.message
                        : "Fırsatlar yüklenemedi."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadOpportunities();

        return () => controller.abort();
    }, []);

    const categories = categoryNames.filter(
        (name) => name === category || opportunities.some((item) => item.category === name)
    );

    const filteredOpportunities = useMemo(() => {
        return opportunities.filter((item) => {
            const searchableText = normalizeSearchText([
                item.title,
                item.source,
                item.category,
                item.audienceNote ?? "",
                item.applicationNote ?? "",
            ].join(" "));

            return (
                terms.every((term) => searchableText.includes(term)) &&
                (category === "All" ||
                    item.category === category)
            );
        });
    }, [opportunities, terms, category]);

    const sortedOpportunities = useMemo(
        () =>
            [...filteredOpportunities].sort(
                (a, b) =>
                    Number(Boolean(b.featured)) -
                    Number(Boolean(a.featured))
            ),
        [filteredOpportunities]
    );

    // Haberler filtrelerden bağımsız: fırsat değiller, arama ve kategori
    // onları etkilemiyor. Yalnızca "Tümünü göster" durumuna bakılır.
    const visibleNews = useMemo(
        () => (showAllNews ? news : news.slice(0, NEWS_PREVIEW_COUNT)),
        [news, showAllNews]
    );

    const hasFilters =
        search.trim() !== "" || category !== "All";

    const clearFilters = () => {
        setSearch("");
        setCategory("All");
    };

    const selectClass =
        "w-full appearance-none rounded-2xl border border-[#F0D3DF] bg-white px-4 py-3.5 pr-11 text-sm font-medium text-[#37243B] outline-none transition focus:border-[#AD477A] focus:ring-2 focus:ring-[#AD477A]/10";

    const inputClass =
        "w-full rounded-2xl border border-[#F0D3DF] bg-white px-4 py-3.5 text-sm font-medium text-[#37243B] outline-none transition focus:border-[#AD477A] focus:ring-2 focus:ring-[#AD477A]/10";

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#FFF5F8] pt-20">
                {/* Hero */}
                <section className="relative isolate overflow-hidden bg-heading px-5 py-10 text-white sm:px-8 sm:py-14 lg:px-10">
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[url('/hanimeli-hero-background.svg')] bg-cover bg-right" />

                    <div className="relative mx-auto max-w-7xl">
                        <InViewReveal className="max-w-3xl">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#F2C9DC]">
                                <Sparkles size={15} />
                                GELİŞİM VE DESTEK FIRSATLARI
                            </div>

                            <h1 className="text-4xl font-bold leading-[1.12] tracking-[-0.045em] md:text-5xl lg:text-6xl">
                                Yeni fırsatlarla
                                <br />
                                <span className="text-[#E6A7C4]">
                                    potansiyelini keşfet.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-2xl text-base leading-8 text-[#E5CEDB]">
                                Eğitim programlarını, mentorluk
                                fırsatlarını ve üretimini geliştirmene
                                yardımcı olabilecek destekleri tek
                                bir yerde keşfet.
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold">
                                    <GraduationCap
                                        size={16}
                                        className="text-[#E6A7C4]"
                                    />
                                    Eğitim
                                </div>

                                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold">
                                    <Users
                                        size={16}
                                        className="text-[#E6A7C4]"
                                    />
                                    Mentorluk
                                </div>

                                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold">
                                    <Target
                                        size={16}
                                        className="text-[#E6A7C4]"
                                    />
                                    Destek Programları
                                </div>
                            </div>
                        </InViewReveal>
                    </div>
                </section>

                {/* Opportunities */}
                <section className="px-6 py-14 lg:px-8">
                    <div className="mx-auto max-w-7xl">
                        <div className="mb-9 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                            <div>
                                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#AD477A]">
                                    <Lightbulb size={16} />
                                    FIRSATLARI KEŞFET
                                </div>

                                <h2 className="text-3xl font-bold tracking-tight text-[#37243B] md:text-4xl">
                                    Senin için neler var?
                                </h2>

                                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                                    Kadın üreticilere yönelik destek
                                    ve gelişim programlarını incele.
                                </p>
                            </div>

                            <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#F0D3DF] bg-white px-5 py-3 text-sm text-slate-600">
                                <Lightbulb
                                    size={17}
                                    className="text-[#AD477A]"
                                />

                                <strong className="text-[#37243B]">
                                    {loading
                                        ? "..."
                                        : filteredOpportunities.length}
                                </strong>

                                fırsat bulundu
                            </div>
                        </div>

                        {/* Filters */}
                        <div className="mb-10 rounded-[26px] border border-[#F0D3DF] bg-white p-5 shadow-[0_12px_35px_rgba(55,36,59,0.05)] md:p-7">
                            <div className="mb-5 flex items-center gap-2 text-sm font-bold text-[#37243B]">
                                <SlidersHorizontal
                                    size={19}
                                    className="text-[#AD477A]"
                                />
                                Fırsat Ara
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="opportunity-search"
                                        className="mb-2 block text-xs font-semibold text-slate-500"
                                    >
                                        Anahtar kelime
                                    </label>

                                    <div className="relative">
                                        <Search
                                            size={18}
                                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9A8192]"
                                        />

                                        <input
                                            id="opportunity-search"
                                            ref={searchInputRef}
                                            type="search"
                                            value={search}
                                            onChange={(event) =>
                                                setSearch(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Eğitim, destek, Hepsiburada..."
                                            className={`${inputClass} pl-11`}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="opportunity-category"
                                        className="mb-2 block text-xs font-semibold text-slate-500"
                                    >
                                        Kategori
                                    </label>

                                    <div className="relative">
                                        <select
                                            id="opportunity-category"
                                            value={category}
                                            onChange={(event) =>
                                                setCategory(
                                                    event.target.value
                                                )
                                            }
                                            className={selectClass}
                                        >
                                            <option value="All">
                                                Tüm Kategoriler
                                            </option>

                                            {categories.map((item) => (
                                                <option
                                                    key={item}
                                                    value={item}
                                                >
                                                    {item}
                                                </option>
                                            ))}
                                        </select>

                                        <ChevronDown
                                            size={17}
                                            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#AD477A]"
                                        />
                                    </div>
                                </div>
                            </div>

                            {hasFilters && (
                                <div className="mt-5 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#AD477A] transition hover:text-[#37243B]"
                                    >
                                        <FilterX size={17} />
                                        Filtreleri Temizle
                                    </button>
                                </div>
                            )}
                        </div>

                        {searchQuery && !error && (
                            <SearchResultSummary
                                className="mb-6"
                                query={searchQuery}
                                count={loading ? null : filteredOpportunities.length}
                                onClear={() => {
                                    setSearch("");
                                    searchInputRef.current?.focus();
                                }}
                            />
                        )}

                        {/* Loading */}
                        {loading ? (
                            <div className="flex min-h-[330px] flex-col items-center justify-center rounded-[28px] border border-[#F0D3DF] bg-white p-8 text-center">
                                <Loader2
                                    size={34}
                                    className="animate-spin text-[#AD477A]"
                                />

                                <p className="mt-5 text-sm font-medium text-[#37243B]">
                                    Fırsatlar yükleniyor...
                                </p>
                            </div>
                        ) : error ? (
                            /* Error */
                            <div className="flex min-h-[330px] flex-col items-center justify-center rounded-[28px] border border-[#F0D3DF] bg-white p-8 text-center">
                                <Lightbulb
                                    size={34}
                                    className="text-[#AD477A]"
                                />

                                <h3 className="mt-5 text-xl font-bold text-[#37243B]">
                                    Fırsatlar yüklenemedi.
                                </h3>

                                <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
                                    {error}
                                </p>

                                <Button
                                    type="button"
                                    onClick={() =>
                                        window.location.reload()
                                    }
                                    variant="primary"
                                    size="md"
                                    className="mt-6"
                                >
                                    Tekrar Dene
                                    <ArrowRight size={17} />
                                </Button>
                            </div>
                        ) : sortedOpportunities.length > 0 ? (
                            /* Cards */
                            <motion.div
                                layout
                                className="grid gap-6 md:grid-cols-2"
                            >
                                {sortedOpportunities.map((item) => {
                                    const Icon =
                                        categoryIcons[item.category] ??
                                        Lightbulb;

                                    const accent =
                                        categoryColors[item.category] ??
                                        "#AD477A";

                                    return (
                                        <motion.article
                                            layout
                                            key={item.url}
                                            initial={{
                                                opacity: 0,
                                                y: 18,
                                            }}
                                            animate={{
                                                opacity: 1,
                                                y: 0,
                                            }}
                                            transition={{
                                                duration: 0.35,
                                            }}
                                            className="group flex h-full flex-col rounded-[26px] border border-[#F0D3DF] bg-white p-7 transition-shadow hover:shadow-[0_18px_50px_rgba(173,71,122,0.12)] md:p-8"
                                        >
                                            <div className="mb-6 flex items-start justify-between gap-4">
                                                <div
                                                    className="flex h-14 w-14 items-center justify-center rounded-2xl text-white"
                                                    style={{
                                                        backgroundColor:
                                                            accent,
                                                    }}
                                                >
                                                    <Icon size={25} />
                                                </div>

                                                <div className="flex flex-wrap justify-end gap-2">
                                                    {item.featured && (
                                                        <span className="rounded-full bg-[#37243B] px-3 py-2 text-xs font-bold text-white">
                                                            Öne Çıkan
                                                        </span>
                                                    )}

                                                    {/* Uygunluğu otomatik tespit edilen kayıtlar
                                                        açıkça işaretlenir; doğrulanmış bilgiyle
                                                        karışmasın. */}
                                                    {item.audienceStatus === "review" && (
                                                        <span
                                                            title="Bu duyurunun kadın girişimcilere uygunluğu anahtar kelimelerden otomatik tespit edildi. Resmî kaynaktan doğrulayın."
                                                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8C79B] bg-[#FDF3E3] px-3 py-2 text-xs font-bold text-[#8A5A1A]"
                                                        >
                                                            <AlertTriangle size={13} aria-hidden="true" />
                                                            Kontrol edilmeli
                                                        </span>
                                                    )}

                                                    <span className="rounded-full bg-[#FFF0F5] px-4 py-2 text-xs font-bold text-[#AD477A]">
                                                        <SearchTermHighlight text={item.category} terms={terms} />
                                                    </span>
                                                </div>
                                            </div>

                                            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#AD477A]">
                                                <SearchTermHighlight text={item.source} terms={terms} />
                                            </p>

                                            <h3 className="mt-3 text-xl font-bold leading-snug text-[#37243B] md:text-2xl">
                                                <SearchTermHighlight text={item.title} terms={terms} />
                                            </h3>

                                            {item.audienceNote && (
                                                <p className="mt-4 text-sm leading-7 text-slate-600">
                                                    <SearchTermHighlight text={item.audienceNote} terms={terms} />
                                                </p>
                                            )}

                                            <div className="mt-auto flex flex-wrap gap-2 pt-6">
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F5] px-3 py-2 text-xs text-[#766575]">
                                                    <CalendarDays
                                                        size={14}
                                                    />
                                                    {item.publishedAt}
                                                </span>

                                                {item.applicationDeadline && (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F5] px-3 py-2 text-xs text-[#766575]">
                                                        Son başvuru:{" "}
                                                        {
                                                            item.applicationDeadline
                                                        }
                                                    </span>
                                                )}
                                            </div>

                                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0D3DF] pt-5">
                                                <span className="text-xs font-medium text-slate-500">
                                                    {getStatusLabel(item)}
                                                </span>

                                                <a
                                                    href={item.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-2 rounded-xl bg-[#AD477A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#923864]"
                                                >
                                                    {item.linkLabel ?? "Detayları İncele"}
                                                    <ExternalLink
                                                        size={16}
                                                    />
                                                </a>
                                            </div>

                                            {item.applicationNote && (
                                                <p className="mt-4 text-xs leading-6 text-slate-400">
                                                    <SearchTermHighlight text={item.applicationNote} terms={terms} />
                                                </p>
                                            )}
                                        </motion.article>
                                    );
                                })}
                            </motion.div>
                        ) : (
                            /* Empty state */
                            <div className="flex min-h-[330px] flex-col items-center justify-center rounded-[28px] border border-dashed border-[#E6A7C4] bg-white p-8 text-center">
                                <div className="rounded-2xl bg-[#FFF0F5] p-4 text-[#AD477A]">
                                    <Search size={30} />
                                </div>

                                <h3 className="mt-5 text-xl font-bold text-[#37243B]">
                                    Uygun fırsat bulunamadı.
                                </h3>

                                <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
                                    Farklı bir kelime veya kategoriyle
                                    arama yapabilirsin.
                                </p>

                                {hasFilters && (
                                    <Button
                                        type="button"
                                        onClick={clearFilters}
                                        variant="primary"
                                        size="md"
                                        className="mt-6"
                                    >
                                        Filtreleri Temizle
                                        <ArrowRight size={17} />
                                    </Button>
                                )}
                            </div>
                        )}

                        {/* Kadın girişimciliği haberleri.

                            Fırsat ızgarasının DIŞINDA ve filtrelerden
                            bağımsız: bunlar başvurulabilecek fırsatlar
                            değil, çoğu geçmiş etkinlik haberi. Fırsat
                            listesine karışsalardı kullanıcı başvuru
                            yapabileceğini sanırdı. */}
                        {news.length > 0 && !error && (
                            <section className="mt-14">
                                <div className="mb-6">
                                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#FFF0F5] px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-[#AD477A]">
                                        <Newspaper size={15} aria-hidden="true" />
                                        KADIN GİRİŞİMCİLİĞİNDEN HABERLER
                                    </div>

                                    <p className="max-w-2xl text-sm leading-7 text-slate-500">
                                        TOBB Kadın Girişimciler Kurulu
                                        arşivinden derlenen haberler.
                                        Başvuru çağrısı değildir; alandaki
                                        gelişmeleri takip etmen için
                                        listelenir.
                                    </p>
                                </div>

                                <div className="grid gap-5 md:grid-cols-2">
                                    {visibleNews.map((item) => (
                                        <article
                                            key={item.url}
                                            className="flex h-full flex-col rounded-[22px] border border-[#F0D3DF] bg-white p-6 transition-shadow hover:shadow-[0_14px_40px_rgba(173,71,122,0.10)]"
                                        >
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F5] px-3 py-1.5 text-[#766575]">
                                                    <CalendarDays
                                                        size={13}
                                                        aria-hidden="true"
                                                    />
                                                    {item.publishedAt}
                                                </span>

                                                <span className="font-bold uppercase tracking-[0.12em] text-[#AD477A]">
                                                    {item.source}
                                                </span>
                                            </div>

                                            <h3 className="mt-4 text-base font-bold leading-snug text-[#37243B]">
                                                {item.title}
                                            </h3>

                                            {item.summary && (
                                                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-7 text-slate-600">
                                                    {item.summary}
                                                </p>
                                            )}

                                            <a
                                                href={item.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-5 inline-flex items-center gap-2 self-start text-sm font-semibold text-[#AD477A] transition-all hover:gap-3"
                                            >
                                                Kaynakta oku
                                                <ExternalLink size={15} />
                                            </a>
                                        </article>
                                    ))}
                                </div>

                                {news.length > NEWS_PREVIEW_COUNT && (
                                    <div className="mt-6 flex justify-center">
                                        <Button
                                            type="button"
                                            onClick={() =>
                                                setShowAllNews(
                                                    (current) => !current
                                                )
                                            }
                                            variant="secondary"
                                            size="md"
                                            aria-expanded={showAllNews}
                                        >
                                            {showAllNews
                                                ? "Daha az göster"
                                                : `Tümünü göster (${news.length})`}

                                            <ChevronDown
                                                size={17}
                                                aria-hidden="true"
                                                className={
                                                    showAllNews
                                                        ? "rotate-180 transition-transform"
                                                        : "transition-transform"
                                                }
                                            />
                                        </Button>
                                    </div>
                                )}
                            </section>
                        )}

                        {/* Bottom CTA */}
                        <div className="relative mt-14 overflow-hidden rounded-[28px] bg-[#37243B] p-8 text-white md:p-11">
                            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#AD477A]/30 blur-[80px]" />

                            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                                <div className="max-w-xl">
                                    <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#E6A7C4]">
                                        <Sparkles size={16} />
                                        BİRLİKTE GELİŞELİM
                                    </div>

                                    <h3 className="text-2xl font-bold md:text-3xl">
                                        Yeni fırsatlara birlikte ulaşalım.
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-[#E5CEDB]">
                                        Hanımeli topluluğuna katılarak
                                        yeni bağlantılar kurabilir,
                                        deneyimlerini paylaşabilir ve
                                        gelişim fırsatlarını
                                        keşfedebilirsin.
                                    </p>
                                </div>

                                <Button
                                    href="/kayit"
                                    variant="primary"
                                    size="md"
                                    className="self-start md:self-center"
                                >
                                    Topluluğa Katıl
                                    <ArrowRight size={18} />
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
}
