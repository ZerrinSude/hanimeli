/**
 * Üretici detay sayfası.
 *
 * Not: klasör adı [id] olarak kaldı (grup projesinde yol değiştirmemek
 * için), fakat parametre artık üreticinin slug'ını taşıyor:
 * /producers/kutahya-toprak-izi-atolyesi-demo
 *
 * Her istekte sunucuda render edilir; seed yenilendiğinde yeniden build
 * almak gerekmez.
 */

import { connection } from "next/server";

import ProducerDetail from "@/components/ProducerDetail";
import {
    getProducerBySlug,
    getRelatedProducers,
} from "@/lib/repositories/producers";

/** Veri her istekte Supabase'den okunur (bkz. app/page.tsx açıklaması). */
export const instant = false;

export default async function ProducerPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    // Veri okumasını gerçek isteğe bağlar (bkz. app/producers/page.tsx).
    await connection();

    const { id: slug } = await params;

    const producer = await getProducerBySlug(slug);

    const relatedProducers = producer
        ? await getRelatedProducers(producer, 3)
        : [];

    return (
        <ProducerDetail
            producer={producer}
            relatedProducers={relatedProducers}
        />
    );
}
