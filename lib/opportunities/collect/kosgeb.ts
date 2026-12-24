/**
 * KOSGEB duyuruları.
 *
 * Kaynak: https://www.kosgeb.gov.tr/site/tr/genel/liste/2/duyurular
 *
 * robots.txt (kontrol edildi): `User-agent: *` için yalnızca /PhoneBook/,
 * /Admin/ ve bir görsel kapalı. Duyurular yolu serbest.
 *
 * Seçiciler lib/opportunities/kosgeb.ts'ten alındı; o dosya canlı istek
 * yolunda yedek olarak çalışmaya devam ediyor, bu yüzden değiştirilmedi.
 *
 * SINIRLAMA: Sayfa başına yalnızca 5 duyuru var ve `?Page=2` çalışmıyor
 * (sayfalama ASP.NET postback ile yürüyor, query parametresiyle
 * gezilemiyor). Yani her çalıştırmada en güncel 5 duyuru alınır. Tabloda
 * `first_seen_at` / `last_seen_at` tutulduğu için duyurular listeden
 * düşse bile kayıt kalır ve veri zamanla birikir.
 */

import { load } from "cheerio";

import { cleanText, fetchHtml } from "./fetch";
import {
    assessAudience,
    extractKeywords,
    pickCategory,
} from "./keywords";
import type { CollectedAnnouncement, SourceResult } from "./types";

export const KOSGEB_URL =
    "https://www.kosgeb.gov.tr/site/tr/genel/liste/2/duyurular";

/** Açık yönlendirme olmasın: yalnızca KOSGEB'in kendi bağlantıları. */
const ALLOWED_HOSTS = new Set(["www.kosgeb.gov.tr", "kosgeb.gov.tr"]);

const TURKISH_MONTHS: Record<string, number> = {
    ocak: 1,
    subat: 2,
    mart: 3,
    nisan: 4,
    mayis: 5,
    haziran: 6,
    temmuz: 7,
    agustos: 8,
    eylul: 9,
    ekim: 10,
    kasim: 11,
    aralik: 12,
};

/** "Ağustos" -> 8. Normalize edilmiş karşılaştırma yapılır. */
function monthToNumber(monthName: string): number | null {
    const key = monthName
        .toLocaleLowerCase("tr-TR")
        .replace(/[ıİ]/g, "i")
        .replace(/[şŞ]/g, "s")
        .replace(/[ğĞ]/g, "g")
        .replace(/[üÜ]/g, "u")
        .replace(/[öÖ]/g, "o")
        .replace(/[çÇ]/g, "c")
        .trim();

    return TURKISH_MONTHS[key] ?? null;
}

/**
 * "27" + "Ağustos 2026" -> "2026-08-27".
 *
 * Ayrıştırılamazsa null döner; ham metin yine de saklanır, böylece
 * biçim değişirse veritabanına bakarak anlaşılabilir.
 */
function toIsoDate(day: string, monthYear: string): string | null {
    const dayNumber = Number.parseInt(day, 10);
    const match = monthYear.match(/^(\S+)\s+(\d{4})$/);

    if (!Number.isInteger(dayNumber) || !match) {
        return null;
    }

    const month = monthToNumber(match[1]);
    const year = Number.parseInt(match[2], 10);

    if (!month || !Number.isInteger(year)) {
        return null;
    }

    if (dayNumber < 1 || dayNumber > 31) {
        return null;
    }

    const pad = (value: number) => String(value).padStart(2, "0");

    return `${year}-${pad(month)}-${pad(dayNumber)}`;
}

export function parseKosgeb(html: string): CollectedAnnouncement[] {
    const $ = load(html);
    const announcements: CollectedAnnouncement[] = [];

    $(".duyuru-item").each((_, element) => {
        const item = $(element);
        const link = item.find("h5.title a").first();

        const title = cleanText(link.text());
        const href = link.attr("href");

        if (!title || !href) return;

        let url: URL;

        try {
            url = new URL(href, KOSGEB_URL);
        } catch {
            return;
        }

        if (!ALLOWED_HOSTS.has(url.hostname)) return;

        // ".tarih" kutusunda gün, doğrudan metin düğümünde duruyor; ay ve
        // yıl ise içteki <span>'de. children().remove() ile çocuklar
        // atılınca geriye yalnızca gün sayısı kalıyor.
        const dateBox = item.find(".tarih").first();

        const day = cleanText(
            dateBox.clone().children().remove().end().text()
        );
        const monthYear = cleanText(dateBox.find("span").first().text());

        const rawDateText =
            day && monthYear ? `${day} ${monthYear}` : null;

        const statusText =
            cleanText(item.find(".news-date b").first().text()) || null;

        // KOSGEB listesinde özet yok; anahtar kelime taraması başlık ve
        // durum etiketi üzerinden yapılır.
        const searchable = [title, statusText ?? ""].join(" ");
        const { keywords, groups } = extractKeywords(searchable);

        const audience = assessAudience(groups, false);

        announcements.push({
            source: "kosgeb",
            sourceUrl: url.toString(),
            title,
            summary: null,
            publishedAt: toIsoDate(day, monthYear),
            rawDateText,
            statusText,
            category: pickCategory(groups),
            keywords,
            audienceWomen: audience.audienceWomen,
            audienceConfidence: audience.audienceConfidence,
        });
    });

    return announcements;
}

export async function collectKosgeb(): Promise<SourceResult> {
    const html = await fetchHtml(KOSGEB_URL);

    return {
        source: "kosgeb",
        label: "KOSGEB",
        url: KOSGEB_URL,
        announcements: parseKosgeb(html),
    };
}
