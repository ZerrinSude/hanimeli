import "server-only";

/**
 * Üretici araması.
 *
 * Birincil motor Elasticsearch. Erişilemezse (Docker kapalı, container
 * ayakta değil, şifre uyuşmuyor) aynı sonuç şekli Supabase üzerinden
 * üretilir; sayfa hiçbir durumda hata vermez. Hangi motorun kullanıldığı
 * yalnızca sunucu log'una yazılır, arayüzde görünmez.
 */

import type { estypes } from "@elastic/elasticsearch";

import { getSearchClient } from "./client";
import {
    ACTIVITY_BOOST,
    ACTIVITY_BOOST_PIVOT,
    PRODUCERS_ALIAS,
    PRODUCER_SEARCH_FIELDS,
    type ProducerDocument,
} from "./indexes";
import {
    getAllProducers,
    type ProducerHighlights,
    type ProducerListItem,
} from "@/lib/repositories/producers";
import { isActivityLevel } from "@/lib/scoring/levels";

export const PAGE_SIZE = 12;

export type ProducerSearchParams = {
    /** Serbest metin. Boş olabilir. */
    query: string;
    /** Şehir slug'ı ("kutahya") veya boş. */
    city: string;
    /** Sektör slug'ı ("seramik") veya boş. */
    sector: string;
    /** "small" | "medium" | "large" veya boş. */
    capacity: string;
    /** 1'den başlar. */
    page: number;
};

/** slug -> kaç sonuç. */
export type FacetMap = Record<string, number>;

export type ProducerSearchResult = {
    engine: "elasticsearch" | "supabase";
    items: ProducerListItem[];
    total: number;
    page: number;
    pageCount: number;
    facets: {
        cities: FacetMap;
        sectors: FacetMap;
        capacities: FacetMap;
    };
};

const HIGHLIGHT_OPEN = "<<<";
const HIGHLIGHT_CLOSE = ">>>";

/** Hangi facet'in kendi filtresi hariç tutulacak. */
type ExcludedFacet = "city" | "sector" | "capacity" | null;

/* ------------------------------------------------------------------ */
/* Elasticsearch sorgusu                                               */
/* ------------------------------------------------------------------ */

/**
 * Sorguyu kurar.
 *
 * `exclude` verilince o filtre uygulanmaz. Facet sayımlarında bu gerekli:
 * "Şehir" menüsündeki sayılar, seçili şehir filtresi uygulanmadan
 * hesaplanmalı; aksi hâlde bir şehir seçildiği anda menüde tek şehir
 * kalırdı.
 */
function buildQuery(
    params: ProducerSearchParams,
    exclude: ExcludedFacet
): estypes.QueryDslQueryContainer {
    const term = params.query.trim();

    const must: estypes.QueryDslQueryContainer[] = term
        ? [
              {
                  multi_match: {
                      query: term,
                      type: "best_fields",
                      fuzziness: "AUTO",
                      fields: PRODUCER_SEARCH_FIELDS,
                  },
              },
          ]
        : [{ match_all: {} }];

    // Yayımlanmamış kayıt sızmasın: filtre merkezî olarak burada.
    const filter: estypes.QueryDslQueryContainer[] = [
        { term: { is_published: true } },
    ];

    if (params.city && exclude !== "city") {
        filter.push({ term: { city_slug: params.city } });
    }

    if (params.sector && exclude !== "sector") {
        filter.push({ term: { sector_slug: params.sector } });
    }

    if (params.capacity && exclude !== "capacity") {
        filter.push({ term: { capacity: params.capacity } });
    }

    return { bool: { must, filter } };
}

/**
 * Aktif kullanım etkisini ekler.
 *
 * buildQuery BİLEREK dokunulmadan bırakıldı: aynı fonksiyon facet
 * aggregation'larında `filter` olarak yeniden kullanılıyor ve orada
 * skorlamanın hiçbir işi yok. Bu sarmalayıcı yalnızca asıl arama
 * sorgusuna uygulanır.
 *
 * `should`, yanında `must` bulunduğu için EŞLEŞMEYİ DEĞİŞTİRMEZ
 * (minimum_should_match 0 kalır); sadece eşleşen belgelerin skoruna
 * eklenir. rank_feature skoru azaltamadığı için puansız üreticiler
 * geri plana atılmaz, yüksek puanlılar bir tık öne çıkar.
 */
