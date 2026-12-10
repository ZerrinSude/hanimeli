import type { ReactNode } from "react";
import InViewReveal from "./InViewReveal";

export default function HanimeliPageIntro({
    label,
    icon,
    title,
    description,
    action,
}: {
    label: string;
    icon: ReactNode;
    title: string;
    description: string;
    action?: ReactNode;
}) {
    return (
        <header className="relative isolate overflow-hidden bg-heading text-white">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[url('/hanimeli-hero-background.svg')] bg-cover bg-right" />
            <InViewReveal className="mx-auto flex max-w-7xl flex-col items-start gap-4 px-5 py-7 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:py-10 lg:px-10">
                <div>
                    <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-[#F4C7DB]">
                        <span aria-hidden="true">{icon}</span>
                        {label}
                    </p>
                    <h1 className="text-3xl font-bold leading-tight tracking-[-0.045em] sm:text-4xl lg:text-5xl">
                        {title}
                    </h1>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-[#EADCE7]">{description}</p>
                </div>
                {action}
            </InViewReveal>
        </header>
    );
}
