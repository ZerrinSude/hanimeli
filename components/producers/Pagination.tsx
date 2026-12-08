/**
 * Sayfalama (12'şerli).
 *
 * Yeni bir arayüz öğesi olduğu için stiller mevcut tasarımdan alındı:
 * seçili sayfa, detay sayfasındaki aktif sekmeyle (bg-[#37243B]) aynı;
 * diğerleri filtre kutularıyla aynı kenarlık ve renkleri kullanıyor.
 */

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
    page,
    pageCount,
    params,
}: {
    page: number;
    pageCount: number;
    /** Korunacak filtre değerleri (q, city, sector, capacity). */
    params: Record<string, string>;
}) {
    if (pageCount <= 1) {
        return null;
    }

    const hrefFor = (target: number): string => {
        const search = new URLSearchParams();

        for (const [key, value] of Object.entries(params)) {
            if (value) {
                search.set(key, value);
            }
        }

        if (target > 1) {
            search.set("page", String(target));
        }

        const queryString = search.toString();

        return queryString ? `/producers?${queryString}` : "/producers";
    };

    const pages = Array.from({ length: pageCount }, (_, index) => index + 1);

    const navClassName =
        "inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full border border-[#F0D3DF] bg-white px-4 text-sm font-semibold text-[#766575] transition hover:border-[#AD477A] hover:text-[#AD477A]";

    return (
        <nav
            aria-label="Sayfalar"
            className="mt-10 flex flex-wrap items-center justify-center gap-2"
        >
            {page > 1 ? (
                <Link href={hrefFor(page - 1)} className={navClassName}>
                    <ChevronLeft size={16} />
                    Önceki
                </Link>
            ) : (
                <span
                    aria-disabled="true"
                    className="inline-flex h-11 items-center justify-center gap-1 rounded-full border border-[#F0D3DF] bg-[#FFF5F8] px-4 text-sm font-semibold text-[#C3B2BE]"
                >
                    <ChevronLeft size={16} />
                    Önceki
                </span>
            )}

            {pages.map((target) =>
                target === page ? (
                    <span
                        key={target}
                        aria-current="page"
                        className="inline-flex h-11 min-w-11 items-center justify-center rounded-full bg-[#37243B] px-4 text-sm font-bold text-white"
                    >
                        {target}
                    </span>
                ) : (
                    <Link
                        key={target}
                        href={hrefFor(target)}
                        className={navClassName}
                    >
                        {target}
                    </Link>
                )
            )}

            {page < pageCount ? (
                <Link href={hrefFor(page + 1)} className={navClassName}>
                    Sonraki
                    <ChevronRight size={16} />
                </Link>
            ) : (
                <span
                    aria-disabled="true"
                    className="inline-flex h-11 items-center justify-center gap-1 rounded-full border border-[#F0D3DF] bg-[#FFF5F8] px-4 text-sm font-semibold text-[#C3B2BE]"
                >
                    Sonraki
                    <ChevronRight size={16} />
                </span>
            )}
        </nav>
    );
}
