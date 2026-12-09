
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
    ArrowUpRight,
    Menu,
    X,
    UserRound,
    ChevronDown,
    LogOut,
    Store,
    Settings,
    LayoutDashboard,
    MessageCircle,
} from "lucide-react";

import GlobalSearch from "./GlobalSearch";
import Button from "./ui/Button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const navigation = [
    { label: "Ana Sayfa", href: "/" },
    { label: "Üreticileri Keşfet", href: "/producers" },
    { label: "İş Birlikleri", href: "/collaborations" },
    { label: "Fırsatlar", href: "/opportunities" },
    { label: "Hikâyeler", href: "/stories" },
    { label: "Topluluk", href: "/community" },
];

type UserProfile = {
    id: string;
    first_name: string;
    last_name: string;
    role: "producer" | "customer";
};

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();

    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [menuPath, setMenuPath] = useState(pathname);
    const [unread, setUnread] = useState({ userId: "", count: 0 });

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [authLoading, setAuthLoading] = useState(true);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [authError, setAuthError] = useState("");

    const accountRef = useRef<HTMLDivElement>(null);
    const profileId = profile?.id;
    const unreadCount = profileId && unread.userId === profileId ? unread.count : 0;

    if (menuPath !== pathname) {
        setMenuPath(pathname);
        setMenuOpen(false);
        setAccountOpen(false);
    }

    useEffect(() => {
        if (!profileId) return;

        const supabase = createSupabaseBrowserClient();
        let active = true;
        let request = 0;
        const loadUnread = async () => {
            const current = ++request;
            const { count, error } = await supabase.from("messages")
                .select("id", { count: "exact", head: true })
                .neq("sender_id", profileId)
                .is("read_at", null);
            if (active && current === request && !error) {
                setUnread({ userId: profileId, count: count ?? 0 });
            }
        };

        void loadUnread();
        const channel = supabase.channel(`navbar-unread-${profileId}`)
            .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, loadUnread)
            .subscribe((status) => {
                if (status === "SUBSCRIBED") void loadUnread();
            });
        window.addEventListener("focus", loadUnread);
        return () => {
            active = false;
            window.removeEventListener("focus", loadUnread);
            void supabase.removeChannel(channel);
        };
    }, [profileId]);

    // Kullanıcı oturumu ve profil bilgileri
    useEffect(() => {
        const supabase = createSupabaseBrowserClient();

        let mounted = true;
        let requestId = 0;

        const loadProfile = async () => {
            const currentRequest = ++requestId;

            try {
                const {
                    data: { user },
                    error: userError,
                } = await supabase.auth.getUser();

                if (!mounted || currentRequest !== requestId) return;

                if (!user) {
                    setProfile(null);
                    setIsAuthenticated(false);
                    setAuthError("");
                    return;
                }

                if (userError) {
                    throw userError;
                }

                setIsAuthenticated(true);

                const { data, error } = await supabase
                    .from("profiles")
                    .select("id, first_name, last_name, role")
                    .eq("id", user.id)
                    .single();

                if (!mounted || currentRequest !== requestId) return;

                if (error) {
                    setProfile(null);
                    setAuthError("Profil bilgileri alınamadı.");
                } else {
                    setProfile(data as UserProfile);
                    setAuthError("");
                }
            } catch {
                if (mounted && currentRequest === requestId) {
                    setAuthError("Oturum bilgileri alınamadı.");
                }
            } finally {
                if (mounted && currentRequest === requestId) {
                    setAuthLoading(false);
                }
            }
        };

        void loadProfile();

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event) => {
            if (!mounted) return;

            if (event === "SIGNED_OUT") {
                requestId++;
                setProfile(null);
                setIsAuthenticated(false);
                setAuthLoading(false);
                setAccountOpen(false);
                setAuthError("");
                return;
            }

            // Auth callback dışında profil sorgusu çalıştırılır.
            setTimeout(() => {
                if (mounted) {
                    void loadProfile();
                }
            }, 0);
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    // Sayfa kaydırma efekti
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

    // Hesap menüsü dışına tıklanınca kapat
    useEffect(() => {
        const handleOutsideClick = (event: MouseEvent) => {
            if (
                accountRef.current &&
                !accountRef.current.contains(event.target as Node)
            ) {
                setAccountOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setAccountOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    // Çıkış yapma işlemi
    const handleSignOut = async () => {
        if (isSigningOut) return;

        setIsSigningOut(true);
        setAuthError("");

        try {
            const supabase = createSupabaseBrowserClient();

            const { error } = await supabase.auth.signOut({
                scope: "local",
            });

            if (error) {
                setAuthError("Çıkış yapılamadı. Tekrar deneyin.");
                return;
            }

            setProfile(null);
            setIsAuthenticated(false);
            setAccountOpen(false);
            setMenuOpen(false);

            router.replace("/");
            router.refresh();
        } catch {
            setAuthError("Bağlantı hatası oluştu.");
        } finally {
            setIsSigningOut(false);
        }
    };

    const fullName = profile
        ? `${profile.first_name} ${profile.last_name}`.trim()
        : "";

    const displayName = profile?.first_name || "Hesabım";

    const initials = profile
        ? `${profile.first_name.charAt(0)}${profile.last_name.charAt(0)}`
            .toLocaleUpperCase("tr-TR")
        : "";

    const roleLabel =
        profile?.role === "producer"
            ? "Üretici hesabı"
            : profile?.role === "customer"
                ? "Müşteri hesabı"
                : "Kullanıcı hesabı";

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
            <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">

                {/* Logo */}
                <Link
                    href="/"
                    className="shrink-0 text-[29px] font-extrabold tracking-[-0.07em] text-[#37243B]"
                >
                    Hanımeli
                    <span className="text-[#AD477A]">.</span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-4 xl:flex">
                    {navigation.map((item) => {
                        const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/"));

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
                <div className="hidden items-center gap-3 xl:flex">

                    {/* Site Genelinde Arama */}
                    <GlobalSearch />

                    {!authLoading && isAuthenticated && (
                        <Link
                            href="/messages"
                            title="Mesajlar"
                            aria-label={unreadCount ? `Mesajlar, ${unreadCount} okunmamış` : "Mesajlar"}
                            className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#F0D3DF] transition-colors ${
                                pathname === "/messages"
                                    ? "bg-[#AD477A] text-white"
                                    : "bg-[#FFF5F8] text-[#AD477A] hover:bg-[#FBE5EF]"
                            }`}
                        >
                            <MessageCircle size={21} />
                            {unreadCount > 0 && (
                                <span aria-hidden="true" className="absolute -right-2 -top-2 rounded-full bg-heading px-1.5 py-0.5 text-[10px] font-bold text-white">
                                    {unreadCount > 99 ? "99+" : unreadCount}
                                </span>
                            )}
                        </Link>
                    )}

                    {authLoading ? (
                        <div
                            aria-label="Oturum yükleniyor"
                            className="h-11 w-36 animate-pulse rounded-xl bg-[#F9E7EF]"
                        />
                    ) : isAuthenticated ? (

                        /* Kullanıcı Hesap Menüsü */
                        <div
                            ref={accountRef}
                            className="relative"
                        >
                            <button
                                type="button"
                                aria-expanded={accountOpen}
                                aria-controls="desktop-account-panel"
                                onClick={() =>
                                    setAccountOpen((current) => !current)
                                }
                                className="flex items-center gap-2.5 rounded-2xl border border-[#F0D3DF] bg-[#FFF5F8] px-3 py-2 transition-all hover:border-[#DCA5BE] hover:bg-[#FFF0F5]"
                            >
                                {/* Kullanıcı Avatarı */}
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#AD477A] text-xs font-bold text-white">
                                    {initials || <UserRound size={18} />}
                                </div>

                                {/* Kullanıcı Bilgileri */}
                                <div className="text-left">
                                    <p className="max-w-[100px] truncate text-xs font-bold text-[#37243B]">
                                        {displayName}
                                    </p>

                                    <p className="mt-0.5 whitespace-nowrap text-[10px] font-medium text-[#AD477A]">
                                        {roleLabel}
                                    </p>
                                </div>

                                <ChevronDown
                                    size={15}
                                    className={`text-[#AD477A] transition-transform duration-200 ${accountOpen ? "rotate-180" : ""
                                        }`}
                                />
                            </button>

                            <AnimatePresence>
                                {accountOpen && (
                                    <motion.div
                                        id="desktop-account-panel"
                                        initial={{ opacity: 0, y: -8, scale: 0.98 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                                        transition={{ duration: 0.18 }}
                                        className="absolute right-0 top-[calc(100%+12px)] w-64 overflow-hidden rounded-2xl border border-[#F0D3DF] bg-white shadow-[0_12px_40px_rgba(55,36,59,0.12)]"
                                    >
                                        {/* Hesap Bilgileri */}
                                        <div className="border-b border-[#F0D3DF] bg-[#FFF5F8] px-4 py-4">
                                            <p className="truncate text-sm font-bold text-[#37243B]">
                                                {fullName || "Hanımeli Hesabım"}
                                            </p>

                                            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#FBE5EF] px-2.5 py-1 text-[10px] font-semibold text-[#AD477A]">
                                                {profile?.role === "producer" ? (
                                                    <Store size={12} />
                                                ) : (
                                                    <UserRound size={12} />
                                                )}

                                                {roleLabel}
                                            </div>
                                        </div>

                                        {/* Hesap Menü Seçenekleri */}
                                        <div className="space-y-1 p-2">

                                            <Link
                                                href="/profile"
                                                onClick={() => setAccountOpen(false)}
                                                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#59465C] hover:bg-[#FFF0F6] focus-visible:outline-[#AD477A]"
                                            >
                                                <UserRound
                                                    size={17}
                                                    className="text-[#AD477A]"
                                                />
                                                Profilim
                                            </Link>

                                            {profile?.role === "producer" && (
                                                <Link
                                                    href="/producer-panel"
                                                    onClick={() => setAccountOpen(false)}
                                                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#59465C] hover:bg-[#FFF0F6] focus-visible:outline-[#AD477A]"
                                                >
                                                    <LayoutDashboard
                                                        size={17}
                                                        className="text-[#AD477A]"
                                                    />
                                                    Üretici Panelim
                                                </Link>
                                            )}

                                            <button
                                                type="button"
                                                disabled
                                                title="Yakında aktif olacak"
                                                className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#59465C] opacity-60"
                                            >
                                                <Settings
                                                    size={17}
                                                    className="text-[#AD477A]"
                                                />
                                                Hesap Ayarlarım
                                            </button>

                                            <div className="my-2 border-t border-[#F0D3DF]" />

                                            {authError && (
                                                <p
                                                    role="alert"
                                                    className="px-3 py-2 text-xs text-red-600"
                                                >
                                                    {authError}
                                                </p>
                                            )}

                                            <button
                                                type="button"
                                                onClick={handleSignOut}
                                                disabled={isSigningOut}
                                                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                                            >
                                                <LogOut size={17} />

                                                {isSigningOut
                                                    ? "Çıkış yapılıyor..."
                                                    : "Çıkış Yap"}
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                    ) : (

                        /* Giriş Yapmamış Kullanıcı */
                        <>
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
                                Kayıt Ol

                                <ArrowUpRight
                                    size={17}
                                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                />
                            </Button>
                        </>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    type="button"
                    aria-label={
                        menuOpen ? "Menüyü kapat" : "Menüyü aç"
                    }
                    aria-expanded={menuOpen}
                    aria-controls="mobile-navigation"
                    onClick={() =>
                        setMenuOpen((current) => !current)
                    }
                    className="rounded-xl border border-[#F0D3DF] bg-[#FFF5F8] p-2.5 text-[#AD477A] transition-colors hover:bg-[#F9E7EF] xl:hidden"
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
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-[#F0D3DF] bg-white xl:hidden"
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

                                                        {!authLoading && isAuthenticated && (
                                <Link
                                    href="/messages"
                                    onClick={() => setMenuOpen(false)}
                                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#AD477A] hover:bg-[#FFF5F8]"
                                >
                                    <MessageCircle size={19} />
                                    Mesajlar
                                    {unreadCount > 0 && (
                                        <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white" aria-label={`${unreadCount} okunmamış mesaj`}>
                                            {unreadCount > 99 ? "99+" : unreadCount}
                                        </span>
                                    )}
                                </Link>
                            )}

                            {/* Mobile Auth */}
                            {authLoading ? (
                                <div className="mt-4 h-16 animate-pulse rounded-xl bg-[#F9E7EF]" />
                            ) : isAuthenticated ? (
                                <div className="mt-4 overflow-hidden rounded-2xl border border-[#F0D3DF]">

                                    {/* Mobile Kullanıcı Bilgileri */}
                                    <div className="flex items-center gap-3 bg-[#FFF5F8] p-4">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#AD477A] text-sm font-bold text-white">
                                            {initials || <UserRound size={20} />}
                                        </div>

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-[#37243B]">
                                                {fullName || "Hesabım"}
                                            </p>

                                            <p className="mt-1 text-xs font-medium text-[#AD477A]">
                                                {roleLabel}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Mobile Hesap Menüsü */}
                                    <div className="space-y-1 p-2">

                                        <Link
                                            href="/profile"
                                            onClick={() => setMenuOpen(false)}
                                            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-[#59465C] hover:bg-[#FFF0F6] focus-visible:outline-[#AD477A]"
                                        >
                                            <UserRound
                                                size={18}
                                                className="text-[#AD477A]"
                                            />
                                            Profilim
                                        </Link>

                                        {profile?.role === "producer" && (
                                            <Link
                                                href="/producer-panel"
                                                onClick={() => setMenuOpen(false)}
                                                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-[#59465C] hover:bg-[#FFF0F6] focus-visible:outline-[#AD477A]"
                                            >
                                                <LayoutDashboard
                                                    size={18}
                                                    className="text-[#AD477A]"
                                                />
                                                Üretici Panelim
                                            </Link>
                                        )}

                                        <button
                                            type="button"
                                            disabled
                                            className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-[#59465C] opacity-60"
                                        >
                                            <Settings
                                                size={18}
                                                className="text-[#AD477A]"
                                            />
                                            Hesap Ayarlarım
                                        </button>

                                        <div className="my-2 border-t border-[#F0D3DF]" />

                                        {authError && (
                                            <p
                                                role="alert"
                                                className="px-4 py-2 text-xs text-red-600"
                                            >
                                                {authError}
                                            </p>
                                        )}

                                        <button
                                            type="button"
                                            onClick={handleSignOut}
                                            disabled={isSigningOut}
                                            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                                        >
                                            <LogOut size={18} />

                                            {isSigningOut
                                                ? "Çıkış yapılıyor..."
                                                : "Çıkış Yap"}
                                        </button>
                                    </div>
                                </div>
                            ) : (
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
                                        Kayıt Ol
                                    </Button>
                                </div>
                            )}
                        </div>
                    </motion.nav>
                )}
            </AnimatePresence>
        </motion.header>
    );
}
