
import { NextResponse } from "next/server";

import { getKosgebOpportunities } from "@/lib/opportunities/kosgeb";
import { getHepsiburadaOpportunities } from "@/lib/opportunities/hepsiburada";
import {
    getExternalNews,
    getExternalOpportunities,
} from "@/lib/opportunities/external";
import { curatedEvents } from "@/lib/opportunities/events";

import type { Opportunity } from "@/lib/opportunities/types";

export async function GET() {
    const allOpportunities: Opportunity[] =
        [...curatedEvents, ...getHepsiburadaOpportunities()];

    const sources: string[] = [...new Set(allOpportunities.map((item) => item.source))];

    // `npm run collect-opportunities` ile toplanan kayıtlar.
    //
    // İkisi de kendi içinde hata yutuyor: tablo erişilemezse boş dizi
    // döner ve sayfa aşağıdaki canlı kaynaklarla çalışmaya devam eder.
    //
    // Haberler fırsat listesine KARIŞMIYOR; ayrı alanda dönüyor ve
    // sayfada ayrı bölümde gösteriliyor.
    const [externalOpportunities, externalNews] = await Promise.all([
        getExternalOpportunities(),
        getExternalNews(),
    ]);

    for (const item of externalOpportunities) {
        if (!sources.includes(item.source)) {
            sources.push(item.source);
        }
    }

    try {
        const kosgebOpportunities =
            await getKosgebOpportunities();

        allOpportunities.push(...kosgebOpportunities);
        sources.push("KOSGEB");
    } catch (error) {
        console.error("KOSGEB hatası:", error);
    }

    // Toplanan kayıtlar EN SONA ekleniyor. Aşağıdaki tekilleştirme aynı
    // URL için son kaydı tuttuğu için, canlı kaynakla çakışan bir duyuruda
    // veritabanı kaydı kazanır — anahtar kelimeleri ve tarihi daha zengin.
    allOpportunities.push(...externalOpportunities);

    // Kadın girişimcilere yönelik fırsatlar.
    //
    // "review" de gösteriliyor: toplayıcı, KOSGEB duyurularında uygunluğu
    // yalnızca anahtar kelimeden çıkarıyor ve bu bir kanıt değil. Bu
    // kayıtlar arayüzde "kontrol edilmeli" uyarısıyla işaretlenir, böylece
    // otomatik tespit ile doğrulanmış bilgi karışmaz.
    const opportunities = allOpportunities.filter(
        (item) =>
            item.audienceStatus === "verified" ||
            item.audienceStatus === "review"
    );

    // Tekrarlanan bağlantıları kaldır.
    const uniqueOpportunities = Array.from(
        new Map(
            opportunities.map((item) => [item.url, item])
        ).values()
    );

    return NextResponse.json({
        success: true,
        sources,
        fetchedAt: new Date().toISOString(),

        sourceCounts: {
            kosgeb: allOpportunities.filter(
                (item) => item.source === "KOSGEB"
            ).length,
            hepsiburada: allOpportunities.filter(
                (item) => item.source === "Hepsiburada"
            ).length,
            tobbKgk: allOpportunities.filter(
                (item) =>
                    item.source === "TOBB Kadın Girişimciler Kurulu"
            ).length,
            collected: externalOpportunities.length,
        },

        // Listede görünen ama uygunluğu otomatik tespit edilmiş,
        // yani resmî kaynaktan doğrulanması gereken kayıt sayısı.
        reviewCount: uniqueOpportunities.filter(
            (item) => item.audienceStatus === "review"
        ).length,

        opportunityCount: uniqueOpportunities.length,
        opportunities: uniqueOpportunities,

        // Fırsat değil, haber. Sayfada ayrı bölümde gösterilir.
        newsCount: externalNews.length,
        news: externalNews,

        note:
            "Kadın girişimcilere yönelik fırsatlar listelenir. " +
            "Bir kısmının uygunluğu otomatik tespit edilmiştir ve " +
            "\"kontrol edilmeli\" olarak işaretlenir. Güncel başvuru " +
            "koşulları resmî kaynaklardan doğrulanmalıdır.",
    });
}
