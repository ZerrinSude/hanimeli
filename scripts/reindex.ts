/**
 * Supabase'deki üreticileri Elasticsearch'e yazar.
 *
 *   npm run reindex
 *
 * Adımlar:
 *   1. Aktif kullanım puanlarını tazeler (refresh_producer_scores).
 *   2. Supabase'den yayımlanmış üreticileri şehir/sektör/etiketleriyle
 *      birlikte TEK sorguda okur, puanları ikinci bir sorguyla alır.
 *   3. producers_v2 indeksini siler ve Türkçe analyzer'la yeniden kurar.
 *   4. Belgeleri tek bulk isteğiyle yazar (_id = slug).
 *   5. "producers" alias'ını bu indekse çevirir.
 *
 * Bu script indeksi SİLİP yeniden kurar; alias kısa süre boşta kalır ve
 * arama o anda Supabase yedeğine düşer. Günlük puan güncellemesi için
 * bunu kullanmayın — `npm run refresh-scores` indeksi silmeden yalnızca
 * puan alanlarını günceller.
 *
 * Şema (lib/search/indexes.ts) değiştiğinde bu script'i yeniden
 * çalıştırmak gerekir; analyzer değişiklikleri mevcut indekse uygulanmaz.
 */

import type { estypes } from "@elastic/elasticsearch";

import { supabaseAdmin, describeError } from "./_supabaseAdmin";
import { esAdmin, ES_URL, requireElasticsearch } from "./_esAdmin";
import {
    ACTIVITY_BOOST_FLOOR,
    PRODUCERS_ALIAS,
    PRODUCERS_INDEX,
    producersSettings,
    producersMappings,
    type ProducerDocument,
} from "../lib/search/indexes";
import {
    fetchProducerScores,
    type ScoreMap,
} from "./_producerScores";

/** Supabase'den dönen iç içe satır biçimi. */
type ProducerRow = {
    id: number;
    slug: string;
    display_name: string;
    brand: string;
    capacity: string;
    short_description: string;
    story: string;
    initials: string;
    accent_color: string;
    is_demo: boolean;
    is_published: boolean;
    published_at: string | null;
    cities: { name: string; slug: string } | null;
    sectors: { name: string; slug: string } | null;
    producer_specialties: { label: string; position: number }[];
    producer_interests: { label: string; position: number }[];
};

function fail(message: string): never {
    console.error(`\n✗ ${message}\n`);
    process.exit(1);
}

function byPosition(
    a: { position: number },
    b: { position: number }
): number {
    return a.position - b.position;
}

async function fetchProducers(): Promise<ProducerRow[]> {
    const { data, error } = await supabaseAdmin
        .from("producers")
        .select(
            `
            id, slug, display_name, brand, capacity,
            short_description, story, initials, accent_color,
            is_demo, is_published, published_at,
            cities ( name, slug ),
            sectors ( name, slug ),
            producer_specialties ( label, position ),
            producer_interests ( label, position )
            `
        )
        // ES, sitede herkese görünen kayıtları yansıtır.
        .eq("is_published", true)
        .order("id", { ascending: true })
        .limit(2000);

    if (error) {
        fail(`Supabase'den okunamadı: ${describeError(error)}`);
    }

    return (data ?? []) as unknown as ProducerRow[];
}

function toDocument(row: ProducerRow, scores: ScoreMap): ProducerDocument {
    if (!row.cities || !row.sectors) {
        fail(`"${row.slug}" kaydının şehir veya sektör ilişkisi boş.`);
    }

    // Puan satırı henüz yoksa (hiç hareket olmamış) taban değerle yazılır.
    const score = scores.get(row.id);

    const specialties = [...row.producer_specialties]
        .sort(byPosition)
        .map((item) => item.label);

    const interests = [...row.producer_interests]
        .sort(byPosition)
        .map((item) => item.label);

    return {
        id: String(row.id),
        slug: row.slug,
        display_name: row.display_name,
        brand: row.brand,
        short_description: row.short_description,
        story: row.story,
        specialties,
        interests,
        city: row.cities.name,
        city_slug: row.cities.slug,
        city_text: row.cities.name,
        sector: row.sectors.name,
        sector_slug: row.sectors.slug,
        sector_text: row.sectors.name,
        capacity: row.capacity,
        is_demo: row.is_demo,
        is_published: row.is_published,
        published_at: row.published_at,
        initials: row.initials,
        accent_color: row.accent_color,

        ranking_score: score?.rankingScore ?? 0,
        ranking_boost: score?.rankingBoost ?? ACTIVITY_BOOST_FLOOR,
        is_newcomer: score?.isNewcomer ?? false,
        level: score?.level ?? null,
    };
}

