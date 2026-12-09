"use server";

import { revalidatePath } from "next/cache";
import { getProducerPanelAccess } from "./access";

type SaveState =
    | { status: "idle" }
    | { status: "error"; message: string }
    | { status: "success"; message: string };

export async function saveProducerProfile(
    _previous: SaveState,
    formData: FormData
): Promise<SaveState> {
    const access = await getProducerPanelAccess();
    if (access.status === "signed-out") {
        return { status: "error", message: "Oturumunuz sona erdi. Lütfen yeniden giriş yapın." };
    }
    if (access.status === "forbidden") {
        return { status: "error", message: "Bu işlem yalnızca üretici hesaplarına açıktır." };
    }
    if (access.status === "error") {
        return { status: "error", message: "Oturum doğrulanamadı. Lütfen tekrar deneyin." };
    }

    const field = (name: string) => {
        const value = formData.get(name);
        return typeof value === "string" ? value.trim() : "";
    };
    const list = (name: string) => field(name).split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
    const displayName = field("display_name");
    const brand = field("brand");
    const cityId = field("city_id");
    const sectorId = field("sector_id");
    const capacity = field("capacity");
    const shortDescription = field("short_description");
    const story = field("story");
    const website = field("website");
    const instagram = field("instagram");
    const publish = field("intent") === "publish";
    const error = (message: string): SaveState => ({ status: "error", message });

    if (
        !displayName || !brand || !/^[1-9]\d*$/.test(cityId) ||
        !/^[1-9]\d*$/.test(sectorId) || !["small", "medium", "large"].includes(capacity)
    ) {
        return error("Üretici adı, marka, şehir, sektör ve üretim kapasitesi alanlarını doldurun.");
    }
    if (publish && (!shortDescription || !story)) {
        return error("Yayınlamak için kısa açıklamanızı ve hikâyenizi yazın.");
    }
    if (website && !/^https?:\/\/[^\s]+$/i.test(website)) {
        return error("Web sitesi adresini https:// veya http:// ile başlayan bir bağlantı olarak girin.");
    }
    if (
        instagram && !/^@?[A-Za-z0-9_.]+$/.test(instagram) &&
        !/^https?:\/\/(www\.)?instagram\.com\/[^\s]+$/i.test(instagram)
    ) {
        return error("Instagram kullanıcı adınızı veya profil bağlantınızı girin.");
    }

    const { data, error: saveError } = await access.supabase
        .rpc("save_producer_profile", {
            p_display_name: displayName,
            p_brand: brand,
            p_city_id: cityId,
            p_sector_id: sectorId,
            p_capacity: capacity,
            p_short_description: shortDescription,
            p_story: story,
            p_specialties: list("specialties"),
            p_interests: list("interests"),
            p_contact_phone: field("contact_phone") || null,
            p_contact_email: field("contact_email") || null,
            p_instagram: instagram || null,
            p_website: website || null,
            p_publish: publish,
        })
        .single<{ slug: string; is_published: boolean }>();

    if (saveError || !data) {
        if (saveError?.code === "23503") return error("Şehir ve sektör seçiminizi kontrol edin.");
        if (saveError?.code === "22023") return error("Profil alanlarını kontrol edin. Yayımlanan profillerde kısa açıklama ve hikâye zorunludur.");
        return error("Profil kaydedilemedi. Lütfen tekrar deneyin.");
    }

    revalidatePath("/producer-panel");
    if (data.is_published) {
        revalidatePath(`/producers/${data.slug}`);
        revalidatePath("/producers");
        revalidatePath("/");
        revalidatePath("/stories");
    }
    return {
        status: "success",
        message: publish ? "Üretici profiliniz yayımlandı." : "Profil bilgileriniz kaydedildi.",
    };
}
