import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import Button from "@/components/ui/Button";

const platformLinks = [
    { label: "Ana Sayfa", href: "/" },
    { label: "Üreticileri Keşfet", href: "/producers" },
    { label: "İş Birlikleri", href: "/collaborations" },
    { label: "Üretici Hikâyeleri", href: "/stories" },
];

const opportunityLinks = [
    { label: "Fırsatlar ve Duyurular", href: "/opportunities" },
    { label: "Eğitim Programları", href: "/opportunities?category=egitim" },
    { label: "Destek Programları", href: "/opportunities?category=destek" },
    { label: "Mentorluk", href: "/opportunities?category=mentorluk" },
];

export default function Footer() {
    return (
        <footer className="bg-gradient-to-b from-[#37243B] via-[#302033] to-[#241A29] px-6 pt-20 text-white lg:px-8">
            <div className="mx-auto max-w-7xl">
                <div className="grid gap-12 border-b border-white/10 pb-16 md:grid-cols-2 lg:grid-cols-4">
                    {/* Brand */}
                    <div className="lg:col-span-1">
                        <Link
                            href="/"
                            className="inline-flex items-center text-4xl font-extrabold tracking-[-0.07em]"
                        >
                            Hanımeli<span className="text-[#E6A7C4]">.</span>
                        </Link>

                        <p className="mt-6 max-w-xs text-sm leading-7 text-[#D7C5D2]">
                            Kadın üreticileri bir araya getiren,
                            yeni iş birliklerini destekleyen ve
                            girişimcilik fırsatlarını görünür
                            kılan dijital platform.
                        </p>

                        <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#F2C9DC]">
                            <Heart size={15} />
                            Birlikte üret, birlikte büyü.
                        </div>
                    </div>

                    {/* Platform */}
                    <div>
                        <h3 className="text-sm font-bold text-white">Platform</h3>
                        <div className="mt-6 flex flex-col gap-4">
                            {platformLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="w-fit text-sm text-[#D7C5D2] transition-colors hover:text-[#E6A7C4]"
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Opportunities */}
                    <div>
                        <h3 className="text-sm font-bold text-white">Fırsatlar</h3>
                        <div className="mt-6 flex flex-col gap-4">
                            {opportunityLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="w-fit text-sm text-[#D7C5D2] transition-colors hover:text-[#E6A7C4]"
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Join */}
                    <div>
                        <h3 className="text-sm font-bold text-white">Topluluğa Katıl</h3>
                        <p className="mt-6 text-sm leading-7 text-[#D7C5D2]">
                            Kendi üretici profilini oluştur,
                            çalışmalarını tanıt ve yeni
                            bağlantılar keşfet.
                        </p>
                        <div className="mt-6 flex justify-start">
                            <Button
                                href="/kayit"
                                variant="inverse"
                                size="md"
                                className="!h-[46px] !min-h-0 !px-[26px]"
                            >
                                Üretici Ol
                                <ArrowUpRight size={18} />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="flex flex-col gap-4 py-7 text-xs text-[#BFA9BC] md:flex-row md:items-center md:justify-between">
                    <p>© 2026 Hanımeli. Tüm hakları saklıdır.</p>
                    <p>Kadın üreticilerin dijital dayanışma platformu.</p>
                </div>
            </div>
        </footer>
    );
}
