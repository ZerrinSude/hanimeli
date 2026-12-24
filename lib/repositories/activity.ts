/**
 * Kullanıcının kendi aktif kullanım özeti.
 *
 * public.get_my_activity_summary() RPC'sini sarar. Fonksiyon
 * SECURITY DEFINER'dır ve auth.uid()'yi kendi içinde okur; bu yüzden
 * parametre almaz ve başkasının puanını döndüremez.
 *
 * Supabase istemcisi parametre olarak geçilir: panel sunucu bileşeninden
 * (createSupabaseAuthServer), profil sayfası ise tarayıcıdan
 * (createSupabaseBrowserClient) çağırır. İkisi de aynı tipi döndürür.
 *
 * Müşteri hesaplarında ve oturum yokken RPC boş küme döndürür; burada
 * null olarak karşılanır.
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import { isActivityLevel, type ActivityLevel } from "@/lib/scoring/levels";

/** Günlük kotası olan hareket türlerinin arayüzdeki adları. */
export const ACTIVITY_KIND_LABELS: Record<string, string> = {
    profile_published: "Profil yayını",
    community_post: "Topluluk gönderisi",
    post_like_received: "Alınan beğeni",
    comment_given: "Yorum",
    message_reply: "Mesaj yanıtı",
};

export type ActivitySummary = {
    /** 30 günde yarılanan puan. */
    score: number;
    level: ActivityLevel;
    /** En üst seviyedeyken null. */
    nextLevel: ActivityLevel | null;
    pointsToNext: number;
    isNewcomer: boolean;
    /** kind -> bugün kalan hak. Kotasız türler burada bulunmaz. */
    remainingToday: Record<string, number>;
};

type SummaryRow = {
    score: number | string | null;
    level: string | null;
    next_level: string | null;
    points_to_next: number | string | null;
    is_newcomer: boolean | null;
    remaining_today: Record<string, number> | null;
};

/**
 * numeric kolonlar PostgREST'ten string olarak gelebilir (hassasiyet
 * kaybını önlemek için); ikisini de karşılıyoruz.
 */
function toNumber(value: number | string | null): number {
    if (typeof value === "number") return value;
    if (typeof value === "string") {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
}

export async function getMyActivitySummary(
    supabase: SupabaseClient
): Promise<ActivitySummary | null> {
    const { data, error } = await supabase.rpc(
        "get_my_activity_summary"
    );

    if (error) {
        console.error(
            "[activity] puan özeti okunamadı:",
            error.message
        );

        return null;
    }

    const row = (data as SummaryRow[] | null)?.[0];

    // Müşteri hesabı veya oturum yok: puan sistemi dışında.
    if (!row || !isActivityLevel(row.level)) {
        return null;
    }

    return {
        score: toNumber(row.score),
        level: row.level,
        nextLevel: isActivityLevel(row.next_level)
            ? row.next_level
            : null,
        pointsToNext: toNumber(row.points_to_next),
        isNewcomer: row.is_newcomer ?? false,
        remainingToday: row.remaining_today ?? {},
    };
}
