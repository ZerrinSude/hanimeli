"use client";

/**
 * Hikâyeler listesi.
 *
 * Markup, daha önce app/stories/page.tsx içinde duran bölümün birebir
 * aynısıdır. Tek fark: veri `mockProducers` yerine Supabase'den prop
 * olarak geliyor. Arama yine anlık ve istemci tarafında çalışıyor
 * (40 kayıt bellekte); bu sayfa Elasticsearch kapsamında değil.
 */

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    Heart,
    MapPin,
    Quote,
    Search,
    Sparkles,
    X,
} from "lucide-react";

import Button from "@/components/ui/Button";
import DemoBadge from "@/components/DemoBadge";
import type { ProducerRecord } from "@/lib/repositories/producers";

export default function StoriesList({
    producers,
}: {
    producers: ProducerRecord[];
}) {
    const [search, setSearch] = useState("");

    const filteredProducers = useMemo(() => {
        const query = search.trim().toLocaleLowerCase("tr-TR");

        return producers.filter((producer) =>
            [
                producer.displayName,
                producer.brand,
                producer.city,
                producer.sector,
                producer.story,
            ]
                .join(" ")
                .toLocaleLowerCase("tr-TR")
                .includes(query)
        );
    }, [producers, search]);

    return (
        <section className="px-6 py-14 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <div className="mb-9 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                    <div>
                        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#AD477A]">
                            <BookOpen size={16} />
                            HİKÂYELERİ KEŞFET
                        </div>

                        <h2 className="text-3xl font-bold tracking-tight text-[#37243B] md:text-4xl">
                            İlham veren yolculuklar
                        </h2>

                        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                            Farklı şehirlerden ve üretim alanlarından
                            kadınların hikâyelerine göz at.
                        </p>
                    </div>

                    <div className="relative w-full md:w-80">
                        <Search
                            size={18}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9E8192]"
                        />

                        <input
                            type="search"
                            aria-label="Hikâyelerde ara"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Üretici, şehir veya sektör ara..."
                            className="w-full rounded-2xl border border-[#F0D3DF] bg-white py-3.5 pl-11 pr-11 text-sm text-[#37243B] outline-none transition [&::-webkit-search-cancel-button]:hidden focus:border-[#AD477A] focus:ring-2 focus:ring-[#AD477A]/10"
                        />

                        {search && (
                            <button
                                type="button"
                                aria-label="Aramayı temizle"
                                onClick={() => setSearch("")}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#37243B]"
                            >
                                <X size={17} />
                            </button>
                        )}
                    </div>
                </div>

                {filteredProducers.length > 0 ? (
                    <div className="grid gap-7 md:grid-cols-2">
                        {filteredProducers.map((producer, index) => (
                            <motion.article
                                key={producer.slug}
                                initial={{ opacity: 0, y: 22 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.45,
                                    delay: Math.min(index, 5) * 0.08,
                                }}
                                className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-[#F0D3DF] bg-white transition-shadow hover:shadow-[0_18px_50px_rgba(173,71,122,0.12)]"
                            >
                                <div className="relative overflow-hidden bg-[#37243B] p-8 text-white md:p-9">
                                    <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#AD477A]/35 blur-[60px]" />

                                    <div className="relative flex items-start justify-between gap-4">
                                        <div
                                            className="flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-extrabold text-white"
                                            style={{
                                                backgroundColor: producer.accentColor,
                                            }}
                                        >
                                            {producer.initials}
                                        </div>

                                        <Quote
                                            size={34}
                                            className="text-[#E6A7C4]/60"
                                        />
                                    </div>

                                    <div className="relative mt-7">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#E6A7C4]">
                                                {producer.brand}
                                            </p>

                                            {producer.isDemo && <DemoBadge />}
                                        </div>

                                        <h3 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">
                                            {producer.displayName}
                                        </h3>

                                        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#E4D0DE]">
                                            <span className="inline-flex items-center gap-1.5">
                                                <MapPin size={14} />
                                                {producer.city}
                                            </span>

                                            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
                                                {producer.sector}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-1 flex-col p-8 md:p-9">
                                    <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#AD477A]">
                                        <Heart size={15} />
                                        ÜRETİM YOLCULUĞU
                                    </div>

                                    <p className="flex-1 text-sm leading-8 text-slate-600">
                                        {producer.story}
                                    </p>

                                    <div className="mt-8 border-t border-[#F0D3DF] pt-6">
                                        <Link
                                            href={`/producers/${producer.slug}`}
                                            className="inline-flex items-center gap-2 text-sm font-bold text-[#AD477A] transition-all group-hover:gap-3"
                                        >
                                            Üreticinin Profilini Keşfet
                                            <ArrowUpRight size={18} />
                                        </Link>
                                    </div>
                                </div>
                            </motion.article>
                        ))}
                    </div>
                ) : (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-[28px] border border-dashed border-[#E6A7C4] bg-white p-8 text-center">
                        <Search size={30} className="text-[#AD477A]" />

                        <h3 className="mt-5 text-xl font-bold text-[#37243B]">
                            Hikâye bulunamadı.
                        </h3>

                        <p className="mt-3 text-sm text-slate-500">
                            Farklı bir arama yapmayı deneyebilirsin.
                        </p>

                        <Button
                            type="button"
                            onClick={() => setSearch("")}
                            variant="primary"
                            size="md"
                            className="mt-6"
                        >
                            Aramayı Temizle
                        </Button>
                    </div>
                )}

                {/* CTA */}
                <div className="relative mt-14 overflow-hidden rounded-[28px] bg-[#37243B] p-8 text-white md:p-11">
                    <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#AD477A]/30 blur-[80px]" />

                    <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div className="max-w-xl">
                            <div className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#E6A7C4]">
                                <Sparkles size={16} />
                                SENİN HİKÂYEN DE DEĞERLİ
                            </div>

                            <h3 className="text-2xl font-bold md:text-3xl">
                                Senin hikâyen de ilham olabilir.
                            </h3>

                            <p className="mt-3 text-sm leading-7 text-[#E4D0DE]">
                                Hanımeli topluluğuna katıl, üretim
                                yolculuğunu paylaş ve diğer kadın
                                üreticilerle bağlantı kur.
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
    );
}
