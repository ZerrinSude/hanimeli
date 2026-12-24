/**
 * Aktif kullanım seviyeleri.
 *
 * Eşikler Supabase'deki public.activity_level() fonksiyonuyla AYNI
 * olmalıdır (0008_activity_points.sql, 6. bölüm). Rozetin kendisi her
 * zaman veritabanından gelen `level` metnini gösterir; buradaki eşikler
 * yalnızca "bir sonraki seviyeye ne kadar kaldı" ilerlemesini çizmek
 * için kullanılır.
 *
 * Bu dosya hem sunucu hem istemci bileşenlerinden import edilir; bu
 * yüzden içinde ağ çağrısı veya "server-only" yoktur.
 */

export const ACTIVITY_LEVELS = [
    "Tohum",
    "Filiz",
    "Çiçek",
    "Hanımeli",
] as const;

export type ActivityLevel = (typeof ACTIVITY_LEVELS)[number];

/** Seviyenin başladığı puan. public.activity_level() ile birebir. */
export const LEVEL_THRESHOLDS: Record<ActivityLevel, number> = {
    Tohum: 0,
    Filiz: 30,
    Çiçek: 80,
    Hanımeli: 200,
};

/** Veritabanından gelen metni tipe daraltır. */
export function isActivityLevel(value: unknown): value is ActivityLevel {
    return (
        typeof value === "string" &&
        (ACTIVITY_LEVELS as readonly string[]).includes(value)
    );
}

/** Bir sonraki seviye; en üst seviyede null. */
export function nextLevel(level: ActivityLevel): ActivityLevel | null {
    const index = ACTIVITY_LEVELS.indexOf(level);

    return index >= 0 && index < ACTIVITY_LEVELS.length - 1
        ? ACTIVITY_LEVELS[index + 1]
        : null;
}

/**
 * Mevcut seviyenin içindeki ilerleme (0–1).
 *
 * Hanımeli'de her zaman 1 döner: üstünde seviye yok.
 */
export function levelProgress(
    score: number,
    level: ActivityLevel
): number {
    const upcoming = nextLevel(level);

    if (!upcoming) {
        return 1;
    }

    const start = LEVEL_THRESHOLDS[level];
    const end = LEVEL_THRESHOLDS[upcoming];
    const span = end - start;

    if (span <= 0) {
        return 1;
    }

    return Math.min(1, Math.max(0, (score - start) / span));
}

/**
 * Rozet görünümü.
 *
 * İki ton var çünkü rozet iki çok farklı zeminde duruyor:
 *
 *   light — üretici kartı (#FBE7EF açık pembe, üstünde üreticinin kendi
 *           vurgu renginden gelen bulanık bir leke var) ve beyaz kartlar.
 *           Zemin öngörülemediği için dolgular SAYDAM DEĞİL: hepsi tam
 *           opak, yazı koyu. Seviye yükseldikçe doygunluk artar, yani
 *           ayrım parlaklıktan değil renk yoğunluğundan gelir.
 *
 *   dark  — ProducerDetail'in #37243B kahraman bölümü. Orada saydam
 *           beyaz tonlar doğru görünüyor, o yüzden değiştirilmedi.
 *
 * Kontrast oranları (WCAG AA eşiği 4.5:1):
 *   Tohum    #7C6A79 / #FFFFFF  ~5.5:1
 *   Filiz    #9A3D6B / #FBD9E7  ~6.5:1
 *   Çiçek    #5E1F41 / #F3B2D0  ~8:1
 *   Hanımeli #3D1229 / #E58BB8  ~9:1
 *
 * DİKKAT: Bu sınıflar LevelBadge içinde `className`'den ÖNCE geliyor,
 * yani çağıran taraftan gelen bir `bg-*` sınıfı bunları ezer. Karta
 * `bg-white/90` geçildiğinde Hanımeli beyaz zemin + beyaz yazı olup
 * okunmaz hâle gelmişti; çağrı yerlerine renk sınıfı GEÇMEYİN.
 */
type LevelAppearance = {
    light: string;
    dark: string;
    description: string;
};

export const LEVEL_APPEARANCE: Record<ActivityLevel, LevelAppearance> = {
    Tohum: {
        light: "border-[#E7DAE2] bg-white text-[#7C6A79]",
        dark: "border-white/15 bg-white/10 text-[#E8D5E1]",
        description: "Yolun başında",
    },
    Filiz: {
        light: "border-[#F0B6D0] bg-[#FBD9E7] text-[#9A3D6B]",
        dark: "border-white/20 bg-white/10 text-[#F3C5DA]",
        description: "Düzenli uğruyor",
    },
    Çiçek: {
        light: "border-[#E290B7] bg-[#F3B2D0] text-[#5E1F41]",
        dark: "border-[#E6A7C4]/45 bg-[#E6A7C4]/20 text-[#F8DCEA]",
        description: "Toplulukta aktif",
    },
    Hanımeli: {
        light:
            "border-[#C86A9A] bg-[#E58BB8] text-[#3D1229] " +
            "shadow-[0_2px_8px_rgba(173,71,122,0.25)]",
        dark: "border-[#E6A7C4] bg-[#E6A7C4] text-[#37243B]",
        description: "Topluluğun çekirdeği",
    },
};

/** Rozetin title özniteliğinde görünen açıklama. */
export function levelTooltip(level: ActivityLevel): string {
    return (
        `${level} — ${LEVEL_APPEARANCE[level].description}. ` +
        "Seviye, üreticinin son 30 gündeki topluluk etkinliğinden hesaplanır."
    );
}
