import "server-only";

/**
 * Sunucu tarafı Supabase istemcisi (anon anahtar).
 *
 * Anon anahtar herkese açıktır; veriyi koruyan şey RLS politikalarıdır
 * (yalnızca is_published = true üreticiler okunabilir, yazma kapalıdır).
 * Yine de bu modül `server-only` ile işaretli: sorgular sunucuda kalsın,
 * tarayıcı yalnızca hazır HTML görsün.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const globalForSupabase = globalThis as unknown as {
    __hanimeliSupabase?: SupabaseClient;
};

export function getSupabaseServer(): SupabaseClient {
    if (globalForSupabase.__hanimeliSupabase) {
        return globalForSupabase.__hanimeliSupabase;
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !anonKey) {
        throw new Error(
            "NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY " +
                "tanımlı değil. .env.local dosyasını kontrol edin " +
                "(örnek: .env.example)."
        );
    }

    globalForSupabase.__hanimeliSupabase = createClient(url, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
    });

    return globalForSupabase.__hanimeliSupabase;
}
