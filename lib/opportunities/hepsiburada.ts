
import type { Opportunity } from "./types";

export function getHepsiburadaOpportunities(): Opportunity[] {
    return [
        {
            title: "Hepsiburada - Girişimci Kadınlara Teknoloji Gücü",
            url: "https://kurumsal.hepsiburada.com/tr/girisimci-kadinlar",
            publishedAt: "Tarih belirtilmedi",
            source: "Hepsiburada",
            category: "Destek",

            applicationStatus: "Başvuru durumu doğrulanmadı",
            applicationState: "unknown",
            applicationNote:
                "Güncel başvuru koşulları ve programın " +
                "durumu resmî sayfadan kontrol edilmelidir.",

            audienceStatus: "verified",
            audienceNote:
                "Kadın girişimcilere yönelik e-ticaret, " +
                "eğitim ve dijitalleşme destek programı.",

            featured: true,
        },
    ];
}
