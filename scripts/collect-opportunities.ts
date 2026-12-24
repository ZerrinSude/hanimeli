/**
 * Dış kaynaklardan kadın girişimci duyurularını toplar ve Supabase'e yazar.
 *
 *   npm run collect-opportunities              (yazar)
 *   npm run collect-opportunities -- --dry-run (yazmaz, sadece gösterir)
 *
 * Kaynaklar ve robots.txt durumları lib/opportunities/collect/ içindeki
 * dosyaların başında belgelendi. Tarım ve Orman Bakanlığı robots.txt
 * nedeniyle kapsam dışı (bkz. collect/types.ts).
 *
 * SAĞLIK KONTROLÜ: Bir kaynaktan hiç kayıt AYRIŞTIRILAMAZSA bu bir
 * hatadır ve script sıfırdan farklı kodla çıkar. Amaç, site yeniden
 * tasarlandığında "başarıyla 0 kayıt yazdım" denmesini engellemek.
 * Filtreleme sonucu boş kalmak hata DEĞİLDİR; o yalnızca o an açık
 * fırsat olmadığı anlamına gelir.
 *
 * Yazma yalnızca service_role ile yapılır; bu anahtar hiçbir zaman
 * tarayıcıya gitmez ve ekrana yazdırılmaz.
 */

import { supabaseAdmin, describeError } from "./_supabaseAdmin";
import { RobotsDisallowedError } from "../lib/opportunities/collect/fetch";
import { collectKosgeb } from "../lib/opportunities/collect/kosgeb";
import { collectTobbKgk } from "../lib/opportunities/collect/tobbKgk";
import type {
    CollectedAnnouncement,
} from "../lib/opportunities/collect/types";

const TABLE = "external_opportunities";

const isDryRun = process.argv.includes("--dry-run");

function fail(message: string): never {
    console.error(`\n✗ ${message}\n`);
    process.exit(1);
}

/** Satırı veritabanı biçimine çevirir. */
function toRow(item: CollectedAnnouncement, seenAt: string) {
    return {
        source: item.source,
        source_url: item.sourceUrl,
        title: item.title,
        summary: item.summary,
        published_at: item.publishedAt,
        raw_date_text: item.rawDateText,
        status_text: item.statusText,
        category: item.category,
        keywords: item.keywords,
        audience_women: item.audienceWomen,
        audience_confidence: item.audienceConfidence,

        // first_seen_at BİLEREK yok: upsert sırasında yalnızca verilen
        // kolonlar güncellenir, dolayısıyla ilk görülme tarihi korunur.
        last_seen_at: seenAt,
    };
}

function describeAnnouncement(item: CollectedAnnouncement): string {
    const date = item.publishedAt ?? item.rawDateText ?? "tarih yok";
    const category = item.category ?? "-";
    const keywords = item.keywords.length
        ? item.keywords.join(", ")
        : "-";

    return [
        `    ${item.title}`,
        `      ${date} | kategori: ${category} | güven: ${item.audienceConfidence}`,
        `      kadın odaklı: ${item.audienceWomen ? "evet" : "hayır"} | kelimeler: ${keywords}`,
        `      ${item.sourceUrl}`,
    ].join("\n");
}

