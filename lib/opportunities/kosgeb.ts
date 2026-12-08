
import type { Opportunity } from "./types";

const KOSGEB_URL =
    "https://www.kosgeb.gov.tr/site/tr/genel/liste/2/duyurular";

const PROGRAM_URL =
    "https://www.kosgeb.gov.tr/site/tr/genel/detay/9499/girisimci-destek-programi-yenilendi-girisimcilere-yeni-destek-modeli";

function classify(title: string): Opportunity["category"] | null {
    const text = title.toLocaleLowerCase("tr-TR");

    if (/mentorluk|mentor|mentör/.test(text)) return "Mentorluk";
    if (/eğitim|kurs|akademi|atölye|seminer|webinar/.test(text))
        return "Eğitim";
    if (/hibe|destek|teşvik|finansman|kredi|fon|girişimci|kobi|üretici/.test(text))
        return "Destek";
    if (/fuar|sergi|zirve|buluşma|etkinlik|konferans/.test(text))
        return "Etkinlik";

    return null;
}

function cleanText(text: string): string {
    return text.replace(/\s+/g, " ").trim();
}

async function fetchHtml(url: string): Promise<string> {
    const response = await fetch(url, {
        headers: {
            Accept: "text/html",
            "User-Agent": "EmegimPlatform/1.0",
        },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
        throw new Error(`KOSGEB HTTP ${response.status}`);
    }

    return response.text();
}

export async function getKosgebOpportunities(): Promise<Opportunity[]> {
    const opportunities: Opportunity[] = [];

    // Genel duyurular
    const html = await fetchHtml(KOSGEB_URL);
    const { load } = await import("cheerio");
    const $ = load(html);

    $(".duyuru-item").each((_, element) => {
        const item = $(element);
        const link = item.find("h5.title a").first();

        const title = cleanText(link.text());
        const href = link.attr("href");

        if (!title || !href) return;

        const category = classify(title);
        if (!category) return;

        const url = new URL(href, KOSGEB_URL);
        if (!["www.kosgeb.gov.tr", "kosgeb.gov.tr"].includes(url.hostname)) {
            return;
        }

        const dateElement = item.find(".tarih").first();
        const dateText = dateElement
            .clone()
            .children()
            .remove()
            .end()
            .text();

        const day = cleanText(dateText);
        const monthYear = cleanText(dateElement.find("span").first().text());

        opportunities.push({
            title,
            url: url.toString(),
            publishedAt:
                day && monthYear
                    ? `${day.padStart(2, "0")} ${monthYear}`
                    : "Tarih belirtilmemiş",
            source: "KOSGEB",
            sourceStatus:
                cleanText(item.find(".news-date b").first().text()) ||
                "Belirtilmemiş",
            category,
            applicationStatus: "Doğrulanmadı",
        });
    });

    // Girişimci Destek Programı
    try {
        const programHtml = await fetchHtml(PROGRAM_URL);
        const programPage = load(programHtml);

        const title = cleanText(programPage("title").first().text());

        if (/girişimci destek programı/i.test(title)) {

            opportunities.unshift({
                title: title.split(" - KOSGEB")[0],
                url: PROGRAM_URL,
                publishedAt: "12 Ekim 2026",
                source: "KOSGEB",
                category: "Destek",

                // Kadın girişimciler için uygunluk
                audienceStatus: "verified",
                audienceNote:
                    "KOSGEB'in resmî açıklamasında kadın girişimcilere " +
                    "yönelik destekler ve ilave destek limitleri belirtiliyor. " +
                    "Yararlanma koşulları işletmeye ve destek türüne göre değişir.",

                // Programın tüm destekleri için ortak bir
                // açık başvuru durumu varsaymıyoruz.
                applicationState: "unknown",
                applicationStatus: "Destek türüne göre değişiyor",
                applicationNote:
                    "İş Kurma Desteği için sürekli başvuru alındığı " +
                    "belirtiliyor. Diğer destekler için güncel çağrı " +
                    "ve başvuru tarihleri kontrol edilmelidir.",

                featured: true,
            });

        }
    } catch (error) {
        console.error("KOSGEB program sayfası alınamadı:", error);
    }

    return Array.from(
        new Map(opportunities.map((item) => [item.url, item])).values()
    );
}
