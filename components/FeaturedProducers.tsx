
"use client";

import Link from "next/link";
import Button from "@/components/ui/Button";
import DemoBadge from "@/components/DemoBadge";
import { motion } from "motion/react";
import type { ProducerListItem } from "@/lib/repositories/producers";
import {
    ArrowUpRight,
    ArrowRight,
    MapPin,
    Sparkles,
} from "lucide-react";

// Sunum için kullanılan temsili atölye fotoğrafları.
// Gerçek üretici fotoğrafları eklendiğinde bu alan
// veritabanındaki görsel bilgileriyle değiştirilebilir.
const producerImages = [
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1200&q=85",
];

export default function FeaturedProducers({
    producers,
}: {
    producers: ProducerListItem[];
}) {
    return (
        <section className="relative overflow-hidden bg-white px-6 py-20 md:py-24 lg:px-8">
            <div className="mx-auto max-w-7xl">
                {/* Section heading */}
                <div className="mb-12 flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
                    <motion.div
                        initial={{ opacity: 0, y: 35 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="max-w-2xl"
                    >
                        <div className="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#AD477A]">
                            <span className="h-[2px] w-8 bg-[#AD477A]" />
                            TOPLULUĞUMUZDAN
                        </div>

                        <h2 className="text-4xl font-bold leading-[1.15] tracking-[-0.045em] text-[#37243B] md:text-5xl lg:text-6xl">
                            İlham veren
                            <br />
                            <span className="text-[#AD477A]">
                                kadın üreticiler.
                            </span>
                        </h2>

                        <p className="mt-6 max-w-xl text-base leading-8 text-[#766575]">
                            Farklı şehirlerden ve üretim alanlarından
                            kadınların hikâyelerini, çalışmalarını
                            ve iş birliği hedeflerini keşfet.
                        </p>
                    </motion.div>

                    <Button
                        href="/producers"
                        variant="secondary"
                        size="md"
                        className="self-start md:self-auto"
                    >
                        Tüm Üreticileri Keşfet
                        <ArrowUpRight
                            size={18}
                            className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                        />
                    </Button>
                </div>

                {/* Producer cards */}
                <div className="grid gap-7 md:grid-cols-2">
                    {producers.map((producer, index) => {
                        const image = producerImages[index];

                        return (
                            <motion.article
                                key={producer.slug}
                                initial={{ opacity: 0, y: 45 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{
                                    duration: 0.65,
                                    delay: index * 0.12,
                                    ease: "easeOut",
                                }}
                                className="group overflow-hidden rounded-[28px] border border-[#F0D3DF] bg-white transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_25px_70px_rgba(173,71,122,0.14)]"
                            >
                                <Link
                                    href={`/producers/${producer.slug}`}
                                    className="block h-full"
                                    aria-label={`${producer.displayName} profilini incele`}
                                >
                                    {/* Image */}
                                    <div
                                        className="relative aspect-[16/9] overflow-hidden"
                                        style={{
                                            backgroundColor: producer.accentColor,
                                        }}
                                    >
                                        {image && (
                                            <div
                                                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                                                style={{
                                                    backgroundImage: `url("${image}")`,
                                                }}
                                            />
                                        )}

                                        <div className="absolute inset-0 bg-gradient-to-t from-[#37243B]/65 via-transparent to-transparent" />

                                        <div className="absolute left-5 top-5 rounded-full border border-white/40 bg-white/90 px-4 py-2 text-xs font-bold text-[#37243B] backdrop-blur-md">
                                            {producer.sector}
                                        </div>

                                        {producer.isDemo && (
                                            <DemoBadge className="absolute right-5 top-5 border-white/40 bg-white/90" />
                                        )}

                                        <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between">
                                            <div className="flex items-center gap-2 text-sm font-medium text-white">
                                                <MapPin size={16} />
                                                {producer.city}
                                            </div>

                                            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-white/20 text-white backdrop-blur-lg transition-all group-hover:bg-white group-hover:text-[#37243B]">
                                                <ArrowUpRight size={21} />
                                            </span>
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-6">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#AD477A]">
                                                    {producer.brand}
                                                </p>

                                                <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#37243B]">
                                                    {producer.displayName}
                                                </h3>
                                            </div>

                                            <div
                                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
                                                style={{
                                                    backgroundColor: producer.accentColor,
                                                }}
                                            >
                                                {producer.initials}
                                            </div>
                                        </div>

                                        <p className="mt-3 text-sm leading-6 text-[#766575]">
                                            {producer.shortDescription}
                                        </p>

                                        <div className="mt-6 flex items-center justify-between border-t border-[#F0D3DF] pt-5">
                                            <span className="text-sm font-bold text-[#AD477A]">
                                                Profili İncele
                                            </span>

                                            <ArrowRight
                                                size={19}
                                                className="text-[#AD477A] transition-transform group-hover:translate-x-1"
                                            />
                                        </div>
                                    </div>
                                </Link>
                            </motion.article>
                        );
                    })}
                </div>

                {/* Bottom note */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="mt-12 flex flex-col items-start justify-between gap-5 rounded-[26px] bg-[#FFF5F8] px-7 py-7 md:flex-row md:items-center md:px-9"
                >
                    <div className="flex items-center gap-3">
                        <Sparkles
                            size={23}
                            className="shrink-0 text-[#AD477A]"
                        />

                        <div>
                            <h3 className="font-bold text-[#37243B]">
                                Sen de bu topluluğun bir parçası ol.
                            </h3>

                            <p className="mt-1 text-sm text-[#766575]">
                                Üretimlerini paylaş, görünürlüğünü artır
                                ve yeni bağlantılar kur.
                            </p>
                        </div>
                    </div>

                    <Button
                        href="/kayit"
                        variant="primary"
                        size="md"
                        className="hover:-translate-y-0.5 hover:shadow-lg"
                    >
                        Üretici Olarak Katıl
                        <ArrowUpRight
                            size={18}
                            className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                        />
                    </Button>
                </motion.div>
            </div>
        </section>
    );
}
