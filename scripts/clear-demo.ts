/**
 * Demo (kurgusal) kayıtları hem Supabase'den hem Elasticsearch'ten siler.
 *
 *   npm run clear-demo
 *
 * Elasticsearch kısmı isteğe bağlı çalışır: paket kurulmamışsa, ortam
 * değişkenleri boşsa veya sunucuya erişilemiyorsa adım atlanır ve
 * script hata vermeden tamamlanır.
 */

import { Client } from "@elastic/elasticsearch";

import { supabaseAdmin, describeError } from "./_supabaseAdmin";
import { PRODUCERS_ALIAS as ES_INDEX_ALIAS } from "../lib/search/indexes";

async function clearSupabase(): Promise<void> {
    const { count, error: countError } = await supabaseAdmin
        .from("producers")
        .select("*", { count: "exact", head: true })
        .eq("is_demo", true);

    if (countError) {
        console.error(`✗ Demo kayıtlar sayılamadı: ${describeError(countError)}`);
        process.exit(1);
    }

    if (!count) {
        console.log("  • Supabase: silinecek demo kaydı yok.");
        return;
    }

    // producer_specialties / producer_interests cascade ile birlikte silinir.
    const { error: deleteError } = await supabaseAdmin
        .from("producers")
        .delete()
        .eq("is_demo", true);

    if (deleteError) {
        console.error(`✗ Demo kayıtlar silinemedi: ${describeError(deleteError)}`);
        process.exit(1);
    }

    console.log(`  ✓ Supabase: ${count} demo üretici silindi (alt tablolar dahil).`);
}

/**
 * Elasticsearch'teki demo belgeleri siler.
 *
 * Burada _esAdmin.ts kullanılmıyor: o modül ortam değişkeni eksikse
 * süreci sonlandırıyor; bu script ise ES yoksa sessizce atlamalı.
 */
async function clearElasticsearch(): Promise<void> {
    const node = process.env.ELASTIC_URL;
    const password = process.env.ELASTIC_PASSWORD;

    if (!node || !password) {
        console.log(
            "  • Elasticsearch: ELASTIC_URL / ELASTIC_PASSWORD tanımlı değil, atlandı."
        );
        return;
    }

    const client = new Client({
        node,
        auth: {
            username: process.env.ELASTIC_USERNAME ?? "elastic",
            password,
        },
        requestTimeout: 5000,
        maxRetries: 1,
    });

    try {
        const exists = await client.indices.exists({ index: ES_INDEX_ALIAS });

        if (!exists) {
            console.log(`  • Elasticsearch: "${ES_INDEX_ALIAS}" indeksi yok, atlandı.`);
            return;
        }

        const result = await client.deleteByQuery({
            index: ES_INDEX_ALIAS,
            refresh: true,
            query: { term: { is_demo: true } },
        });

        console.log(`  ✓ Elasticsearch: ${result.deleted ?? 0} belge silindi.`);
    } catch (error: unknown) {
        console.log(
            `  • Elasticsearch'e erişilemedi, atlandı: ${describeError(error)}`
        );
    } finally {
        await client.close().catch(() => undefined);
    }
}

async function main(): Promise<void> {
    console.log("Demo kayıtlar temizleniyor...\n");

    await clearSupabase();
    await clearElasticsearch();

    console.log("\nTamamlandı.\n");
}

main().catch((error: unknown) => {
    console.error(`\n✗ ${describeError(error)}\n`);
    process.exit(1);
});
