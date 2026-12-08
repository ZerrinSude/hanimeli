import type { ReactNode } from "react";

/**
 * Elasticsearch highlight parçalarını güvenli şekilde basar.
 *
 * ES'ten HTML etiketi değil `<<<` / `>>>` ayracı isteniyor (bkz.
 * lib/search/producers.ts). Burada metin bu ayraçlara göre bölünüp
 * gerçek React elementleri üretiliyor. Böylece `dangerouslySetInnerHTML`
 * hiç kullanılmıyor ve üretici metinleri üzerinden HTML/script
 * enjeksiyonu mümkün olmuyor.
 */

const OPEN = "<<<";
const CLOSE = ">>>";

type Segment = {
    text: string;
    marked: boolean;
};

function splitSegments(value: string): Segment[] {
    const segments: Segment[] = [];
    let rest = value;

    while (rest.length > 0) {
        const open = rest.indexOf(OPEN);

        if (open === -1) {
            segments.push({ text: rest, marked: false });
            break;
        }

        const close = rest.indexOf(CLOSE, open + OPEN.length);

        if (close === -1) {
            // Eşi bulunamayan ayraç: metni olduğu gibi bırak.
            segments.push({ text: rest, marked: false });
            break;
        }

        if (open > 0) {
            segments.push({ text: rest.slice(0, open), marked: false });
        }

        segments.push({
            text: rest.slice(open + OPEN.length, close),
            marked: true,
        });

        rest = rest.slice(close + CLOSE.length);
    }

    return segments;
}

export default function Highlight({
    text,
    fallback,
}: {
    /** ES'ten gelen, ayraç içeren parça. Yoksa `fallback` basılır. */
    text?: string;
    /** Vurgusuz normal metin. */
    fallback: string;
}): ReactNode {
    if (!text) {
        return fallback;
    }

    return (
        <>
            {splitSegments(text).map((segment, index) =>
                segment.marked ? (
                    <mark
                        key={index}
                        className="rounded bg-[#FBE7EF] px-0.5 font-semibold text-[#AD477A]"
                    >
                        {segment.text}
                    </mark>
                ) : (
                    <span key={index}>{segment.text}</span>
                )
            )}
        </>
    );
}
