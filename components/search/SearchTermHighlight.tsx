import { normalizeSearchText } from "@/lib/search/normalize-text";

export default function SearchTermHighlight({ text, terms }: { text: string; terms: string[] }) {
    if (!terms.length) return text;

    return text.split(/(\s+)/).map((part, index) =>
        terms.some((term) => normalizeSearchText(part).includes(term)) ? (
            <mark key={index} className="rounded bg-[#FBE5EF] text-[#803158]">{part}</mark>
        ) : part
    );
}
