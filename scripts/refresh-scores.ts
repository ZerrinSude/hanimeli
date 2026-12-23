/**
 * Elasticsearch'teki aktif kullanım puanlarını günceller.
 *
 *   npm run refresh-scores
 *
 * reindex'ten farkı: indeksi SİLMEZ. Yalnızca mevcut belgelerin puan
 * alanlarını (ranking_score, ranking_boost, is_newcomer, level) kısmi
 * güncellemeyle (_bulk update) yazar. Alias hiç boşta kalmaz, arama
 * kesintiye uğramaz; saniyeler sürer.
 *
 * Günlük kullanım için olan budur. Şema (lib/search/indexes.ts)
 * değiştiğinde veya yeni üretici yayına girdiğinde `npm run reindex`
 * gerekir — bu script yalnızca indekste ZATEN BULUNAN belgeleri günceller.
 *
 * Supabase tarafındaki anlık görüntü (producer_scores) her çalıştırmada
 * refresh_producer_scores() ile tazelenir; pg_cron gece aynı işi yapar,
 * bu script onu beklemeden elle tetiklemiş olur.
 */

import { supabaseAdmin, describeError } from "./_supabaseAdmin";
import { esAdmin, ES_URL, requireElasticsearch } from "./_esAdmin";
import { PRODUCERS_ALIAS } from "../lib/search/indexes";
import { fetchProducerScores } from "./_producerScores";

function fail(message: string): never {
    console.error(`\n✗ ${message}\n`);
    process.exit(1);
}

type SlugRow = {
    id: number;
    slug: string;
};

/** Belge kimliği slug olduğu için id -> slug eşlemesi gerekir. */
async function fetchSlugs(): Promise<SlugRow[]> {
    const { data, error } = await supabaseAdmin
        .from("producers")
        .select("id, slug")
        .eq("is_published", true)
        .limit(2000);

    if (error) {
        fail(`Supabase'den okunamadı: ${describeError(error)}`);
    }

    return (data ?? []) as SlugRow[];
}

async function main(): Promise<void> {
    console.log("Aktif kullanım puanları güncelleniyor...\n");

    await requireElasticsearch();
    console.log(`  ✓ Elasticsearch erişilebilir (${ES_URL})`);

    const scores = await fetchProducerScores();
    console.log(`  ✓ Supabase: ${scores.size} puan kaydı tazelendi`);

    const slugs = await fetchSlugs();

    if (slugs.length === 0) {
        fail(
            "Supabase'de yayımlanmış üretici yok. Önce `npm run seed` çalıştırın."
        );
    }

    const operations = slugs.flatMap((row) => {
        const score = scores.get(row.id);

        if (!score) {
            return [];
        }

        return [
            { update: { _index: PRODUCERS_ALIAS, _id: row.slug } },
            {
                doc: {
                    ranking_score: score.rankingScore,
                    ranking_boost: score.rankingBoost,
                    is_newcomer: score.isNewcomer,
                    level: score.level,
                },
            },
        ];
    });

    if (operations.length === 0) {
        fail(
            "Güncellenecek puan kaydı bulunamadı. Önce `npm run seed-activity` " +
                "veya gerçek hareketlerin oluşmasını bekleyin."
        );
    }

    const result = await esAdmin.bulk({ operations, refresh: true });

    // 404: belge indekste yok. Hata değil, bilgi: o üretici yayına yeni
    // girmiş demektir ve tam indeksleme gerekir.
    let updated = 0;
    const missing: string[] = [];

    for (const item of result.items) {
        const status = item.update?.status ?? 0;

        if (status === 404) {
            missing.push(String(item.update?._id ?? "?"));
        } else if (item.update?.error) {
            fail(
                "Bulk güncellemede hata: " +
                    JSON.stringify(item.update.error, null, 2)
            );
        } else {
            updated += 1;
        }
    }

    console.log(`  ✓ ${updated} belge güncellendi`);

    if (missing.length > 0) {
        console.log(
            `  ! ${missing.length} belge indekste yok: ` +
                `${missing.slice(0, 5).join(", ")}` +
                `${missing.length > 5 ? ", ..." : ""}`
        );
        console.log("    Bunlar için `npm run reindex` çalıştırın.");
    }

    // Seviye dağılımı: rozetlerin gerçekten yazıldığını doğrulamak için.
    const levelCounts = new Map<string, number>();

    for (const row of slugs) {
        const key = scores.get(row.id)?.level ?? "(yok)";
        levelCounts.set(key, (levelCounts.get(key) ?? 0) + 1);
    }

    console.log(
        [
            "",
            "Tamamlandı.",
            "  Seviyeler -> " +
                [...levelCounts.entries()]
                    .map(([level, total]) => `${level}: ${total}`)
                    .join(", "),
            "",
        ].join("\n")
    );

    await esAdmin.close();
}

main().catch(async (error: unknown) => {
    await esAdmin.close().catch(() => undefined);
    fail(describeError(error));
});
