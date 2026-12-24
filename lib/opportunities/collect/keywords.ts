/**
 * Anahtar kelime ayıklama.
 *
 * Duyurunun başlığı ve özeti taranır; eşleşen kelimeler kaydedilir,
 * kategori ve "kadın girişimcilere yönelik mi" kararı bunlardan türetilir.
 *
 * Eşleşen kelimelerin TAMAMI saklanıyor; böylece bir duyurunun neden
 * listeye girdiği veritabanına bakılarak görülebiliyor. Kararın
 * gerekçesini saklamadan otomatik filtreleme yapmak, yanlış eşleşmeyi
 * sonradan bulmayı imkânsızlaştırır.
 */

import type { CategorySlug } from "./types";

/**
 * Türkçe'ye duyarlı normalizasyon.
 *
 * lib/search/normalize-text.ts ile aynı mantık: önce Türkçe kurallarına
 * göre küçük harf (İ -> i, I -> ı), sonra ASCII'ye katlama. Böylece
 * "KADIN", "Kadın" ve "kadin" aynı değere iniyor ve kaynak sitedeki
 * yazım tercihleri eşleşmeyi bozmuyor.
 */
export function normalize(value: string): string {
    return value
        .toLocaleLowerCase("tr-TR")
        .replace(/[ıİ]/g, "i")
        .replace(/[şŞ]/g, "s")
        .replace(/[ğĞ]/g, "g")
        .replace(/[üÜ]/g, "u")
        .replace(/[öÖ]/g, "o")
        .replace(/[çÇ]/g, "c")
        .replace(/[âÂ]/g, "a")
        .replace(/\s+/g, " ")
        .trim();
}

/** Anahtar kelime grupları. Anahtarlar ASCII, değerler normalize edilir. */
export const KEYWORD_GROUPS = {
    kadin: [
        "kadın",
        "kadın girişimci",
        "kadın girişimcilik",
        "kadın emeği",
        "kadın istihdamı",
        "hanım",
    ],
    kooperatif: ["kooperatif", "kadın kooperatifi"],
    girisimci: [
        "girişimci",
        "girişimcilik",
        "start-up",
        "startup",
        "iş kurma",
    ],
    destek: [
        "hibe",
        "destek",
        "teşvik",
        "finansman",
        "kredi",
        "fon",
    ],
    egitim: [
        "eğitim",
        "kurs",
        "atölye",
        "seminer",
        "webinar",
        "akademi",
    ],
    etkinlik: [
        "fuar",
        "sergi",
        "zirve",
        "buluşma",
        "konferans",
    ],
    mentorluk: ["mentor", "mentörlük", "mentorluk", "danışmanlık"],
} as const;

export type KeywordGroup = keyof typeof KEYWORD_GROUPS;

/** Aramadan önce normalize edilmiş hâlleri; her çağrıda yeniden üretmeyelim. */
const NORMALIZED_GROUPS: Record<KeywordGroup, string[]> =
    Object.fromEntries(
        Object.entries(KEYWORD_GROUPS).map(([group, words]) => [
            group,
            words.map(normalize),
        ])
    ) as Record<KeywordGroup, string[]>;

export type KeywordMatch = {
    /** Eşleşen kelimeler, kaynaktaki yazımıyla (normalize edilmemiş). */
    keywords: string[];
    /** Eşleşme bulunan gruplar. */
    groups: Set<KeywordGroup>;
};

/**
 * Metinde geçen anahtar kelimeleri bulur.
 *
 * Alt dize araması yapılıyor, kelime sınırı aranmıyor: Türkçe eklerle
 * ("kadınlara", "girişimcilere", "destekleri") yazılmış hâller de
 * yakalansın diye. Yanlış pozitif riski düşük, çünkü kelimelerin hepsi
 * yeterince uzun ve alana özgü.
 */
export function extractKeywords(text: string): KeywordMatch {
    const haystack = normalize(text);

    const keywords: string[] = [];
    const groups = new Set<KeywordGroup>();

    for (const [group, normalizedWords] of Object.entries(
        NORMALIZED_GROUPS
    ) as [KeywordGroup, string[]][]) {
        const original = KEYWORD_GROUPS[group];

        normalizedWords.forEach((word, index) => {
            if (haystack.includes(word)) {
                groups.add(group);
                keywords.push(original[index]);
            }
        });
    }

    return { keywords, groups };
}

/**
 * Kategori.
 *
 * Sıra önemli: bir duyuru hem "eğitim" hem "destek" içerebiliyor,
 * böyle durumlarda daha belirleyici olan tür kazanıyor. Eşleşme yoksa
 * null döner ve arayüz kategorisiz gösterir.
 */
const CATEGORY_ORDER: { group: KeywordGroup; category: CategorySlug }[] = [
    { group: "mentorluk", category: "mentorluk" },
    { group: "egitim", category: "egitim" },
    { group: "destek", category: "destek" },
    { group: "etkinlik", category: "etkinlik" },
];

export function pickCategory(
    groups: Set<KeywordGroup>
): CategorySlug | null {
    for (const { group, category } of CATEGORY_ORDER) {
        if (groups.has(group)) {
            return category;
        }
    }

    return null;
}

/**
 * Kadın girişimcilere yönelik mi?
 *
 * `sourceIsWomenFocused` yalnızca kaynağın kendisi kadın girişimcilere
 * ayrılmışsa true verilir (TOBB Kadın Girişimciler Kurulu). O durumda
 * metinde hiç anahtar kelime geçmese bile duyuru kadınlara yöneliktir ve
 * güven seviyesi "source" olur.
 *
 * Aksi hâlde yalnızca metin eşleşmesine bakılır ve güven seviyesi
 * "keyword" kalır — bu bir kanıt değil, adaylıktır.
 */
export function assessAudience(
    groups: Set<KeywordGroup>,
    sourceIsWomenFocused: boolean
): { audienceWomen: boolean; audienceConfidence: "source" | "keyword" | "none" } {
    if (sourceIsWomenFocused) {
        return { audienceWomen: true, audienceConfidence: "source" };
    }

    const mentionsWomen =
        groups.has("kadin") || groups.has("kooperatif");

    return mentionsWomen
        ? { audienceWomen: true, audienceConfidence: "keyword" }
        : { audienceWomen: false, audienceConfidence: "none" };
}
