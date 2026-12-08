
"use client";

import Button from "@/components/ui/Button";
import { motion } from "motion/react";
import {
    ArrowUpRight,
    Handshake,
    Users,
    Lightbulb,
    Package,
    MapPin,
    Sparkles,
    Network,
} from "lucide-react";


const connections = [
    { x: 50, y: 48, label: "Hanımeli", central: true },
    { x: 23, y: 24, label: "Tekstil", color: "#E6A7C4" },
    { x: 76, y: 24, label: "Seramik", color: "#D8A1C0" },
    { x: 76, y: 73, label: "Gıda", color: "#EFC6B5" },
    { x: 23, y: 73, label: "Doğal Ürünler", color: "#CDA9B9" },
];


const lines = [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [1, 2],
    [3, 4],
];

const benefits = [
    {
        icon: Handshake,
        title: "Ortak Üretim",
        description: "Yeni projelerde güçlerini birleştiren üreticiler.",
    },
    {
        icon: Lightbulb,
        title: "Bilgi Paylaşımı",
        description: "Deneyimlerin ve fikirlerin paylaşıldığı bir ağ.",
    },
    {
        icon: Package,
        title: "Kaynak Paylaşımı",
        description: "Üretim süreçlerinde karşılıklı destek.",
    },
];

export default function Collaborations() {
    return (
        <section className="relative overflow-hidden bg-[#FFF5F8] px-6 py-20 md:py-24 lg:px-8">
            <div className="pointer-events-none absolute -left-40 top-0 h-[450px] w-[450px] rounded-full bg-[#F0D3DF]/60 blur-[120px]" />

            <div className="relative mx-auto max-w-7xl">
                <div className="grid items-center gap-12 lg:grid-cols-2">
                    {/* Left content */}
                    <motion.div
                        initial={{ opacity: 0, x: -45 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="mb-6 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#AD477A]">
                            <span className="h-[2px] w-8 bg-[#AD477A]" />
                            BİRLİKTE DAHA GÜÇLÜ
                        </div>

                        <h2 className="text-4xl font-bold leading-[1.13] tracking-[-0.045em] text-[#37243B] md:text-5xl lg:text-6xl">
                            Birlikte üret.
                            <br />
                            <span className="text-[#AD477A]">
                                Birlikte büyü.
                            </span>
                        </h2>

                        <p className="mt-7 max-w-lg text-base leading-8 text-slate-600 md:text-lg">
                            Hanımeli, kadın üreticilerin yalnızca birbirini
                            keşfetmesini değil, ortak fikirler geliştirmesini,
                            deneyimlerini paylaşmasını ve güçlü iş birlikleri
                            kurmasını da destekler.
                        </p>

                        <div className="mt-9 space-y-5">
                            {benefits.map((benefit, index) => {
                                const Icon = benefit.icon;

                                return (
                                    <motion.div
                                        key={benefit.title}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{
                                            duration: 0.55,
                                            delay: index * 0.12,
                                        }}
                                        className="flex items-start gap-4"
                                    >
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#AD477A] shadow-sm">
                                            <Icon size={22} />
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-[#37243B]">
                                                {benefit.title}
                                            </h3>
                                            <p className="mt-1 text-sm leading-6 text-slate-500">
                                                {benefit.description}
                                            </p>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>

                        <Button
                            href="/collaborations"
                            variant="secondary"
                            size="lg"
                            className="mt-10 gap-3 hover:-translate-y-1 hover:shadow-lg"
                        >
                            İş Birliklerini Keşfet
                            <ArrowUpRight
                                size={19}
                                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                            />
                        </Button>
                    </motion.div>

                    {/* Right animated network */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{ duration: 0.85 }}
                        className="relative mx-auto w-full max-w-[600px]"
                    >
                        <div className="relative aspect-square overflow-hidden rounded-[36px] border border-[#F0D3DF] bg-white shadow-[0_25px_90px_rgba(16,28,54,0.07)]">
                            {/* Background grid */}
                            <div
                                className="pointer-events-none absolute inset-0 opacity-40"
                                style={{
                                    backgroundImage:
                                        "linear-gradient(#F5E6ED 1px, transparent 1px), linear-gradient(90deg, #F5E6ED 1px, transparent 1px)",
                                    backgroundSize: "38px 38px",
                                }}
                            />

                            <div className="absolute left-6 top-6 z-10 flex items-center gap-2 rounded-full border border-[#F0D3DF] bg-white/90 px-4 py-2 text-xs font-bold text-[#AD477A] shadow-sm">
                                <Network size={15} />
                                ÜRETİCİ AĞI
                            </div>

                            {/* Connection lines */}
                            <svg
                                className="absolute inset-0 h-full w-full"
                                viewBox="0 0 100 100"
                                preserveAspectRatio="none"
                                aria-hidden="true"
                            >
                                {lines.map(([from, to], index) => (
                                    <motion.line
                                        key={index}
                                        x1={connections[from].x}
                                        y1={connections[from].y}
                                        x2={connections[to].x}
                                        y2={connections[to].y}
                                        stroke="#C37B9F"
                                        strokeWidth="0.32"
                                        strokeDasharray="1.2 1.2"
                                        initial={{ pathLength: 0, opacity: 0 }}
                                        whileInView={{ pathLength: 1, opacity: 0.8 }}
                                        viewport={{ once: true }}
                                        transition={{
                                            duration: 1.4,
                                            delay: 0.35 + index * 0.14,
                                        }}
                                    />
                                ))}
                            </svg>

                            {/* Network nodes */}

                            {connections.map((node, index) => (
                                <div
                                    key={node.label}
                                    className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                                    style={{
                                        left: `${node.x}%`,
                                        top: `${node.y}%`,
                                    }}
                                >
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.5 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{
                                            duration: 0.6,
                                            delay: 0.35 + index * 0.15,
                                            type: "spring",
                                        }}
                                    >
                                        {node.central ? (
                                            <motion.div
                                                animate={{ y: [0, -7, 0] }}
                                                transition={{
                                                    duration: 5,
                                                    repeat: Infinity,
                                                    ease: "easeInOut",
                                                }}
                                                className="flex h-24 w-24 flex-col items-center justify-center rounded-[28px] bg-[#37243B] text-white shadow-[0_15px_40px_rgba(16,28,54,0.25)] sm:h-28 sm:w-28"
                                            >
                                                <Users size={27} className="text-[#E6A7C4]" />
                                                <span className="mt-2 text-sm font-extrabold">
                                                    Hanımeli.
                                                </span>
                                            </motion.div>
                                        ) : (
                                            <motion.div
                                                animate={{ y: [0, index % 2 ? 7 : -7, 0] }}
                                                transition={{
                                                    duration: 4 + index,
                                                    repeat: Infinity,
                                                    ease: "easeInOut",
                                                }}
                                                className="flex min-h-[65px] min-w-[100px] flex-col items-center justify-center rounded-2xl border border-[#F0D3DF] bg-white px-3 py-3 shadow-[0_12px_35px_rgba(16,28,54,0.12)] sm:min-w-[120px]"
                                            >
                                                <div
                                                    className="mb-2 h-3 w-3 rounded-full"
                                                    style={{ backgroundColor: node.color }}
                                                />
                                                <span className="text-center text-xs font-bold text-[#37243B]">
                                                    {node.label}
                                                </span>
                                            </motion.div>
                                        )}
                                    </motion.div>
                                </div>
                            ))}


                            {/* Floating indicator */}
                            <motion.div
                                animate={{ y: [0, -9, 0] }}
                                transition={{
                                    duration: 5.5,
                                    repeat: Infinity,
                                    ease: "easeInOut",
                                }}
                                className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[#F0D3DF] bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-md"
                            >
                                <Sparkles size={15} className="text-[#AD477A]" />
                                <span className="text-[11px] font-semibold text-[#37243B]">
                                    Yeni bağlantılar, yeni fırsatlar
                                </span>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>

                {/* Bottom strip */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="mt-14 grid gap-5 rounded-[28px] bg-[#37243B] p-7 text-white md:grid-cols-3 md:p-9"
                >
                    <div className="flex items-center gap-4">
                        <Handshake size={29} className="shrink-0 text-[#E6A7C4]" />
                        <div>
                            <p className="font-bold">Ortak Projeler</p>
                            <p className="mt-1 text-xs text-[#EADCE7]">
                                Birlikte üretim fırsatları
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <MapPin size={29} className="shrink-0 text-[#E6A7C4]" />
                        <div>
                            <p className="font-bold">Şehirler Arası Ağ</p>
                            <p className="mt-1 text-xs text-[#EADCE7]">
                                Farklı bölgelerden bağlantılar
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <Lightbulb size={29} className="shrink-0 text-[#E6A7C4]" />
                        <div>
                            <p className="font-bold">Deneyim Paylaşımı</p>
                            <p className="mt-1 text-xs text-[#EADCE7]">
                                Bilgi ve fikir alışverişi
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
