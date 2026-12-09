
"use client";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
    ArrowRight,
    Check,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    Store,
    UserRound,
    UsersRound,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimatedProducerCollage from "@/components/auth/AnimatedProducerCollage";

type AccountRole = "producer" | "customer";

export default function RegisterPage() {
    const [role, setRole] = useState<AccountRole | null>(null);

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isLoading) return;

        setError("");
        setNotice("");

        if (!role) {
            setError("Lütfen bir hesap türü seç.");
            return;
        }

        if (
            !firstName.trim() ||
            !lastName.trim() ||
            !email.trim() ||
            !password ||
            !confirmPassword
        ) {
            setError("Lütfen tüm alanları doldur.");
            return;
        }

        if (password.length < 8) {
            setError("Şifren en az 8 karakter olmalıdır.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Şifreler birbiriyle eşleşmiyor.");
            return;
        }

        if (!acceptedTerms) {
            setError(
                "Devam etmek için kullanım koşullarını kabul etmelisin."
            );
            return;
        }

        setIsLoading(true);

        try {
            const supabase = createSupabaseBrowserClient();

            const { data, error: authError } =
                await supabase.auth.signUp({
                    email: email.trim(),
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/auth/callback`,
                        data: {
                            first_name: firstName.trim(),
                            last_name: lastName.trim(),
                            role: role,
                        },
                    },
                });
            if (authError) {
                if (authError.code === "user_already_exists") {
                    setError("Bu e-posta adresi zaten kayıtlı.");
                } else if (
                    authError.code === "over_email_send_rate_limit"
                ) {
                    setError(
                        "Çok fazla kayıt isteği gönderildi. Bir süre sonra tekrar dene."
                    );
                } else {
                    setError(
                        "Hesap oluşturulamadı. Lütfen tekrar dene."
                    );
                }

                return;
            }

            if (data.session) {
                setNotice(
                    "Hesabın oluşturuldu. Hanımeli'ne hoş geldin!"
                );
            } else {
                setNotice(
                    "Kayıt isteğin alındı. Lütfen e-posta kutunu kontrol et."
                );
            }

            setPassword("");
            setConfirmPassword("");
        } catch {
            setError(
                "Bağlantı hatası oluştu. Lütfen tekrar dene."
            );
        } finally {
            setIsLoading(false);
        }
    };
    // Backend entegrasyonunda gönderilecek bilgiler:
    // firstName, lastName, email, password, role
    //
    // role: "producer" | "customer"
    //
    // Şu anda gerçek hesap oluşturulmuyor.

    const selectRole = (selectedRole: AccountRole) => {
        setRole(selectedRole);
        setError("");
        setNotice("");
    };

    const inputClass =
        "w-full rounded-2xl border border-[#EBD5E0] bg-white px-4 py-2.5 text-sm text-[#37243B] outline-none transition placeholder:text-slate-400 focus:border-[#AD477A] focus:ring-4 focus:ring-[#AD477A]/10";

    return (
        <>
            <Navbar />

            <main className="bg-[#FFF5F8] pt-20">
                <div className="grid min-h-[calc(100dvh-80px)] grid-cols-1 lg:grid-cols-2">

                    {/* SOL TANITIM ALANI */}
                    <section className="relative hidden min-w-0 flex-col justify-center overflow-hidden bg-gradient-to-b from-[#37243B] via-[#37243B] to-[#302035] px-10 py-8 text-white lg:flex xl:px-16">
                        {/* Arka plan efektleri */}
                        <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#AD477A]/20 blur-[100px]" />

                        <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-[#E6A7C4]/10 blur-[100px]" />

                        <div className="relative z-10 mx-auto w-full max-w-[500px]">

                            {/* Üst etiket */}
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E6A7C4]/25 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider text-[#F3BDD5]">
                                HANIMELİ TOPLULUĞUNA KATIL
                            </div>

                            {/* Kısaltılmış başlık */}
                            <h1 className="max-w-lg text-4xl font-bold leading-[1.18] tracking-tight xl:text-[44px]">
                                Birlikte üret,
                                <br />
                                <span className="text-[#E6A7C4]">
                                    paylaş ve büyü.
                                </span>
                            </h1>

                            <p className="mt-4 max-w-md text-sm leading-7 text-[#E5CEDB]">
                                Hanımeli&apos;nde yeni bağlantılar kur,
                                ilham veren üreticileri keşfet.
                            </p>

                            {/* Animasyonlu fotoğraf kolajı */}
                            <div className="mt-2">
                                <AnimatedProducerCollage />
                            </div>

                            <p className="mt-1 text-center text-xs tracking-wide text-[#E6A7C4]">
                                Her üretimin bir hikâyesi var.
                            </p>
                        </div>
                    </section>

                    {/* SAĞ KAYIT FORMU */}
                    <section className="flex min-w-0 items-center justify-center px-5 py-6 sm:px-8 lg:px-10 xl:px-14">
                        <div className="w-full max-w-[490px]">

                            {/* Form başlığı */}
                            <div className="mb-4">
                                <h2 className="text-3xl font-bold tracking-tight text-[#37243B]">
                                    Hesap Oluştur
                                </h2>

                                <p className="mt-1.5 text-sm text-slate-500">
                                    Hanımeli topluluğuna katılmak için
                                    bilgilerini doldur.
                                </p>
                            </div>

                            <form
                                onSubmit={handleSubmit}
                                className="space-y-3"
                            >
                                {/* HESAP TÜRÜ */}
                                <div>
                                    <p className="mb-2 text-sm font-semibold text-[#37243B]">
                                        Hanımeli&apos;ye nasıl katılmak istersin?
                                        <span className="ml-1 text-[#AD477A]">
                                            *
                                        </span>
                                    </p>

                                    <div className="grid grid-cols-2 gap-3">

                                        {/* ÜRETİCİ */}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                selectRole("producer")
                                            }
                                            aria-pressed={role === "producer"}
                                            className={`relative flex min-h-[96px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-3 text-center transition ${role === "producer"
                                                ? "border-[#AD477A] bg-[#FFF0F6] shadow-[0_6px_20px_rgba(173,71,122,0.09)]"
                                                : "border-[#EBD5E0] bg-white hover:border-[#DCA5BE]"
                                                }`}
                                        >
                                            {role === "producer" && (
                                                <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#AD477A] text-white">
                                                    <Check size={12} />
                                                </span>
                                            )}

                                            <Store
                                                size={22}
                                                className={
                                                    role === "producer"
                                                        ? "text-[#AD477A]"
                                                        : "text-[#A88A9C]"
                                                }
                                            />

                                            <span className="text-sm font-bold text-[#37243B]">
                                                Üreticiyim
                                            </span>

                                            <span className="text-[11px] leading-4 text-slate-500">
                                                Üretiyor ve paylaşmak istiyorum
                                            </span>
                                        </button>

                                        {/* MÜŞTERİ */}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                selectRole("customer")
                                            }
                                            aria-pressed={role === "customer"}
                                            className={`relative flex min-h-[96px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-3 py-3 text-center transition ${role === "customer"
                                                ? "border-[#AD477A] bg-[#FFF0F6] shadow-[0_6px_20px_rgba(173,71,122,0.09)]"
                                                : "border-[#EBD5E0] bg-white hover:border-[#DCA5BE]"
                                                }`}
                                        >
                                            {role === "customer" && (
                                                <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#AD477A] text-white">
                                                    <Check size={12} />
                                                </span>
                                            )}

                                            <UsersRound
                                                size={22}
                                                className={
                                                    role === "customer"
                                                        ? "text-[#AD477A]"
                                                        : "text-[#A88A9C]"
                                                }
                                            />

                                            <span className="text-sm font-bold text-[#37243B]">
                                                Müşteriyim
                                            </span>

                                            <span className="text-[11px] leading-4 text-slate-500">
                                                Üreticileri keşfetmek istiyorum
                                            </span>
                                        </button>
                                    </div>

                                    {/* Seçilen rol açıklaması */}
                                    {role && (
                                        <p className="mt-2 text-[11px] leading-4 text-[#AD477A]">
                                            {role === "producer"
                                                ? "Üretici hesabıyla profil oluşturabilir, toplulukta gönderi paylaşabilir ve iş birliği fırsatları yayınlayabilirsin."
                                                : "Müşteri hesabıyla üreticileri keşfedebilir, mesajlaşabilir ve topluluk gönderilerine yorum yapabilirsin."}
                                        </p>
                                    )}
                                </div>

                                {/* AD / SOYAD */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="firstName"
                                            className="mb-1 block text-xs font-semibold text-[#37243B]"
                                        >
                                            Ad
                                        </label>

                                        <div className="relative">
                                            <UserRound
                                                size={17}
                                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#AD477A]"
                                            />

                                            <input
                                                id="firstName"
                                                type="text"
                                                autoComplete="given-name"
                                                required
                                                value={firstName}
                                                onChange={(event) =>
                                                    setFirstName(event.target.value)
                                                }
                                                placeholder="Adın"
                                                className={`${inputClass} pl-10`}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="lastName"
                                            className="mb-1 block text-xs font-semibold text-[#37243B]"
                                        >
                                            Soyad
                                        </label>

                                        <input
                                            id="lastName"
                                            type="text"
                                            autoComplete="family-name"
                                            required
                                            value={lastName}
                                            onChange={(event) =>
                                                setLastName(event.target.value)
                                            }
                                            placeholder="Soyadın"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                {/* E-POSTA */}
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-1 block text-xs font-semibold text-[#37243B]"
                                    >
                                        E-posta Adresi
                                    </label>

                                    <div className="relative">
                                        <Mail
                                            size={17}
                                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#AD477A]"
                                        />

                                        <input
                                            id="email"
                                            type="email"
                                            autoComplete="email"
                                            required
                                            value={email}
                                            onChange={(event) =>
                                                setEmail(event.target.value)
                                            }
                                            placeholder="ornek@email.com"
                                            className={`${inputClass} pl-10`}
                                        />
                                    </div>
                                </div>

                                {/* ŞİFRE */}
                                <div>
                                    <label
                                        htmlFor="password"
                                        className="mb-1 block text-xs font-semibold text-[#37243B]"
                                    >
                                        Şifre
                                    </label>

                                    <div className="relative">
                                        <LockKeyhole
                                            size={17}
                                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#AD477A]"
                                        />

                                        <input
                                            id="password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            autoComplete="new-password"
                                            required
                                            minLength={8}
                                            value={password}
                                            onChange={(event) =>
                                                setPassword(event.target.value)
                                            }
                                            placeholder="En az 8 karakter"
                                            className={`${inputClass} pl-10 pr-12`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(
                                                    (current) => !current
                                                )
                                            }
                                            aria-label={
                                                showPassword
                                                    ? "Şifreyi gizle"
                                                    : "Şifreyi göster"
                                            }
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#AD477A]"
                                        >
                                            {showPassword ? (
                                                <EyeOff size={18} />
                                            ) : (
                                                <Eye size={18} />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* ŞİFRE TEKRAR */}
                                <div>
                                    <label
                                        htmlFor="confirmPassword"
                                        className="mb-1 block text-xs font-semibold text-[#37243B]"
                                    >
                                        Şifre Tekrar
                                    </label>

                                    <div className="relative">
                                        <LockKeyhole
                                            size={17}
                                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#AD477A]"
                                        />

                                        <input
                                            id="confirmPassword"
                                            type={
                                                showConfirmPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            autoComplete="new-password"
                                            required
                                            value={confirmPassword}
                                            onChange={(event) =>
                                                setConfirmPassword(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Şifreni tekrar gir"
                                            className={`${inputClass} pl-10 pr-12`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowConfirmPassword(
                                                    (current) => !current
                                                )
                                            }
                                            aria-label={
                                                showConfirmPassword
                                                    ? "Şifre tekrarını gizle"
                                                    : "Şifre tekrarını göster"
                                            }
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#AD477A]"
                                        >
                                            {showConfirmPassword ? (
                                                <EyeOff size={18} />
                                            ) : (
                                                <Eye size={18} />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* KULLANIM KOŞULLARI */}
                                <label className="flex cursor-pointer items-start gap-3">
                                    <input
                                        type="checkbox"
                                        checked={acceptedTerms}
                                        onChange={(event) =>
                                            setAcceptedTerms(
                                                event.target.checked
                                            )
                                        }
                                        className="mt-0.5 h-4 w-4 shrink-0 accent-[#AD477A]"
                                    />

                                    <span className="text-[11px] leading-5 text-slate-500">
                                        Kullanım koşullarını ve gizlilik
                                        politikasını okudum, kabul ediyorum.
                                    </span>
                                </label>

                                {/* HATA MESAJI */}
                                {error && (
                                    <div
                                        role="alert"
                                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700"
                                    >
                                        {error}
                                    </div>
                                )}

                                {/* BİLGİLENDİRME */}
                                {notice && (
                                    <div
                                        role="status"
                                        className="rounded-xl border border-[#EBD5E0] bg-white px-4 py-3 text-xs leading-5 text-[#AD477A]"
                                    >
                                        {notice}
                                    </div>
                                )}

                                {/* KAYIT BUTONU */}
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#AD477A] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_25px_rgba(173,71,122,0.18)] transition hover:bg-[#963A69] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isLoading ? "Hesap oluşturuluyor..." : "Hesap Oluştur"}
                                    {!isLoading && <ArrowRight size={18} />}
                                </button>
                            </form>

                            {/* GİRİŞ YAP */}
                            <p className="mt-4 text-center text-sm text-slate-500">
                                Zaten hesabın var mı?{" "}
                                <Link
                                    href="/giris"
                                    className="font-bold text-[#AD477A] transition hover:underline"
                                >
                                    Giriş Yap
                                </Link>
                            </p>
                        </div>
                    </section>
                </div>
            </main>

            <Footer />
        </>
    );
}