function withActivityBoost(
    base: estypes.QueryDslQueryContainer
): estypes.QueryDslQueryContainer {
    return {
        bool: {
            must: [base],
            should: [
                {
                    rank_feature: {
                        field: "ranking_boost",
                        saturation: { pivot: ACTIVITY_BOOST_PIVOT },
                        boost: ACTIVITY_BOOST,
                    },
                },
            ],
        },
    };
}

/**
 * Bir facet için sayım agg'ı.
 *
 * `global` agg tüm indekse döner (sorgu ve filtreleri sıfırlar); bu
 * yüzden içinde `filter` ile aynı koşullar yeniden uygulanır — sadece
 * o facet'in kendi filtresi hariç.
 */
function buildFacetAgg(
    params: ProducerSearchParams,
    facet: Exclude<ExcludedFacet, null>,
    field: string,
    size: number
): estypes.AggregationsAggregationContainer {
    return {
        global: {},
        aggs: {
            scoped: {
                filter: buildQuery(params, facet),
                aggs: {
                    values: { terms: { field, size } },
                },
            },
        },
    };
}

function readFacet(
    aggregations: Record<string, estypes.AggregationsAggregate> | undefined,
    key: string
): FacetMap {
    const result: FacetMap = {};

    const scoped = (
        aggregations?.[key] as
            | {
                  scoped?: {
                      values?: { buckets?: { key: string; doc_count: number }[] };
                  };
              }
            | undefined
    )?.scoped;

    for (const bucket of scoped?.values?.buckets ?? []) {
        result[String(bucket.key)] = bucket.doc_count;
    }

    return result;
}

function readHighlights(
    highlight: Record<string, string[]> | undefined
): ProducerHighlights | undefined {
    if (!highlight) {
        return undefined;
    }

    const result: ProducerHighlights = {};

    if (highlight.display_name?.[0]) result.displayName = highlight.display_name[0];
    if (highlight.brand?.[0]) result.brand = highlight.brand[0];
    if (highlight.short_description?.[0]) {
        result.shortDescription = highlight.short_description[0];
    }
    if (highlight.story?.[0]) result.story = highlight.story[0];
    if (highlight.specialties?.length) result.specialties = highlight.specialties;

    return Object.keys(result).length > 0 ? result : undefined;
}

function documentToListItem(
    document: ProducerDocument,
    highlight: Record<string, string[]> | undefined
): ProducerListItem {
    return {
        id: document.id,
        slug: document.slug,
        displayName: document.display_name,
        brand: document.brand,
        city: document.city,
        citySlug: document.city_slug,
        sector: document.sector,
        sectorSlug: document.sector_slug,
        capacity:
            document.capacity === "medium" || document.capacity === "large"
                ? document.capacity
                : "small",
        shortDescription: document.short_description,
        initials: document.initials,
        accentColor: document.accent_color,
        isDemo: document.is_demo,
        highlights: readHighlights(highlight),

        // Eski (v1) belgelerde bu alanlar yok; tanınmazsa rozet çizilmez.
        level: isActivityLevel(document.level)
            ? document.level
            : undefined,
        isNewcomer: document.is_newcomer ?? undefined,
    };
}

async function searchWithElasticsearch(
    params: ProducerSearchParams
): Promise<ProducerSearchResult | null> {
    const client = getSearchClient();

    if (!client) {
        return null;
    }

    const hasQuery = params.query.trim().length > 0;

    const response = await client.search<ProducerDocument>({
        index: PRODUCERS_ALIAS,
        from: (params.page - 1) * PAGE_SIZE,
        size: PAGE_SIZE,
        track_total_hits: true,
        query: withActivityBoost(buildQuery(params, null)),

        // Arama yoksa alaka diye bir şey yok: önce aktif kullanım, sonra
        // yayın tarihi. ranking_boost (rank_feature) sort edilemediği
        // için aynı değeri taşıyan ranking_score kullanılır.
        sort: hasQuery
            ? undefined
            : [
                  { ranking_score: { order: "desc" } },
                  { published_at: { order: "desc" } },
                  { slug: { order: "asc" } },
              ],

        highlight: hasQuery
            ? {
                  pre_tags: [HIGHLIGHT_OPEN],
                  post_tags: [HIGHLIGHT_CLOSE],
                  fields: {
                      display_name: {},
                      brand: {},
                      short_description: {
                          fragment_size: 200,
                          number_of_fragments: 1,
                      },
                      story: { fragment_size: 200, number_of_fragments: 1 },
                      specialties: { number_of_fragments: 0 },
                  },
              }
            : undefined,

        aggs: {
            facet_city: buildFacetAgg(params, "city", "city_slug", 100),
            facet_sector: buildFacetAgg(params, "sector", "sector_slug", 100),
            facet_capacity: buildFacetAgg(params, "capacity", "capacity", 10),
        },
    });

    const total =
        typeof response.hits.total === "number"
            ? response.hits.total
            : (response.hits.total?.value ?? 0);

    const items = response.hits.hits
        .map((hit) =>
            hit._source
                ? documentToListItem(
                      hit._source,
                      hit.highlight as Record<string, string[]> | undefined
                  )
                : null
        )
        .filter((item): item is ProducerListItem => item !== null);

    return {
        engine: "elasticsearch",
        items,
        total,
        page: params.page,
        pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
        facets: {
            cities: readFacet(response.aggregations, "facet_city"),
            sectors: readFacet(response.aggregations, "facet_sector"),
            capacities: readFacet(response.aggregations, "facet_capacity"),
        },
    };
}

