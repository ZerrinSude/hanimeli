"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import { motion, AnimatePresence } from "motion/react";
import {
    ArrowUpRight, ArrowRight, CalendarDays, GraduationCap, Handshake,
    Gift, Building2, Sparkles, Clock3, RefreshCw,
} from "lucide-react";

type Category = "Tümü" | "Eğitim" | "Destek" | "Etkinlik" | "Mentorluk";
type OpportunityCategory = Exclude<Category, "Tümü">;
type Opportunity = {
    title: string;
    url: string;
    publishedAt: string;
    source: string;
    sourceStatus?: string;
    category: OpportunityCategory;
    applicationStatus?: string;
    applicationNote?: string;
    audienceNote?: string;
    featured?: boolean;
};
type ApiResponse = {
    success: boolean;
    opportunities?: Opportunity[];
    note?: string;
};

const categories: Category[] = ["Tümü", "Eğitim", "Destek", "Etkinlik", "Mentorluk"];
const categoryIcons = {
    Eğitim: GraduationCap,
    Destek: Gift,
    Etkinlik: CalendarDays,
    Mentorluk: Handshake,
};

function isOpportunity(value: unknown): value is Opportunity {
    if (typeof value !== "object" || value === null) return false;
    const item = value as Record<string, unknown>;
    return (
        typeof item.title === "string" &&
        typeof item.url === "string" &&
        /^https:\/\//.test(item.url) &&
        typeof item.publishedAt === "string" &&
        typeof item.source === "string" &&
        ["Eğitim", "Destek", "Etkinlik", "Mentorluk"].includes(String(item.category))
    );
}

