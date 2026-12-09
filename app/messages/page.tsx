import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createSupabaseAuthServer } from "@/lib/supabase/auth-server";
import MessagesClient from "./MessagesClient";

async function AuthenticatedMessages() {
    await connection();

    const supabase = await createSupabaseAuthServer();

    const {
        data: { user },
        error,
    } = await supabase.auth.getUser();

    if (error || !user) {
        redirect("/giris?redirect=%2Fmessages");
    }

    return <MessagesClient userId={user.id} />;
}

export default function MessagesPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-[#FFF5F8]">
                    <p className="animate-pulse text-sm font-semibold text-[#AD477A]">
                        Mesajlar yükleniyor...
                    </p>
                </div>
            }
        >
            <AuthenticatedMessages />
        </Suspense>
    );
}