async function recreateIndex(): Promise<void> {
    const exists = await esAdmin.indices.exists({ index: PRODUCERS_INDEX });

    if (exists) {
        await esAdmin.indices.delete({ index: PRODUCERS_INDEX });
    }

    await esAdmin.indices.create({
        index: PRODUCERS_INDEX,
        settings: producersSettings,
        mappings: producersMappings,
    });
}

async function pointAlias(): Promise<void> {
    const actions: estypes.IndicesUpdateAliasesAction[] = [];

    // Alias başka bir indekse bağlıysa önce oradan çıkar.
    // ignore: [404] kullanılmıyor: o durumda istemci hata gövdesini
    // döndürüyor ve anahtarları index adı sanılıyor.
    if (await esAdmin.indices.existsAlias({ name: PRODUCERS_ALIAS })) {
        const existing = await esAdmin.indices.getAlias({
            name: PRODUCERS_ALIAS,
        });

        for (const indexName of Object.keys(existing)) {
            if (indexName !== PRODUCERS_INDEX) {
                actions.push({
                    remove: { index: indexName, alias: PRODUCERS_ALIAS },
                });
            }
        }
    }

    actions.push({ add: { index: PRODUCERS_INDEX, alias: PRODUCERS_ALIAS } });

    await esAdmin.indices.updateAliases({ actions });
}

async function main(): Promise<void> {
    console.log("Elasticsearch yeniden indeksleniyor...\n");

    await requireElasticsearch();
    console.log(`  ✓ Elasticsearch erişilebilir (${ES_URL})`);

    const rows = await fetchProducers();

    if (rows.length === 0) {
        fail(
            "Supabase'de yayımlanmış üretici yok. Önce `npm run seed` çalıştırın."
        );
    }

    console.log(`  ✓ Supabase: ${rows.length} üretici okundu (tek sorgu)`);

    const scores = await fetchProducerScores();
    console.log(
        `  ✓ Aktif kullanım puanları tazelendi (${scores.size} kayıt)`
    );

    const documents = rows.map((row) => toDocument(row, scores));

    await recreateIndex();
    console.log(`  ✓ ${PRODUCERS_INDEX} yeniden oluşturuldu (Türkçe analyzer)`);

    const operations = documents.flatMap((document) => [
        { index: { _index: PRODUCERS_INDEX, _id: document.slug } },
        document,
    ]);

    const result = await esAdmin.bulk({ operations, refresh: true });

    if (result.errors) {
        const firstError = result.items.find((item) => item.index?.error);

        fail(
            "Bulk yazma sırasında hata: " +
                JSON.stringify(firstError?.index?.error ?? {}, null, 2)
        );
    }

    console.log(`  ✓ ${documents.length} belge yazıldı`);

    await pointAlias();
    console.log(`  ✓ "${PRODUCERS_ALIAS}" alias'ı ${PRODUCERS_INDEX}'e bağlandı`);

    const count = await esAdmin.count({ index: PRODUCERS_ALIAS });
    const demoCount = await esAdmin.count({
        index: PRODUCERS_ALIAS,
        query: { term: { is_demo: true } },
    });

    // Seviye dağılımı: rozetlerin indekse gerçekten yazıldığını
    // sunumdan önce tek bakışta doğrulamak için.
    const levelCounts = new Map<string, number>();

    for (const document of documents) {
        const key = document.level ?? "(yok)";
        levelCounts.set(key, (levelCounts.get(key) ?? 0) + 1);
    }

    const levelSummary = [...levelCounts.entries()]
        .map(([level, total]) => `${level}: ${total}`)
        .join(", ");

    console.log(
        [
            "",
            "Tamamlandı.",
            `  ${PRODUCERS_ALIAS} -> ${count.count} belge (${demoCount.count} tanesi demo)`,
            `  Seviyeler -> ${levelSummary}`,
            "",
        ].join("\n")
    );

    await esAdmin.close();
}

main().catch(async (error: unknown) => {
    await esAdmin.close().catch(() => undefined);
    fail(describeError(error));
});
