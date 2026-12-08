"use client";

/**
 * Kart ızgarası.
 *
 * Sadece `motion.div layout` sarmalayıcısını client tarafında tutmak
 * için var; eski sayfadaki ızgara animasyonu böylece korunuyor.
 */

import { motion } from "motion/react";

import ProducerCard from "@/components/producers/ProducerCard";
import type { ProducerListItem } from "@/lib/repositories/producers";

export default function ProducerGrid({
    producers,
}: {
    producers: ProducerListItem[];
}) {
    return (
        <motion.div layout className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {producers.map((producer) => (
                <ProducerCard key={producer.slug} producer={producer} />
            ))}
        </motion.div>
    );
}
