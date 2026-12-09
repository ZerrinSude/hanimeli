"use client";

import { useActionState, useState, type ReactNode } from "react";
import { BookOpen, ContactRound, Handshake, Store } from "lucide-react";
import Button from "@/components/ui/Button";
import { capacityLabels } from "@/data/mockProducers";
import { saveProducerProfile } from "./actions";

export type ProfileFields = {
    display_name: string;
    brand: string;
    city_id: string;
    sector_id: string;
    capacity: string;
    short_description: string;
    story: string;
    specialties: string;
    interests: string;
    contact_phone: string;
    contact_email: string;
    instagram: string;
    website: string;
};

type Option = { id: number | string; name: string };

const inputClass = "w-full rounded-2xl border border-soft-border bg-[#FFF9FB] px-4 py-3 text-sm font-normal text-heading outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15";

function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <label className="grid min-w-0 gap-2 text-sm font-semibold text-heading">
            <span>{label}</span>
            {children}
        </label>
    );
}

function Section({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
    return (
        <section className="rounded-[26px] border border-soft-border bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center gap-3 border-b border-soft-border pb-4">
                <span aria-hidden="true" className="rounded-xl bg-soft-bg p-2.5 text-brand">{icon}</span>
                <h2 className="text-lg font-bold text-heading">{title}</h2>
            </div>
            {children}
        </section>
    );
}

export default function ProducerProfileForm({
    initialFields, cities, sectors, published, profileSummary,
}: {
    initialFields: ProfileFields;
    cities: Option[];
    sectors: Option[];
    published: boolean;
    profileSummary: ReactNode;
}) {
    const [fields, setFields] = useState(initialFields);
    const [state, action, pending] = useActionState(saveProducerProfile, { status: "idle" });

    function control(name: keyof ProfileFields) {
        return {
            name,
            value: fields[name],
            className: inputClass,
            onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
                const value = event.currentTarget.value;
                setFields((current) => ({ ...current, [name]: value }));
            },
        };
    }

    return (
        <form action={action} aria-busy={pending} className="min-w-0">
            <fieldset disabled={pending} className="min-w-0 space-y-5">
                <Section title="Atölye bilgileri" icon={<Store size={20} />}>
                    {profileSummary}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Üretici adı"><input {...control("display_name")} required /></Field>
                        <Field label="Marka adı"><input {...control("brand")} required /></Field>
                        <Field label="Şehir">
                            <select {...control("city_id")} required>
                                <option value="">Şehir seçin</option>
                                {cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
                            </select>
                        </Field>
                        <Field label="Sektör">
                            <select {...control("sector_id")} required>
                                <option value="">Sektör seçin</option>
                                {sectors.map((sector) => <option key={sector.id} value={sector.id}>{sector.name}</option>)}
                            </select>
                        </Field>
                        <Field label="Üretim kapasitesi">
                            <select {...control("capacity")} required>
                                <option value="">Kapasite seçin</option>
                                {(["small", "medium", "large"] as const).map((capacity) =>
                                    <option key={capacity} value={capacity}>{capacityLabels[capacity]}</option>
                                )}
                            </select>
                        </Field>
                    </div>
                </Section>
                <Section title="Hakkımda" icon={<BookOpen size={20} />}>
                    <div className="grid gap-4">
                        <Field label="Kısa açıklama"><textarea {...control("short_description")} rows={3} required={published} /></Field>
                        <Field label="Üretim hikâyeniz"><textarea {...control("story")} rows={6} required={published} /></Field>
                    </div>
                </Section>
                <Section title="Uzmanlık ve iş birliği alanları" icon={<Handshake size={20} />}>
                    <p className="mb-4 text-sm text-slate-600">Her alanı ayrı bir satıra yazın. Bir alanı kaldırmak için ilgili satırı silin.</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Uzmanlık alanları"><textarea {...control("specialties")} rows={4} /></Field>
                        <Field label="İş birliği alanları"><textarea {...control("interests")} rows={4} /></Field>
                    </div>
                </Section>
                <Section title="İletişim bilgileri" icon={<ContactRound size={20} />}>
                    <p className="mb-4 text-sm text-slate-600">Buraya eklediğiniz bilgiler yayımlanan profilinizde herkese açık olur.</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Telefon"><input {...control("contact_phone")} type="tel" /></Field>
                        <Field label="E-posta"><input {...control("contact_email")} type="email" /></Field>
                        <Field label="Instagram"><input {...control("instagram")} placeholder="@kullaniciadi" /></Field>
                        <Field label="Web sitesi"><input {...control("website")} type="url" placeholder="https://" /></Field>
                    </div>
                </Section>
                <div className="flex flex-wrap justify-end gap-3 pt-1">
                    <Button type="submit" name="intent" value="save" variant={published ? "primary" : "secondary"}>
                        {published ? "Değişiklikleri kaydet" : "Taslağı kaydet"}
                    </Button>
                    {!published && (
                        <Button type="submit" name="intent" value="publish">
                            Profili yayımla
                        </Button>
                    )}
                </div>
            </fieldset>
            {pending && <p role="status" className="mt-4 text-sm text-[#37243B]">Profil kaydediliyor…</p>}
            {!pending && state.status === "error" && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-800">{state.message}</p>}
            {!pending && state.status === "success" && <p role="status" className="mt-4 rounded-xl bg-green-50 p-4 text-sm text-green-800">{state.message}</p>}
        </form>
    );
}
