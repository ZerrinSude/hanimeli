
import { load } from "cheerio";

import { evaluateOpportunity } from "./eligibility";
import type { Opportunity } from "./types";

const TOBB_URL =
    "https://www.tobb.org.tr/Sayfalar/Arsiv.php?csn=Kad%C4%B1n+Giri%C5%9Fimciler+Kurulu&lst=Haberler";

const COMPLETED_EVENT_WORDS =
    /gerçekleştirildi|yapıldı|düzenlendi|tamamlandı|sona erdi|buluştu|katıldı|görüşüldü|ziyaret etti|bir araya geldi|töreni/i;

const OPPORTUNITY_WORDS =
    /başvuru|başvurular|kayıt|katılım çağrısı|program başlıyor|eğitim|hibe|destek|yarışma|mentorluk|atölye|seminer|webinar/i;

const ALLOWED_HOSTS = new Set([
    "www.tobb.org.tr",
    "tobb.org.tr",
]);

function cleanText(value: string): string {
    return value.replace(/\s+/g, " ").trim();
}

function classify(
    title: string
): Opportunity["category"] {
    const text = title.toLocaleLowerCase("tr-TR");

    if (/mentorluk|mentor|mentör/.test(text)) {
        return "Mentorluk";
    }

    if (/eğitim|kurs|atölye|seminer|webinar/.test(text)) {
        return "Eğitim";
    }

    if (/hibe|destek|teşvik|finansman|fon/.test(text)) {
        return "Destek";
    }

    return "Etkinlik";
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
        throw new Error(`TOBB HTTP ${response.status}`);
    }

    return response.text();
}

async function getArticleContent(
    url: string
): Promise<string> {
    const html = await fetchHtml(url);
    const $ = load(html);

    $("script, style, nav, header, footer").remove();

    const selectors = [
        "article",
        ".haberDetay",
        ".haber-detay",
        ".news-detail",
        ".content",
        "main",
    ];

    const candidates = selectors
        .flatMap((selector) =>
            $(selector)
                .toArray()
                .map((element) =>
                    cleanText($(element).text())
                )
        )
        .filter((text) => text.length > 100);

    return (
        candidates.sort(
            (a, b) => b.length - a.length
        )[0] ?? ""
    );
}

export async function getTobbOpportunities(): Promise<
    Opportunity[]
> {
    const html = await fetchHtml(TOBB_URL);
    const $ = load(html);

    const candidates: Opportunity[] = [];
    const seen = new Set<string>();

    $("a[href]").each((_, element) => {
        const link = $(element);
        const title = cleanText(link.text());
        const href = link.attr("href");

        if (!href || title.length < 15) return;

        let url: URL;

        try {
            url = new URL(href, TOBB_URL);
        } catch {
            return;
        }

        if (!ALLOWED_HOSTS.has(url.hostname)) return;

        if (
            !url.pathname.includes("/Sayfalar/Detay.php")
        ) {
            return;
        }

        if (seen.has(url.toString())) return;
        seen.add(url.toString());

        if (COMPLETED_EVENT_WORDS.test(title)) return;
        if (!OPPORTUNITY_WORDS.test(title)) return;

        candidates.push({
            title,
            url: url.toString(),
            publishedAt: "Tarih doğrulanmadı",
            source: "TOBB",
            category: classify(title),
            applicationStatus: "Doğrulanmadı",
            audienceStatus: "review",
            applicationState: "unknown",
        });
    });

    const evaluated = await Promise.all(
        candidates.slice(0, 10).map(
            async (opportunity) => {
                try {
                    const content = await getArticleContent(
                        opportunity.url
                    );

                    if (!content) return null;

                    const evaluation = evaluateOpportunity(
                        opportunity,
                        content
                    );

                    if (
                        evaluation.status === "irrelevant"
                    ) {
                        return null;
                    }

                    return {
                        ...opportunity,
                        audienceStatus: "review" as const,
                        audienceNote: evaluation.reason,
                        applicationState: "unknown" as const,
                        applicationStatus: "Doğrulanmadı",
                        applicationNote:
                            "Başvuru durumu ve hedef kitle " +
                            "koşulları resmî kaynaktan " +
                            "ayrıca doğrulanmalıdır.",
                    };
                } catch (error) {
                    console.error(
                        "TOBB detay hatası:",
                        opportunity.url,
                        error
                    );

                    return null;
                }
            }
        )
    );

    return evaluated.filter(
        (item): item is NonNullable<typeof item> =>
            item !== null
    );
}
