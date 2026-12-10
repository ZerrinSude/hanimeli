
"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Button from "@/components/ui/Button";
import InViewReveal from "@/components/ui/InViewReveal";
import SearchResultSummary from "@/components/search/SearchResultSummary";
import SearchTermHighlight from "@/components/search/SearchTermHighlight";
import { normalizeSearchText } from "@/lib/search/normalize-text";
import { mockCollaborations } from "@/data/mockCollaborations";
import {
    ArrowRight,
    ArrowUpRight,
    Building2,
    CalendarDays,
    ChevronDown,
    FilterX,
    Handshake,
    Lightbulb,
    MapPin,
    Plus,
    Search,
    SlidersHorizontal,
    Sparkles,
    Users,
} from "lucide-react";

const collaborations = mockCollaborations;

export default function CollaborationsPage() {
    const [search, setSearch] = useState("");
    const searchInputRef = useRef<HTMLInputElement>(null);
    const searchQuery = search.trim();
    const terms = useMemo(() => normalizeSearchText(searchQuery).split(/\s+/).filter(Boolean), [searchQuery]);
    const [category, setCategory] = useState("All");
    const [type, setType] = useState("All");

    const categories = [
        ...new Set(collaborations.map((item) => item.category)),
    ];

    const types = [
        ...new Set(collaborations.map((item) => item.type)),
    ];

    const filteredCollaborations = useMemo(() => {
        return collaborations.filter((item) => {
            const searchableText = normalizeSearchText([
                item.title,
                item.brand,
                item.city,
                item.category,
                item.type,
                item.description,
            ].join(" "));

            return (
                terms.every((term) => searchableText.includes(term)) &&
                (category === "All" || item.category === category) &&
                (type === "All" || item.type === type)
            );
        });
    }, [terms, category, type]);

    const hasFilters =
        search.trim() !== "" ||
        category !== "All" ||
        type !== "All";

    const clearFilters = () => {
        setSearch("");
        setCategory("All");
        setType("All");
    };

    const inputClass =
        "w-full rounded-2xl border border-[#F0D3DF] bg-white px-4 py-3.5 text-sm font-medium text-[#37243B] outline-none transition focus:border-[#AD477A] focus:ring-2 focus:ring-[#AD477A]/10";

    const selectClass = `${inputClass} appearance-none pr-11`;

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#FFF5F8] pt-20">
                {/* Hero */}
                <section className="relative isolate overflow-hidden bg-heading px-5 py-10 text-white sm:px-8 sm:py-14 lg:px-10">
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[url('/hanimeli-hero-background.svg')] bg-cover bg-right" />

                    <div className="relative mx-auto max-w-7xl">
                        <InViewReveal className="max-w-3xl">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#F5CEDF]">
                                <Sparkles size={15} />
                                BİRLİKTE ÜRETİM AĞI
                            </div>

                            <h1 className="text-4xl font-bold leading-[1.12] tracking-[-0.045em] md:text-5xl lg:text-6xl">
                                Güçlü fikirler,
                                <br />
                                <span className="text-[#E6A7C4]">
                                    birlikte büyür.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-2xl text-base leading-8 text-[#E8D6E2]">
                                Yeni ortaklıklar kur, üretim deneyimlerini paylaş
                                ve birlikte geliştirebileceğin projeleri keşfet.
                                Bu sayfadaki ilanlar örnek iş birlikleridir.
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white">
                                    <Handshake size={16} className="text-[#E6A7C4]" />
                                    Ortak Üretim
                                </div>

                                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white">
                                    <Lightbulb size={16} className="text-[#E6A7C4]" />
                                    Fikir Paylaşımı
                                </div>

                                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white">
                                    <Users size={16} className="text-[#E6A7C4]" />
                                    Yeni Bağlantılar
                                </div>
                            </div>
                        </InViewReveal>
                    </div>
                </section>

                {/* Main */}
                <section className="px-6 py-14 lg:px-8">
                    <div className="mx-auto max-w-7xl">
                        <div className="mb-9 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                            <div>
                                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#AD477A]">
                                    <Handshake size={16} />
                                    İŞ BİRLİĞİ FIRSATLARI
                                </div>

                                <h2 className="text-3xl font-bold tracking-tight text-[#37243B] md:text-4xl">
                                    Birlikte neler yapabiliriz?
                                </h2>

                                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                                    Farklı alanlarda üretim yapan kadınların
                                    paylaştığı iş birliği çağrılarını incele.
                                </p>
                            </div>

                            <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#F0D3DF] bg-white px-5 py-3 text-sm text-slate-600">
                                <Handshake size={17} className="text-[#AD477A]" />

                                <strong className="text-[#37243B]">
                                    {filteredCollaborations.length}
                                </strong>

                                iş birliği bulundu
                            </div>
                        </div>

                        {/* Filters */}
                        <div className="mb-10 rounded-[26px] border border-[#F0D3DF] bg-white p-5 shadow-[0_12px_35px_rgba(55,36,59,0.05)] md:p-7">
                            <div className="mb-5 flex items-center gap-2 text-sm font-bold text-[#37243B]">
                                <SlidersHorizontal
                                    size={19}
                                    className="text-[#AD477A]"
                                />
                                İş Birliği Ara
                            </div>

                            <div className="grid gap-4 md:grid-cols-3">
                                <div>
                                    <label
                                        htmlFor="collaboration-search"
                                        className="mb-2 block text-xs font-semibold text-slate-500"
                                    >
                                        Anahtar kelime
                                    </label>

                                    <div className="relative">
                                        <Search
                                            size={18}
                                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#967E90]"
                                        />

                                        <input
                                            id="collaboration-search"
                                            ref={searchInputRef}
                                            type="search"
                                            value={search}
                                            onChange={(event) =>
                                                setSearch(event.target.value)
                                            }
                                            placeholder="Proje, üretici, şehir..."
                                            className={`${inputClass} pl-11`}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="collaboration-category"
                                        className="mb-2 block text-xs font-semibold text-slate-500"
                                    >
                                        Sektör
                                    </label>

                                    <div className="relative">
                                        <select
                                            id="collaboration-category"
                                            value={category}
                                            onChange={(event) =>
                                                setCategory(event.target.value)
                                            }
                                            className={selectClass}
                                        >
                                            <option value="All">Tüm Sektörler</option>

                                            {categories.map((item) => (
                                                <option key={item} value={item}>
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

                                <div>
                                    <label
                                        htmlFor="collaboration-type"
                                        className="mb-2 block text-xs font-semibold text-slate-500"
                                    >
                                        İş Birliği Türü
                                    </label>

                                    <div className="relative">
                                        <select
                                            id="collaboration-type"
                                            value={type}
                                            onChange={(event) =>
                                                setType(event.target.value)
                                            }
                                            className={selectClass}
                                        >
                                            <option value="All">Tüm Türler</option>

                                            {types.map((item) => (
                                                <option key={item} value={item}>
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

                        {searchQuery && (
                            <SearchResultSummary
                                className="mb-6"
                                query={searchQuery}
                                count={filteredCollaborations.length}
                                onClear={() => {
                                    setSearch("");
                                    searchInputRef.current?.focus();
                                }}
                            />
                        )}

                        {/* Cards */}
                        {filteredCollaborations.length > 0 ? (
                            <motion.div
                                layout
                                className="grid gap-6 md:grid-cols-2"
                            >
                                {filteredCollaborations.map((item) => (
                                    <motion.article
                                        layout
                                        key={item.id}
                                        initial={{ opacity: 0, y: 18 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.35 }}
                                        className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-[#F0D3DF] bg-white p-7 transition-shadow hover:shadow-[0_18px_50px_rgba(173,71,122,0.12)] md:p-8"
                                    >
                                        <div className="mb-6 flex items-start justify-between gap-4">
                                            <div
                                                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold text-white"
                                                style={{ backgroundColor: item.accent }}
                                            >
                                                {item.initials}
                                            </div>

                                            <span className="rounded-full bg-[#FCE8F0] px-4 py-2 text-xs font-bold text-[#AD477A]">
                                                <SearchTermHighlight text={item.type} terms={terms} />
                                            </span>
                                        </div>

                                        <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#AD477A]">
                                            <SearchTermHighlight text={item.brand} terms={terms} />
                                        </p>

                                        <h3 className="mt-3 text-xl font-bold leading-snug text-[#37243B] md:text-2xl">
                                            <SearchTermHighlight text={item.title} terms={terms} />
                                        </h3>

                                        <p className="mt-4 text-sm leading-7 text-slate-600">
                                            <SearchTermHighlight text={item.description} terms={terms} />
                                        </p>

                                        <div className="mt-auto flex flex-wrap gap-2 pt-6">
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F5] px-3 py-2 text-xs text-[#766575]">
                                                <MapPin size={14} />
                                                <SearchTermHighlight text={item.city} terms={terms} />
                                            </span>

                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F5] px-3 py-2 text-xs text-[#766575]">
                                                <Building2 size={14} />
                                                <SearchTermHighlight text={item.category} terms={terms} />
                                            </span>

                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F5] px-3 py-2 text-xs text-[#766575]">
                                                <CalendarDays size={14} />
                                                {item.date}
                                            </span>
                                        </div>


                                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0D3DF] pt-5">
                                            <Link
                                                href={`/producers/${item.producerId}`}
                                                className="inline-flex items-center gap-2 text-sm font-semibold text-[#AD477A] transition hover:text-[#37243B]"
                                            >
                                                Üreticiyi İncele
                                                <ArrowUpRight size={17} />
                                            </Link>

                                            <Button href={`/collaborations/${item.id}`} variant="primary" size="sm">
                                                İlanı İncele
                                                <ArrowRight size={17} />
                                            </Button>
                                        </div>

                                    </motion.article>
                                ))}
                            </motion.div>
                        ) : (
                            <div className="flex min-h-[330px] flex-col items-center justify-center rounded-[28px] border border-dashed border-[#E6A7C4] bg-white p-8 text-center">
                                <div className="rounded-2xl bg-[#FCE8F0] p-4 text-[#AD477A]">
                                    <Search size={30} />
                                </div>

                                <h3 className="mt-5 text-xl font-bold text-[#37243B]">
                                    Uygun iş birliği bulunamadı.
                                </h3>

                                <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
                                    Farklı bir kelime veya kategoriyle arama
                                    yapabilirsin.
                                </p>

                                <Button type="button" onClick={clearFilters} variant="primary" size="md" className="mt-6">
                                    Filtreleri Temizle
                                    <ArrowRight size={17} />
                                </Button>
                            </div>
                        )}

                        {/* CTA */}
                        <div className="relative mt-14 overflow-hidden rounded-[28px] bg-[#37243B] p-8 text-white md:p-11">
                            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#AD477A]/30 blur-[80px]" />

                            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                                <div className="max-w-xl">
                                    <div className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#E6A7C4]">
                                        <Plus size={16} />
                                        TOPLULUĞA KATIL
                                    </div>

                                    <h3 className="text-2xl font-bold md:text-3xl">
                                        Senin de bir iş birliği fikrin mi var?
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-[#E8D6E2]">
                                        Hanımeli topluluğuna katılarak diğer kadın
                                        üreticilerle tanış ve ortak projeler
                                        geliştirmeye başla.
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