async function main(): Promise<void> {
    console.log(
        isDryRun
            ? "Duyurular toplanıyor (DRY RUN — veritabanına yazılmayacak)...\n"
            : "Duyurular toplanıyor...\n"
    );

    /* ---------------- KOSGEB ---------------- */

    const kosgeb = await collectKosgeb();

    if (kosgeb.announcements.length === 0) {
        fail(
            "KOSGEB'den hiç kayıt ayrıştırılamadı. Sayfa yapısı değişmiş " +
                "olabilir; lib/opportunities/collect/kosgeb.ts içindeki " +
                "seçicileri kontrol edin (.duyuru-item, h5.title a, .tarih)."
        );
    }

    console.log(
        `  ✓ KOSGEB: ${kosgeb.announcements.length} duyuru ayrıştırıldı`
    );

    /* ---------------- TOBB KGK ---------------- */

    const tobb = await collectTobbKgk();

    if (tobb.rowCount === 0 || tobb.announcements.length === 0) {
        fail(
            "TOBB arşivinden hiç kayıt ayrıştırılamadı " +
                `(${tobb.rowCount} kutu bulundu). Sayfa yapısı değişmiş ` +
                "olabilir; lib/opportunities/collect/tobbKgk.ts içindeki " +
                "table.archive-table seçicisini kontrol edin."
        );
    }

    // Kutu sayısı ile ayrıştırılan sayı farklıysa seçici kısmen bozulmuş
    // olabilir; hata değil ama bilinmesi gerekir.
    const parseGap = tobb.rowCount - tobb.announcements.length;

    console.log(
        `  ✓ TOBB KGK: ${tobb.announcements.length} haber ayrıştırıldı` +
            (parseGap > 0
                ? ` (${tobb.rowCount} kutudan ${parseGap} tanesi okunamadı)`
                : "")
    );

    /* ---------------- Birleştir ---------------- */

    const all = [...kosgeb.announcements, ...tobb.announcements];

    // Aynı URL iki kaynaktan gelirse son yazan kazanır; tabloda zaten
    // unique(source_url) var, burada da tekilleştirip tek sefer gönderiyoruz.
    const unique = Array.from(
        new Map(all.map((item) => [item.sourceUrl, item])).values()
    );

    const womenFocused = unique.filter((item) => item.audienceWomen);

    // Sayfada ne görüneceğinin özeti.
    //
    // FIRSAT olarak listelenecekler: yalnızca kadın odaklı tespit edilmiş
    // KOSGEB kayıtları. HABER bölümünde görünecekler: TOBB KGK'nın
    // tamamı (kaynağın kendisi kadın girişimciliğine ayrılmış).
    const kosgebWomen = kosgeb.announcements.filter(
        (item) => item.audienceWomen
    );

    console.log(
        `\n  Toplam ${unique.length} tekil kayıt, ` +
            `${womenFocused.length} tanesi kadın odaklı`
    );
    console.log(
        `  -> Fırsat listesinde: ${kosgebWomen.length} (KOSGEB, güven=keyword)`
    );
    console.log(
        `  -> Haber bölümünde:   ${tobb.announcements.length} (TOBB KGK, güven=source)`
    );

    /* ---------------- Dökümü göster ---------------- */

    console.log("\n  KOSGEB (fırsat adayları):");
    for (const item of kosgeb.announcements) {
        console.log(describeAnnouncement(item));
    }

    if (kosgebWomen.length === 0) {
        console.log(
            "\n    ! KOSGEB kayıtlarının hiçbirinde kadın/kooperatif " +
                "ifadesi geçmiyor, bu yüzden fırsat listesinde " +
                "görünmeyecekler. Kayıtlar yine de tabloya yazılır; " +
                "ileride eşleşen bir duyuru çıkarsa kendiliğinden listelenir."
        );
    }

    console.log("\n  TOBB Kadın Girişimciler Kurulu (haberler):");
    for (const item of tobb.announcements) {
        console.log(describeAnnouncement(item));
    }

    /* ---------------- Yaz ---------------- */

    if (isDryRun) {
        console.log(
            "\nDRY RUN tamamlandı. Veritabanına hiçbir şey yazılmadı.\n"
        );
        return;
    }

    const seenAt = new Date().toISOString();
    const rows = unique.map((item) => toRow(item, seenAt));

    const { error, count } = await supabaseAdmin
        .from(TABLE)
        .upsert(rows, {
            onConflict: "source_url",
            count: "exact",
        });

    if (error) {
        fail(`Veritabanına yazılamadı: ${describeError(error)}`);
    }

    console.log(`\n  ✓ ${count ?? rows.length} kayıt yazıldı (upsert)`);

    const { count: total, error: countError } = await supabaseAdmin
        .from(TABLE)
        .select("id", { count: "exact", head: true });

    if (!countError) {
        console.log(`  ✓ Tabloda toplam ${total} kayıt var`);
    }

    console.log("\nTamamlandı.\n");
}

main().catch((error: unknown) => {
    if (error instanceof RobotsDisallowedError) {
        fail(
            `${error.message}\n\n` +
                "  Kaynak robots.txt politikasını değiştirmiş olabilir. " +
                "Toplayıcı bilerek durdu; politikayı doğrulamadan devam etmeyin."
        );
    }

    fail(describeError(error));
});