/* ------------------------------------------------------------------ */
/* Yedek yol: Supabase                                                 */
/* ------------------------------------------------------------------ */

/** Türkçe karakterleri sadeleştirip karşılaştırmaya hazırlar. */
function normalize(value: string): string {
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

/**
 * Elasticsearch yoksa kullanılan arama.
 *
 * 40 kayıt tek istekte çekilir, filtreleme ve facet sayımı bellekte
 * yapılır. Böylece facet davranışı (bir filtrenin kendi sayımını
 * etkilememesi) ES yolundakiyle birebir aynı kalır.
 */
async function searchWithSupabase(
    params: ProducerSearchParams
): Promise<ProducerSearchResult> {
    const all = await getAllProducers();
    const needle = normalize(params.query);

    const matchesQuery = (producer: (typeof all)[number]): boolean => {
        if (!needle) {
            return true;
        }

        const haystack = normalize(
            [
                producer.displayName,
                producer.brand,
                producer.city,
                producer.sector,
                producer.shortDescription,
                producer.story,
                ...producer.specialties,
                ...producer.interests,
            ].join(" ")
        );

        // Kelime kelime: "kutahya seramik" gibi aramalar da çalışsın.
        return needle
            .split(" ")
            .every((word) => haystack.includes(word));
    };

    const matching = all.filter(matchesQuery);

    const applyFilters = (
        producers: typeof matching,
        exclude: ExcludedFacet
    ): typeof matching =>
        producers.filter(
            (producer) =>
                (!params.city ||
                    exclude === "city" ||
                    producer.citySlug === params.city) &&
                (!params.sector ||
                    exclude === "sector" ||
                    producer.sectorSlug === params.sector) &&
                (!params.capacity ||
                    exclude === "capacity" ||
                    producer.capacity === params.capacity)
        );

    const countBy = (
        exclude: Exclude<ExcludedFacet, null>,
        pick: (producer: (typeof matching)[number]) => string
    ): FacetMap => {
        const counts: FacetMap = {};

        for (const producer of applyFilters(matching, exclude)) {
            const key = pick(producer);
            counts[key] = (counts[key] ?? 0) + 1;
        }

        return counts;
    };

    const filtered = applyFilters(matching, null);
    const start = (params.page - 1) * PAGE_SIZE;

    return {
        engine: "supabase",
        items: filtered.slice(start, start + PAGE_SIZE),
        total: filtered.length,
        page: params.page,
        pageCount: Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)),
        facets: {
            cities: countBy("city", (producer) => producer.citySlug),
            sectors: countBy("sector", (producer) => producer.sectorSlug),
            capacities: countBy("capacity", (producer) => producer.capacity),
        },
    };
}

/* ------------------------------------------------------------------ */
/* Genel giriş noktası                                                 */
/* ------------------------------------------------------------------ */

export async function searchProducers(
    params: ProducerSearchParams
): Promise<ProducerSearchResult> {
    try {
        const result = await searchWithElasticsearch(params);

        if (result) {
            console.log(
                `[search] motor=elasticsearch sonuc=${result.total} ` +
                    `q="${params.query}" sayfa=${params.page}`
            );

            return result;
        }

        console.log(
            "[search] motor=supabase (yedek) sebep=ES ortam degiskenleri yok"
        );
    } catch (error: unknown) {
        const reason =
            error instanceof Error ? error.message : String(error);

        console.log(`[search] motor=supabase (yedek) sebep=${reason}`);
    }

    const fallback = await searchWithSupabase(params);

    console.log(
        `[search] motor=supabase sonuc=${fallback.total} ` +
            `q="${params.query}" sayfa=${fallback.page}`
    );

    return fallback;
}
