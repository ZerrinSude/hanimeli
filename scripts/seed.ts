/**
 * Demo üretici verisini Supabase'e yazar.
 *
 *   npm run seed
 *
 * Tekrar çalıştırılabilir: her çalıştırmada is_demo = true kayıtları
 * silip yeniden ekler. Lookup tabloları upsert edildiği için çoğalmaz.
 *
 * Supabase projesi Tokyo bölgesinde olduğu için her istek ~250 ms sürüyor;
 * bu yüzden kayıtlar tek tek değil toplu (batch) yazılır. Tamamı 6 istek.
 */

import { supabaseAdmin, describeError } from "./_supabaseAdmin";
import {
    CITIES,
    SECTORS,
    DEMO_PRODUCERS,
    DEMO_PHONE,
    type DemoCapacity,
} from "./data/demoProducers";

/** Beklenen ölçek dağılımı; veri dosyası değişirse erken uyarı verir. */
const EXPECTED_CAPACITY: Record<DemoCapacity, number> = {
    small: 20,
    medium: 14,
    large: 6,
};

function fail(message: string): never {
    console.error(`\n✗ ${message}\n`);
    process.exit(1);
}

/** Veri dosyasının kendi içinde tutarlı olduğunu yazmadan önce doğrular. */
function validateData(): void {
    const cityNames = new Set(CITIES.map((city) => city.name));
    const sectorNames = new Set(SECTORS.map((sector) => sector.name));
    const slugs = new Set<string>();

    const capacityCounts: Record<string, number> = {
        small: 0,
        medium: 0,
        large: 0,
    };

    for (const producer of DEMO_PRODUCERS) {
        if (!cityNames.has(producer.city)) {
            fail(`"${producer.slug}" kaydındaki şehir CITIES listesinde yok: ${producer.city}`);
        }

        if (!sectorNames.has(producer.sector)) {
            fail(`"${producer.slug}" kaydındaki sektör SECTORS listesinde yok: ${producer.sector}`);
        }

        if (slugs.has(producer.slug)) {
            fail(`Yinelenen slug: ${producer.slug}`);
        }

        if (!producer.slug.endsWith("-demo")) {
            fail(`Slug "-demo" ile bitmeli: ${producer.slug}`);
        }

        if (!producer.contactEmail.endsWith("@example.com")) {
            fail(`E-posta @example.com olmalı: ${producer.slug}`);
        }

        slugs.add(producer.slug);
        capacityCounts[producer.capacity] += 1;
    }

    for (const [capacity, expected] of Object.entries(EXPECTED_CAPACITY)) {
        if (capacityCounts[capacity] !== expected) {
            fail(
                `Ölçek dağılımı beklenenden farklı: ${capacity} = ` +
                    `${capacityCounts[capacity]}, beklenen ${expected}`
            );
        }
    }
}

/** Lookup tablosunu toplu upsert eder ve ad -> id eşlemesi döndürür. */
async function upsertLookup(
    table: "cities" | "sectors",
    rows: { name: string; slug: string }[]
): Promise<Map<string, number>> {
    const { data, error } = await supabaseAdmin
        .from(table)
        .upsert(rows, { onConflict: "slug" })
        .select("id, name");

    if (error) {
        fail(`${table} yazılamadı: ${describeError(error)}`);
    }

    const map = new Map<string, number>();

    for (const row of data ?? []) {
        map.set(row.name as string, row.id as number);
    }

    if (map.size !== rows.length) {
        fail(`${table}: ${rows.length} satır beklenirken ${map.size} satır döndü.`);
    }

    return map;
}

async function main(): Promise<void> {
    console.log("Demo verisi yazılıyor...\n");

    validateData();
    console.log(`  ✓ Veri doğrulandı (${DEMO_PRODUCERS.length} üretici)`);

    // 1-2) Lookup tabloları
    const cityIds = await upsertLookup("cities", CITIES);
    console.log(`  ✓ cities: ${cityIds.size} şehir`);

    const sectorIds = await upsertLookup("sectors", SECTORS);
    console.log(`  ✓ sectors: ${sectorIds.size} sektör`);

    // 3) Eski demo kayıtlarını temizle.
    //    producer_specialties / producer_interests cascade ile silinir.
    const { error: deleteError } = await supabaseAdmin
        .from("producers")
        .delete()
        .eq("is_demo", true);

    if (deleteError) {
        fail(`Eski demo kayıtları silinemedi: ${describeError(deleteError)}`);
    }

    console.log("  ✓ Eski demo kayıtları silindi");

    // 4) 40 üretici tek istekte
    const producerRows = DEMO_PRODUCERS.map((producer) => ({
        slug: producer.slug,
        display_name: producer.displayName,
        brand: producer.brand,
        city_id: cityIds.get(producer.city)!,
        sector_id: sectorIds.get(producer.sector)!,
        capacity: producer.capacity,
        short_description: producer.shortDescription,
        story: producer.story,
        initials: producer.initials,
        accent_color: producer.accentColor,
        instagram: null,
        website: null,
        contact_email: producer.contactEmail,
        contact_phone: DEMO_PHONE,
        is_published: true,
        is_demo: true,
        published_at: producer.publishedAt,
    }));

    const { data: inserted, error: insertError } = await supabaseAdmin
        .from("producers")
        .insert(producerRows)
        .select("id, slug");

    if (insertError) {
        fail(`Üreticiler yazılamadı: ${describeError(insertError)}`);
    }

    const idBySlug = new Map<string, number>();

    for (const row of inserted ?? []) {
        idBySlug.set(row.slug as string, row.id as number);
    }

    if (idBySlug.size !== DEMO_PRODUCERS.length) {
        fail(
            `${DEMO_PRODUCERS.length} üretici beklenirken ${idBySlug.size} satır yazıldı.`
        );
    }

    console.log(`  ✓ producers: ${idBySlug.size} üretici`);

    // 5-6) Uzmanlıklar ve ilgi alanları, her biri tek istekte
    const specialtyRows = DEMO_PRODUCERS.flatMap((producer) =>
        producer.specialties.map((label, index) => ({
            producer_id: idBySlug.get(producer.slug)!,
            label,
            position: index,
        }))
    );

    const interestRows = DEMO_PRODUCERS.flatMap((producer) =>
        producer.interests.map((label, index) => ({
            producer_id: idBySlug.get(producer.slug)!,
            label,
            position: index,
        }))
    );

    const { error: specialtyError } = await supabaseAdmin
        .from("producer_specialties")
        .insert(specialtyRows);

    if (specialtyError) {
        fail(`Uzmanlık alanları yazılamadı: ${describeError(specialtyError)}`);
    }

    console.log(`  ✓ producer_specialties: ${specialtyRows.length} satır`);

    const { error: interestError } = await supabaseAdmin
        .from("producer_interests")
        .insert(interestRows);

    if (interestError) {
        fail(`İlgi alanları yazılamadı: ${describeError(interestError)}`);
    }

    console.log(`  ✓ producer_interests: ${interestRows.length} satır`);

    console.log(
        [
            "",
            "Tamamlandı.",
            `  ${idBySlug.size} üretici · ${cityIds.size} şehir · ${sectorIds.size} sektör`,
            "  Hepsi is_demo = true ve is_published = true.",
            "",
            "Sonraki adım: Elasticsearch kurulduktan sonra `npm run reindex`.",
            "",
        ].join("\n")
    );
}

main().catch((error: unknown) => {
    fail(describeError(error));
});
