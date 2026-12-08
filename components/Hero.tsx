
"use client";

import Link from "next/link";
import Button from "@/components/ui/Button";
import { motion } from "motion/react";
import type { ProducerListItem } from "@/lib/repositories/producers";
import {
    ArrowUpRight,
    ArrowRight,
    MapPin,
    Sparkles,
    Users,
    Handshake,
    TrendingUp,
} from "lucide-react";

export default function Hero({
    producers,
}: {
    /** Önizleme kutusunda gösterilecek üreticiler (en fazla 3). */
    producers: ProducerListItem[];
}) {
    return (
        <section className="relative isolate min-h-[650px] overflow-hidden bg-[#37243B] text-white">
            {/* Background glow */}
            <motion.div
                aria-hidden="true"
                animate={{
                    x: [0, 65, 0],
                    y: [0, -35, 0],
                    scale: [1, 1.15, 1],
                }}
                transition={{
                    duration: 14,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="pointer-events-none absolute -right-32 top-0 h-[520px] w-[520px] rounded-full bg-[#AD477A]/35 blur-[110px]"
            />

            <motion.div
                aria-hidden="true"
                animate={{
                    x: [0, -35, 0],
                    y: [0, 50, 0],
                }}
                transition={{
                    duration: 17,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="pointer-events-none absolute -bottom-52 left-1/4 h-[480px] w-[480px] rounded-full bg-[#E6A7C4]/20 blur-[120px]"
            />

            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.08]"
                style={{
                    backgroundImage:
                        "linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)",
                    backgroundSize: "65px 65px",
                }}
            />

            <div className="relative mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
                {/* Left content */}
                <div className="relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                        className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold tracking-[0.13em] text-[#F4C7DB] backdrop-blur-md"
                    >
                        <Sparkles size={15} />
                        KADIN ÜRETİCİLER İÇİN YENİ NESİL PLATFORM
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 35 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.85, delay: 0.15 }}
                        className="max-w-[650px] text-[clamp(3.2rem,5vw,5.5rem)] font-bold leading-[1.08] tracking-[-0.055em]"
                    >
                        Üreten Kadınlar.
                        <br />
                        <span className="bg-gradient-to-r from-[#E6A7C4] via-[#F3C7D9] to-[#FFF0F5] bg-clip-text text-transparent">
                            Güçlenen Gelecek.
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.75, delay: 0.3 }}
                        className="mt-8 max-w-[510px] text-base leading-8 text-[#EADCE7] md:text-lg"
                    >
                        Kadın üreticileri keşfet, yeni bağlantılar kur,
                        iş birlikleri geliştir ve girişimcilik fırsatlarına
                        tek bir platformdan ulaş.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.75, delay: 0.45 }}
                        className="mt-10 flex flex-wrap items-center gap-4"
                    >
                        <Button
                            href="/producers"
                            variant="primary"
                            size="lg"
                            className="hover:-translate-y-1 hover:shadow-[0_15px_45px_rgba(230,167,196,0.30)]"
                        >
                            Üreticileri Keşfet
                            <ArrowUpRight
                                size={19}
                                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                            />
                        </Button>

                        <Button
                            href="/kayit"
                            variant="inverse"
                            size="lg"
                            className="hover:border-white hover:bg-white/10"
                        >
                            Aramıza Katıl
                            <ArrowRight
                                size={18}
                                className="transition-transform group-hover:translate-x-1"
                            />
                        </Button>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.9 }}
                        className="mt-14 flex flex-wrap items-center gap-7 border-t border-white/10 pt-7"
                    >
                        <div className="flex items-center gap-3">
                            <Users size={21} className="text-[#E6A7C4]" />
                            <span className="text-sm text-[#F0E1EB]">
                                Üretici Ağı
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <Handshake size={21} className="text-[#E6A7C4]" />
                            <span className="text-sm text-[#F0E1EB]">
                                İş Birlikleri
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <TrendingUp size={21} className="text-[#E6A7C4]" />
                            <span className="text-sm text-[#F0E1EB]">
                                Yeni Fırsatlar
                            </span>
                        </div>
                    </motion.div>
                </div>

                {/* Right visual */}
                <div className="relative mx-auto flex w-full max-w-[530px] items-center justify-center py-10 lg:py-0">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                            duration: 65,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                        className="pointer-events-none absolute h-[420px] w-[420px] rounded-full border border-dashed border-white/15"
                    />

                    <div className="pointer-events-none absolute h-[310px] w-[310px] rounded-full border border-white/10" />

                    <motion.div
                        animate={{ y: [0, -12, 0] }}
                        transition={{
                            duration: 6,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="relative z-10 w-full max-w-[410px] rounded-[28px] border border-white/20 bg-white/10 p-5 shadow-[0_30px_100px_rgba(0,0,0,0.25)] backdrop-blur-2xl sm:p-7"
                    >
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#E6A7C4]">
                                    HANIMELİ NETWORK
                                </p>
                                <h3 className="mt-2 text-xl font-bold">
                                    Üreticileri Keşfet
                                </h3>
                            </div>

                            <div className="rounded-xl bg-[#E6A7C4]/15 p-3">
                                <Users size={22} className="text-[#E6A7C4]" />
                            </div>
                        </div>

                        <div className="space-y-3">
                            {producers.map((producer, index) => (
                                <motion.div
                                    key={producer.slug}
                                    initial={{ opacity: 0, x: 30 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{
                                        duration: 0.6,
                                        delay: 0.65 + index * 0.15,
                                    }}
                                >
                                    <Link
                                        href={`/producers/${producer.slug}`}
                                        className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3.5 transition-all hover:border-[#E6A7C4]/50 hover:bg-white/15"
                                    >
                                        <div
                                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
                                            style={{
                                                backgroundColor: producer.accentColor,
                                            }}
                                        >
                                            {producer.initials}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-bold transition-colors group-hover:text-[#E6A7C4]">
                                                {producer.displayName}
                                            </p>
                                            <p className="mt-1 text-xs text-[#E6D6E2]">
                                                {producer.sector}
                                            </p>
                                        </div>

                                        <span className="flex shrink-0 items-center gap-1 text-[11px] text-[#F0DDE8]">
                                            <MapPin size={12} />
                                            {producer.city}
                                        </span>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>

                        <Link
                            href="/producers"
                            className="group mt-5 flex items-center justify-between border-t border-white/10 pt-5"
                        >
                            <span className="text-xs text-[#EADCE7]">
                                Birlikte üret, birlikte büyü.
                            </span>
                            <ArrowUpRight
                                size={18}
                                className="text-[#E6A7C4] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                            />
                        </Link>
                    </motion.div>

                    <motion.div
                        animate={{ y: [0, 10, 0] }}
                        transition={{
                            duration: 5,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="absolute -bottom-4 right-0 z-20 rounded-2xl border border-white/20 bg-[#57304C]/90 px-5 py-4 shadow-2xl backdrop-blur-xl sm:-right-5"
                    >
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-[#E6A7C4]/15 p-2.5">
                                <Handshake size={20} className="text-[#E6A7C4]" />
                            </div>
                            <div>
                                <p className="text-sm font-bold">
                                    Yeni Bağlantılar
                                </p>
                                <p className="mt-1 text-xs text-[#EADCE7]">
                                    Yeni iş birlikleri keşfet
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
