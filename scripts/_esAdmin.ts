/**
 * Script'ler için Elasticsearch istemcisi.
 *
 * lib/search/client.ts'in script sürümü. Ayrı duruyor çünkü oradaki
 * `import "server-only"` Next.js dışında (tsx ile) çalıştırıldığında
 * hata fırlatır.
 */

import { config } from "dotenv";
import { Client } from "@elastic/elasticsearch";

config({ path: ".env.local", quiet: true });

const node = process.env.ELASTIC_URL;
const password = process.env.ELASTIC_PASSWORD;

if (!node || !password) {
    console.error(
        [
            "Eksik ortam değişkeni.",
            "",
            ".env.local dosyasında şunlar dolu olmalı:",
            "  ELASTIC_URL=http://127.0.0.1:9200",
            "  ELASTIC_USERNAME=elastic",
            "  ELASTIC_PASSWORD=",
            "",
            "Örnek dosya: .env.example",
        ].join("\n")
    );

    process.exit(1);
}

export const esAdmin = new Client({
    node,
    auth: {
        username: process.env.ELASTIC_USERNAME ?? "elastic",
        password,
    },
    requestTimeout: 30000,
    maxRetries: 3,
});

export const ES_URL = node;

/**
 * Elasticsearch'e erişilebildiğini doğrular; erişilemezse
 * anlaşılır bir mesajla çıkar.
 */
export async function requireElasticsearch(): Promise<void> {
    try {
        await esAdmin.ping();
    } catch {
        console.error(
            [
                "",
                `✗ Elasticsearch'e erişilemiyor: ${node}`,
                "",
                "Kontrol listesi:",
                "  1. Docker Desktop açık mı?",
                "  2. `npm run es:up` çalıştırıldı mı?",
                "  3. `docker ps` çıktısında hanimeli-es görünüyor mu?",
                "  4. .env.local içindeki ELASTIC_PASSWORD, container'ın",
                "     açıldığı şifreyle aynı mı? (şifre değiştiyse",
                "     `npm run es:down` + `npm run es:up` gerekir)",
                "",
            ].join("\n")
        );

        process.exit(1);
    }
}
