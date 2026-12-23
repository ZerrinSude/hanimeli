/**
 * Aktif kullanım seviyesi rozeti.
 *
 * DemoBadge ile aynı ölçü ve biçimde durur; kart içinde yan yana
 * geldiklerinde hizalanırlar.
 *
 * Seviye yoksa HİÇBİR ŞEY çizilmez (null döner). "Tohum" göstermek
 * yerine rozeti gizlemek bilinçli bir karar: puanı henüz hesaplanmamış
 * veya hesabı olmayan (demo) üreticileri cezalandırıyormuş gibi
 * görünmesin.
 */

import {
    isActivityLevel,
    levelTooltip,
    LEVEL_APPEARANCE,
} from "@/lib/scoring/levels";

export default function LevelBadge({
    level,
    tone = "light",
    className = "",
}: {
    /** Veritabanından gelen seviye metni; tanınmazsa rozet çizilmez. */
    level: string | null | undefined;
    /** Koyu zeminlerde (profil kahraman bölümü) "dark". */
    tone?: "light" | "dark";
    className?: string;
}) {
    if (!isActivityLevel(level)) {
        return null;
    }

    const appearance = LEVEL_APPEARANCE[level][tone];

    return (
        <span
            title={levelTooltip(level)}
            className={
                "inline-flex items-center rounded-full border px-2.5 py-1 " +
                "text-[10px] font-bold uppercase tracking-[0.12em] " +
                `${appearance} ${className}`
            }
        >
            {level}
        </span>
    );
}
