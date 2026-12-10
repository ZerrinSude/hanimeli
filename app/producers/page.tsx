import { connection } from "next/server";
import {
    ArrowRight,
    ArrowUpRight,
    Search,
    Sparkles,
    Users,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Button from "@/components/ui/Button";
import InViewReveal from "@/components/ui/InViewReveal";
import ProducerFilters from "@/components/producers/ProducerFilters";
import ProducerGrid from "@/components/producers/ProducerGrid";
import Pagination from "@/components/producers/Pagination";
import { getFilterOptions } from "@/lib/repositories/producers";
import { searchProducers } from "@/lib/search/producers";

/** Arama ve filtreler URL'den okunduğu için rota dinamiktir. */
export const instant = false;

const CAPACITY_VALUES = ["small", "medium", "large"];

type SearchParamsInput = Record<string, string | string[] | undefined>;

function readParam(value: string | string[] | undefined): string {
    if (Array.isArray(value)) {
        return value[0] ?? "";
    }

    return value ?? "";
}

function readPage(value: string | string[] | undefined): number {
    const parsed = Number.parseInt(readParam(value), 10);

    return Number.isFinite(parsed) && parsed > 1 ? parsed : 1;
}

export default async function ProducersPage({
    searchParams,
}: {
    searchParams: Promise<SearchParamsInput>;
}) {
    // cacheComponents açıkken Next, prerender aşamasında Date.now() gibi
    // kararsız değerleri yasaklıyor; supabase-js bunu içeride çağırdığı
    // için veri okumasının prerender geçişinde hiç çalışmaması gerekiyor.
    // connection() bu noktadan sonrasını yalnızca gerçek isteğe bağlar.
    await connection();

    const resolved = await searchParams;

    const capacityParam = readParam(resolved.capacity);

    const params = {
        query: readParam(resolved.q),
        city: readParam(resolved.city),
        sector: readParam(resolved.sector),
        capacity: CAPACITY_VALUES.includes(capacityParam) ? capacityParam : "",
        page: readPage(resolved.page),
    };

    const [result, options] = await Promise.all([
        searchProducers(params),
        getFilterOptions(),
    ]);

    const hasActiveFilters =
        params.query !== "" ||
        params.city !== "" ||
        params.sector !== "" ||
        params.capacity !== "";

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
                                HANIMELİ ÜRETİCİ AĞI
                            </div>

                            <h1 className="text-4xl font-bold leading-[1.12] tracking-[-0.045em] md:text-5xl lg:text-6xl">
                                Üreten kadınları
                                <br />
                                <span className="text-[#E6A7C4]">keşfet.</span>
                            </h1>

                            <p className="mt-6 max-w-2xl text-base leading-8 text-[#E8D6E3]">
                                Farklı şehirlerde ve sektörlerde üretim yapan
                                kadınlarla tanış. Uzmanlık alanlarını keşfet,
                                yeni bağlantılar kur ve birlikte büyümenin
                                yollarını bul.
                            </p>
                        </InViewReveal>
                    </div>
                </section>

                {/* Discovery */}
                <section className="px-6 py-14 lg:px-8">
                    <div className="mx-auto max-w-7xl">
                        <div className="mb-9 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                            <div>
                                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#AD477A]">
                                    <Users size={16} />
                                    ÜRETİCİ REHBERİ
                                </div>

                                <h2 className="text-3xl font-bold tracking-tight text-[#37243B] md:text-4xl">
                                    Üretici topluluğunu keşfet
                                </h2>
                            </div>

                            <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#F0D3DF] bg-white px-5 py-3 text-sm text-slate-600">
                                <Users size={17} className="text-[#AD477A]" />

                                <strong className="text-[#37243B]">
                                    {result.total}
                                </strong>

                                üretici bulundu
                            </div>
                        </div>

                        <ProducerFilters
                            query={params.query}
                            total={result.total}
                            city={params.city}
                            sector={params.sector}
                            capacity={params.capacity}
                            cities={options.cities}
                            sectors={options.sectors}
                            facets={result.facets}
                        />

                        {/* Producer cards */}
                        {result.items.length > 0 ? (
                            <>
                                <ProducerGrid producers={result.items} />

                                <Pagination
                                    page={result.page}
                                    pageCount={result.pageCount}
                                    params={{
                                        q: params.query,
                                        city: params.city,
                                        sector: params.sector,
                                        capacity: params.capacity,
                                    }}
                                />
                            </>
                        ) : (
                            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-[28px] border border-dashed border-[#E6A7C4] bg-white p-8 text-center">
                                <div className="rounded-2xl bg-[#FBE7EF] p-4 text-[#AD477A]">
                                    <Search size={30} />
                                </div>

                                <h3 className="mt-5 text-xl font-bold text-[#37243B]">
                                    Aradığın kriterlere uygun üretici bulunamadı.
                                </h3>

                                <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">
                                    Farklı bir şehir veya sektör seçebilir ya da
                                    filtrelerini temizleyerek yeniden arama
                                    yapabilirsin.
                                </p>

                                {hasActiveFilters && (
                                    <Button
                                        href="/producers"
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

                        {/* Bottom CTA */}
                        <div className="relative mt-14 flex flex-col gap-5 overflow-hidden rounded-[26px] bg-[#37243B] p-7 text-white md:flex-row md:items-center md:justify-between md:p-9">
                            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#AD477A]/25 blur-[65px]" />

                            <div className="relative">
                                <h3 className="text-xl font-bold text-white">
                                    Sen de üretici topluluğunda yerini al.
                                </h3>

                                <p className="mt-2 text-sm leading-7 text-[#EADCE7]">
                                    Profilini oluştur, çalışmalarını tanıt ve yeni
                                    iş birlikleri için görünür ol.
                                </p>
                            </div>

                            <Button
                                href="/kayit"
                                variant="primary"
                                size="md"
                                className="relative self-start md:self-center"
                            >
                                Üretici Olarak Katıl
                                <ArrowUpRight size={18} />
                            </Button>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
}
