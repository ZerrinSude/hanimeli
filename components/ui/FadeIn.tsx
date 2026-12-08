"use client";

/**
 * Giriş animasyonu sarmalayıcısı.
 *
 * `motion/react` paketi "use client" ile işaretli olmadığı için bir
 * Server Component içinde doğrudan <motion.div> kullanılamıyor. Bu küçük
 * client bileşeni sayesinde sayfa Server Component olarak kalırken
 * mevcut animasyonlar birebir korunuyor; içerik (children) sunucuda
 * render edilmeye devam ediyor.
 */

import type { ReactNode } from "react";
import { motion } from "motion/react";

export default function FadeIn({
    children,
    className,
    y = 25,
    duration = 0.6,
    delay = 0,
}: {
    children: ReactNode;
    className?: string;
    y?: number;
    duration?: number;
    delay?: number;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration, delay }}
            className={className}
        >
            {children}
        </motion.div>
    );
}
