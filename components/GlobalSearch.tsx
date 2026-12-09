
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
    ArrowUpRight,
    Handshake,
    Lightbulb,
    Search,
    Users,
    X,
} from "lucide-react";

import { mockCollaborations } from "@/data/mockCollaborations";
import type { Opportunity } from "@/lib/opportunities/types";

type SearchItem = {
    id: string;
    title: string;
    subtitle: string;
    href: string;
    category: "producer" | "collaboration" | "opportunity";
    keywords: string;
};

type ApiProducer = {
    id: string;
    slug: string;
    displayName: string;
    brand: string;
    city: string;
    sector: string;
    shortDescription: string;
};

type SearchResponse = {
    success: boolean;
    producers?: ApiProducer[];
    total?: number;
    message?: string;
};

type GlobalSearchProps = {
    mobile?: boolean;
    onNavigate?: () => void;
};

// İş birlikleri ve duyurular şimdilik mevcut verilerden geliyor.
const staticSearchItems: SearchItem[] = [
    ...mockCollaborations.map((item) => ({
        id: `collaboration-${item.id}`,
        title: item.title,
        subtitle: `${item.brand} · ${item.city}`,
        href: `/collaborations/${item.id}`,
        category: "collaboration" as const,
        keywords: [
            item.title,
            item.brand,
            item.city,
            item.category,
            item.type,
            item.description,
            item.details,
        ].join(" "),
    })),
];

const categoryDetails = {
    producer: { label: "Üretici", icon: Users },
    collaboration: { label: "İş Birliği", icon: Handshake },
    opportunity: { label: "Duyuru", icon: Lightbulb },
};

function normalizeText(value: string) {
    return value
        .toLocaleLowerCase("tr-TR")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/ı/g, "i");
}

export default function GlobalSearch(props: GlobalSearchProps) {
    const pathname = usePathname();
    return <SearchMenu key={pathname} {...props} />;
}

