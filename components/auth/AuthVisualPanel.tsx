import type { ReactNode } from "react";
import InViewReveal from "@/components/ui/InViewReveal";
import AnimatedProducerCollage from "./AnimatedProducerCollage";

export default function AuthVisualPanel({
    label,
    title,
    accent,
    description,
    caption,
}: {
    label: ReactNode;
    title: string;
    accent: string;
    description: string;
    caption?: string;
}) {
    return (
        <section className="relative isolate hidden min-w-0 items-center overflow-hidden bg-heading px-8 py-10 text-white lg:flex xl:px-12">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[url('/hanimeli-hero-background.svg')] bg-cover bg-right" />
            <InViewReveal className="mx-auto w-full max-w-[520px]">
                <p className="mb-4 flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-[#F4C7DB]">
                    {label}
                </p>
                <h2 className="text-3xl font-bold leading-[1.14] tracking-[-0.045em] xl:text-[42px]">
                    {title}
                    <br />
                    <span className="bg-gradient-to-r from-[#E6A7C4] via-[#F3C7D9] to-[#FFF0F5] bg-clip-text text-transparent">
                        {accent}
                    </span>
                </h2>
                <p className="mt-3 max-w-md text-sm leading-7 text-[#EADCE7]">{description}</p>
                <div className="mt-4">
                    <AnimatedProducerCollage />
                </div>
                {caption && <p className="mt-1 text-center text-xs tracking-wide text-[#E6A7C4]">{caption}</p>}
            </InViewReveal>
        </section>
    );
}
