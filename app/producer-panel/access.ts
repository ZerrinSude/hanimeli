import "server-only";
import { createSupabaseAuthServer } from "@/lib/supabase/auth-server";

export async function getProducerPanelAccess() {
    const supabase = await createSupabaseAuthServer();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError?.name === "AuthSessionMissingError") return { status: "signed-out" } as const;
    if (authError) return { status: "error" } as const;
    if (!user) return { status: "signed-out" } as const;

    const { data: profile, error } = await supabase
        .from("profiles")
        .select("role, first_name, last_name")
        .eq("id", user.id)
        .maybeSingle();

    if (error) return { status: "error" } as const;
    if (profile?.role !== "producer") return { status: "forbidden" } as const;

    return {
        status: "allowed",
        supabase,
        userId: user.id,
        name: [profile.first_name, profile.last_name].filter(Boolean).join(" "),
    } as const;
}
