"use client";

/**
 * Üretici profili.
 *
 * Veri artık mockProducers'tan değil, Supabase'den prop olarak geliyor.
 * Markup ve stiller değişmedi; eklenenler: "Örnek Profil" etiketi ve
 * dolu olduğunda etkinleşen iletişim bağlantıları.
 */

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    BriefcaseBusiness,
    Building2,
    Camera,
    CheckCircle2,
    ChevronRight,
    Globe2,
    HeartHandshake,
    Mail,
    MapPin,
    Package,
    Sparkles,
    Users,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Button from "@/components/ui/Button";
import DemoBadge from "@/components/DemoBadge";
import LevelBadge from "@/components/ui/LevelBadge";
import StartConversationButton from "@/components/messages/StartConversationButton";
import { capacityLabels } from "@/data/mockProducers";
import type {
    ProducerListItem,
    ProducerRecord,
} from "@/lib/repositories/producers";

type ProfileTab = "about" | "specialties" | "collaborations";

const tabs: { id: ProfileTab; label: string }[] = [
    { id: "about", label: "Hakkında" },
    { id: "specialties", label: "Uzmanlık Alanları" },
    { id: "collaborations", label: "İş Birlikleri" },
];

const contactBoxBase =
    "flex h-11 w-11 items-center justify-center rounded-xl transition";

