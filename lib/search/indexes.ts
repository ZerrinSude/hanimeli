/**
 * Elasticsearch index tanımları.
 *
 * Bu dosya yalnızca ayar/şema taşır; ağ çağrısı yapmaz. Bu yüzden hem
 * sunucu kodu (lib/search/*) hem script'ler (scripts/reindex.ts) güvenle
 * import edebilir.
 *
 * Ayarlar istemcinin kendi tipleriyle (estypes) etiketlendi; böylece
 * yanlış bir analyzer/filtre adı veya alan tipi derleme sırasında
 * yakalanır, çalışma anında Elasticsearch hatası olarak değil.
 */

import type { estypes } from "@elastic/elasticsearch";

/** Sorguların ve uygulamanın kullandığı ad. */
export const PRODUCERS_ALIAS = "producers";

/** Gerçek index. Şema değişince v2 açılıp alias çevrilebilir. */
export const PRODUCERS_INDEX = "producers_v1";

/**
 * Türkçe metin analizi.
 *
 * Filtre zincirinin çözdüğü sorunlar:
 *   apostrophe    "Ayşe'nin" -> "Ayşe"
 *   tr_lowercase  İ/ı dönüşümü. Standart lowercase "İSTANBUL"u "i̇stanbul"
 *                 yapıp eşleşmeyi bozar; language: turkish bunu düzeltir.
 *   tr_stop       "ve", "ile", "için" gibi kelimeleri atar.
 *   tr_stemmer    Ekleri yüzeysel olarak atar:
 *                 "üreticiler", "üreticilerin" -> ortak köke yakınsar.
 *   fold_keep     Türkçe karakterleri ASCII'ye katlar, böylece "uretici"
 *                 yazan da "üretici"yi bulur. preserve_original sayesinde
 *                 doğru yazımın skoru daha yüksek kalır.
 *
 * tr_keyword normalizer: URL'den gelen filtre değerlerini (?city=Kütahya
 * veya ?city=kutahya) aynı değere indirger.
 */
export const producersSettings: estypes.IndicesIndexSettings = {
    // Tek node: replica 0 olmalı, yoksa kümenin sağlığı yellow kalır.
    number_of_shards: 1,
    number_of_replicas: 0,

    analysis: {
        filter: {
            tr_lowercase: {
                type: "lowercase",
                language: "turkish",
            },
            tr_stop: {
                type: "stop",
                stopwords: "_turkish_",
            },
            tr_stemmer: {
                type: "stemmer",
                language: "turkish",
            },
            fold_keep: {
                type: "asciifolding",
                preserve_original: true,
            },
        },

        normalizer: {
            tr_keyword: {
                type: "custom",
                filter: ["lowercase", "asciifolding"],
            },
        },

        analyzer: {
            tr_text: {
                type: "custom",
                tokenizer: "standard",
                filter: [
                    "apostrophe",
                    "tr_lowercase",
                    "tr_stop",
                    "tr_stemmer",
                    "fold_keep",
                ],
            },
        },
    },
};

/**
 * Alan tipleri.
 *
 * Kural: yazıyla aranan alan `text`, filtrelenen/sayılan alan `keyword`.
 * Şehir ve sektör üç alan hâlinde tutulur:
 *   city       keyword  -> facet (aggregation) ve ekranda gösterim ("Kütahya")
 *   city_slug  keyword  -> URL filtresi ("kutahya"), normalizer ile toleranslı
 *   city_text  text     -> serbest aramada da bulunabilmesi için
 */
export const producersMappings: estypes.MappingTypeMapping = {
    dynamic: "strict",

    properties: {
        id: { type: "keyword" },
        slug: { type: "keyword" },

        display_name: {
            type: "text",
            analyzer: "tr_text",
            fields: { keyword: { type: "keyword" } },
        },
        brand: {
            type: "text",
            analyzer: "tr_text",
            fields: { keyword: { type: "keyword" } },
        },

        short_description: { type: "text", analyzer: "tr_text" },
        story: { type: "text", analyzer: "tr_text" },
        specialties: { type: "text", analyzer: "tr_text" },
        interests: { type: "text", analyzer: "tr_text" },

        city: { type: "keyword" },
        city_slug: { type: "keyword", normalizer: "tr_keyword" },
        city_text: { type: "text", analyzer: "tr_text" },

        sector: { type: "keyword" },
        sector_slug: { type: "keyword", normalizer: "tr_keyword" },
        sector_text: { type: "text", analyzer: "tr_text" },

        capacity: { type: "keyword", normalizer: "tr_keyword" },

        is_demo: { type: "boolean" },
        is_published: { type: "boolean" },
        published_at: { type: "date" },

        // Yalnızca ekranda göstermek için taşınır; aranmaz, filtrelenmez.
        initials: { type: "keyword", index: false },
        accent_color: { type: "keyword", index: false },
    },
};

/**
 * Serbest metin aramasında kullanılan alanlar ve ağırlıkları.
 * İsim ve marka en ağır; hikâye metni en hafif.
 */
export const PRODUCER_SEARCH_FIELDS = [
    "display_name^3",
    "brand^3",
    "specialties^2",
    "sector_text^2",
    "city_text^2",
    "short_description",
    "story",
    "interests",
];

/** Elasticsearch'te saklanan üretici belgesi. */
export type ProducerDocument = {
    id: string;
    slug: string;
    display_name: string;
    brand: string;
    short_description: string;
    story: string;
    specialties: string[];
    interests: string[];
    city: string;
    city_slug: string;
    city_text: string;
    sector: string;
    sector_slug: string;
    sector_text: string;
    capacity: string;
    is_demo: boolean;
    is_published: boolean;
    published_at: string | null;
    initials: string;
    accent_color: string;
};
