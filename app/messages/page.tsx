
import { redirect } from "next/navigation";

export default function MessagesPage() {
    // Supabase Auth entegrasyonu tamamlanana kadar
    // mesajlaşma sayfasına erişimi kapatıyoruz.
    redirect("/giris?redirect=%2Fmessages");
}
