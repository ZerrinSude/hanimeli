import "server-only";

/**
 * Toplanan duyuruların okunması.
 *
 * `npm run collect-opportunities` script'i external_opportunities
 * tablosunu doldurur; burası o tabloyu okuyup Fırsatlar sayfasının
 * beklediği `Opportunity` biçimine çevirir.
 *
 * Okuma anon anahtarla yapılır ve RLS devrededir: yalnızca
 * `is_published = true` satırlar görünür. Sayısal/iç alanlar (ilk görülme
 * tarihi vb.) arayüze taşınmaz.
 *
 * Veritabanında kaynak ve kategori ASCII slug olarak duruyor; Türkçe
 * etiketler buradaki eşlemelerden geliyor. Bunun sebebi, CHECK
 * kısıtlarında Türkçe karakter bulundurmamak: migration dosyaları pano
 * üzerinden aktarıldığında kodlama bozulabiliyor ve bu daha önce
 * puanlama tablosunda yaşandı.
 */

import { getSupabaseServer } from "@/lib/supabase/server";
import type {
    AudienceStatus,
    ExternalNewsItem,
    Opportunity,
    OpportunityCategory,
    OpportunitySource,
} from "./types";

/**
 * Hangi kaynak fırsat, hangisi haber.
 *
 * TOBB Kadın Girişimciler Kurulu arşivi gerçek veriyle test edildiğinde
 * ağırlıklı olarak geçmiş etkinlik haberi çıktı; fırsat listesine
 * karışmaması için ayrı bölümde gösteriliyor. Ayırt etme `source`
 * kolonundan yapılıyor, ayrı bir `kind` kolonu eklenmedi — üçüncü bir
 * haber kaynağı gelirse o zaman gerekecek.
 */
const OPPORTUNITY_SOURCES = ["kosgeb"] as const;
const NEWS_SOURCES = ["tobb_kgk"] as const;

const SELECT_COLUMNS = `source, source_url, title, summary, published_at,
    raw_date_text, status_text, category, keywords,
    audience_women, audience_confidence`;

const SOURCE_LABELS: Record<string, OpportunitySource> = {
    kosgeb: "KOSGEB",
    tobb_kgk: "TOBB Kadın Girişimciler Kurulu",
};

const CATEGORY_LABELS: Record<string, OpportunityCategory> = {
    destek: "Destek",
    egitim: "Eğitim",
    etkinlik: "Etkinlik",
    mentorluk: "Mentorluk",
};

const TURKISH_MONTHS = [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık",
];

type ExternalRow = {
    source: string;
    source_url: string;
    title: string;
    summary: string | null;
    published_at: string | null;
    raw_date_text: string | null;
    status_text: string | null;
    category: string | null;
    keywords: string[] | null;
    audience_women: boolean;
    audience_confidence: string;
};

/**
 * "2026-08-27" -> "27 Ağustos 2026".
 *
 * ISO tarih yoksa sitedeki ham metne düşer; o da yoksa belirsiz der.
 * Date nesnesi kullanılmıyor: saat dilimi kayması yüzünden tarih bir gün
 * geri gidebiliyor.
 */
function formatPublishedAt(row: ExternalRow): string {
    if (row.published_at) {
        const match = row.published_at.match(/^(\d{4})-(\d{2})-(\d{2})$/);

        if (match) {
            const [, year, month, day] = match;
            const monthName = TURKISH_MONTHS[Number.parseInt(month, 10) - 1];

            if (monthName) {
                return `${Number.parseInt(day, 10)} ${monthName} ${year}`;
            }
        }
    }

    return row.raw_date_text ?? "Tarih belirtilmemiş";
}

/**
 * Güven seviyesi -> hedef kitle durumu.
 *
 *   source  -> verified : kaynağın kendisi kadın girişimcilere ayrılmış
 *   keyword -> review   : yalnızca metinde kelime eşleşti, kanıt değil
 *
 * Bu ayrım korunmazsa otomatik toplanan veri, elle doğrulanmış veriyle
 * aynı güven seviyesinde sunulmuş olur.
 */
function toAudienceStatus(confidence: string): AudienceStatus {
    if (confidence === "source") return "verified";
    if (confidence === "keyword") return "review";
    return "irrelevant";
}