function SearchMenu({
    mobile = false,
    onNavigate,
}: GlobalSearchProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [producerResults, setProducerResults] = useState<SearchItem[]>([]);
    const [opportunities, setOpportunities] = useState<Opportunity[] | null>(null);
    const [loading, setLoading] = useState(false);
    const [searchError, setSearchError] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!open || opportunities !== null) return;

        const controller = new AbortController();
        fetch("/api/opportunities", { signal: controller.signal })
            .then(async (response) => {
                if (!response.ok) return;
                const data: { opportunities?: Opportunity[] } = await response.json();
                if (!controller.signal.aborted && Array.isArray(data.opportunities)) {
                    setOpportunities(data.opportunities);
                }
            })
            .catch(() => undefined);
        return () => controller.abort();
    }, [open, opportunities]);

    // Escape tuşu ve dışarı tıklama.
    useEffect(() => {
        if (!open) return;

        inputRef.current?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
            }
        };

        const handleOutsideClick = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [open]);

    const normalizedQuery = normalizeText(query.trim());

    // Üreticileri yeni backend API'sinden getir.
    useEffect(() => {
        const term = query.trim();

        if (!open || !term || term.length > 150) {
            return;
        }

        const controller = new AbortController();

        const timer = window.setTimeout(async () => {
            try {
                const response = await fetch(
                    `/api/elasticsearch/search?q=${encodeURIComponent(term)}`,
                    {
                        signal: controller.signal,
                        cache: "no-store",
                    }
                );

                if (!response.ok) {
                    throw new Error("Arama isteği başarısız.");
                }

                const data: SearchResponse = await response.json();

                if (!data.success) {
                    throw new Error(data.message || "Arama hatası.");
                }

                const producers = data.producers ?? [];

                const items: SearchItem[] = producers.map((producer) => ({
                    id: `producer-${producer.id}`,
                    title: producer.brand || producer.displayName,
                    subtitle: `${producer.displayName} · ${producer.city}`,
                    href: `/producers/${producer.slug}`,
                    category: "producer",
                    keywords: [
                        producer.brand,
                        producer.displayName,
                        producer.city,
                        producer.sector,
                        producer.shortDescription,
                    ].join(" "),
                }));

                if (!controller.signal.aborted) {
                    setProducerResults(items);
                    setSearchError(false);
                    setLoading(false);
                }
            } catch (error) {
                if (controller.signal.aborted) return;

                console.error("Genel arama hatası:", error);
                setProducerResults([]);
                setSearchError(true);
                setLoading(false);
            }
        }, 300);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [query, open]);

    const handleQueryChange = (value: string) => {
        setQuery(value);
        setProducerResults([]);
        setSearchError(false);
        setLoading(Boolean(value.trim() && value.trim().length <= 150));
    };

    // İş birliği ve duyuruları yerel verilerde ara.
    const staticResults = normalizedQuery
        ? staticSearchItems.filter((item) =>
            normalizeText(item.keywords).includes(normalizedQuery)
        )
        : [];

    const opportunityResults: SearchItem[] = (opportunities ?? []).flatMap((item) => {
        const keywords = [item.title, item.source, item.category, item.audienceNote].join(" ");
        if (!normalizedQuery || !normalizeText(keywords).includes(normalizedQuery)) return [];
        return [{
            id: `opportunity-${item.url}`,
            title: item.title,
            subtitle: `${item.source} · ${item.category}`,
            href: item.url,
            category: "opportunity",
            keywords,
        }];
    });

    const results: SearchItem[] = normalizedQuery
        ? [...producerResults, ...opportunityResults, ...staticResults].slice(0, 6)
        : [];

    const handleNavigate = () => {
        setOpen(false);
        setQuery("");
        setProducerResults([]);
        setLoading(false);
        setSearchError(false);
        onNavigate?.();
    };

    return (
        <div
            ref={containerRef}
            className={mobile ? "w-full" : "relative"}
        >
            <button
                type="button"
                aria-label="Site genelinde ara"
                aria-expanded={open}
                onClick={() => setOpen((current) => !current)}
                className={`flex h-10 items-center justify-center rounded-xl transition-colors ${mobile ? "w-full gap-3 px-4" : "w-10"
                    } ${open
                        ? "bg-[#FFF0F5] text-[#AD477A]"
                        : "text-[#59465C] hover:bg-[#FFF0F5] hover:text-[#AD477A]"
                    }`}
            >
                {open ? <X size={20} /> : <Search size={20} />}

                {mobile && (
                    <span className="text-sm font-semibold">
                        Site Genelinde Ara
                    </span>
                )}
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{
                            opacity: 0,
                            y: mobile ? 0 : -8,
                            height: mobile ? 0 : "auto",
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            height: "auto",
                        }}
                        exit={{
                            opacity: 0,
                            y: mobile ? 0 : -8,
                            height: mobile ? 0 : "auto",
                        }}
                        transition={{ duration: 0.2 }}
                        className={
                            mobile
                                ? "mt-3 overflow-hidden rounded-[18px] border border-[#F0D3DF] bg-white"
                                : "absolute right-0 top-14 z-[60] w-[min(400px,calc(100vw-32px))] overflow-hidden rounded-[22px] border border-[#F0D3DF] bg-white shadow-[0_20px_60px_rgba(55,36,59,0.16)]"
                        }
                    >
                        <div className="p-3">
                            <div className="relative">
                                <Search
                                    size={18}
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#AD477A]"
                                />

                                <input
                                    ref={inputRef}
                                    type="search"
                                    value={query}
                                    onChange={(event) =>
                                        handleQueryChange(event.target.value)
                                    }
                                    placeholder="Hanımeli'de ara..."
                                    aria-label="Arama kelimesi"
                                    className="w-full rounded-xl border border-[#F0D3DF] bg-[#FFF5F8] py-3.5 pl-11 pr-4 text-sm text-[#37243B] outline-none placeholder:text-[#9A8192] focus:border-[#AD477A]"
                                />
                            </div>

                            {normalizedQuery ? (
                                <div className="mt-3 max-h-[320px] overflow-y-auto">
                                    {results.length > 0 ? (
                                        <div className="space-y-1">
                                            {results.map((item) => {
                                                const details =
                                                    categoryDetails[item.category];

                                                const Icon = details.icon;

                                                return (
                                                    <Link
                                                        key={item.id}
                                                        href={item.href}
                                                        target={item.category === "opportunity" ? "_blank" : undefined}
                                                        rel={item.category === "opportunity" ? "noopener noreferrer" : undefined}
                                                        onClick={handleNavigate}
                                                        className="group flex items-start gap-3 rounded-xl px-3 py-3 transition hover:bg-[#FFF5F8]"
                                                    >
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#AD477A]">
                                                            <Icon size={18} />
                                                        </div>

                                                        <div className="min-w-0 flex-1">
                                                            <span className="text-[11px] font-bold text-[#AD477A]">
                                                                {details.label}
                                                            </span>

                                                            <p className="mt-0.5 line-clamp-2 text-sm font-bold text-[#37243B]">
                                                                {item.title}
                                                            </p>

                                                            <p className="mt-1 truncate text-xs text-slate-500">
                                                                {item.subtitle}
                                                            </p>
                                                        </div>

                                                        <ArrowUpRight
                                                            size={17}
                                                            className="mt-2 shrink-0 text-[#AD477A] opacity-60 transition group-hover:opacity-100"
                                                        />
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    ) : loading ? (
                                        <div className="px-4 py-9 text-center">
                                            <Search
                                                size={26}
                                                className="mx-auto animate-pulse text-[#AD477A]"
                                            />

                                            <p className="mt-3 text-sm font-semibold text-[#37243B]">
                                                Üreticiler aranıyor...
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="px-4 py-9 text-center">
                                            <Search
                                                size={26}
                                                className="mx-auto text-[#AD477A]"
                                            />

                                            <p className="mt-3 text-sm font-semibold text-[#37243B]">
                                                {searchError
                                                    ? "Üretici araması şu anda kullanılamıyor."
                                                    : "Sonuç bulunamadı."}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {searchError
                                                    ? "Biraz sonra tekrar deneyebilirsin."
                                                    : "Farklı bir kelime deneyebilirsin."}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="px-2 pb-1 pt-4 text-xs text-slate-500">
                                    Üretici, iş birliği veya duyuru arayabilirsin.
                                </p>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
