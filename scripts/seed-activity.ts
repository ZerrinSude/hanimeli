/**
 * Demo üreticiler için örnek aktif kullanım hareketleri üretir.
 *
 *   npm run seed-activity          (geri almak için: npm run clear-demo-activity)
 *
 * NEDEN GEREKLİ: scripts/seed.ts demo üreticileri hesapsız yazar
 * (user_id = null). Hesabı olmayan üretici gerçek hareket üretemez, bu
 * yüzden puanı sıfır kalır ve hiçbirinde rozet görünmez. Bu script
 * rozeti sunumda gösterebilmek için defteri doldurur.
 *
 * KAYITLAR AÇIKÇA DEMO İŞARETLİDİR: activity_points.is_demo = true ve
 * producer_id dolu, user_id null (0008'deki check constraint bunu
 * zorunlu kılar). Gerçek kullanıcı hareketlerine karışmaz, kimsenin
 * kendi puan geçmişinde görünmez ve tek komutla silinir.
 *
 * YENİ ÜRETİCİ BONUSU VERİLMEZ: bonus refresh_producer_scores() içinde
 * `not is_demo` koşuluna bağlıdır, demo kayıtlar onu hiç almaz.
 *
 * DETERMİNİSTİK: üretici id'sinden tohumlanan bir PRNG kullanılır.
 * Silip yeniden çalıştırınca aynı dağılım çıkar.
 */

import { supabaseAdmin, describeError } from "./_supabaseAdmin";
import {
    ACTIVITY_LEVELS,
    LEVEL_THRESHOLDS,
    type ActivityLevel,
} from "../lib/scoring/levels";

/** Yarı ömür 30 gün; compute_activity_score() ile aynı. */
const HALF_LIFE_DAYS = 30;

/** Hareketlerin yayıldığı pencere. */
const WINDOW_DAYS = 30;

/** Günlük kotalar — activity_point_rules ile aynı. */
const DAILY_CAPS = {
    community_post: 3,
    comment_given: 5,
    post_like_received: 10,
    message_reply: 1,
} as const;

const POINTS = {
    profile_published: 20,
    community_post: 5,
    comment_given: 3,
    post_like_received: 1,
    message_reply: 3,
} as const;

/**
 * Seviye dağılımı. Toplamı 1 olmalı.
 * Sıra ACTIVITY_LEVELS ile aynıdır: Tohum, Filiz, Çiçek, Hanımeli.
 */
const DISTRIBUTION: Record<ActivityLevel, number> = {
    Tohum: 0.4,
    Filiz: 0.25,
    Çiçek: 0.2,
    Hanımeli: 0.15,
};

/**
 * Hedef puan aralıkları.
 *
 * Her aralık kendi seviyesinin eşiğinin güvenle üstünde, bir üstünün
 * eşiğinin güvenle altında kalır; böylece üretim sırasındaki küçük
 * sapmalar seviyeyi kaydırmaz.
 */
const TARGET_BANDS: Record<ActivityLevel, [number, number]> = {
    Tohum: [8, 25],
    Filiz: [38, 72],
    Çiçek: [95, 180],
    Hanımeli: [220, 330],
};

type ActivityKind = keyof typeof POINTS;

type LedgerRow = {
    producer_id: number;
    user_id: null;
    actor_id: null;
    kind: ActivityKind;
    points: number;
    source_id: string;
    day: string;
    is_demo: true;
    occurred_at: string;
};

function fail(message: string): never {
    console.error(`\n✗ ${message}\n`);
    process.exit(1);
}

