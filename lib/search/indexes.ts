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

/**
 * Gerçek index.
 *
 * v2: aktif kullanım alanları eklendi (activity_score, ranking_boost,
 * level, is_newcomer). Mapping "dynamic: strict" olduğu için bu alanlar
 * şemaya yazılmadan belgeye konamaz; v1 ile aynı indekse yazmak
 * mümkün olmadığından sürüm yükseltildi.
 */
export const PRODUCERS_INDEX = "producers_v2";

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

        /**
         * Aktif kullanım.
         *
         * İki alan AYNI sayıyı taşır, çünkü Elasticsearch ikisini birden
         * yapamıyor:
         *   ranking_score  float        -> SIRALANABİLİR (arama yokken)
         *   ranking_boost  rank_feature -> SKORLAMADA kullanılır
         *
         * rank_feature alanları sort edilemez; float alanlar da
         * rank_feature sorgusuna giremez. Değer, producer_scores
         * tablosundaki ranking_boost'tur (yarılanmış puan + yeni üretici
         * bonusu).
         *
         * rank_feature yalnızca skoru ARTIRIR, hiç azaltmaz; bu yüzden
         * puanı düşük üreticiler cezalandırılmaz (field_value_factor ile
         * çarpım yapsaydık 1'in altına düşebilirdi).
         */
        ranking_score: { type: "float" },
        ranking_boost: { type: "rank_feature" },

        is_newcomer: { type: "boolean" },

        // Yalnızca ekranda göstermek için taşınır; aranmaz, filtrelenmez.
        level: { type: "keyword", index: false },
        initials: { type: "keyword", index: false },
        accent_color: { type: "keyword", index: false },
    },
};

/**
 * Aktif kullanımın sıralamaya etkisi.
 *
 * pivot: bu puanda etkinin yarısına ulaşılır (doygunluk eğrisi).
 * boost : üst sınır çarpanı. Alaka baskın kalsın diye bilerek küçük;
 *         0.3 ile en yüksek puanlı üretici bile alakasız bir sonucu
 *         alakalının önüne geçiremez.
 */
export const ACTIVITY_BOOST_PIVOT = 200;
export const ACTIVITY_BOOST = 0.3;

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

    /**
     * rank_feature pozitif değer ister; sıfır veya eksi kabul etmez.
     * Bu yüzden puanı olmayan üreticilerde bile küçük bir taban değer
     * (ACTIVITY_BOOST_FLOOR) yazılır — etkisi fiilen sıfırdır ama alan
     * her belgede bulunur, böylece null/eksik alan uç durumları oluşmaz.
     */
    ranking_score: number;
    ranking_boost: number;
    is_newcomer: boolean;
    level: string | null;
};

/** rank_feature sıfır kabul etmediği için kullanılan taban değer. */
export const ACTIVITY_BOOST_FLOOR = 0.01;
