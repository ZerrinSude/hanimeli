
import { NextResponse } from "next/server";

import { getKosgebOpportunities } from "@/lib/opportunities/kosgeb";
import { getHepsiburadaOpportunities } from "@/lib/opportunities/hepsiburada";
import { curatedEvents } from "@/lib/opportunities/events";

import type { Opportunity } from "@/lib/opportunities/types";

export async function GET() {
    const allOpportunities: Opportunity[] =
        [...curatedEvents, ...getHepsiburadaOpportunities()];

    const sources: string[] = [...new Set(allOpportunities.map((item) => item.source))];

    try {
        const kosgebOpportunities =
            await getKosgebOpportunities();

        allOpportunities.push(...kosgebOpportunities);
        sources.push("KOSGEB");
    } catch (error) {
        console.error("KOSGEB hatası:", error);
    }

    // Yalnızca kadın üreticilere ve girişimcilere
    // uygunluğu doğrulanmış fırsatları göster.
    const opportunities = allOpportunities.filter(
        (item) => item.audienceStatus === "verified"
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
        },

        reviewCount: allOpportunities.filter(
            (item) => item.audienceStatus === "review"
        ).length,

        opportunityCount: uniqueOpportunities.length,
        opportunities: uniqueOpportunities,

        note:
            "Kadın girişimcilere yönelik fırsatlar listelenir. " +
            "Güncel başvuru koşulları resmî kaynaklardan " +
            "kontrol edilmelidir.",
    });
}
