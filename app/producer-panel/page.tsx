import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowUpRight, LoaderCircle, Store } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import HanimeliPageIntro from "@/components/ui/HanimeliPageIntro";
import Button from "@/components/ui/Button";
import ScoreCard from "@/components/producer-panel/ScoreCard";
import { getMyActivitySummary } from "@/lib/repositories/activity";
import { getProducerPanelAccess } from "./access";
import ProducerProfileForm, { type ProfileFields } from "./ProducerProfileForm";

export const metadata: Metadata = { title: "Üretici Panelim | Hanımeli" };

function PanelError() {
    return (
        <div role="alert" className="rounded-[26px] border border-soft-border bg-white p-6 text-sm text-heading">
            Üretici paneli yüklenemedi. Lütfen sayfayı yenileyerek tekrar deneyin.
        </div>
    );
}

async function ProducerPanel() {
    await connection();
    const access = await getProducerPanelAccess();
    if (access.status === "signed-out") redirect("/giris?redirect=%2Fproducer-panel");
    if (access.status === "forbidden") redirect("/profile");
    if (access.status === "error") return <PanelError />;

    const { supabase, userId, name } = access;
    const [producerResult, citiesResult, sectorsResult, activitySummary] = await Promise.all([
        supabase.from("producers").select(`
            slug, is_published, display_name, brand, city_id, sector_id, capacity,
            short_description, story, contact_phone, contact_email, instagram, website,
            producer_specialties(label, position), producer_interests(label, position)
        `).eq("user_id", userId).maybeSingle(),
        supabase.from("cities").select("id, name").order("name"),
        supabase.from("sectors").select("id, name").order("name"),
        getMyActivitySummary(supabase),
    ]);

    if (producerResult.error || citiesResult.error || sectorsResult.error) return <PanelError />;

    const producer = producerResult.data;
    const cities = citiesResult.data ?? [];
    const sectors = sectorsResult.data ?? [];
    const specialties = producer?.producer_specialties ?? [];
    const interests = producer?.producer_interests ?? [];
    const listText = (items: { label: string; position: number }[]) =>
        [...items].sort((a, b) => a.position - b.position).map((item) => item.label).join("\n");
    const published = producer?.is_published ?? false;
    const initialFields: ProfileFields = {
        display_name: producer?.display_name ?? name,
        brand: producer?.brand ?? "",
        city_id: producer ? String(producer.city_id) : "",
        sector_id: producer ? String(producer.sector_id) : "",
        capacity: producer?.capacity ?? "",
        short_description: producer?.short_description ?? "",
        story: producer?.story ?? "",
        specialties: listText(specialties),
        interests: listText(interests),
        contact_phone: producer?.contact_phone ?? "",
        contact_email: producer?.contact_email ?? "",
        instagram: producer?.instagram ?? "",
        website: producer?.website ?? "",
    };

    const profileSummary = (
        <>
            <div aria-label="Profil özeti" role="group" className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-soft-bg px-4 py-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="shrink-0 rounded-xl bg-[#FBE5EF] p-2.5 text-brand">
                        <Store size={20} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                        <h2 className="break-words text-base font-bold text-heading">{producer?.brand ?? "Üretici profili"}</h2>
                        <p className="text-sm text-muted-text">
                            {published ? "Yayında" : producer ? "Taslak" : "Henüz oluşturulmadı"}
                        </p>
                    </div>
                </div>
                {producer && (
                    <dl className="order-last flex w-full flex-wrap gap-x-4 gap-y-2 text-xs text-muted-text md:order-none md:w-auto">
                        <div className="flex items-baseline gap-1.5">
                            <dt>Uzmanlık alanı</dt>
                            <dd className="order-first font-bold text-heading">{specialties.length}</dd>
                        </div>
                        <div className="flex items-baseline gap-1.5">
                            <dt>İş birliği alanı</dt>
                            <dd className="order-first font-bold text-heading">{interests.length}</dd>
                        </div>
                    </dl>
                )}
                {producer && published && (
                    <Button href={`/producers/${producer.slug}`} variant="secondary" size="sm">
                        Açık profil <ArrowUpRight size={16} aria-hidden="true" />
                    </Button>
                )}
            </div>

            {/* Puan özeti yalnızca üretici hesaplarında döner; müşteri veya
                oturumsuz durumda getMyActivitySummary null verir. */}
            {activitySummary && <ScoreCard summary={activitySummary} />}
        </>
    );

    return cities.length > 0 && sectors.length > 0 ? (
        <ProducerProfileForm
            initialFields={initialFields}
            cities={cities}
            sectors={sectors}
            published={published}
            profileSummary={profileSummary}
        />
    ) : (
        <div className="space-y-4">
                {profileSummary}
                <p role="alert" className="rounded-[26px] border border-soft-border bg-white p-5 text-sm text-heading">
                    Şehir veya sektör seçenekleri bulunamadığı için profil kaydedilemiyor.
                </p>
        </div>
    );
}

export default function ProducerPanelPage() {
    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-soft-bg pt-20">
                <HanimeliPageIntro
                    label="HANIMELİ HESABIM"
                    icon={<Store size={15} />}
                    title="Üretici Panelim"
                    description="Atölyeni tanıt, uzmanlık alanlarını ekle ve herkese açık profilini yönet."
                />
                <div className="mx-auto max-w-6xl px-5 pb-20 pt-6 sm:px-8 sm:pt-8 lg:px-10">
                    <Suspense fallback={
                        <div role="status" className="flex items-center gap-3 rounded-3xl border border-[#F0DCE5] bg-white p-6 text-sm text-[#37243B]">
                            <LoaderCircle className="animate-spin text-[#AD477A]" size={20} aria-hidden />
                            Üretici paneli yükleniyor…
                        </div>
                    }>
                        <ProducerPanel />
                    </Suspense>
                </div>
            </main>
            <Footer />
        </>
    );
}
