
"use client";

import { useRef, type PointerEvent } from "react";
import {
    motion,
    useMotionValue,
    useReducedMotion,
    useSpring,
    useTransform,
} from "motion/react";
import { Sparkles } from "lucide-react";

const photos = [
    {
        id: 1,
        label: "Seramik",
        src: "https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?w=700&auto=format&fit=crop&q=85",
        className:
            "left-[3%] top-[4%] h-[43%] w-[42%] -rotate-[8deg]",
        offset: -18,
        delay: 0.1,
    },
    {
        id: 2,
        label: "El Emeği",
        src: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=700&auto=format&fit=crop&q=85",
        className:
            "right-[3%] top-[2%] h-[39%] w-[42%] rotate-[7deg]",
        offset: 20,
        delay: 0.25,
    },
    {
        id: 3,
        label: "Doğal Ürünler",
        src: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=700&auto=format&fit=crop&q=85",
        className:
            "left-[8%] bottom-[5%] h-[39%] w-[42%] rotate-[6deg]",
        offset: 16,
        delay: 0.4,
    },
    {
        id: 4,
        label: "Tasarım",
        src: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=700&auto=format&fit=crop&q=85",
        className:
            "right-[7%] bottom-[6%] h-[42%] w-[42%] -rotate-[6deg]",
        offset: -18,
        delay: 0.55,
    },
];

type Photo = (typeof photos)[number];

type PhotoCardProps = {
    photo: Photo;
    pointerX: ReturnType<typeof useSpring>;
    pointerY: ReturnType<typeof useSpring>;
    reducedMotion: boolean;
};

function PhotoCard({
    photo,
    pointerX,
    pointerY,
    reducedMotion,
}: PhotoCardProps) {
    const x = useTransform(
        pointerX,
        [-0.5, 0.5],
        [-photo.offset, photo.offset]
    );

    const y = useTransform(
        pointerY,
        [-0.5, 0.5],
        [-photo.offset * 0.6, photo.offset * 0.6]
    );

    return (
        <motion.div
            initial={
                reducedMotion
                    ? false
                    : { opacity: 0, y: 55, scale: 0.88 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
                duration: 0.8,
                delay: photo.delay,
                ease: [0.22, 1, 0.36, 1],
            }}
            className={`absolute ${photo.className}`}
        >
            <motion.div
                style={reducedMotion ? undefined : { x, y }}
                className="relative h-full w-full overflow-hidden rounded-[20px] border-[4px] border-white/85 bg-[#E6A7C4] shadow-[0_18px_40px_rgba(0,0,0,0.28)]"
            >
                <img
                    src={photo.src}
                    alt={`${photo.label} üretimini temsil eden fotoğraf`}
                    className="h-full w-full object-cover"
                    draggable={false}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#37243B]/55 via-transparent to-transparent" />

                <span className="absolute bottom-2.5 left-2.5 rounded-full border border-white/30 bg-[#37243B]/50 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                    {photo.label}
                </span>
            </motion.div>
        </motion.div>
    );
}

export default function AnimatedProducerCollage() {
    const containerRef = useRef<HTMLDivElement>(null);
    const reducedMotion = Boolean(useReducedMotion());

    const pointerX = useMotionValue(0);
    const pointerY = useMotionValue(0);

    const smoothX = useSpring(pointerX, {
        stiffness: 65,
        damping: 22,
    });

    const smoothY = useSpring(pointerY, {
        stiffness: 65,
        damping: 22,
    });

    const handlePointerMove = (
        event: PointerEvent<HTMLDivElement>
    ) => {
        if (reducedMotion || event.pointerType === "touch") return;

        const bounds =
            containerRef.current?.getBoundingClientRect();

        if (!bounds) return;

        pointerX.set(
            (event.clientX - bounds.left) / bounds.width - 0.5
        );

        pointerY.set(
            (event.clientY - bounds.top) / bounds.height - 0.5
        );
    };

    const resetPointer = () => {
        pointerX.set(0);
        pointerY.set(0);
    };

    return (
        <div
            ref={containerRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={resetPointer}
            className="relative mx-auto h-[290px] w-full max-w-[430px] xl:h-[340px]"
        >
            {/* Arka plan ışığı */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#AD477A]/25 blur-[65px]" />

            {/* Fotoğraflar */}
            {photos.map((photo) => (
                <PhotoCard
                    key={photo.id}
                    photo={photo}
                    pointerX={smoothX}
                    pointerY={smoothY}
                    reducedMotion={reducedMotion}
                />
            ))}

            {/* Ortadaki mesaj */}
            <motion.div
                initial={
                    reducedMotion
                        ? false
                        : { opacity: 0, scale: 0.85 }
                }
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.75 }}
                className="pointer-events-none absolute left-1/2 top-1/2 z-20 w-[175px] -translate-x-1/2 -translate-y-1/2 rounded-[20px] border border-white/25 bg-[#37243B]/90 p-4 text-center shadow-[0_15px_40px_rgba(0,0,0,0.3)] backdrop-blur-xl"
            >
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#AD477A] text-white">
                    <Sparkles size={17} />
                </div>

                <p className="text-sm font-bold leading-5 text-white">
                    Her üretimin
                    <br />
                    bir hikâyesi var.
                </p>

                <div className="mx-auto mt-3 h-[2px] w-9 rounded-full bg-[#E6A7C4]" />
            </motion.div>
        </div>
    );
}
