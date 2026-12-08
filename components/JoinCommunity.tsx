"use client";

import { motion } from "motion/react";
import Button from "@/components/ui/Button";
import {
    ArrowUpRight,
    ArrowRight,
    Sparkles,
    Users,
    Handshake,
    Lightbulb,
} from "lucide-react";

export default function JoinCommunity() {
    return (
        <section className="relative overflow-hidden bg-[#37243B] px-6 pb-24 pt-28 text-white md:pb-28 md:pt-36 lg:px-8">
            {/* Animated background */}
            <motion.div
                aria-hidden="true"
                animate={{ x: [0, 70, 0], y: [0, -40, 0] }}
                transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-[#AD477A]/35 blur-[110px]"
            />

            <motion.div
                aria-hidden="true"
                animate={{ x: [0, -65, 0], y: [0, 50, 0] }}
                transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute -right-32 bottom-0 h-[500px] w-[500px] rounded-full bg-[#E6A7C4]/20 blur-[120px]"
            />

            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                    backgroundImage:
                        "linear-gradient(#FFFFFF 1px, transparent 1px), linear-gradient(90deg, #FFFFFF 1px, transparent 1px)",
                    backgroundSize: "65px 65px",
                }}
            />

            <div className="relative z-10 mx-auto max-w-7xl">
                <motion.div
                    initial={{ opacity: 0, y: 45 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.8 }}
                    className="mx-auto max-w-4xl text-center"
                >
                    <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#E6A7C4]/30 bg-white/10 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-[#F2C7DA] backdrop-blur-md">
                        <Sparkles size={16} />
                        HANIMELİ TOPLULUĞU
                    </div>

                    <h2 className="text-5xl font-bold leading-[1.1] tracking-[-0.05em] md:text-6xl lg:text-7xl">
                        Emeğini görünür kıl.
                        <br />
                        <span className="bg-gradient-to-r from-[#F0B7D0] via-[#E6A7C4] to-[#FFF0F5] bg-clip-text text-transparent">
                            Birlikte büyü.
                        </span>
                    </h2>

                    <p className="mx-auto mt-8 max-w-2xl text-base leading-8 text-[#EADCE7] md:text-lg">
                        Üretimlerini ve hikâyeni paylaş, yeni bağlantılar kur
                        ve kadın üreticilerden oluşan güçlü bir topluluğun
                        parçası ol.
                    </p>

                    <div className="mt-11 flex flex-wrap items-center justify-center gap-4">
                        <Button href="/kayit" variant="primary" size="lg">
                            Üretici Olarak Katıl
                            <ArrowUpRight
                                size={19}
                                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                            />
                        </Button>

                        <Button href="/producers" variant="inverse" size="lg">
                            Platformu Keşfet
                            <ArrowRight
                                size={19}
                                className="transition-transform group-hover:translate-x-1"
                            />
                        </Button>
                    </div>
                </motion.div>

                {/* Community highlights */}
                <motion.div
                    initial={{ opacity: 0, y: 35 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.15 }}
                    className="mx-auto mt-20 grid max-w-4xl gap-5 border-t border-[#E6A7C4]/25 pt-10 md:grid-cols-3"
                >
                    <div className="flex items-center justify-center gap-3">
                        <Users size={25} className="text-[#E6A7C4]" />
                        <span className="text-sm font-medium text-[#F1E3ED]">Güçlü Üretici Ağı</span>
                    </div>

                    <div className="flex items-center justify-center gap-3">
                        <Handshake size={25} className="text-[#E6A7C4]" />
                        <span className="text-sm font-medium text-[#F1E3ED]">Yeni İş Birlikleri</span>
                    </div>

                    <div className="flex items-center justify-center gap-3">
                        <Lightbulb size={25} className="text-[#E6A7C4]" />
                        <span className="text-sm font-medium text-[#F1E3ED]">Girişimcilik Fırsatları</span>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
