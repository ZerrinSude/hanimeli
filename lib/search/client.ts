import "server-only";

/**
 * Elasticsearch istemcisi — YALNIZCA SUNUCU TARAFI.
 *
 * İlk satırdaki `server-only`, bu dosyayı bir client component yanlışlıkla
 * import ederse derlemeyi hata ile durdurur. Yani ES adresi ve şifresinin
 * tarayıcıya sızması insan dikkatine bırakılmaz, derleyici tarafından
 * engellenir. Ortam değişkenlerinin hiçbiri NEXT_PUBLIC_ önekli değildir,
 * bu yüzden istemci paketine de girmezler.
 */

import { Client } from "@elastic/elasticsearch";

/**
 * Dev modunda her sıcak yeniden yüklemede yeni bağlantı havuzu
 * açılmasın diye istemci global olarak saklanır.
 */
const globalForSearch = globalThis as unknown as {
    __hanimeliEsClient?: Client | null;
};

/**
 * İstemciyi döndürür. Ortam değişkenleri eksikse `null` döner —
 * böylece Elasticsearch kurulu olmayan bir makinede uygulama
 * çökmez, Supabase yedek yoluna düşer.
 */
export function getSearchClient(): Client | null {
    if (globalForSearch.__hanimeliEsClient !== undefined) {
        return globalForSearch.__hanimeliEsClient;
    }

    const node = process.env.ELASTIC_URL;
    const password = process.env.ELASTIC_PASSWORD;

    if (!node || !password) {
        globalForSearch.__hanimeliEsClient = null;
        return null;
    }

    globalForSearch.__hanimeliEsClient = new Client({
        node,
        auth: {
            username: process.env.ELASTIC_USERNAME ?? "elastic",
            password,
        },
        // Sunum sırasında ES kapalıysa sayfa dakikalarca beklemesin:
        // hızlıca hata verip Supabase yedek yoluna düşsün.
        requestTimeout: 3000,
        pingTimeout: 1500,
        maxRetries: 1,
    });

    return globalForSearch.__hanimeliEsClient;
}
