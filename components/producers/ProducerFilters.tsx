"use client";

/**
 * Arama ve filtre paneli.
 *
 * Markup eski app/producers/page.tsx'teki panelin aynısıdır; tek fark,
 * durumun React state'i yerine URL'de (?q=&city=&sector=&capacity=)
 * tutulması ve seçeneklerin yanında sonuç sayısı gösterilmesi.
 *
 * Metin kutusu 300 ms beklemeli (debounce); her harfte sunucuya istek
 * gitmez. Açılır menüler anında uygulanır.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, FilterX, Search, SlidersHorizontal } from "lucide-react";

import { capacityLabels } from "@/data/mockProducers";
import type { FilterOption } from "@/lib/repositories/producers";
import type { FacetMap } from "@/lib/search/producers";
import SearchResultSummary from "@/components/search/SearchResultSummary";

const DEBOUNCE_MS = 300;

const CAPACITY_ORDER: ("small" | "medium" | "large")[] = [
    "small",
    "medium",
    "large",
];

const selectClassName =
    "w-full appearance-none rounded-2xl border border-[#F0D3DF] bg-white px-4 py-3.5 pr-11 text-sm font-medium text-[#37243B] outline-none transition focus:border-[#AD477A] focus:ring-2 focus:ring-[#AD477A]/10";

function sumCounts(facet: FacetMap): number {
    return Object.values(facet).reduce((total, count) => total + count, 0);
}

/** "Kütahya (2)" — sonucu olmayan seçenek seçilemez hâle gelir. */
function optionLabel(name: string, count: number): string {
    return `${name} (${count})`;
}

