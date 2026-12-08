
"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { AnimatePresence, motion } from "motion/react";
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    MapPin,
    Quote,
    Sparkles,
} from "lucide-react";

// Hikâyeler ve görseller şimdilik temsili içeriktir.
// Gerçek üreticilerin bilgileriyle daha sonra değiştirilecek.
const stories = [
    {
        id: 1,
        name: "Ayşe Yılmaz",
        brand: "AY Studio",
        city: "İstanbul",
        category: "Tekstil & Tasarım",
        title: "Bir fikirle başlayan üretim yolculuğu.",
        quote:
            "Küçük bir atölyede başlayan hayalimi, kendi markamı oluşturarak büyütmek istedim.",
        description:
            "Kendi tasarımlarını üretme fikriyle yola çıkan Ayşe'nin temsili hikâyesi, üretim yolculuğunda yaratıcılığın ve kararlılığın önemini anlatıyor.",
        image:
            "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 2,
        name: "Merve Kaya",
        brand: "Doğadan Atölye",
        city: "Mersin",
        category: "Doğal Ürünler",
        title: "Doğadan ilham alan yeni bir başlangıç.",
        quote:
            "Ürettiğim her üründe doğallığı, emeği ve kendi hikâyemi bir araya getirmek istedim.",
        description:
            "Doğal içeriklerle üretim yapmayı hedefleyen Merve'nin temsili hikâyesi, küçük fikirlerin nasıl bir girişim yolculuğuna dönüşebileceğini gösteriyor.",
        image:
            "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1200&q=85",
    },
    {
        id: 3,
        name: "Elif Demir",
        brand: "Elif Seramik",
        city: "İzmir",
        category: "Seramik & El Sanatları",
        title: "Geleneksel sanatla modern tasarımın buluşması.",
        quote:
            "Her tasarımda geçmişten gelen bir dokuyu kendi yorumumla yeniden şekillendirmek istedim.",
        description:
            "Seramik üretimine ilgi duyan Elif'in temsili hikâyesi, el sanatlarının yeni fikirlerle nasıl gelişebileceğini anlatıyor.",
        image:
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1200&q=85",
    },
];

