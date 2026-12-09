
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";

import {
    X,
    PenLine,
    Send,
    LoaderCircle,
    ChevronDown,
} from "lucide-react";

import {
    communityCategories,
    type CommunityCategory,
} from "@/data/mockCommunity";

import {
    createCommunityPost,
} from "@/lib/repositories/community";

type Props = {
    open: boolean;
    onClose: () => void;
    onCreated: () => void;
};

export default function CreatePostModal({
    open,
    onClose,
    onCreated,
}: Props) {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");

    const [category, setCategory] =
        useState<CommunityCategory>("Genel");

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open) return;

        const previousOverflow =
            document.body.style.overflow;

        document.body.style.overflow = "hidden";

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape" && !submitting) {
                onClose();
            }
        };

        document.addEventListener(
            "keydown",
            handleEscape
        );

        return () => {
            document.body.style.overflow =
                previousOverflow;

            document.removeEventListener(
                "keydown",
                handleEscape
            );
        };
    }, [open, onClose, submitting]);

    const resetForm = () => {
        setTitle("");
        setContent("");
        setCategory("Genel");
        setError("");
    };

    const handleClose = () => {
        if (submitting) return;

        resetForm();
        onClose();
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (submitting) return;

        setError("");

        if (!title.trim() || !content.trim()) {
            setError(
                "Başlık ve içerik alanlarını doldurmalısın."
            );
            return;
        }

        setSubmitting(true);

        try {
            await createCommunityPost(
                title,
                content,
                category
            );
        } catch (err) {
            console.error(
                "Gönderi oluşturulamadı:",
                err
            );

            setError(
                "Gönderi paylaşılamadı. Lütfen tekrar dene."
            );

            setSubmitting(false);
            return;
        }

        setSubmitting(false);
        resetForm();
        onClose();
        onCreated();
    };

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={handleClose}
                    className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#37243B]/50 p-4 backdrop-blur-sm"
                >
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-post-title"
                        initial={{
                            opacity: 0,
                            y: 20,
                            scale: 0.97,
                        }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                        }}
                        exit={{
                            opacity: 0,
                            y: 20,
                            scale: 0.97,
                        }}
                        transition={{ duration: 0.2 }}
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                        className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-[26px] bg-white shadow-2xl"
                    >
                        {/* Modal başlığı */}
                        <div className="flex items-start gap-4 border-b border-[#F0DCE5] p-6">

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FBE5EF] text-[#AD477A]">
                                <PenLine size={23} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <h2
                                    id="create-post-title"
                                    className="text-xl font-bold text-[#37243B]"
                                >
                                    Yeni Gönderi Oluştur
                                </h2>

                                <p className="mt-1.5 text-xs leading-5 text-slate-500">
                                    Deneyimlerini Hanımeli
                                    topluluğuyla paylaş.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={submitting}
                                aria-label="Pencereyi kapat"
                                className="rounded-xl p-2 text-slate-400 transition hover:bg-[#FFF0F6] hover:text-[#AD477A]"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        {/* Gönderi formu */}
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5 p-6"
                        >
                            {/* Kategori */}
                            <div>
                                <label
                                    htmlFor="post-category"
                                    className="mb-2 block text-sm font-semibold text-[#37243B]"
                                >
                                    Kategori
                                </label>

                                <div className="relative">
                                    <select
                                        id="post-category"
                                        value={category}
                                        disabled={submitting}
                                        onChange={(event) =>
                                            setCategory(
                                                event.target.value as CommunityCategory
                                            )
                                        }
                                        className="w-full appearance-none rounded-xl border border-[#F0DCE5] bg-[#FFF9FB] px-4 py-3.5 pr-10 text-sm text-[#37243B] outline-none transition focus:border-[#AD477A]"
                                    >
                                        {communityCategories.map(
                                            (item) => (
                                                <option
                                                    key={item}
                                                    value={item}
                                                >
                                                    {item}
                                                </option>
                                            )
                                        )}
                                    </select>

                                    <ChevronDown
                                        size={18}
                                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#AD477A]"
                                    />
                                </div>
                            </div>

                            {/* Başlık */}
                            <div>
                                <label
                                    htmlFor="post-title"
                                    className="mb-2 block text-sm font-semibold text-[#37243B]"
                                >
                                    Gönderi başlığı
                                </label>

                                <input
                                    id="post-title"
                                    autoFocus
                                    required
                                    maxLength={150}
                                    value={title}
                                    disabled={submitting}
                                    onChange={(event) =>
                                        setTitle(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Paylaşımına bir başlık yaz..."
                                    className="w-full rounded-xl border border-[#F0DCE5] bg-[#FFF9FB] px-4 py-3.5 text-sm text-[#37243B] outline-none transition placeholder:text-slate-400 focus:border-[#AD477A]"
                                />

                                <p className="mt-1.5 text-right text-[11px] text-slate-400">
                                    {title.length} / 150
                                </p>
                            </div>

                            {/* İçerik */}
                            <div>
                                <label
                                    htmlFor="post-content"
                                    className="mb-2 block text-sm font-semibold text-[#37243B]"
                                >
                                    Gönderi içeriği
                                </label>

                                <textarea
                                    id="post-content"
                                    required
                                    rows={6}
                                    maxLength={5000}
                                    value={content}
                                    disabled={submitting}
                                    onChange={(event) =>
                                        setContent(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Toplulukla neler paylaşmak istersin?"
                                    className="w-full resize-y rounded-xl border border-[#F0DCE5] bg-[#FFF9FB] px-4 py-3.5 text-sm leading-7 text-[#37243B] outline-none transition placeholder:text-slate-400 focus:border-[#AD477A]"
                                />

                                <p className="mt-1.5 text-right text-[11px] text-slate-400">
                                    {content.length} / 5000
                                </p>
                            </div>

                            {/* Hata mesajı */}
                            {error && (
                                <p
                                    role="alert"
                                    className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs leading-6 text-red-600"
                                >
                                    {error}
                                </p>
                            )}

                            {/* Butonlar */}
                            <div className="flex flex-wrap justify-end gap-3 border-t border-[#F0DCE5] pt-5">

                                <button
                                    type="button"
                                    onClick={handleClose}
                                    disabled={submitting}
                                    className="rounded-xl border border-[#F0DCE5] px-5 py-3 text-sm font-semibold text-[#766575] transition hover:bg-[#FFF5F8] disabled:opacity-50"
                                >
                                    Vazgeç
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        submitting ||
                                        !title.trim() ||
                                        !content.trim()
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#AD477A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#963A69] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {submitting ? (
                                        <LoaderCircle
                                            size={17}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Send size={17} />
                                    )}

                                    {submitting
                                        ? "Paylaşılıyor..."
                                        : "Gönderiyi Paylaş"}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
