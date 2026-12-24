"use client";

/**
 * Üretici kartı.
 *
 * Markup, daha önce app/producers/page.tsx içinde satır içi duran kartın
 * birebir aynısıdır (renkler, köşe yarıçapları, boşluklar, animasyon
 * değerleri değişmedi). Eklenen tek görsel öğe, onaylanan "Örnek Profil"
 * etiketi; metinler ise arama yapıldığında vurgulanabiliyor.
 */

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Building2, MapPin } from "lucide-react";

import DemoBadge from "@/components/DemoBadge";
import LevelBadge from "@/components/ui/LevelBadge";
import Highlight from "@/components/search/Highlight";
import { capacityLabels } from "@/data/mockProducers";
import type { ProducerListItem } from "@/lib/repositories/producers";

export default function ProducerCard({
    producer,
}: {
    producer: ProducerListItem;
}) {
    return (
        <motion.article
            layout
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-[#F0D3DF] bg-white transition-shadow hover:shadow-[0_18px_50px_rgba(55,36,59,0.10)]"
        >
            <div className="relative flex h-40 items-center justify-center overflow-hidden bg-[#FBE7EF]">
                <div
                    className="absolute -right-10 -top-16 h-56 w-56 rounded-full opacity-40 blur-3xl"
                    style={{ backgroundColor: producer.accentColor }}
                />

                <div
                    className="relative flex h-20 w-20 items-center justify-center rounded-[24px] text-2xl font-extrabold text-white shadow-lg"
                    style={{ backgroundColor: producer.accentColor }}
                >
                    {producer.initials}
                </div>

                <span className="absolute bottom-4 left-5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-[#AD477A]">
                    {producer.sector}
                </span>

                {/* Seviye üstte, "Örnek Profil" altta: ikisi aynı kartta
                    bulunabildiği için çakışmasınlar.

                    Buraya renk sınıfı GEÇİLMEZ. className, LevelBadge
                    içinde seviye renklerinden sonra birleştiği için bir
                    `bg-*` sınıfı dolguyu ezer ve rozet okunmaz hâle
                    gelir (Hanımeli beyaz üstüne beyaz oluyordu). */}
                <LevelBadge
                    level={producer.level}
                    className="absolute right-5 top-4"
                />

                {producer.isDemo && (
                    <DemoBadge className="absolute bottom-4 right-5 bg-white/90" />
                )}
            </div>

            <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#AD477A]">
                    <Highlight
                        text={producer.highlights?.brand}
                        fallback={producer.brand}
                    />
                </p>

                <h3 className="mt-2 text-xl font-bold text-[#37243B]">
                    <Highlight
                        text={producer.highlights?.displayName}
                        fallback={producer.displayName}
                    />
                </h3>

                <div className="mt-4 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F5] px-3 py-1.5 text-xs text-[#766575]">
                        <MapPin size={13} />
                        {producer.city}
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F5] px-3 py-1.5 text-xs text-[#766575]">
                        <Building2 size={13} />
                        {capacityLabels[producer.capacity]}
                    </span>
                </div>

                <p className="mt-4 flex-1 text-sm leading-6 text-slate-600">
                    <Highlight
                        text={producer.highlights?.shortDescription}
                        fallback={producer.shortDescription}
                    />
                </p>

                {producer.highlights?.story && (
                    <p className="mt-3 border-l-2 border-[#F0D3DF] pl-3 text-xs leading-6 text-slate-500">
                        <Highlight
                            text={producer.highlights.story}
                            fallback=""
                        />
                    </p>
                )}

                <div className="mt-5 border-t border-[#F0D3DF] pt-5">
                    <Link
                        href={`/producers/${producer.slug}`}
                        className="inline-flex items-center gap-2 text-sm font-bold text-[#AD477A] transition-all group-hover:gap-3"
                    >
                        Profili İncele
                        <ArrowUpRight size={18} />
                    </Link>
                </div>
            </div>
        </motion.article>
    );
}
