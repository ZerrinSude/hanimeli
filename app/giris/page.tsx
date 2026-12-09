
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
    ArrowRight,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    Sparkles,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimatedProducerCollage from "@/components/auth/AnimatedProducerCollage";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (isLoading) return;

        setMessage("");

        if (!email.trim() || !password) {
            setMessage("Lütfen tüm alanları doldurun.");
            return;
        }

        setIsLoading(true);

        try {
            const supabase = createSupabaseBrowserClient();

            const { error } =
                await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password,
                });

            if (error) {
                if (error.code === "email_not_confirmed") {
                    setMessage(
                        "Lütfen önce e-posta adresinizi doğrulayın."
                    );
                } else if (
                    error.code === "invalid_credentials"
                ) {
                    setMessage(
                        "E-posta adresi veya şifre hatalı."
                    );
                } else if (
                    error.code === "over_request_rate_limit"
                ) {
                    setMessage(
                        "Çok fazla giriş denemesi yaptınız. Bir süre sonra tekrar deneyin."
                    );
                } else {
                    setMessage(
                        "Giriş yapılamadı. Lütfen tekrar deneyin."
                    );
                }

                return;
            }

            router.replace("/");
            router.refresh();

        } catch {
            setMessage(
                "Bağlantı hatası oluştu. Lütfen tekrar deneyin."
            );
        } finally {
            setIsLoading(false);
        }
    };

    const inputClass =
        "w-full rounded-2xl border border-[#F0D3DF] bg-white py-3.5 pl-12 pr-4 text-sm text-[#37243B] outline-none transition placeholder:text-slate-400 focus:border-[#AD477A] focus:ring-4 focus:ring-[#AD477A]/10";

    return (
        <>
            <Navbar />

            <main className="bg-[#FFF5F8] pt-20">
                <div className="grid min-h-[calc(100dvh-80px)] grid-cols-1 lg:grid-cols-2">

                    {/* SOL PANEL */}
                    <section className="relative hidden min-w-0 overflow-hidden bg-gradient-to-b from-[#37243B] via-[#37243B] to-[#302035] px-8 py-12 text-white lg:flex lg:items-center xl:px-12">

                        {/* Arka plan ışıkları */}
                        <div className="pointer-events-none absolute -left-40 -top-40 h-[380px] w-[380px] rounded-full bg-[#AD477A]/25 blur-[100px]" />

                        {/* Footer'a doğru yumuşak geçiş */}
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent via-[#342239]/60 to-[#302035]" />

                        <div className="pointer-events-none absolute -bottom-36 -right-28 h-[350px] w-[350px] rounded-full bg-[#E6A7C4]/15 blur-[100px]" />

                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            className="relative z-10 mx-auto w-full max-w-[520px]"
                        >
                            {/* Üst etiket */}
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E6A7C4]/30 bg-white/10 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#E6A7C4]">
                                <Sparkles size={14} />
                                HANIMELİ TOPLULUĞU
                            </div>

                            {/* Başlık */}
                            <h1 className="text-[30px] font-bold leading-[1.14] tracking-[-0.035em] xl:text-[38px]">
                                Üreten kadınlar,
                                <br />
                                <span className="text-[#E6A7C4]">
                                    ilham veren hikâyeler.
                                </span>
                            </h1>

                            {/* Açıklama */}
                            <p className="mt-3 max-w-md text-[13px] leading-6 text-[#E5CEDB] xl:text-sm">
                                Her fikir yeni bir başlangıçtır.
                                Hanımeli&apos;nde tanış, paylaş ve birlikte büyü.
                            </p>

                            {/* Animasyonlu fotoğraf kolajı */}
                            <div className="mt-4">
                                <AnimatedProducerCollage />
                            </div>
                        </motion.div>
                    </section>

                    {/* SAĞ PANEL - GİRİŞ FORMU */}
                    <section className="flex min-w-0 items-center justify-center px-6 py-14 sm:px-10 lg:px-10 xl:px-14">
                        <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="w-full max-w-md"
                        >
                            <div className="mb-9">
                                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FBE5EF] text-[#AD477A]">
                                    <LockKeyhole size={25} />
                                </div>

                                <h2 className="text-3xl font-bold tracking-tight text-[#37243B] md:text-4xl">
                                    Tekrar hoş geldin!
                                </h2>

                                <p className="mt-3 text-sm leading-7 text-slate-500">
                                    Hanımeli hesabına giriş yaparak
                                    kaldığın yerden devam et.
                                </p>
                            </div>

                            <form
                                onSubmit={handleSubmit}
                                className="space-y-5"
                            >
                                {/* E-posta */}
                                <div>
                                    <label
                                        htmlFor="login-email"
                                        className="mb-2 block text-sm font-semibold text-[#37243B]"
                                    >
                                        E-posta Adresi
                                    </label>

                                    <div className="relative">
                                        <Mail
                                            size={18}
                                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#AD477A]"
                                        />

                                        <input
                                            id="login-email"
                                            type="email"
                                            autoComplete="email"
                                            required
                                            disabled={isLoading}
                                            value={email}
                                            onChange={(event) => {
                                                setEmail(event.target.value);
                                                setMessage("");
                                            }}
                                            placeholder="ornek@email.com"
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                {/* Şifre */}
                                <div>
                                    <div className="mb-2 flex items-center justify-between gap-3">
                                        <label
                                            htmlFor="login-password"
                                            className="text-sm font-semibold text-[#37243B]"
                                        >
                                            Şifre
                                        </label>

                                    </div>

                                    <div className="relative">
                                        <LockKeyhole
                                            size={18}
                                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#AD477A]"
                                        />

                                        <input
                                            id="login-password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            autoComplete="current-password"
                                            required
                                            disabled={isLoading}
                                            value={password}
                                            onChange={(event) => {
                                                setPassword(event.target.value);
                                                setMessage("");
                                            }}
                                            placeholder="Şifrenizi girin"
                                            className={`${inputClass} pr-12`}
                                        />

                                        <button
                                            type="button"
                                            aria-label={
                                                showPassword
                                                    ? "Şifreyi gizle"
                                                    : "Şifreyi göster"
                                            }
                                            onClick={() =>
                                                setShowPassword(
                                                    (current) => !current
                                                )
                                            }
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-[#AD477A]"
                                        >
                                            {showPassword ? (
                                                <EyeOff size={19} />
                                            ) : (
                                                <Eye size={19} />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Bilgilendirme */}
                                {message && (
                                    <p
                                        role="alert"
                                        className="rounded-xl border border-[#F0D3DF] bg-white px-4 py-3 text-xs leading-6 text-[#AD477A]"
                                    >
                                        {message}
                                    </p>
                                )}

                                {/* Giriş butonu */}
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#AD477A] px-5 py-4 text-sm font-bold text-white shadow-[0_10px_25px_rgba(173,71,122,0.18)] transition hover:bg-[#963A69] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isLoading
                                        ? "Giriş yapılıyor..."
                                        : "Giriş Yap"}

                                    {!isLoading && (
                                        <ArrowRight size={18} />
                                    )}
                                </button>
                            </form>

                            {/* Kayıt bağlantısı */}
                            <p className="mt-8 text-center text-sm text-slate-500">
                                Henüz hesabın yok mu?{" "}
                                <Link
                                    href="/kayit"
                                    className="font-bold text-[#AD477A] hover:underline"
                                >
                                    Hemen Kayıt Ol
                                </Link>
                            </p>
                        </motion.div>
                    </section>
                </div>
            </main>

            <Footer />
        </>
    );
}