export default function ProducerDetail({
    producer,
    relatedProducers,
}: {
    producer: ProducerRecord | null;
    relatedProducers: ProducerListItem[];
}) {
    const [activeTab, setActiveTab] = useState<ProfileTab>("about");

    if (!producer) {
        return (
            <>
                <Navbar />

                <main className="flex min-h-[75vh] flex-col items-center justify-center bg-[#FFF5F8] px-6 pt-20 text-center">
                    <h1 className="text-3xl font-bold text-[#37243B]">
                        Üretici bulunamadı
                    </h1>

                    <p className="mt-4 text-slate-500">
                        Aradığın üretici profili mevcut değil.
                    </p>

                    <div className="mt-8">
                        <Button href="/producers" variant="primary" size="md">
                            <ArrowLeft size={17} />
                            Üreticilere Dön
                        </Button>
                    </div>
                </main>

                <Footer />
            </>
        );
    }

    const instagramUrl = producer.instagram
        ? producer.instagram.startsWith("http")
            ? producer.instagram
            : `https://instagram.com/${producer.instagram.replace(/^@/, "")}`
        : null;

    const hasContactDetails = Boolean(
        producer.contactEmail || producer.contactPhone
    );

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#FFF5F8] pt-20">
                {/* Breadcrumb */}
                <div className="border-b border-[#F0D3DF] bg-white">
                    <div className="mx-auto flex max-w-7xl items-center gap-2 px-6 py-5 text-sm text-slate-500 lg:px-8">
                        <Link
                            href="/producers"
                            className="transition hover:text-[#AD477A]"
                        >
                            Üreticileri Keşfet
                        </Link>

                        <ChevronRight size={15} />

                        <span className="font-semibold text-[#37243B]">
                            {producer.displayName}
                        </span>
                    </div>
                </div>

                {/* Profile hero */}
                <section className="relative overflow-hidden bg-[#37243B] px-6 py-16 text-white md:py-20 lg:px-8">
                    <div
                        className="pointer-events-none absolute -right-20 -top-32 h-[450px] w-[450px] rounded-full opacity-20 blur-[110px]"
                        style={{ backgroundColor: producer.accentColor }}
                    />

                    <div className="relative mx-auto max-w-7xl">
                        <motion.div
                            initial={{ opacity: 0, y: 25 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.55 }}
                            className="flex flex-col gap-8 md:flex-row md:items-center"
                        >
                            <div
                                className="flex h-32 w-32 shrink-0 items-center justify-center rounded-[32px] text-4xl font-extrabold text-white shadow-2xl md:h-40 md:w-40"
                                style={{ backgroundColor: producer.accentColor }}
                            >
                                {producer.initials}
                            </div>

                            <div className="flex-1">
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.13em] text-[#F3C5DA]">
                                    <Sparkles size={14} />
                                    ÜRETİCİ PROFİLİ
                                </div>

                                <div className="mb-2 flex flex-wrap items-center gap-3">
                                    <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#E6A7C4]">
                                        {producer.brand}
                                    </p>

                                    <LevelBadge
                                        level={producer.level}
                                        tone="dark"
                                    />

                                    {producer.isDemo && <DemoBadge />}
                                </div>

                                <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
                                    {producer.displayName}
                                </h1>

                                <p className="mt-5 max-w-2xl text-base leading-8 text-[#E8D5E1]">
                                    {producer.shortDescription}
                                </p>

                                <div className="mt-6 flex flex-wrap gap-3">
                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold">
                                        <MapPin size={15} />
                                        {producer.city}
                                    </span>

                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold">
                                        <BriefcaseBusiness size={15} />
                                        {producer.sector}
                                    </span>

                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold">
                                        <Building2 size={15} />
                                        {capacityLabels[producer.capacity]}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Profile content */}
                <section className="px-6 py-14 lg:px-8">
                    <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1fr)_330px]">
                        <div className="min-w-0">
                            {/* Tabs */}
                            <div className="mb-7 flex flex-wrap gap-2">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`rounded-full px-5 py-3 text-sm font-semibold transition ${activeTab === tab.id
                                            ? "bg-[#37243B] text-white"
                                            : "border border-[#F0D3DF] bg-white text-[#766575] hover:border-[#AD477A] hover:text-[#AD477A]"
                                            }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3 }}
                                className="rounded-[26px] border border-[#F0D3DF] bg-white p-7 md:p-9"
                            >
                                {activeTab === "about" && (
                                    <>
                                        <div className="mb-5 flex items-center gap-3">
                                            <div className="rounded-2xl bg-[#FBE9F1] p-3 text-[#AD477A]">
                                                <Users size={22} />
                                            </div>

                                            <h2 className="text-2xl font-bold text-[#37243B]">
                                                Üreticinin Hikâyesi
                                            </h2>
                                        </div>

                                        <p className="text-base leading-9 text-slate-600">
                                            {producer.story}
                                        </p>
                                    </>
                                )}

                                {activeTab === "specialties" && (
                                    <>
                                        <div className="mb-6 flex items-center gap-3">
                                            <div className="rounded-2xl bg-[#FBE9F1] p-3 text-[#AD477A]">
                                                <Package size={22} />
                                            </div>

                                            <h2 className="text-2xl font-bold text-[#37243B]">
                                                Uzmanlık Alanları
                                            </h2>
                                        </div>

                                        <div className="space-y-3">
                                            {producer.specialties.map((specialty) => (
                                                <div
                                                    key={specialty}
                                                    className="flex items-center gap-3 rounded-2xl border border-[#F0D3DF] p-5 text-sm font-medium text-[#37243B]"
                                                >
                                                    <CheckCircle2
                                                        size={19}
                                                        className="shrink-0 text-[#AD477A]"
                                                    />
                                                    {specialty}
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}

                                {activeTab === "collaborations" && (
                                    <>
                                        <div className="mb-6 flex items-center gap-3">
                                            <div className="rounded-2xl bg-[#FBE9F1] p-3 text-[#AD477A]">
                                                <HeartHandshake size={22} />
                                            </div>

                                            <h2 className="text-2xl font-bold text-[#37243B]">
                                                İş Birliği Alanları
                                            </h2>
                                        </div>

                                        <p className="mb-6 text-sm leading-7 text-slate-500">
                                            Bu üreticinin ilgilendiği ortak çalışma ve iş
                                            birliği konuları:
                                        </p>

                                        <div className="space-y-3">
                                            {producer.interests.map((interest) => (
                                                <div
                                                    key={interest}
                                                    className="flex items-center gap-3 rounded-2xl border border-[#F0D3DF] p-5 text-sm font-medium text-[#37243B]"
                                                >
                                                    <ArrowRight
                                                        size={18}
                                                        className="shrink-0 text-[#AD477A]"
                                                    />
                                                    {interest}
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </motion.div>

                            {/* Portfolio placeholder */}
                            <div className="mt-8 rounded-[26px] border border-[#F0D3DF] bg-white p-7 md:p-9">
                                <div className="mb-6 flex items-center gap-3">
                                    <div className="rounded-2xl bg-[#FBE9F1] p-3 text-[#AD477A]">
                                        <Package size={22} />
                                    </div>

                                    <div>
                                        <h2 className="text-2xl font-bold text-[#37243B]">
                                            Çalışmalar ve Üretim
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Üreticinin çalışmalarını keşfet.
                                        </p>
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-3">
                                    {[1, 2, 3].map((item) => (
                                        <div
                                            key={item}
                                            className="relative flex aspect-square items-center justify-center overflow-hidden rounded-[20px] bg-[#FBE9F1]"
                                        >
                                            <div
                                                className="absolute h-36 w-36 rounded-full opacity-30 blur-3xl"
                                                style={{ backgroundColor: producer.accentColor }}
                                            />

                                            <div className="relative flex flex-col items-center gap-3 text-[#AD477A]">
                                                <Package size={28} strokeWidth={1.5} />

                                                <span className="text-xs font-semibold">
                                                    Çalışma Görseli
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <p className="mt-5 text-xs leading-6 text-slate-400">
                                    Bu alan, üreticiler çalışmalarının fotoğraflarını
                                    yüklediğinde portfolyo olarak kullanılacak.
                                </p>
                            </div>
                        </div>

                        {/* Sidebar */}
                        <aside className="space-y-6 lg:pt-[52px]">
                            <div className="rounded-[26px] border border-[#F0D3DF] bg-white p-7">
                                <h3 className="text-lg font-bold text-[#37243B]">
                                    Üretici Bilgileri
                                </h3>

                                <div className="mt-6 space-y-5">
                                    <div className="flex items-start gap-3">
                                        <MapPin
                                            size={19}
                                            className="mt-0.5 text-[#AD477A]"
                                        />

                                        <div>
                                            <p className="text-xs text-slate-400">Konum</p>
                                            <p className="mt-1 text-sm font-semibold text-[#37243B]">
                                                {producer.city}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <BriefcaseBusiness
                                            size={19}
                                            className="mt-0.5 text-[#AD477A]"
                                        />

                                        <div>
                                            <p className="text-xs text-slate-400">Sektör</p>
                                            <p className="mt-1 text-sm font-semibold text-[#37243B]">
                                                {producer.sector}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <Building2
                                            size={19}
                                            className="mt-0.5 text-[#AD477A]"
                                        />

                                        <div>
                                            <p className="text-xs text-slate-400">
                                                Üretim Ölçeği
                                            </p>
                                            <p className="mt-1 text-sm font-semibold text-[#37243B]">
                                                {capacityLabels[producer.capacity]}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-[26px] bg-[#37243B] p-7 text-white">
                                <div className="mb-5 inline-flex rounded-2xl bg-white/10 p-3 text-[#E6A7C4]">
                                    <HeartHandshake size={25} />
                                </div>

                                <h3 className="text-xl font-bold">
                                    Birlikte üretmeye ne dersin?
                                </h3>

                                <p className="mt-3 text-sm leading-7 text-[#E8D5E1]">
                                    Yeni fikirler ve ortak projeler için üretici
                                    topluluğuna katıl.
                                </p>

                                <div className="mt-6">
                                    <Button href="/kayit" variant="primary" size="md">
                                        Topluluğa Katıl
                                        <ArrowUpRight size={17} />
                                    </Button>
                                </div>
                            </div>

                            <div className="rounded-[26px] border border-[#F0D3DF] bg-white p-7">
                                <h3 className="text-lg font-bold text-[#37243B]">
                                    İletişim ve Bağlantılar
                                </h3>
                                <div className="mt-5">
                                    <StartConversationButton
                                        recipientId={producer.userId}
                                    />
                                </div>
                                {hasContactDetails ? (
                                    <div className="mt-3 space-y-1 text-sm leading-7 text-slate-500">
                                        {producer.contactEmail && (
                                            <p>{producer.contactEmail}</p>
                                        )}

                                        {producer.contactPhone && (
                                            <p>{producer.contactPhone}</p>
                                        )}
                                    </div>
                                ) : (
                                    <p className="mt-3 text-sm leading-7 text-slate-500">
                                        Üretici iletişim bilgilerini paylaştığında
                                        burada görüntülenecek.
                                    </p>
                                )}

                                <div className="mt-5 flex gap-3">
                                    {instagramUrl ? (
                                        <a
                                            href={instagramUrl}
                                            target="_blank"
                                            rel="noreferrer noopener"
                                            title="Instagram sayfasını aç"
                                            className={`${contactBoxBase} bg-[#FFF0F5] text-[#AD477A] hover:bg-[#FBE7EF]`}
                                        >
                                            <Camera size={19} />
                                        </a>
                                    ) : (
                                        <span
                                            title="Instagram bağlantısı henüz eklenmedi"
                                            className={`${contactBoxBase} bg-[#FFF5F8] text-slate-400`}
                                        >
                                            <Camera size={19} />
                                        </span>
                                    )}

                                    {producer.website ? (
                                        <a
                                            href={producer.website}
                                            target="_blank"
                                            rel="noreferrer noopener"
                                            title="Web sitesini aç"
                                            className={`${contactBoxBase} bg-[#FFF0F5] text-[#AD477A] hover:bg-[#FBE7EF]`}
                                        >
                                            <Globe2 size={19} />
                                        </a>
                                    ) : (
                                        <span
                                            title="Web sitesi henüz eklenmedi"
                                            className={`${contactBoxBase} bg-[#FFF5F8] text-slate-400`}
                                        >
                                            <Globe2 size={19} />
                                        </span>
                                    )}

                                    {producer.contactEmail ? (
                                        <a
                                            href={`mailto:${producer.contactEmail}`}
                                            title={`E-posta gönder: ${producer.contactEmail}`}
                                            className={`${contactBoxBase} bg-[#FFF0F5] text-[#AD477A] hover:bg-[#FBE7EF]`}
                                        >
                                            <Mail size={19} />
                                        </a>
                                    ) : (
                                        <span
                                            title="E-posta adresi henüz eklenmedi"
                                            className={`${contactBoxBase} bg-[#FFF5F8] text-slate-400`}
                                        >
                                            <Mail size={19} />
                                        </span>
                                    )}
                                </div>
                            </div>
                        </aside>
                    </div>
                </section>

                {/* Related producers */}
                {relatedProducers.length > 0 && (
                    <section className="border-t border-[#F0D3DF] bg-white px-6 py-16 lg:px-8">
                        <div className="mx-auto max-w-7xl">
                            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                                <div>
                                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#AD477A]">
                                        YENİ BAĞLANTILAR
                                    </p>

                                    <h2 className="text-3xl font-bold text-[#37243B]">
                                        Benzer üreticileri keşfet
                                    </h2>
                                </div>

                                <Link
                                    href="/producers"
                                    className="inline-flex items-center gap-2 text-sm font-bold text-[#AD477A]"
                                >
                                    Tüm Üreticiler
                                    <ArrowRight size={17} />
                                </Link>
                            </div>

                            <div className="grid gap-5 md:grid-cols-3">
                                {relatedProducers.map((item) => (
                                    <Link
                                        key={item.slug}
                                        href={`/producers/${item.slug}`}
                                        className="group rounded-[24px] border border-[#F0D3DF] bg-[#FFF5F8] p-6 transition hover:border-[#E6A7C4] hover:shadow-lg"
                                    >
                                        <div
                                            className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold text-white"
                                            style={{ backgroundColor: item.accentColor }}
                                        >
                                            {item.initials}
                                        </div>

                                        <p className="text-xs font-semibold uppercase tracking-wider text-[#AD477A]">
                                            {item.brand}
                                        </p>

                                        <h3 className="mt-2 text-lg font-bold text-[#37243B]">
                                            {item.displayName}
                                        </h3>

                                        <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                                            <MapPin size={13} />
                                            {item.city}
                                        </p>

                                        <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#AD477A]">
                                            Profili İncele
                                            <ArrowUpRight
                                                size={16}
                                                className="transition group-hover:translate-x-1"
                                            />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </section>
                )}
            </main>

            <Footer />
        </>
    );
}