export default function ProducerStories() {
    const [activeIndex, setActiveIndex] = useState(0);
    const activeStory = stories[activeIndex];

    const nextStory = () => {
        setActiveIndex((current) => (current + 1) % stories.length);
    };

    const previousStory = () => {
        setActiveIndex(
            (current) => (current - 1 + stories.length) % stories.length
        );
    };

    return (
        <section className="relative overflow-hidden bg-[#FFF5F8] px-6 py-24 md:py-32 lg:px-8">
            <div className="mx-auto max-w-7xl">
                {/* Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 35 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="mb-14 flex flex-col gap-7 md:flex-row md:items-end md:justify-between"
                >
                    <div className="max-w-3xl">
                        <div className="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#AD477A]">
                            <span className="h-[2px] w-8 bg-[#AD477A]" />
                            ÜRETİCİ HİKÂYELERİ
                        </div>

                        <h2 className="text-4xl font-bold leading-[1.15] tracking-[-0.045em] text-[#37243B] md:text-5xl lg:text-6xl">
                            Her emeğin
                            <br />
                            <span className="text-[#AD477A]">
                                bir hikâyesi var.
                            </span>
                        </h2>

                        <p className="mt-6 max-w-xl text-base leading-8 text-slate-600">
                            Kadın üreticilerin fikirlerinden, üretim
                            yolculuklarından ve deneyimlerinden ilham al.
                        </p>
                    </div>

                    <Button href="/stories" variant="secondary" size="md" className="self-start md:self-auto">
                        Tüm Hikâyeleri Gör
                        <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </Button>
                </motion.div>

                {/* Main story */}
                <div className="grid overflow-hidden rounded-[34px] bg-white shadow-[0_25px_90px_rgba(16,28,54,0.07)] lg:grid-cols-2">
                    {/* Image */}
                    <div className="relative min-h-[380px] overflow-hidden bg-[#F0D3DF] md:min-h-[520px] lg:min-h-[610px]">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`image-${activeStory.id}`}
                                initial={{ opacity: 0, scale: 1.08 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.04 }}
                                transition={{ duration: 0.65 }}
                                className="absolute inset-0 bg-cover bg-center"
                                style={{
                                    backgroundImage: `url("${activeStory.image}")`,
                                }}
                            />
                        </AnimatePresence>

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#37243B]/65 via-transparent to-transparent" />

                        <div className="absolute bottom-8 left-8 right-8 z-10 flex flex-wrap items-end justify-between gap-4">
                            <div className="text-white">
                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F5CEDF]">
                                    {activeStory.brand}
                                </p>
                                <h3 className="mt-2 text-2xl font-bold">
                                    {activeStory.name}
                                </h3>
                                <p className="mt-2 flex items-center gap-1.5 text-sm text-white/85">
                                    <MapPin size={15} />
                                    {activeStory.city}
                                </p>
                            </div>

                            <span className="rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-lg">
                                {activeStory.category}
                            </span>
                        </div>
                    </div>

                    {/* Story content */}
                    <div className="relative flex flex-col justify-between p-8 md:p-12 lg:p-14">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`content-${activeStory.id}`}
                                initial={{ opacity: 0, x: 25 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -25 }}
                                transition={{ duration: 0.4 }}
                            >
                                <div className="mb-10 flex items-center justify-between">
                                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#AD477A]">
                                        TOPLULUKTAN HİKÂYELER
                                    </span>

                                    <Quote size={35} className="text-[#E6A7C4]" />
                                </div>

                                <h3 className="max-w-lg text-3xl font-bold leading-[1.2] tracking-tight text-[#37243B] md:text-4xl">
                                    {activeStory.title}
                                </h3>

                                <blockquote className="mt-8 border-l-[3px] border-[#AD477A] pl-6 text-lg font-medium italic leading-8 text-[#AD477A]">
                                    “{activeStory.quote}”
                                </blockquote>

                                <p className="mt-8 max-w-lg text-base leading-8 text-slate-600">
                                    {activeStory.description}
                                </p>

                                <div className="mt-9 inline-flex items-center gap-2 rounded-full bg-[#FFF5F8] px-5 py-3 text-sm font-medium text-[#766575]">
                                    <Sparkles size={17} className="text-[#AD477A]" />
                                    Örnek hikâye — tanıtım içeriği
                                </div>
                            </motion.div>
                        </AnimatePresence>

                        {/* Navigation */}
                        <div className="mt-14 flex flex-wrap items-center justify-between gap-5 border-t border-[#F0D3DF] pt-7">
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-bold text-[#37243B]">
                                    {String(activeIndex + 1).padStart(2, "0")}
                                </span>

                                <div className="h-[2px] w-16 bg-[#F0D3DF]">
                                    <motion.div
                                        animate={{
                                            width: `${((activeIndex + 1) / stories.length) * 100}%`,
                                        }}
                                        transition={{ duration: 0.35 }}
                                        className="h-full bg-[#AD477A]"
                                    />
                                </div>

                                <span className="text-sm text-slate-400">
                                    {String(stories.length).padStart(2, "0")}
                                </span>
                            </div>

                            <div className="flex items-center gap-3">
                                <Button variant="icon" onClick={previousStory} ariaLabel="Önceki hikâye">
                                    <ArrowLeft size={19} />
                                </Button>

                                <Button variant="icon" onClick={nextStory} ariaLabel="Sonraki hikâye">
                                    <ArrowRight size={19} />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom text */}
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7 }}
                    className="mt-12 flex flex-col gap-5 md:flex-row md:items-center md:justify-between"
                >
                    <p className="max-w-xl text-sm leading-7 text-slate-500">
                        Her üretim yolculuğu farklıdır. Hanımeli,
                        bu hikâyelerin daha fazla insana ulaşmasını
                        ve yeni bağlantılara ilham vermesini amaçlar.
                    </p>

                    <Button href="/kayit" variant="primary" size="md">
                        Sen de hikâyeni paylaş
                        <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </Button>
                </motion.div>
            </div>
        </section>
    );
}
