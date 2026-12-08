
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";

import GlobalSearch from "./GlobalSearch";
import Button from "./ui/Button";

const navigation = [
    { label: "Ana Sayfa", href: "/" },
    { label: "Üreticileri Keşfet", href: "/producers" },
    { label: "İş Birlikleri", href: "/collaborations" },
    { label: "Fırsatlar", href: "/opportunities" },
    { label: "Hikâyeler", href: "/stories" },
];

export default function Navbar() {
    const pathname = usePathname();

    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 24);
        };

        handleScroll();

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    return (
        <motion.header
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
                duration: 0.65,
                ease: "easeOut",
            }}
            className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled
                    ? "border-b border-[#F0D3DF]/70 bg-white/90 shadow-sm backdrop-blur-xl"
                    : "bg-white"
                }`}
        >
            {/* Navbar */}
            <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">

                {/* Logo */}
                <Link
                    href="/"
                    className="shrink-0 text-[29px] font-extrabold tracking-[-0.07em] text-[#37243B]"
                >
                    Hanımeli
                    <span className="text-[#AD477A]">.</span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-7 lg:flex">
                    {navigation.map((item) => {
                        const active = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`group relative py-2 text-[13px] font-semibold transition-colors ${active
                                        ? "text-[#AD477A]"
                                        : "text-[#59465C] hover:text-[#AD477A]"
                                    }`}
                            >
                                {item.label}

                                <span
                                    className={`absolute bottom-0 left-0 h-[2px] bg-[#AD477A] transition-all duration-300 ${active
                                            ? "w-full"
                                            : "w-0 group-hover:w-full"
                                        }`}
                                />
                            </Link>
                        );
                    })}
                </nav>

                {/* Desktop Actions */}
                <div className="hidden items-center gap-3 lg:flex">

                    {/* Site Genelinde Arama */}
                    <GlobalSearch />

                    <Button
                        href="/giris"
                        variant="ghost"
                        size="md"
                        className="text-[#37243B] hover:text-[#AD477A]"
                    >
                        Giriş Yap
                    </Button>

                    <Button
                        href="/kayit"
                        variant="primary"
                        size="sm"
                        className="transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#AD477A]/20"
                    >
                        Üretici Ol

                        <ArrowUpRight
                            size={17}
                            className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                    </Button>
                </div>

                {/* Mobile Menu Button */}
                <button
                    type="button"
                    aria-label={
                        menuOpen
                            ? "Menüyü kapat"
                            : "Menüyü aç"
                    }
                    aria-expanded={menuOpen}
                    aria-controls="mobile-navigation"
                    onClick={() => setMenuOpen((current) => !current)}
                    className="rounded-xl border border-[#F0D3DF] bg-[#FFF5F8] p-2.5 text-[#AD477A] transition-colors hover:bg-[#F9E7EF] lg:hidden"
                >
                    {menuOpen ? (
                        <X size={22} />
                    ) : (
                        <Menu size={22} />
                    )}
                </button>
            </div>

            {/* Mobile Navigation */}
            <AnimatePresence>
                {menuOpen && (
                    <motion.nav
                        id="mobile-navigation"
                        initial={{
                            opacity: 0,
                            height: 0,
                        }}
                        animate={{
                            opacity: 1,
                            height: "auto",
                        }}
                        exit={{
                            opacity: 0,
                            height: 0,
                        }}
                        transition={{
                            duration: 0.25,
                        }}
                        className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-[#F0D3DF] bg-white lg:hidden"
                    >
                        <div className="flex flex-col gap-1 px-5 py-5">

                            {/* Mobile Global Search */}
                            <div className="mb-3 rounded-xl border border-[#F0D3DF] bg-[#FFF5F8] p-2">
                                <GlobalSearch
                                    mobile
                                    onNavigate={() => setMenuOpen(false)}
                                />
                            </div>

                            {/* Mobile Links */}
                            {navigation.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMenuOpen(false)}
                                    className={`rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${pathname === item.href
                                            ? "bg-[#FFF0F5] text-[#AD477A]"
                                            : "text-[#59465C] hover:bg-[#FFF5F8] hover:text-[#AD477A]"
                                        }`}
                                >
                                    {item.label}
                                </Link>
                            ))}

                            {/* Mobile Auth Buttons */}
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <Button
                                    href="/giris"
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => setMenuOpen(false)}
                                    className="w-full rounded-xl"
                                >
                                    Giriş Yap
                                </Button>

                                <Button
                                    href="/kayit"
                                    variant="primary"
                                    size="sm"
                                    onClick={() => setMenuOpen(false)}
                                    className="w-full rounded-xl"
                                >
                                    Üretici Ol
                                </Button>
                            </div>
                        </div>
                    </motion.nav>
                )}
            </AnimatePresence>
        </motion.header>
    );
}