function buildAudienceNote(row: ExternalRow): string {
    if (row.audience_confidence === "source") {
        return (
            "TOBB Kadın Girişimciler Kurulu arşivinden alındı; " +
            "içerik kadın girişimcilere yöneliktir."
        );
    }

    const keywords = (row.keywords ?? []).join(", ");

    return (
        "Duyuru metninde kadın girişimcilerle ilgili ifadeler geçiyor" +
        (keywords ? ` (${keywords})` : "") +
        ". Uygunluk otomatik tespit edildi, resmî kaynaktan doğrulanmalıdır."
    );
}

function mapRow(row: ExternalRow): Opportunity | null {
    const source = SOURCE_LABELS[row.source];

    // Tanınmayan kaynak slug'ı: sessizce atla. Veritabanına yeni bir
    // kaynak eklenip arayüz güncellenmediyse sayfa bozulmasın.
    if (!source) return null;

    const audienceStatus = toAudienceStatus(row.audience_confidence);

    return {
        title: row.title,
        url: row.source_url,
        publishedAt: formatPublishedAt(row),
        source,
        sourceStatus: row.status_text ?? undefined,
        category: CATEGORY_LABELS[row.category ?? ""] ?? "Etkinlik",

        audienceStatus,
        audienceNote: buildAudienceNote(row),

        applicationState: "unknown",
        applicationStatus:
            audienceStatus === "verified"
                ? "Kaynaktan kontrol edilmeli"
                : "Doğrulanmadı",
        applicationNote:
            row.summary ??
            "Başvuru koşulları ve tarihleri resmî kaynaktan kontrol edilmelidir.",
    };
}

/**
 * Toplanan FIRSATLARI getirir.
 *
 * Yalnızca fırsat türündeki kaynaklar ve yalnızca kadın girişimcilere
 * yönelik olduğu tespit edilenler.
 *
 * Hata durumunda boş dizi döner ve log'a yazar: Fırsatlar sayfası
 * tablodan bağımsız olarak canlı KOSGEB kaynağıyla çalışmaya devam
 * etmeli, tablo erişilemez diye sayfa boş kalmamalı.
 */
export async function getExternalOpportunities(): Promise<Opportunity[]> {
    const { data, error } = await getSupabaseServer()
        .from("external_opportunities")
        .select(SELECT_COLUMNS)
        .in("source", [...OPPORTUNITY_SOURCES])
        .eq("audience_women", true)
        .order("published_at", { ascending: false, nullsFirst: false })
        .limit(200);

    if (error) {
        console.error(
            "[opportunities] toplanan fırsatlar okunamadı:",
            error.message
        );

        return [];
    }

    return ((data ?? []) as ExternalRow[])
        .map(mapRow)
        .filter((item): item is Opportunity => item !== null);
}

/**
 * Toplanan HABERLERİ getirir.
 *
 * Fırsat listesine karışmaz; sayfada ayrı bölümde gösterilir. Kadın
 * odaklılık filtresi uygulanmıyor, çünkü bu kaynakların tamamı zaten
 * kadın girişimciliğine ayrılmış yayınlar.
 *
 * Varsayılan sınır bilerek yüksek: sayfa ilk açılışta yalnızca 6 kart
 * gösteriyor, kalanını "Tümünü göster" düğmesi açıyor. Hepsi ilk
 * istekte geldiği için düğme ikinci bir ağ isteği yapmıyor.
 */
export async function getExternalNews(
    limit = 24
): Promise<ExternalNewsItem[]> {
    const { data, error } = await getSupabaseServer()
        .from("external_opportunities")
        .select(SELECT_COLUMNS)
        .in("source", [...NEWS_SOURCES])
        .order("published_at", { ascending: false, nullsFirst: false })
        .limit(limit);

    if (error) {
        console.error(
            "[opportunities] toplanan haberler okunamadı:",
            error.message
        );

        return [];
    }

    return ((data ?? []) as ExternalRow[])
        .map((row): ExternalNewsItem | null => {
            const source = SOURCE_LABELS[row.source];

            if (!source) return null;

            return {
                title: row.title,
                url: row.source_url,
                publishedAt: formatPublishedAt(row),
                source,
                summary: row.summary,
            };
        })
        .filter((item): item is ExternalNewsItem => item !== null);
}