/** Küçük, deterministik PRNG (mulberry32). */
function createRandom(seed: number): () => number {
    let state = seed >>> 0;

    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Bir hareketin `daysAgo` gün sonraki yarılanmış ağırlığı. */
function decayWeight(daysAgo: number): number {
    return Math.pow(0.5, daysAgo / HALF_LIFE_DAYS);
}

/**
 * Hareket zamanı.
 *
 * Saat 12:00 UTC seçildi: Europe/Istanbul (UTC+3) takvim günü her zaman
 * UTC günüyle aynı olsun, gece yarısı kaymasıyla `day` kolonu
 * occurred_at'ten farklı güne düşmesin.
 */
function timestampFor(daysAgo: number): { occurredAt: string; day: string } {
    const date = new Date();
    date.setUTCHours(12, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - daysAgo);

    return {
        occurredAt: date.toISOString(),
        day: date.toISOString().slice(0, 10),
    };
}

/**
 * Gün bütçesini hareketlere böler.
 *
 * Yüksek puanlı türler önce kullanılır; böylece aynı puana çok daha az
 * satırla ulaşılır (beğeniyle doldurmak satır sayısını üçe katlardı).
 * Kotalar aşılmaz.
 */
function allocateDay(
    budget: number,
    random: () => number
): Partial<Record<ActivityKind, number>> {
    const result: Partial<Record<ActivityKind, number>> = {};
    let remaining = budget;

    const posts = Math.min(
        DAILY_CAPS.community_post,
        Math.floor(remaining / POINTS.community_post)
    );

    if (posts > 0) {
        result.community_post = posts;
        remaining -= posts * POINTS.community_post;
    }

    // Ara sıra bir mesaj yanıtı: akış tek tip görünmesin.
    if (remaining >= POINTS.message_reply && random() < 0.5) {
        result.message_reply = DAILY_CAPS.message_reply;
        remaining -= POINTS.message_reply;
    }

    const comments = Math.min(
        DAILY_CAPS.comment_given,
        Math.floor(remaining / POINTS.comment_given)
    );

    if (comments > 0) {
        result.comment_given = comments;
        remaining -= comments * POINTS.comment_given;
    }

    const likes = Math.min(DAILY_CAPS.post_like_received, remaining);

    if (likes > 0) {
        result.post_like_received = likes;
    }

    return result;
}

/** Bir üretici için hedefe yakın bir hareket kümesi üretir. */
function buildRowsForProducer(
    producerId: number,
    target: number
): { rows: LedgerRow[]; score: number } {
    const random = createRandom(producerId * 2654435761);
    const rows: LedgerRow[] = [];
    let score = 0;
    let counter = 0;

    const push = (kind: ActivityKind, daysAgo: number) => {
        const { occurredAt, day } = timestampFor(daysAgo);

        rows.push({
            producer_id: producerId,
            user_id: null,
            actor_id: null,
            kind,
            points: POINTS[kind],
            source_id: `demo-${producerId}-${kind}-${counter++}`,
            day,
            is_demo: true,
            occurred_at: occurredAt,
        });

        score += POINTS[kind] * decayWeight(daysAgo);
    };

    // 1) Profil yayını: her demo üreticide bir kez, pencerenin sonlarında.
    const publishDay =
        WINDOW_DAYS - 5 + Math.floor(random() * 5); // 25–29 gün önce
    push("profile_published", publishDay);

    // 2) Kalan hedefi günlük bütçeye çevir.
    //    Sabit r puan/gün için yarılanmış toplam r * S'e yakınsar.
    const decaySum = Array.from(
        { length: WINDOW_DAYS },
        (_, day) => decayWeight(day)
    ).reduce((total, weight) => total + weight, 0);

    const remainingTarget = Math.max(0, target - score);
    const dailyBudget = remainingTarget / decaySum;

    // 3) Günleri bugünden geriye doldur; hedefe ulaşınca dur.
    for (let daysAgo = 0; daysAgo < WINDOW_DAYS; daysAgo += 1) {
        if (score >= target) {
            break;
        }

        // ±%40 oynama: her gün birebir aynı görünmesin.
        const jitter = 0.6 + random() * 0.8;
        const budget = Math.round(dailyBudget * jitter);

        if (budget <= 0) {
            continue;
        }

        const allocation = allocateDay(budget, random);

        for (const [kind, count] of Object.entries(allocation)) {
            for (let index = 0; index < (count ?? 0); index += 1) {
                push(kind as ActivityKind, daysAgo);
            }
        }
    }

    return { rows, score };
}

/** Üreticiyi sırasına göre bir seviyeye atar. */
function levelForIndex(index: number, total: number): ActivityLevel {
    let cursor = 0;

    for (const level of ACTIVITY_LEVELS) {
        cursor += DISTRIBUTION[level] * total;

        if (index < Math.round(cursor)) {
            return level;
        }
    }

    return "Hanımeli";
}

async function main(): Promise<void> {
    console.log("Demo aktif kullanım hareketleri üretiliyor...\n");

    const { data, error } = await supabaseAdmin
        .from("producers")
        .select("id, slug, is_demo")
        .eq("is_demo", true)
        .eq("is_published", true)
        .order("id", { ascending: true })
        .limit(2000);

    if (error) {
        fail(`Supabase'den okunamadı: ${describeError(error)}`);
    }

    const producers = (data ?? []) as { id: number; slug: string }[];

    if (producers.length === 0) {
        fail(
            "Yayımlanmış demo üretici bulunamadı. Önce `npm run seed` çalıştırın."
        );
    }

    console.log(`  ✓ ${producers.length} demo üretici bulundu`);

    // Önce eski demo hareketleri temizle: script tekrar çalıştırılabilsin.
    const { error: clearError } = await supabaseAdmin
        .from("activity_points")
        .delete()
        .eq("is_demo", true);

    if (clearError) {
        fail(
            `Eski demo hareketler silinemedi: ${describeError(clearError)}`
        );
    }

    console.log("  ✓ Eski demo hareketler temizlendi");

    const allRows: LedgerRow[] = [];
    const planned = new Map<ActivityLevel, number>();

    producers.forEach((producer, index) => {
        const level = levelForIndex(index, producers.length);
        const [low, high] = TARGET_BANDS[level];

        // Hedef, bandın içinde deterministik bir noktada.
        const random = createRandom(producer.id);
        const target = low + random() * (high - low);

        const { rows } = buildRowsForProducer(producer.id, target);

        allRows.push(...rows);
        planned.set(level, (planned.get(level) ?? 0) + 1);
    });

    console.log(
        "  ✓ Planlanan dağılım -> " +
            ACTIVITY_LEVELS.map(
                (level) => `${level}: ${planned.get(level) ?? 0}`
            ).join(", ")
    );

    // Toplu yazma: PostgREST istek boyutunu zorlamamak için parçalı.
    const BATCH = 500;

    for (let start = 0; start < allRows.length; start += BATCH) {
        const batch = allRows.slice(start, start + BATCH);

        const { error: insertError } = await supabaseAdmin
            .from("activity_points")
            .insert(batch);

        if (insertError) {
            fail(
                `Hareketler yazılamadı: ${describeError(insertError)}`
            );
        }
    }

    console.log(`  ✓ ${allRows.length} demo hareket yazıldı`);

    // Anlık görüntüyü tazele: rozetler hemen görünsün.
    const { error: refreshError } = await supabaseAdmin.rpc(
        "refresh_producer_scores"
    );

    if (refreshError) {
        fail(`Puanlar tazelenemedi: ${describeError(refreshError)}`);
    }

    const { data: scoreRows } = await supabaseAdmin
        .from("producer_scores")
        .select("level")
        .eq("is_demo", true);

    const actual = new Map<string, number>();

    for (const row of (scoreRows ?? []) as { level: string }[]) {
        actual.set(row.level, (actual.get(row.level) ?? 0) + 1);
    }

    console.log(
        [
            "",
            "Tamamlandı.",
            "  Gerçekleşen dağılım -> " +
                ACTIVITY_LEVELS.map(
                    (level) =>
                        `${level}: ${actual.get(level) ?? 0}` +
                        ` (≥${LEVEL_THRESHOLDS[level]})`
                ).join(", "),
            "",
            "  Rozetlerin aramada görünmesi için: npm run refresh-scores",
            "",
        ].join("\n")
    );
}

main().catch((error: unknown) => {
    fail(describeError(error));
});
