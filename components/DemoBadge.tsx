/**
 * Kurgusal (is_demo = true) kayıtların yanında gösterilen küçük etiket.
 * Mevcut arayüz paletini kullanır; yeni renk veya yerleşim getirmez.
 *
 * Aşama 3'te üretici kartlarına ve detay sayfasına bağlanacak.
 */
export default function DemoBadge({
    className = "",
}: {
    className?: string;
}) {
    return (
        <span
            title="Bu profil tanıtım amaçlı hazırlanmış kurgusal bir örnektir."
            className={`inline-flex items-center rounded-full border border-[#F0D3DF] bg-[#FFF0F5] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#AD477A] ${className}`}
        >
            Örnek Profil
        </span>
    );
}
