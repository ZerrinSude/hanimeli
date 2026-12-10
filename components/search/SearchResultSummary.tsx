export default function SearchResultSummary({
    query,
    count,
    onClear,
    className = "",
}: {
    query: string;
    count: number | null;
    onClear: () => void;
    className?: string;
}) {
    return (
        <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-soft-border bg-white px-4 py-3 ${className}`}>
            <div className="min-w-0">
                <h3 className="text-sm font-bold text-heading">Arama sonuçları</h3>
                <p role="status" className="mt-1 break-words text-sm text-muted-text">
                    <span className="font-semibold text-heading">“{query}”</span>
                    {count === null ? " aranıyor…" : ` için ${count} eşleşme`}
                </p>
            </div>
            <button
                type="button"
                onClick={onClear}
                className="rounded-full border border-soft-border px-3 py-2 text-xs font-semibold text-brand hover:bg-soft-bg focus-visible:outline-2 focus-visible:outline-brand"
            >
                Aramayı temizle
            </button>
        </div>
    );
}
