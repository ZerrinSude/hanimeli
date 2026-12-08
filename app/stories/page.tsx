import { connection } from "next/server";
import { BookOpen, Heart, Sparkles, Users } from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FadeIn from "@/components/ui/FadeIn";
import StoriesList from "@/components/stories/StoriesList";
import { getAllProducers } from "@/lib/repositories/producers";

/** Veri her istekte Supabase'den okunur (bkz. app/page.tsx açıklaması). */
export const instant = false;

export default async function StoriesPage() {
    // Veri okumasını gerçek isteğe bağlar (bkz. app/producers/page.tsx).
    await connection();

    const producers = await getAllProducers();

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#FFF5F8] pt-20">
                {/* Hero */}
                <section className="relative overflow-hidden bg-[#37243B] px-6 py-20 text-white md:py-24 lg:px-8">
                    <div className="pointer-events-none absolute -right-32 -top-32 h-[430px] w-[430px] rounded-full bg-[#AD477A]/30 blur-[110px]" />
                    <div className="pointer-events-none absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-[#E6A7C4]/10 blur-[100px]" />

                    <div className="relative mx-auto max-w-7xl">
                        <FadeIn className="max-w-3xl">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#F2C9DC]">
                                <Sparkles size={15} />
                                ÜRETİCİ HİKÂYELERİ
                            </div>

                            <h1 className="text-4xl font-bold leading-[1.12] tracking-[-0.045em] md:text-5xl lg:text-6xl">
                                Her emeğin
                                <br />
                                <span className="text-[#E6A7C4]">
                                    bir hikâyesi var.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-2xl text-base leading-8 text-[#E4D0DE]">
                                Her üretimin arkasında bir fikir, bir başlangıç
                                ve emekle şekillenen bir yolculuk var. Kadın
                                üreticilerin deneyimlerini keşfet, onların
                                hikâyelerinden ilham al.
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold">
                                    <BookOpen size={16} className="text-[#E6A7C4]" />
                                    Gerçek Deneyimler
                                </span>

                                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold">
                                    <Heart size={16} className="text-[#E6A7C4]" />
                                    İlham Veren Yolculuklar
                                </span>

                                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold">
                                    <Users size={16} className="text-[#E6A7C4]" />
                                    Güçlü Bir Topluluk
                                </span>
                            </div>
                        </FadeIn>
                    </div>
                </section>

                <StoriesList producers={producers} />
            </main>

            <Footer />
        </>
    );
}
