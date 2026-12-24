/**
 * TOBB Kadın Girişimciler Kurulu haber arşivi.
 *
 * Kaynak:
 * https://www.tobb.org.tr/Sayfalar/Arsiv.php?csn=Kadın+Girişimciler+Kurulu&lst=Haberler
 *
 * robots.txt (kontrol edildi): tobb.org.tr ve www.tobb.org.tr için
 * robots.txt HTTP 404 döndürüyor, yani tanımlı bir kısıt yok.
 *
 * Bu kaynağın değeri: arşivin kendisi Kadın Girişimciler Kurulu'na ait,
 * yani içeriği konu olarak ZATEN filtrelenmiş geliyor. Bu yüzden
 * buradan gelen kayıtların güven seviyesi "source" olur; KOSGEB'de
 * olduğu gibi metinde anahtar kelime aramaya gerek kalmaz.
 *
 * ---------------------------------------------------------------------
 * BUNLAR "FIRSAT" DEĞİL, "HABER"
 *
 * Arşiv gerçek veriyle test edildiğinde 10 kaydın 9'u geçmiş etkinlik
 * haberi çıktı ("toplantı yapıldı", "ziyaret etti"). Yani burası bir
 * fırsat akışı değil, kurulun haber arşivi.
 *
 * Bu yüzden kayıtlar Fırsatlar listesine KARIŞMIYOR; sayfada ayrı bir
 * "Kadın Girişimciliğinden Haberler" bölümünde gösteriliyor. Geçmiş
 * etkinlik elemesi de kaldırıldı: haber bölümünde geçmiş etkinlik
 * olması normal, eleme yalnızca veriyi boşa harcıyordu (10 kayıttan
 * 1'i kalıyordu).
 *
 * Hangi kaydın haber, hangisinin fırsat olduğu `source` kolonundan
 * anlaşılıyor: 'tobb_kgk' -> haber, 'kosgeb' -> fırsat. Ayrı bir `kind`
 * kolonu eklemedik; üçüncü bir haber kaynağı gelirse o zaman gerekir.
 * ---------------------------------------------------------------------
 *
 * lib/opportunities/tobb.ts'ten farkı: o dosya tüm <a> etiketlerini
 * tarayıp Detay.php bağlantılarını ayıklıyor ve tarihi ALAMIYOR
 * (publishedAt alanına sabit "Tarih doğrulanmadı" yazıyor). Arşivin
 * gerçek yapısı `table.archive-table` ve tarih <em> içinde duruyor;
 * burada o yapı kullanıldığı için gerçek tarih çıkarılabiliyor ve
 * duyuru başına bir detay isteği atmaya da gerek kalmıyor (10 istek
 * tasarrufu). tobb.ts kullanılmıyor, dokunulmadı.
 */

import { load } from "cheerio";

import { cleanText, fetchHtml } from "./fetch";
import {
    assessAudience,
    extractKeywords,
    pickCategory,
} from "./keywords";
import type { CollectedAnnouncement, SourceResult } from "./types";

export const TOBB_KGK_URL =
    "https://www.tobb.org.tr/Sayfalar/Arsiv.php" +
    "?csn=Kad%C4%B1n+Giri%C5%9Fimciler+Kurulu&lst=Haberler";

const ALLOWED_HOSTS = new Set(["www.tobb.org.tr", "tobb.org.tr"]);

const DATE_PATTERN = /^(\d{2})\.(\d{2})\.(\d{4})$/;

/** "28.06.2024" -> "2024-06-28". Ayrıştırılamazsa null. */
function toIsoDate(value: string): string | null {
    const match = value.match(DATE_PATTERN);

    if (!match) return null;

    const [, day, month, year] = match;

    const dayNumber = Number.parseInt(day, 10);
    const monthNumber = Number.parseInt(month, 10);

    if (dayNumber < 1 || dayNumber > 31) return null;
    if (monthNumber < 1 || monthNumber > 12) return null;

    return `${year}-${month}-${day}`;
}

/** Arşiv sayfasını ayrıştırır; eleme yapmaz, bulduğu her kaydı döndürür. */
export function parseTobbKgk(html: string): CollectedAnnouncement[] {
    const $ = load(html);

    const parsed: CollectedAnnouncement[] = [];
    const seen = new Set<string>();

    $("table.archive-table").each((_, element) => {
        const row = $(element);

        // Başlık bağlantısı: Detay.php'ye giden ve METNİ OLAN bağlantı.
        // Aynı satırdaki görsel bağlantısının metni boş olduğu için eler.
        const link = row
            .find('a[href*="Detay.php"]')
            .filter((_index, anchor) => cleanText($(anchor).text()).length > 10)
            .first();

        const title = cleanText(link.text());
        const href = link.attr("href");

        if (!title || !href) return;

        let url: URL;

        try {
            url = new URL(href, TOBB_KGK_URL);
        } catch {
            return;
        }

        if (!ALLOWED_HOSTS.has(url.hostname)) return;
        if (seen.has(url.toString())) return;

        seen.add(url.toString());

        // Tarih ilk <em> içinde; ikinci <em> boş geliyor.
        let rawDateText: string | null = null;

        row.find("em").each((_index, node) => {
            if (rawDateText) return;

            const text = cleanText($(node).text());
            if (DATE_PATTERN.test(text)) {
                rawDateText = text;
            }
        });

        // Özet: EN UZUN <p>. İlk <p> alınamaz, çünkü arşivde başlıktan
        // sonra boş bir <p> ve iç içe ExternalClass div'leri geliyor;
        // .first() o boş kutuyu yakalayıp özeti kaybediyordu.
        const summary =
            row
                .find("p")
                .toArray()
                .map((node) => cleanText($(node).text()))
                .sort((a, b) => b.length - a.length)[0] || null;

        // Kaynak zaten kadın girişimcilere ayrılmış; anahtar kelimeler
        // yine de kategori belirlemek ve şeffaflık için çıkarılıyor.
        const { keywords, groups } = extractKeywords(
            [title, summary ?? ""].join(" ")
        );

        const audience = assessAudience(groups, true);

        parsed.push({
            source: "tobb_kgk",
            sourceUrl: url.toString(),
            title,
            summary,
            publishedAt: rawDateText ? toIsoDate(rawDateText) : null,
            rawDateText,
            statusText: null,
            category: pickCategory(groups),
            keywords,
            audienceWomen: audience.audienceWomen,
            audienceConfidence: audience.audienceConfidence,
        });
    });

    return parsed;
}

export async function collectTobbKgk(): Promise<
    SourceResult & { rowCount: number }
> {
    const html = await fetchHtml(TOBB_KGK_URL);

    // Sağlık kontrolü için: sayfada kaç kayıt kutusu vardı? Ayrıştırılan
    // sayı bundan düşükse seçici kısmen bozulmuş demektir.
    const rowCount = load(html)("table.archive-table").length;

    return {
        source: "tobb_kgk",
        label: "TOBB Kadın Girişimciler Kurulu",
        url: TOBB_KGK_URL,
        announcements: parseTobbKgk(html),
        rowCount,
    };
}
