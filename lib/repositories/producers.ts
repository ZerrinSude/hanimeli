import "server-only";

/**
 * Üretici verisine erişim katmanı.
 *
 * Sayfalar doğrudan Supabase'i çağırmaz; hepsi buradan geçer. Böylece
 * sorgu biçimi tek yerde durur ve Elasticsearch yedek yolu da aynı
 * veri şeklini üretebilir.
 */

import { getSupabaseServer } from "@/lib/supabase/server";

export type ProducerCapacity = "small" | "medium" | "large";

/** Arama sonucunda vurgulanacak parçalar (Elasticsearch highlight). */
export type ProducerHighlights = {
    displayName?: string;
    brand?: string;
    shortDescription?: string;
    story?: string;
    specialties?: string[];
};

/** Liste ve kartlar için gereken alanlar. */
export type ProducerListItem = {
    id: string;
    slug: string;
    displayName: string;
    brand: string;
    city: string;
    citySlug: string;
    sector: string;
    sectorSlug: string;
    capacity: ProducerCapacity;
    shortDescription: string;
    initials: string;
    accentColor: string;
    isDemo: boolean;
    highlights?: ProducerHighlights;
};

/**
 * Detay ve hikâye sayfaları için tam kayıt.
 *
 * cityId / sectorId yalnızca burada var: "benzer üreticiler" sorgusu
 * bunları kullanır. Elasticsearch'ten gelen liste öğelerinde bu alanlar
 * bulunmaz, o yüzden ProducerListItem'a konmadı.
 */
export type ProducerRecord = ProducerListItem & {
    userId: string | null;
    cityId: number;
    sectorId: number;
    story: string;
    specialties: string[];
    interests: string[];
    instagram: string | null;
    website: string | null;
    contactEmail: string | null;
    contactPhone: string | null;
};

/** Filtre menülerinde kullanılan seçenek. */
export type FilterOption = {
    name: string;
    slug: string;
};

/* ------------------------------------------------------------------ */
/* Sorgu kolonları ve satır biçimleri                                  */
/* ------------------------------------------------------------------ */

const LIST_COLUMNS = `
    id, slug, display_name, brand, capacity, short_description,
    initials, accent_color, is_demo, city_id, sector_id,
    cities ( name, slug ),
    sectors ( name, slug )
`;

const DETAIL_COLUMNS = `
    id, slug, display_name, brand, capacity, short_description, story,
    initials, accent_color, is_demo, city_id, sector_id,
    instagram, website, contact_email, contact_phone, user_id,
    cities ( name, slug ),
    sectors ( name, slug ),
    producer_specialties ( label, position ),
    producer_interests ( label, position )
`;

type Lookup = { name: string; slug: string } | null;

type ListRow = {
    id: number;
    slug: string;
    display_name: string;
    brand: string;
    capacity: string;
    short_description: string;
    initials: string;
    accent_color: string;
    is_demo: boolean;
    city_id: number;
    sector_id: number;
    cities: Lookup;
    sectors: Lookup;
};

type DetailRow = ListRow & {
    user_id: string | null;
    story: string;
    instagram: string | null;
    website: string | null;
    contact_email: string | null;
    contact_phone: string | null;
    producer_specialties: { label: string; position: number }[];
    producer_interests: { label: string; position: number }[];
};

function toCapacity(value: string): ProducerCapacity {
    return value === "medium" || value === "large" ? value : "small";
}

function byPosition(a: { position: number }, b: { position: number }): number {
    return a.position - b.position;
}

function mapListRow(row: ListRow): ProducerListItem {
    return {
        id: String(row.id),
        slug: row.slug,
        displayName: row.display_name,
        brand: row.brand,
        city: row.cities?.name ?? "",
        citySlug: row.cities?.slug ?? "",
        sector: row.sectors?.name ?? "",
        sectorSlug: row.sectors?.slug ?? "",
        capacity: toCapacity(row.capacity),
        shortDescription: row.short_description,
        initials: row.initials,
        accentColor: row.accent_color,
        isDemo: row.is_demo,
    };
}

function mapDetailRow(row: DetailRow): ProducerRecord {
    return {
        ...mapListRow(row),
        userId: row.user_id,
        cityId: row.city_id,
        sectorId: row.sector_id,
        story: row.story,
        specialties: [...(row.producer_specialties ?? [])]
            .sort(byPosition)
            .map((item) => item.label),
        interests: [...(row.producer_interests ?? [])]
            .sort(byPosition)
            .map((item) => item.label),
        instagram: row.instagram,
        website: row.website,
        contactEmail: row.contact_email,
        contactPhone: row.contact_phone,
    };
}

