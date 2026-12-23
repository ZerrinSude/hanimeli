/**
 * Demo aktif kullanım hareketlerini siler.
 *
 *   npm run clear-demo-activity
 *
 * Yalnızca is_demo = true satırları siler. Gerçek kullanıcıların puan
 * geçmişine DOKUNMAZ: o satırların is_demo değeri false'tur ve 0008'deki
 * check constraint ikisini birbirine karıştırmayı zaten imkânsız kılar.
 *
 * Silmeden sonra anlık görüntü tazelenir; demo üreticilerin rozeti
 * kaybolur. Aramadaki rozetlerin de gitmesi için ardından
 * `npm run refresh-scores` çalıştırın.
 */

import { supabaseAdmin, describeError } from "./_supabaseAdmin";

function fail(message: string): never {
    console.error(`\n✗ ${message}\n`);
    process.exit(1);
}

async function main(): Promise<void> {
    console.log("Demo aktif kullanım hareketleri siliniyor...\n");

    const { count: before, error: countError } = await supabaseAdmin
        .from("activity_points")
        .select("id", { count: "exact", head: true })
        .eq("is_demo", true);

    if (countError) {
        fail(`Sayım yapılamadı: ${describeError(countError)}`);
    }

    if ((before ?? 0) === 0) {
        console.log("  Silinecek demo hareket yok.\n");
        return;
    }

    const { error } = await supabaseAdmin
        .from("activity_points")
        .delete()
        .eq("is_demo", true);

    if (error) {
        fail(`Silinemedi: ${describeError(error)}`);
    }

    console.log(`  ✓ ${before} demo hareket silindi`);

    const { error: refreshError } = await supabaseAdmin.rpc(
        "refresh_producer_scores"
    );

    if (refreshError) {
        fail(`Puanlar tazelenemedi: ${describeError(refreshError)}`);
    }

    console.log("  ✓ Puanlar tazelendi");

    console.log(
        [
            "",
            "Tamamlandı.",
            "  Aramadaki rozetlerin de gitmesi için: npm run refresh-scores",
            "",
        ].join("\n")
    );
}

main().catch((error: unknown) => {
    fail(describeError(error));
});
