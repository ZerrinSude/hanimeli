"use client";

import Link from "next/link";
import Button from "@/components/ui/Button";
import type { PointerEvent, ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react";
import InViewReveal from "@/components/ui/InViewReveal";
import type { ProducerListItem } from "@/lib/repositories/producers";
import {
    ArrowUpRight,
    Search,
    MapPin,
    Users,
    Handshake,
    Sparkles,
    GraduationCap,
    ArrowRight,
    Building2,
} from "lucide-react";

function SpotlightCard({
    children,
    className,
    color,
}: {
    children: ReactNode;
    className: string;
    color: string;
}) {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const opacity = useMotionValue(0);
    const reduceMotion = useReducedMotion();
    const backgroundImage = useMotionTemplate`radial-gradient(240px circle at ${x}px ${y}px, ${color}, transparent 100%)`;

    function moveSpotlight(event: PointerEvent<HTMLDivElement>) {
        if (event.pointerType !== "mouse" || reduceMotion) return;
        const { left, top } = event.currentTarget.getBoundingClientRect();
        x.set(event.clientX - left);
        y.set(event.clientY - top);
        opacity.set(1);
    }

    return (
        <div
            className={className}
            onPointerMove={moveSpotlight}
            onPointerLeave={() => opacity.set(0)}
            onPointerCancel={() => opacity.set(0)}
        >
            <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-200 motion-reduce:hidden"
                style={{ backgroundImage, opacity }}
            />
            {children}
        </div>
    );
}

export default function PlatformFeatures({
    producers,
}: {
    /** Arama önizlemesinde gösterilecek üreticiler (en fazla 3). */
    producers: ProducerListItem[];
}) {
    return (
        <section className="relative overflow-hidden bg-[#FFF5F8] px-6 py-20 md:py-24 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <InViewReveal className="mb-12 max-w-3xl">
                    <div className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#AD477A]">
                        <span className="h-[2px] w-8 bg-[#AD477A]" />
                        PLATFORMU KEŞFET
                    </div>
                    <h2 className="text-4xl font-bold leading-[1.15] tracking-[-0.045em] text-[#37243B] md:text-5xl lg:text-6xl">
                        Bir platformdan
                        <br />
                        <span className="text-[#AD477A]">çok daha fazlası.</span>
                    </h2>
                    <p className="mt-6 max-w-xl text-base leading-8 text-[#766575] md:text-lg">
                        Kadın üreticilerin birbirini keşfettiği, yeni bağlantılar kurduğu ve
                        birlikte büyüme fırsatları yakaladığı dijital bir ekosistem.
                    </p>
                </InViewReveal>

                <div className="grid items-stretch gap-5 lg:grid-cols-2">
                    <SpotlightCard
                        color="#AD477A26"
                        className="group relative flex min-h-[520px] flex-col overflow-hidden rounded-[28px] bg-[#F7E5ED] p-7 md:p-9"
                    >
                        <div className="relative z-10">
                            <div className="mb-5 inline-flex rounded-2xl bg-white/80 p-3 text-[#AD477A] shadow-sm">
                                <Search size={24} />
                            </div>
                            <h3 className="text-3xl font-bold tracking-tight text-[#37243B]">
                                Üreticileri Keşfet
                            </h3>
                            <p className="mt-3 max-w-sm text-sm leading-7 text-[#766575] md:text-base">
                                Türkiye&apos;nin farklı şehirlerindeki kadın üreticileri sektörlerine
                                ve uzmanlık alanlarına göre keşfet.
                            </p>
                            <Button
                                href="/producers"
                                variant="primary"
                                size="md"
                                className="mt-5"
                            >
                                Üreticileri İncele <ArrowUpRight size={18} />
                            </Button>
                        </div>

                        <div className="relative mt-auto pt-9">
                            <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-[#E6A7C4]/70 blur-3xl" />
                            <div className="relative rotate-[-3deg] rounded-[22px] border border-white/80 bg-white/95 p-4 shadow-[0_20px_60px_rgba(173,71,122,0.10)] transition-transform duration-500 ease-out motion-safe:group-hover:rotate-0 motion-reduce:transition-none md:p-5">
                                <div className="mb-4 flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-semibold text-[#AD477A]">ÜRETİCİ AĞI</p>
                                        <p className="mt-1 text-base font-bold text-[#37243B] md:text-lg">
                                            Yeni Bağlantılar Keşfet
                                        </p>
                                    </div>
                                    <Users size={22} className="text-[#AD477A]" />
                                </div>
                                <div className="mb-3 flex items-center gap-2 rounded-xl border border-[#F0D3DF] bg-[#FFF9FB] px-4 py-3">
                                    <Search size={17} className="text-[#9B8192]" />
                                    <span className="text-xs text-[#9B8192]">
                                        Şehir, sektör veya üretici ara...
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    {producers.map((producer) => (
                                        <Link
                                            key={producer.slug}
                                            href={`/producers/${producer.slug}`}
                                            className="flex items-center gap-3 rounded-xl border border-[#F0D3DF] bg-white p-2.5 transition-colors hover:border-[#D98CB0] hover:bg-[#FFF5F8]"
                                        >
                                            <div
                                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                                                style={{ backgroundColor: producer.accentColor }}
                                            >
                                                {producer.initials}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-bold text-[#37243B]">{producer.displayName}</p>
                                                <p className="text-xs text-[#766575]">{producer.sector}</p>
                                            </div>
                                            <span className="flex shrink-0 items-center gap-1 text-[11px] text-[#766575]">
                                                <MapPin size={12} />
                                                {producer.city}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </SpotlightCard>

                    <div className="grid gap-5 sm:grid-rows-2">
                        <SpotlightCard
                            color="#DCA4BE38"
                            className="group relative flex min-h-[250px] flex-col overflow-hidden rounded-[28px] bg-[#37243B] p-7 text-white md:p-8"
                        >
                            <div className="pointer-events-none absolute -right-14 -top-16 h-64 w-64 rounded-full bg-[#AD477A]/40 blur-3xl" />
                            <div className="relative z-10 flex items-start justify-between">
                                <div className="rounded-2xl border border-white/15 bg-white/10 p-3 text-[#D98CB0]">
                                    <Handshake size={24} />
                                </div>
                                <ArrowUpRight size={21} className="text-white/60" />
                            </div>
                            <div className="relative z-10 mt-auto pt-5">
                                <h3 className="text-2xl font-bold">Birlikte Daha Güçlü</h3>
                                <p className="mt-2 max-w-md text-sm leading-6 text-[#F0DCE8]">
                                    Yeni ortaklıklar kur, deneyimlerini paylaş ve diğer kadın
                                    üreticilerle projeler geliştir.
                                </p>
                                <Button
                                    href="/collaborations"
                                    variant="inverse"
                                    size="md"
                                    className="mt-4"
                                >
                                    İş Birliklerini Keşfet <ArrowRight size={17} />
                                </Button>
                            </div>
                        </SpotlightCard>

                        <SpotlightCard
                            color="#AD477A1F"
                            className="group relative flex min-h-[250px] flex-col overflow-hidden rounded-[28px] border border-[#F0D3DF] bg-white p-7 md:p-8"
                        >
                            <div className="pointer-events-none absolute -bottom-20 -right-10 h-60 w-60 rounded-full bg-[#F6DCE8]/60 blur-3xl" />
                            <div className="relative z-10 flex items-start justify-between">
                                <div className="rounded-2xl bg-[#F9E8F0] p-3 text-[#AD477A]">
                                    <GraduationCap size={24} />
                                </div>
                                <ArrowUpRight size={21} className="text-[#766575]" />
                            </div>
                            <div className="relative z-10 mt-auto pt-5">
                                <div className="mb-2 flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-[#F9E8F0] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#AD477A]">Eğitim</span>
                                    <span className="rounded-full bg-[#FFF0F5] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#AD477A]">Destek</span>
                                </div>
                                <h3 className="text-2xl font-bold text-[#37243B]">Fırsatları Yakala</h3>
                                <p className="mt-2 max-w-md text-sm leading-6 text-[#766575]">
                                    Girişimcilik eğitimlerini, destek programlarını ve başvuru
                                    fırsatlarını tek yerden takip et.
                                </p>
                                <Button
                                    href="/opportunities"
                                    variant="secondary"
                                    size="md"
                                    className="mt-4"
                                >
                                    Fırsatları İncele <ArrowRight size={17} />
                                </Button>
                            </div>
                            <Building2
                                size={95}
                                strokeWidth={0.8}
                                className="pointer-events-none absolute -right-3 bottom-0 text-[#E6A7C4]/60"
                            />
                        </SpotlightCard>
                    </div>
                </div>

                <div
                    className="mt-12 flex flex-col gap-4 border-t border-[#F0D3DF] pt-7 md:flex-row md:items-center md:justify-between"
                >
                    <div className="flex items-center gap-3">
                        <Sparkles size={19} className="text-[#AD477A]" />
                        <p className="text-sm font-medium text-[#766575]">
                            Üretimden iş birliğine, fırsatlardan yeni bağlantılara.
                        </p>
                    </div>
                    <Button
                        href="/kayit"
                        variant="primary"
                        size="md"
                        className="self-start md:self-auto"
                    >
                        Hanımeli topluluğuna katıl <ArrowUpRight size={18} />
                    </Button>
                </div>
            </div>
        </section>
    );
}
