"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export default function InViewReveal({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    const reduceMotion = useReducedMotion();

    return (
        <motion.div
            initial={reduceMotion ? false : { opacity: 0.9, y: 9 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -24px 0px" }}
            transition={{ duration: 0.36, ease: "easeOut" }}
            className={`motion-reduce:transform-none! motion-reduce:opacity-100! ${className ?? ""}`}
        >
            {children}
        </motion.div>
    );
}
