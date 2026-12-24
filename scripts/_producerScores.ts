/**
 * Script'ler için aktif kullanım puanı okuma.
 *
 * reindex ve refresh-scores aynı veriyi aynı biçimde okusun diye tek
 * yerde durur; ikisi ayrışırsa tam indeksleme ile günlük güncelleme
 * farklı sonuç üretirdi.
 *
 * producer_scores'u service_role ile okur (RLS'i baypas eder); bu tablo
 * anon'a kapalıdır, sayısal puan yalnızca burada görünür.
 */

import { supabaseAdmin, describeError } from "./_supabaseAdmin";
import { ACTIVITY_BOOST_FLOOR } from "../lib/search/indexes";

export type ProducerScore = {
    rankingScore: number;
    rankingBoost: number;
    isNewcomer: boolean;
    level: string | null;
};

/** producers.id -> puan. */
export type ScoreMap = Map<number, ProducerScore>;

type ScoreRow = {
    producer_id: number;
    level: string | null;
    is_newcomer: boolean | null;
    ranking_boost: number | string | null;
};

function toNumber(value: number | string | null): number {
    if (typeof value === "number") return value;
    if (typeof value === "string") {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
}

/**
 * Puanları tazeler ve okur.
 *
 * `refresh` false verilirse mevcut anlık görüntü olduğu gibi okunur;
 * tazeleme gecelik pg_cron işine bırakılmış olur.
 */
export async function fetchProducerScores(
    refresh = true
): Promise<ScoreMap> {
    if (refresh) {
        const { error } = await supabaseAdmin.rpc(
            "refresh_producer_scores"
        );

        if (error) {
            throw new Error(
                `Puanlar tazelenemedi: ${describeError(error)}`
            );
        }
    }

    const { data, error } = await supabaseAdmin
        .from("producer_scores")
        .select("producer_id, level, is_newcomer, ranking_boost")
        .limit(2000);

    if (error) {
        throw new Error(
            `Puanlar okunamadı: ${describeError(error)}`
        );
    }

    const scores: ScoreMap = new Map();

    for (const row of (data ?? []) as ScoreRow[]) {
        const boost = toNumber(row.ranking_boost);

        scores.set(row.producer_id, {
            rankingScore: boost,

            // rank_feature sıfır veya eksi kabul etmez; puanı olmayan
            // üreticide bile alanın var olması için taban değer yazılır.
            // Doygunluk eğrisinde etkisi fiilen sıfırdır.
            rankingBoost: Math.max(boost, ACTIVITY_BOOST_FLOOR),

            isNewcomer: row.is_newcomer ?? false,
            level: row.level,
        });
    }

    return scores;
}
