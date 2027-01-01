
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, LoaderCircle } from "lucide-react";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Props = {
    recipientId: string | null;
};

export default function StartConversationButton({
    recipientId,
}: Props) {
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [currentUserId, setCurrentUserId] =
        useState<string | null>(null);

    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
        const supabase = createSupabaseBrowserClient();
        let mounted = true;

        const loadUser = async () => {
            try {
                const {
                    data: { user },
                } = await supabase.auth.getUser();

                if (mounted) {
                    setCurrentUserId(user?.id ?? null);
                }
            } finally {
                if (mounted) {
                    setAuthLoading(false);
                }
            }
        };

        void loadUser();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                if (mounted) {
                    setCurrentUserId(
                        session?.user.id ?? null
                    );
                    setAuthLoading(false);
                }
            }
        );

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);
    const startConversation = async () => {
        if (loading) return;

        setError("");

        if (!recipientId) {
            setError(
                "Bu üreticinin henüz aktif bir Hanımeli hesabı bulunmuyor."
            );
            return;
        }

        setLoading(true);

        try {
            const supabase = createSupabaseBrowserClient();

            const {
                data: { user },
                error: authError,
            } = await supabase.auth.getUser();

            if (authError || !user) {
                router.push("/giris?redirect=" + encodeURIComponent(window.location.pathname));
                return;
            }

            if (user.id === recipientId) {
                setError(
                    "Kendi hesabına mesaj gönderemezsin."
                );
                return;
            }

            const [participantOne, participantTwo] = [
                user.id,
                recipientId,
            ].sort();

            const { data: existing, error: findError } =
                await supabase
                    .from("conversations")
                    .select("id")
                    .eq("participant_one", participantOne)
                    .eq("participant_two", participantTwo)
                    .maybeSingle();

            if (findError) throw findError;

            if (existing) {
                router.push(
                    `/messages?conversation=${existing.id}`
                );
                return;
            }

            const { data: created, error: createError } =
                await supabase
                    .from("conversations")
                    .insert({
                        participant_one: participantOne,
                        participant_two: participantTwo,
                    })
                    .select("id")
                    .single();

            if (createError?.code === "23505") {
                const { data: duplicate, error: retryError } =
                    await supabase
                        .from("conversations")
                        .select("id")
                        .eq("participant_one", participantOne)
                        .eq("participant_two", participantTwo)
                        .single();

                if (retryError) throw retryError;

                router.push(
                    `/messages?conversation=${duplicate.id}`
                );
                return;
            }

            if (createError) throw createError;

            router.push(
                `/messages?conversation=${created.id}`
            );
        } catch (err) {
            console.error(err);

            setError(
                "Konuşma başlatılamadı. Lütfen tekrar dene."
            );
        } finally {
            setLoading(false);
        }
    };
    if (authLoading) {
        return null;
    }

    if (currentUserId && currentUserId === recipientId) {
        return null;
    }

    if (!recipientId) {
        return (
            <p className="rounded-xl bg-[#FFF5F8] px-4 py-3 text-xs leading-6 text-slate-500">
                Bu üreticinin henüz aktif bir Hanımeli hesabı
                bulunmuyor.
            </p>
        );
    }
    return (
        <div className="w-full">
            <button
                type="button"
                onClick={startConversation}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#AD477A] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#963A69] disabled:cursor-not-allowed disabled:opacity-60"
            >
                {loading ? (
                    <LoaderCircle
                        size={19}
                        className="animate-spin"
                    />
                ) : (
                    <MessageCircle size={19} />
                )}

                {loading
                    ? "Konuşma açılıyor..."
                    : "Mesaj Gönder"}
            </button>

            {error && (
                <p
                    role="alert"
                    className="mt-3 rounded-xl border border-[#F0D3DF] bg-[#FFF5F8] px-3 py-2.5 text-xs leading-5 text-[#AD477A]"
                >
                    {error}
                </p>
            )}
        </div>
    );
}
