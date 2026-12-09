"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    Building2,
    CalendarDays,
    CheckCircle2,
    Handshake,
    Lightbulb,
    MapPin,
    MessageCircle,
    Sparkles,
    Users,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Button from "@/components/ui/Button";
import { mockCollaborations } from "@/data/mockCollaborations";
const collaborations = mockCollaborations;

export default function CollaborationDetail({
    id,
}: {
    id: string;
}) {
    const collaboration = collaborations.find(
        (item) => item.id === id
    );

    if (!collaboration) {
        return (
            <>
                <Navbar />

                <main className="flex min-h-screen flex-col items-center justify-center bg-[#FFF5F8] px-6 text-center">
                    <Handshake size={45} className="text-[#AD477A]" />

                    <h1 className="mt-5 text-3xl font-bold text-[#37243B]">
                        İş birliği ilanı bulunamadı.
                    </h1>

                    <p className="mt-3 text-sm text-slate-500">
                        Aradığın ilan kaldırılmış veya mevcut olmayabilir.
                    </p>

                    <div className="mt-7">
                        <Button href="/collaborations" variant="primary" size="md">
                            <ArrowLeft size={17} />
                            İş Birliklerine Dön
                        </Button>
                    </div>
                </main>

                <Footer />
            </>
        );
    }

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#FFF5F8] pt-20">
                {/* Hero */}
                <section className="relative overflow-hidden bg-[#37243B] px-6 py-16 text-white lg:px-8">
                    <div className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-[#AD477A]/25 blur-[100px]" />

                    <div className="relative mx-auto max-w-7xl">
                        <Link
                            href="/collaborations"
                            className="mb-9 inline-flex items-center gap-2 text-sm font-medium text-[#E9D5E1] transition hover:text-white"
                        >
                            <ArrowLeft size={17} />
                            İş Birliklerine Dön
                        </Link>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="max-w-4xl"
                        >
                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-[#E6A7C4]">
                                <Sparkles size={15} />
                                Örnek ilan · {collaboration.type}
                            </div>

                            <h1 className="text-3xl font-bold leading-tight tracking-tight md:text-5xl">
                                {collaboration.title}
                            </h1>

                            <p className="mt-6 max-w-3xl text-base leading-8 text-[#E9D5E1]">
                                {collaboration.description}
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs">
                                    <MapPin size={15} className="text-[#E6A7C4]" />
                                    {collaboration.city}
                                </span>

                                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs">
                                    <Building2 size={15} className="text-[#E6A7C4]" />
                                    {collaboration.category}
                                </span>

                                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs">
                                    <CalendarDays size={15} className="text-[#E6A7C4]" />
                                    {collaboration.date}
                                </span>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Content */}
                <section className="px-6 py-14 lg:px-8">
                    <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1fr)_350px]">
                        <div className="space-y-7">
                            <motion.article
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.45 }}
                                className="rounded-[26px] border border-[#F0D3DF] bg-white p-7 md:p-9"
                            >
                                <div className="mb-5 flex items-center gap-3">
                                    <div className="rounded-xl bg-[#FCE8F0] p-3 text-[#AD477A]">
                                        <Lightbulb size={21} />
                                    </div>

                                    <h2 className="text-2xl font-bold text-[#37243B]">
                                        İş Birliği Hakkında
                                    </h2>
                                </div>

                                <p className="text-sm leading-8 text-slate-600">
                                    {collaboration.details}
                                </p>
                            </motion.article>

                            <motion.article
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.1 }}
                                className="rounded-[26px] border border-[#F0D3DF] bg-white p-7 md:p-9"
                            >
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="rounded-xl bg-[#FCE8F0] p-3 text-[#AD477A]">
                                        <Users size={21} />
                                    </div>

                                    <h2 className="text-2xl font-bold text-[#37243B]">
                                        Kimlerle Çalışmak İstiyoruz?
                                    </h2>
                                </div>

                                <div className="space-y-4">
                                    {collaboration.expectations.map((item) => (
                                        <div key={item} className="flex items-start gap-3">
                                            <CheckCircle2
                                                size={19}
                                                className="mt-1 shrink-0 text-[#AD477A]"
                                            />

                                            <p className="text-sm leading-7 text-slate-600">
                                                {item}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </motion.article>

                            <motion.article
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.2 }}
                                className="rounded-[26px] border border-[#F0D3DF] bg-white p-7 md:p-9"
                            >
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="rounded-xl bg-[#FCE8F0] p-3 text-[#AD477A]">
                                        <Handshake size={21} />
                                    </div>

                                    <h2 className="text-2xl font-bold text-[#37243B]">
                                        Bu İş Birliği Neler Sunuyor?
                                    </h2>
                                </div>

                                <div className="space-y-4">
                                    {collaboration.benefits.map((item) => (
                                        <div key={item} className="flex items-start gap-3">
                                            <CheckCircle2
                                                size={19}
                                                className="mt-1 shrink-0 text-[#AD477A]"
                                            />

                                            <p className="text-sm leading-7 text-slate-600">
                                                {item}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </motion.article>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            <div className="rounded-[26px] border border-[#F0D3DF] bg-white p-7">
                                <p className="mb-6 text-xs font-bold uppercase tracking-[0.16em] text-[#AD477A]">
                                    İLAN SAHİBİ
                                </p>

                                <div className="flex items-center gap-4">
                                    <div
                                        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-white"
                                        style={{
                                            backgroundColor: collaboration.accent,
                                        }}
                                    >
                                        {collaboration.initials}
                                    </div>

                                    <div>
                                        <h3 className="text-lg font-bold text-[#37243B]">
                                            {collaboration.brand}
                                        </h3>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {collaboration.city}
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-6 text-sm leading-7 text-slate-500">
                                    Bu ilan, Hanımeli topluluğundaki bir kadın üretici
                                    tarafından paylaşılmıştır.
                                </p>

                                <div className="mt-6">
                                    <Button
                                        href={`/producers/${collaboration.producerId}`}
                                        variant="secondary"
                                        size="md"
                                        className="w-full"
                                    >
                                        Üretici Profilini Gör
                                        <ArrowUpRight size={17} />
                                    </Button>
                                </div>
                            </div>

                            <div className="relative overflow-hidden rounded-[26px] bg-[#37243B] p-7 text-white">
                                <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#AD477A]/40 blur-[50px]" />

                                <div className="relative">
                                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#E6A7C4]">
                                        <MessageCircle size={23} />
                                    </div>

                                    <h3 className="text-xl font-bold">
                                        Birlikte çalışmak ister misin?
                                    </h3>

                                    <p className="mt-4 text-sm leading-7 text-[#E9D5E1]">
                                        Bu iş birliğine ilgi duyuyorsan üreticiyle
                                        bağlantı kurarak ortak çalışmalar
                                        geliştirebilirsin.
                                    </p>

                                    <div className="mt-7 rounded-2xl border border-white/15 bg-white/10 p-4">
                                        <p className="text-xs font-semibold text-[#E6A7C4]">
                                            Yakında
                                        </p>

                                        <p className="mt-2 text-sm leading-6 text-white/80">
                                            İş birliği talebi gönderme özelliği
                                            backend entegrasyonuyla birlikte
                                            kullanıma açılacak.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <Button href="/collaborations" variant="primary" size="md" className="w-full">
                                Diğer İş Birliklerini Keşfet
                                <ArrowRight size={18} />
                            </Button>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
}
