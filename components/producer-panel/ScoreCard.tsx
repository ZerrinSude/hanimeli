/**
 * Üretici panelindeki aktif kullanım kartı.
 *
 * Saf gösterim bileşeni: veriyi panel sayfası sunucuda çeker, burada
 * yalnızca çizilir. Bu yüzden "use client" yok ve yükleniyor durumu
 * taşımıyor.
 *
 * Sayısal puan BURADA gösterilir; kullanıcının kendi verisidir. Herkese
 * açık yüzeyde (kart, detay sayfası) yalnızca seviye adı görünür.
 */

import { Sprout, TrendingUp } from "lucide-react";

import LevelBadge from "@/components/ui/LevelBadge";
import {
    ACTIVITY_KIND_LABELS,
    type ActivitySummary,
} from "@/lib/repositories/activity";
import { levelProgress } from "@/lib/scoring/levels";

export default function ScoreCard({
    summary,
}: {
    summary: ActivitySummary;
}) {
    const progress = levelProgress(summary.score, summary.level);
    const percent = Math.round(progress * 100);

    // Kotası dolan türleri de göstermek bilinçli: "0 kaldı" bilgisi,
    // puanın neden artmadığını açıklıyor.
    const quotas = Object.entries(summary.remainingToday).sort(
        ([a], [b]) => a.localeCompare(b, "tr")
    );

    return (
        <section
            aria-label="Aktif kullanım puanı"
            className="mb-5 rounded-2xl border border-soft-border bg-white p-4 sm:p-5"
        >
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="shrink-0 rounded-xl bg-[#FBE5EF] p-2.5 text-brand">
                        <Sprout size={20} aria-hidden="true" />
                    </div>

                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-heading">
                                Aktif kullanım
                            </h3>

                            <LevelBadge level={summary.level} />
                        </div>

                        <p className="mt-0.5 text-sm text-muted-text">
                            {summary.nextLevel
                                ? `${summary.level} seviyesindesin.`
                                : "En üst seviyedesin."}
                        </p>
                    </div>
                </div>

                <p className="text-sm text-muted-text">
                    <span className="text-xl font-bold text-heading">
                        {summary.score.toFixed(0)}
                    </span>{" "}
                    puan
                </p>
            </div>

            {/* İlerleme */}
            <div className="mt-4">
                <div
                    role="progressbar"
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={
                        summary.nextLevel
                            ? `${summary.nextLevel} seviyesine ilerleme`
                            : "Seviye ilerlemesi"
                    }
                    className="h-2 w-full overflow-hidden rounded-full bg-soft-bg"
                >
                    <div
                        className="h-full rounded-full bg-brand transition-[width]"
                        style={{ width: `${percent}%` }}
                    />
                </div>

                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-text">
                    <TrendingUp size={14} aria-hidden="true" className="text-brand" />

                    {summary.nextLevel
                        ? `${summary.nextLevel} seviyesine ${Math.ceil(
                              summary.pointsToNext
                          )} puan kaldı.`
                        : "Bu seviyeyi korumak için etkin kalman yeterli."}
                </p>
            </div>

            {/* Bugün kalan haklar */}
            {quotas.length > 0 && (
                <div className="mt-4 border-t border-soft-border pt-4">
                    <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-muted-text">
                        Bugün kalan
                    </h4>

                    <ul className="mt-2.5 flex flex-wrap gap-2">
                        {quotas.map(([kind, remaining]) => (
                            <li
                                key={kind}
                                className={
                                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs " +
                                    (remaining > 0
                                        ? "bg-soft-bg text-heading"
                                        : "bg-soft-bg text-muted-text")
                                }
                            >
                                <span className="font-bold">{remaining}</span>
                                {ACTIVITY_KIND_LABELS[kind] ?? kind}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <p className="mt-4 text-xs leading-6 text-muted-text">
                Puan; profilini yayına almak, toplulukta paylaşım yapmak,
                başkalarının gönderilerine yorum bırakmak, beğeni almak ve
                gelen mesajlara gününde yanıt vermekle artar. Etkinliğin
                azalırsa puan 30 günde yarıya iner.
            </p>
        </section>
    );
}
