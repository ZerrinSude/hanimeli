
import type { Opportunity } from "./types";

export type EligibilityStatus =
    | "eligible"
    | "review"
    | "irrelevant";

export type EligibilityResult = {
    status: EligibilityStatus;
    reason: string;
};

const WOMEN_PRODUCER_TERMS = [
    "kadın üretici",
    "kadın girişimci",
    "kadın kooperatif",
    "kadın emeği",
    "kadın istihdam",
    "kadın işletme",
    "kadınlara yönelik",
    "kadınlar için",
    "kadınların ekonomik",
];

const PRODUCTION_TERMS = [
    "el emeği",
    "el sanatları",
    "zanaat",
    "kooperatif",
    "yerel üretim",
    "ev eksenli üretim",
    "üretici",
    "üretim",
    "girişimcilik",
    "girişimci",
    "e-ticaret",
    "dijital pazarlama",
    "markalaşma",
    "ürün geliştirme",
    "pazarlama",
    "hibe",
    "finansman",
    "mentorluk",
];

const UNRELATED_TERMS = [
    "yedek parça fuarı",
    "otomotiv fuarı",
    "endüstriyel hizmetler fuarı",
    "petrol ve doğalgaz",
    "savunma sanayii fuarı",
];

const COMPLETED_TERMS = [
    "gerçekleştirildi",
    "yapıldı",
    "düzenlendi",
    "tamamlandı",
    "sona erdi",
    "toplantısında buluştu",
    "töreni yapıldı",
    "katıldı",
    "bir araya geldi",
    "görüşüldü",
];

function normalize(value: string): string {
    return value
        .toLocaleLowerCase("tr-TR")
        .replace(/\s+/g, " ")
        .trim();
}

function includesAny(
    text: string,
    terms: string[]
): boolean {
    return terms.some((term) =>
        text.includes(term)
    );
}

export function evaluateOpportunity(
    opportunity: Opportunity,
    description = ""
): EligibilityResult {
    const title = normalize(opportunity.title);
    const content = normalize(description);
    const fullText = `${title} ${content}`;

    // 1. Tamamlanmış etkinlikleri yalnızca
    // duyuru başlığından kontrol et.
    if (includesAny(title, COMPLETED_TERMS)) {
        return {
            status: "irrelevant",
            reason:
                "Duyuru başlığı geçmişte tamamlanmış " +
                "bir faaliyeti anlatıyor.",
        };
    }

    // 2. Açıkça ilgisiz olan duyuruları ele.
    if (includesAny(title, UNRELATED_TERMS)) {
        return {
            status: "irrelevant",
            reason:
                "Kadın üreticilerin faaliyet alanlarıyla " +
                "ilgisiz görünüyor.",
        };
    }

    // 3. Kadın üreticilere veya kadın
    // girişimcilere yönelik ifadeleri kontrol et.
    if (includesAny(fullText, WOMEN_PRODUCER_TERMS)) {
        return {
            status: "review",
            reason:
                "Kadın üreticiler veya kadın girişimcilerle " +
                "doğrudan ilişkili. Başvuru koşulları ve " +
                "güncellik kontrol edilmeli.",
        };
    }

    // 4. Kadınlara yönelik destek ve
    // finansman ifadelerini kontrol et.
    const womenSupport =
        /kadın.{0,100}(destek|hibe|finansman|yararlan|faydalan|girişimci)/i.test(
            fullText
        ) ||
        /(destek|hibe|finansman).{0,100}kadın/i.test(
            fullText
        );

    if (womenSupport) {
        return {
            status: "review",
            reason:
                "Resmî açıklamada kadınlara yönelik " +
                "destek veya yararlanma koşulları bulunuyor. " +
                "Ayrıntılı doğrulama gerekli.",
        };
    }

    // 5. Üretim ve girişimcilikle ilgili
    // genel fırsatları incelemeye al.
    if (includesAny(fullText, PRODUCTION_TERMS)) {
        return {
            status: "review",
            reason:
                "Üretim veya girişimcilikle ilişkili. " +
                "Kadın üreticilere uygunluğu doğrulanmalı.",
        };
    }

    // 6. Yeterli ilişki bulunamayan duyurular.
    return {
        status: "irrelevant",
        reason:
            "Kadın üreticilerle ilişkisini gösteren " +
            "yeterli bilgi bulunamadı.",
    };
}