export default function Opportunities() {
    const [activeCategory, setActiveCategory] = useState<Category>("Tümü");
    const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            try {
                const response = await fetch("/api/opportunities", { signal: controller.signal });
                if (!response.ok) throw new Error("Duyurular alınamadı.");
                const data: ApiResponse = await response.json();
                if (!data.success || !Array.isArray(data.opportunities)) {
                    throw new Error("Beklenmeyen API yanıtı.");
                }
                setOpportunities(data.opportunities.filter(isOpportunity));
                setError(null);
            } catch (err) {
                if (controller.signal.aborted) return;
                setError(err instanceof Error ? err.message : "Bir hata oluştu.");
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }
        void load();
        return () => controller.abort();
    }, []);

    const filteredOpportunities = activeCategory === "Tümü"
        ? opportunities
        : opportunities.filter((item) => item.category === activeCategory);
    const featuredOpportunity = filteredOpportunities.find((item) => item.featured) ?? filteredOpportunities[0];
    const otherOpportunities = filteredOpportunities.filter((item) => item.url !== featuredOpportunity?.url).slice(0, 3);
    const hasOtherOpportunities = otherOpportunities.length > 0;

    return (
        <section className="relative overflow-hidden bg-white px-6 py-20 md:py-24 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <motion.div
                    initial={{ opacity: 0, y: 35 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ duration: 0.7 }}
                    className="mb-12 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between"
                >
                    <div className="max-w-3xl">
                        <div className="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#AD477A]">
                            <span className="h-[2px] w-8 bg-[#AD477A]" />
                            FIRSATLAR VE DUYURULAR
                        </div>
                        <h2 className="text-4xl font-bold leading-[1.15] tracking-[-0.045em] text-[#37243B] md:text-5xl lg:text-6xl">
                            Fırsatları keşfet.<br />
                            <span className="text-[#AD477A]">Geleceğini şekillendir.</span>
                        </h2>
                        <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
                            Kadın üreticiler ve girişimciler için uygunluğu doğrulanmış eğitim, destek ve etkinlik
                            duyurularını incele. Ayrıntılar için doğrudan resmî kaynak sayfasına ulaş.
                        </p>
                    </div>
                    <Button href="/opportunities" variant="secondary" size="md" className="self-start">
                        Tüm Fırsatları Gör
                        <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </Button>
                </motion.div>

                <div className="mb-9 flex flex-wrap gap-3">
                    {categories.map((category) => (
                        <button key={category} type="button" onClick={() => setActiveCategory(category)}
                            aria-pressed={activeCategory === category}
                            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${activeCategory === category
                                ? "bg-[#37243B] text-white shadow-lg"
                                : "border border-[#F0D3DF] bg-white text-[#766575] hover:border-[#AD477A] hover:text-[#AD477A]"}`}>
                            {category}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div role="status" className="flex min-h-64 items-center justify-center gap-3 rounded-[26px] bg-[#FFF9FB] text-[#AD477A]">
                        <RefreshCw size={20} className="animate-spin" /> Resmî duyurular yükleniyor...
                    </div>
                ) : error ? (
                    <div role="alert" className="rounded-[26px] border border-rose-200 bg-rose-50 p-8 text-center text-rose-800">
                        Duyurular şu anda yüklenemedi. Lütfen daha sonra tekrar deneyin.
                    </div>
                ) : (
                    <AnimatePresence mode="wait">
                        <motion.div key={activeCategory} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.35 }}
                            className={`grid gap-5 ${hasOtherOpportunities ? "items-start lg:grid-cols-[1.1fr_0.9fr]" : "grid-cols-1"}`}>
                            {featuredOpportunity ? (
                                <article className={`flex flex-col overflow-hidden rounded-[30px] bg-[#37243B] text-white ${hasOtherOpportunities ? "w-full" : "mx-auto w-full max-w-4xl"}`}>
                                    <div className="relative h-44 shrink-0 overflow-hidden sm:h-52 lg:h-56">
                                        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85")' }} role="img" aria-label="Birlikte çalışan insanları gösteren temsili fotoğraf" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#37243B]/70 via-[#37243B]/15 to-[#37243B]/25" />
                                        <div className="absolute inset-x-5 top-5 flex flex-wrap items-start justify-between gap-2 sm:inset-x-7">
                                            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#37243B]/70 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm">
                                                <Sparkles size={14} className="text-[#E6A7C4]" /> ÖNE ÇIKAN FIRSAT
                                            </span>
                                            <span className="rounded-full bg-white/90 px-4 py-2 text-xs font-bold text-[#37243B]">{featuredOpportunity.category}</span>
                                        </div>
                                        <span className="absolute bottom-4 right-5 text-[11px] text-white/85 sm:right-7">Temsili görsel</span>
                                    </div>
                                    <div className="flex flex-col p-7 sm:p-8">
                                        <div className="mb-3 flex items-center gap-2 text-sm text-[#F1BED5]">
                                            <Building2 size={17} /> {featuredOpportunity.source}
                                        </div>
                                        <h3 className="max-w-xl text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{featuredOpportunity.title}</h3>
                                        <p className="mt-3 text-sm leading-6 text-[#EADCE7]">
                                            {featuredOpportunity.audienceNote || "Resmî kurum duyurusu. Katılım koşulları ve güncel başvuru bilgileri için kaynak sayfasını inceleyin."}
                                        </p>
                                        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 border-t border-white/15 pt-4">
                                            <span className="flex items-center gap-2 text-xs text-[#F3E7EF]"><CalendarDays size={16} className="shrink-0 text-[#E6A7C4]" /> Yayımlanma: {featuredOpportunity.publishedAt}</span>
                                            <span className="flex items-center gap-2 text-xs text-[#F3E7EF]"><Clock3 size={16} className="shrink-0 text-[#E6A7C4]" /> {featuredOpportunity.applicationStatus || "Başvuru durumu doğrulanmadı"}</span>
                                        </div>
                                        {featuredOpportunity.applicationNote && (
                                            <p className="mt-3 text-xs leading-5 text-[#EADCE7]">{featuredOpportunity.applicationNote}</p>
                                        )}
                                        <Button
                                            href={featuredOpportunity.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            variant="inverse"
                                            size="md"
                                            className="mt-5 w-fit self-start"
                                        >
                                            Resmî Duyuruyu İncele
                                            <ArrowUpRight size={17} />
                                        </Button>
                                    </div>
                                </article>
                            ) : (
                                <div className="rounded-[26px] border border-dashed border-[#F0D3DF] bg-[#FFF9FB] p-8 text-center text-slate-600">
                                    Bu kategoride şu anda listelenen duyuru bulunmuyor.
                                </div>
                            )}

                            {featuredOpportunity && hasOtherOpportunities && (
                                <div className="grid gap-4">
                                    {otherOpportunities.map((opportunity) => {
                                        const Icon = categoryIcons[opportunity.category];
                                        return (
                                            <article key={opportunity.url} className="group flex flex-col rounded-[26px] border border-[#F0D3DF] bg-[#FFF9FB] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#E6A7C4] hover:shadow-xl md:p-6">
                                                <div className="mb-3 flex items-start justify-between">
                                                    <div className="rounded-2xl bg-[#FFF0F5] p-3 text-[#AD477A]"><Icon size={23} /></div>
                                                    <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#AD477A]">{opportunity.category}</span>
                                                </div>
                                                <p className="text-xs font-semibold text-[#AD477A]">{opportunity.source}</p>
                                                <h3 className="mt-2 text-lg font-bold leading-6 text-[#37243B]">{opportunity.title}</h3>
                                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0D3DF] pt-3">
                                                    <span className="flex items-center gap-1.5 text-xs text-slate-500"><CalendarDays size={14} /> {opportunity.publishedAt}</span>
                                                    <Button href={opportunity.url} target="_blank" rel="noopener noreferrer" ariaLabel={`${opportunity.title} - resmî duyuruyu yeni sekmede aç`} variant="secondary" size="sm">Resmî Duyuruyu İncele <ArrowUpRight size={15} /></Button>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                )}

                <motion.div initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
                    className="mt-10 flex flex-col gap-5 rounded-[24px] border border-[#F0D3DF] bg-[#FFF5F8] px-7 py-6 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start gap-3">
                        <Sparkles size={22} className="mt-0.5 shrink-0 text-[#AD477A]" />
                        <div>
                            <h3 className="font-bold text-[#37243B]">Yeni fırsatları kaçırma.</h3>
                            <p className="mt-1 text-sm leading-6 text-slate-500">Duyurular resmî kaynaklardan alınır. Başvuru koşullarını ve güncel durumunu ilgili kurumdan doğrulayın.</p>
                        </div>
                    </div>
                    <Button href="/opportunities" variant="secondary" size="md">
                        Fırsatları İncele <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                    </Button>
                </motion.div>
            </div>
        </section>
    );
}
