/**
 * Script'ler için Supabase service-role istemcisi.
 *
 * DİKKAT: Bu dosya yalnızca scripts/ içinden kullanılır.
 * Buraya `import "server-only"` EKLENMEZ — o paket Next.js dışında
 * (tsx ile) çalıştırıldığında hata fırlatır.
 *
 * service_role anahtarı RLS'i baypas eder; bu yüzden yalnızca
 * yerel script'lerde kullanılır, hiçbir uygulama kodunda değil.
 */

import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

// quiet: dotenv'in tanıtım satırını bastırır, sunum çıktısı temiz kalır.
config({ path: ".env.local", quiet: true });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
    console.error(
        [
            "Eksik ortam değişkeni.",
            "",
            ".env.local dosyasında şu iki satır dolu olmalı:",
            "  NEXT_PUBLIC_SUPABASE_URL=",
            "  SUPABASE_SERVICE_ROLE_KEY=",
            "",
            "Örnek dosya: .env.example",
        ].join("\n")
    );

    process.exit(1);
}

export const supabaseAdmin = createClient(url, serviceRoleKey, {
    auth: {
        persistSession: false,
        autoRefreshToken: false,
    },
});

/** Hata nesnesini anahtar sızdırmadan okunabilir metne çevirir. */
export function describeError(error: unknown): string {
    if (error && typeof error === "object" && "message" in error) {
        const details =
            "details" in error && error.details ? ` (${String(error.details)})` : "";

        return `${String((error as { message: unknown }).message)}${details}`;
    }

    return String(error);
}