export default function ProducerFilters({
    query,
    total,
    city,
    sector,
    capacity,
    cities,
    sectors,
    facets,
}: {
    query: string;
    total: number;
    city: string;
    sector: string;
    capacity: string;
    cities: FilterOption[];
    sectors: FilterOption[];
    facets: {
        cities: FacetMap;
        sectors: FacetMap;
        capacities: FacetMap;
    };
}) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [term, setTerm] = useState(query);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Bileşen kaldırılırken bekleyen zamanlayıcıyı temizle.
    useEffect(() => {
        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
    }, []);

    const applyParams = useCallback(
        (updates: Record<string, string>) => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
                debounceRef.current = null;
            }
            const next = new URLSearchParams(searchParams.toString());

            for (const [key, value] of Object.entries(updates)) {
                if (value) {
                    next.set(key, value);
                } else {
                    next.delete(key);
                }
            }

            // Filtre değişince ilk sayfaya dön.
            next.delete("page");

            const queryString = next.toString();

            router.replace(
                queryString ? `${pathname}?${queryString}` : pathname,
                { scroll: false }
            );
        },
        [pathname, router, searchParams]
    );

    const onTermChange = (value: string) => {
        setTerm(value);

        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            applyParams({ q: value.trim() });
        }, DEBOUNCE_MS);
    };

    const clearFilters = () => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        setTerm("");
        router.replace(pathname, { scroll: false });
    };

    const hasActiveFilters =
        term.trim() !== "" ||
        query !== "" ||
        city !== "" ||
        sector !== "" ||
        capacity !== "";

    return (
        <div className="mb-10 rounded-[26px] border border-[#F0D3DF] bg-white p-5 shadow-[0_12px_35px_rgba(55,36,59,0.05)] md:p-7">
            <div className="mb-5 flex items-center gap-2 text-sm font-bold text-[#37243B]">
                <SlidersHorizontal size={19} className="text-[#AD477A]" />
                Arama ve Filtreleme
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div>
                    <label
                        htmlFor="producer-search"
                        className="mb-2 block text-xs font-semibold text-slate-500"
                    >
                        Üretici veya marka ara
                    </label>

                    <div className="relative">
                        <Search
                            size={18}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9C8493]"
                        />

                        <input
                            id="producer-search"
                            ref={searchInputRef}
                            type="search"
                            value={term}
                            onChange={(event) => onTermChange(event.target.value)}
                            placeholder="İsim, marka, şehir..."
                            className="w-full rounded-2xl border border-[#F0D3DF] bg-white py-3.5 pl-11 pr-4 text-sm text-[#37243B] outline-none transition placeholder:text-[#A78E9E] focus:border-[#AD477A] focus:ring-2 focus:ring-[#AD477A]/10"
                        />
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="producer-city"
                        className="mb-2 block text-xs font-semibold text-slate-500"
                    >
                        Şehir
                    </label>

                    <div className="relative">
                        <select
                            id="producer-city"
                            value={city}
                            onChange={(event) =>
                                applyParams({ q: term.trim(), city: event.target.value })
                            }
                            className={selectClassName}
                        >
                            <option value="">
                                {optionLabel(
                                    "Tüm Şehirler",
                                    sumCounts(facets.cities)
                                )}
                            </option>

                            {cities.map((item) => {
                                const count = facets.cities[item.slug] ?? 0;

                                return (
                                    <option
                                        key={item.slug}
                                        value={item.slug}
                                        disabled={count === 0 && city !== item.slug}
                                    >
                                        {optionLabel(item.name, count)}
                                    </option>
                                );
                            })}
                        </select>

                        <ChevronDown
                            size={17}
                            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#AD477A]"
                        />
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="producer-sector"
                        className="mb-2 block text-xs font-semibold text-slate-500"
                    >
                        Sektör
                    </label>

                    <div className="relative">
                        <select
                            id="producer-sector"
                            value={sector}
                            onChange={(event) =>
                                applyParams({ q: term.trim(), sector: event.target.value })
                            }
                            className={selectClassName}
                        >
                            <option value="">
                                {optionLabel(
                                    "Tüm Sektörler",
                                    sumCounts(facets.sectors)
                                )}
                            </option>

                            {sectors.map((item) => {
                                const count = facets.sectors[item.slug] ?? 0;

                                return (
                                    <option
                                        key={item.slug}
                                        value={item.slug}
                                        disabled={
                                            count === 0 && sector !== item.slug
                                        }
                                    >
                                        {optionLabel(item.name, count)}
                                    </option>
                                );
                            })}
                        </select>

                        <ChevronDown
                            size={17}
                            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#AD477A]"
                        />
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="producer-capacity"
                        className="mb-2 block text-xs font-semibold text-slate-500"
                    >
                        Üretim Ölçeği
                    </label>

                    <div className="relative">
                        <select
                            id="producer-capacity"
                            value={capacity}
                            onChange={(event) =>
                                applyParams({ q: term.trim(), capacity: event.target.value })
                            }
                            className={selectClassName}
                        >
                            <option value="">
                                {optionLabel(
                                    "Tüm Ölçekler",
                                    sumCounts(facets.capacities)
                                )}
                            </option>

                            {CAPACITY_ORDER.map((value) => {
                                const count = facets.capacities[value] ?? 0;

                                return (
                                    <option
                                        key={value}
                                        value={value}
                                        disabled={
                                            count === 0 && capacity !== value
                                        }
                                    >
                                        {optionLabel(
                                            capacityLabels[value],
                                            count
                                        )}
                                    </option>
                                );
                            })}
                        </select>

                        <ChevronDown
                            size={17}
                            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#AD477A]"
                        />
                    </div>
                </div>
            </div>

            {term.trim() && (
                <SearchResultSummary
                    className="mt-5"
                    query={term.trim()}
                    count={term.trim() === query.trim() ? total : null}
                    onClear={() => {
                        setTerm("");
                        applyParams({ q: "" });
                        searchInputRef.current?.focus();
                    }}
                />
            )}

            {hasActiveFilters && (
                <div className="mt-5 flex justify-end">
                    <button
                        type="button"
                        onClick={clearFilters}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#AD477A] transition hover:text-[#37243B]"
                    >
                        <FilterX size={17} />
                        Filtreleri Temizle
                    </button>
                </div>
            )}
        </div>
    );
}
