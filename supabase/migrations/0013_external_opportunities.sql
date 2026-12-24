-- =====================================================================
-- Hanımeli — 0013_external_opportunities.sql
--
-- Dış kaynaklardan toplanan kadın girişimci duyuruları.
-- `npm run collect-opportunities` bu tabloyu doldurur,
-- lib/opportunities/external.ts okur.
--
-- ---------------------------------------------------------------------
-- NUMARA NOTU
--
-- 0008–0012 puanlama dalında (ozellik/puanlama). Bu dosya veri toplama
-- dalında ve çakışmasın diye 0013'ten başlıyor. 0011 numarası boş:
-- uygulanamayan bir deneme olduğu için silindi, yerine 0012 geçti.
--
-- ---------------------------------------------------------------------
-- `begin` / `commit` BİLEREK YOK
--
-- 0011 ve 0012'nin ilk hâli işlem bloğu içindeydi; SQL Editor'de hatasız
-- göründüler, sonuç tablosu doğru çıktı ama veritabanında hiçbir
-- değişiklik kalmadı (doğrulama sorgusu commit'ten önceki işlemin içinde
-- çalışıp henüz kalıcı olmamış veriyi gösteriyordu). İşlem bloğu
-- kaldırılınca uygulandı. Burada da her ifade autocommit ile tek tek
-- kalıcı oluyor.
--
-- Dosya sonunda doğrulama sorgusu da yok: ekrandaki tabloya bakarak
-- karar vermek bizi iki kez yanılttı. Doğrulama ayrı sekmede yapılmalı.
--
-- ---------------------------------------------------------------------
-- KODLAMA
--
-- Bu dosya kodlama bozulmasına karşı YAPISAL OLARAK bağışık:
--   - CHECK kısıtlarındaki tüm değerler ASCII slug ('egitim', 'tobb_kgk').
--     Türkçe etiketler arayüzde, lib/opportunities/external.ts içindeki
--     eşlemeden geliyor.
--   - Fonksiyon yok, yani veritabanına gövde olarak saklanan Türkçe metin
--     de yok. Aşağıdaki Türkçe yorumlar PostgreSQL tarafından atılır.
-- Yani dosya bozuk aktarılsa bile işlevsel hiçbir şey etkilenmez.
-- (0008'de ders alındı: panoya `-Encoding utf8` olmadan kopyalamak
--  Türkçe karakterleri bozuyor.)
--
-- Tekrar çalıştırılabilir.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1) Tablo
--
--    source_url tekillik anahtarı: toplayıcı her çalıştığında upsert eder.
--    first_seen_at upsert payload'ında YOK, bu yüzden güncellemede
--    korunur; last_seen_at her çalıştırmada tazelenir. Böylece duyuru
--    kaynak sitede listeden düşse bile kaydı ve ilk görülme tarihi kalır.
-- ---------------------------------------------------------------------

create table if not exists public.external_opportunities (
    id                  bigint generated always as identity primary key,

    -- Kaynak anahtarı (ASCII slug).
    source              text not null,

    -- Duyurunun kalıcı adresi. Tekillik buradan.
    source_url          text not null,

    title               text not null,
    summary             text,

    -- Ayrıştırılabildiyse ISO tarih.
    published_at        date,

    -- Sitede yazdığı hâliyle tarih. Ayrıştırma başarısız olursa kanıt
    -- burada kalır ve biçim değişikliği sonradan anlaşılabilir.
    raw_date_text       text,

    -- Kaynağın kendi durum etiketi (KOSGEB'de "Aktif" gibi).
    status_text         text,

    -- Kategori anahtarı (ASCII slug) veya belirlenemediyse null.
    category            text,

    -- Eşleşen anahtar kelimeler. Kaydın neden listeye girdiği görünsün
    -- diye saklanıyor; gerekçesiz otomatik filtreleme denetlenemez.
    keywords            text[] not null default '{}',

    audience_women      boolean not null default false,

    -- Uygunluğun nereden geldiği:
    --   source  -> kaynağın kendisi kadın girişimcilere ayrılmış
    --   keyword -> yalnızca metinde kelime eşleşti (kanıt değil)
    --   none    -> eşleşme yok
    audience_confidence text not null default 'none',

    first_seen_at       timestamptz not null default now(),
    last_seen_at        timestamptz not null default now(),

    is_published        boolean not null default true,

    constraint external_opportunities_source_url_key
        unique (source_url),

    constraint external_opportunities_source_check
        check (source in ('kosgeb', 'tobb_kgk')),

    constraint external_opportunities_category_check
        check (
            category is null
            or category in ('destek', 'egitim', 'etkinlik', 'mentorluk')
        ),

    constraint external_opportunities_confidence_check
        check (audience_confidence in ('source', 'keyword', 'none')),

    constraint external_opportunities_title_check
        check (char_length(btrim(title)) between 1 and 500),

    -- Yalnızca https. Toplayıcı zaten host doğrulaması yapıyor; bu
    -- ikinci savunma hattı.
    constraint external_opportunities_url_check
        check (source_url ~ '^https://')
);


-- ---------------------------------------------------------------------
-- 2) İndeksler
-- ---------------------------------------------------------------------

-- Fırsatlar sayfası kadın odaklı kayıtları tarihe göre çeker.
create index if not exists external_opportunities_women_date_idx
    on public.external_opportunities (published_at desc nulls last)
    where audience_women;

create index if not exists external_opportunities_source_idx
    on public.external_opportunities (source);

-- Anahtar kelimeye göre filtreleme ileride gerekirse hazır olsun.
create index if not exists external_opportunities_keywords_idx
    on public.external_opportunities using gin (keywords);


-- ---------------------------------------------------------------------
-- 3) RLS
--
--    Herkes okur (yayımlanmış kayıtları), kimse yazamaz.
--    insert / update / delete politikası YOK -> anon ve authenticated
--    ile yazmak imkânsız. Yazma yalnızca RLS'i baypas eden service_role
--    ile, yani yerel script üzerinden.
-- ---------------------------------------------------------------------

alter table public.external_opportunities enable row level security;

drop policy if exists "external_opportunities_public_read"
    on public.external_opportunities;

create policy "external_opportunities_public_read"
    on public.external_opportunities
    for select
    to anon, authenticated
    using (is_published = true);


-- ---------------------------------------------------------------------
-- 4) Yetkiler
--
--    service_role'e yetkiler AÇIKÇA veriliyor. Supabase varsayılanlarına
--    güvenmek yerine açık yazmanın işe yaradığını 0010'da gördük.
-- ---------------------------------------------------------------------

revoke all on public.external_opportunities
    from public, anon, authenticated;

grant select on public.external_opportunities
    to anon, authenticated;

grant select, insert, update, delete on public.external_opportunities
    to service_role;


-- ---------------------------------------------------------------------
-- 5) Data API şema önbelleğini tazele
-- ---------------------------------------------------------------------

notify pgrst, 'reload schema';