/* ------------------------------------------------------------------ */
/* Tek kayıt ve listeler                                               */
/* ------------------------------------------------------------------ */

/**
 * Detay sayfası için üreticiyi şehir, sektör, uzmanlık ve ilgi
 * alanlarıyla birlikte TEK sorguda çeker; Tokyo gecikmesi bir kez ödenir.
 */
export async function getProducerBySlug(
    slug: string
): Promise<ProducerRecord | null> {
    const { data, error } = await getSupabaseServer()
        .from("producers")
        .select(DETAIL_COLUMNS)
        .eq("slug", slug)
        .maybeSingle();

    if (error) {
        console.error("[producers] detay okunamadı:", error.message);
        return null;
    }

    if (!data) {
        return null;
    }

    return mapDetailRow(data as unknown as DetailRow);
}

/**
 * Detay sayfasındaki "Benzer üreticileri keşfet" bölümü:
 * aynı sektör veya aynı şehir.
 *
 * Filtre, ilişkili tablo yerine doğrudan city_id / sector_id üzerinden
 * kurulur; PostgREST'te düz kolonlarla OR güvenilir çalışır.
 */
export async function getRelatedProducers(
    producer: ProducerRecord,
    limit = 3
): Promise<ProducerListItem[]> {
    const { data, error } = await getSupabaseServer()
        .from("producers")
        .select(LIST_COLUMNS)
        .neq("slug", producer.slug)
        .or(`sector_id.eq.${producer.sectorId},city_id.eq.${producer.cityId}`)
        .limit(limit);

    if (error) {
        console.error("[producers] benzer üreticiler okunamadı:", error.message);
        return [];
    }

    return ((data ?? []) as unknown as ListRow[]).map(mapListRow);
}

/** Ana sayfadaki öne çıkan üreticiler (en fazla `limit` kayıt). */
export async function getFeaturedProducers(
    limit = 3
): Promise<ProducerListItem[]> {
    const { data, error } = await getSupabaseServer()
        .from("producers")
        .select(LIST_COLUMNS)
        .order("published_at", { ascending: false })
        .limit(limit);

    if (error) {
        console.error("[producers] öne çıkanlar okunamadı:", error.message);
        return [];
    }

    return ((data ?? []) as unknown as ListRow[]).map(mapListRow);
}

/**
 * Tüm yayımlanmış üreticiler, hikâye ve uzmanlıklarıyla.
 *
 * İki yerde kullanılır:
 *   - /stories sayfası
 *   - Elasticsearch erişilemediğinde yedek arama (40 satır olduğu için
 *     filtreleme ve facet sayımı bellekte yapılır, tek istek yeterli)
 */
export async function getAllProducers(): Promise<ProducerRecord[]> {
    const { data, error } = await getSupabaseServer()
        .from("producers")
        .select(DETAIL_COLUMNS)
        .order("published_at", { ascending: false })
        .limit(500);

    if (error) {
        console.error("[producers] üretici listesi okunamadı:", error.message);
        return [];
    }

    return ((data ?? []) as unknown as DetailRow[]).map(mapDetailRow);
}

/* ------------------------------------------------------------------ */
/* Filtre menüleri                                                     */
/* ------------------------------------------------------------------ */

export type FilterOptions = {
    cities: FilterOption[];
    sectors: FilterOption[];
};

/**
 * Şehir ve sektör listeleri.
 *
 * Bu listeler seed dışında değişmediği için süreç belleğinde kısa süre
 * saklanır; aksi hâlde her tuş vuruşunda Tokyo'ya iki istek giderdi.
 */
const FILTER_CACHE_MS = 5 * 60 * 1000;

const globalForFilters = globalThis as unknown as {
    __hanimeliFilterCache?: { value: FilterOptions; expiresAt: number };
};

export async function getFilterOptions(): Promise<FilterOptions> {
    const cached = globalForFilters.__hanimeliFilterCache;

    if (cached && cached.expiresAt > Date.now()) {
        return cached.value;
    }

    const supabase = getSupabaseServer();

    const [cityResult, sectorResult] = await Promise.all([
        supabase.from("cities").select("name, slug").order("name"),
        supabase.from("sectors").select("name, slug").order("name"),
    ]);

    if (cityResult.error || sectorResult.error) {
        console.error(
            "[producers] filtre listeleri okunamadı:",
            cityResult.error?.message ?? sectorResult.error?.message
        );

        return { cities: [], sectors: [] };
    }

    const value: FilterOptions = {
        cities: (cityResult.data ?? []) as FilterOption[],
        sectors: (sectorResult.data ?? []) as FilterOption[],
    };

    globalForFilters.__hanimeliFilterCache = {
        value,
        expiresAt: Date.now() + FILTER_CACHE_MS,
    };

    return value;
}
