-- =====================================================================
-- Hanımeli — 0001_init.sql
--
-- Üretici verisi için temel şema (lookup tabloları + üreticiler) ve RLS.
-- Supabase SQL Editor'da tek seferde çalıştırılır.
-- Tekrar çalıştırılabilir: tablolar "if not exists", politikalar önce silinir.
--
-- Yazma izni hiçbir role verilmez; veri yalnızca service_role anahtarını
-- kullanan seed script'i ile yazılır (service_role RLS'i baypas eder).
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1) Lookup tabloları
--    Şehir ve sektör adları tek yerde tutulur; böylece filtre menüleri
--    ve Elasticsearch facet'leri tutarlı yazımla çalışır.
-- ---------------------------------------------------------------------

create table if not exists public.cities (
    id         bigint generated always as identity primary key,
    name       text not null,
    slug       text not null,
    created_at timestamptz not null default now(),
    constraint cities_name_key unique (name),
    constraint cities_slug_key unique (slug)
);

create table if not exists public.sectors (
    id         bigint generated always as identity primary key,
    name       text not null,
    slug       text not null,
    created_at timestamptz not null default now(),
    constraint sectors_name_key unique (name),
    constraint sectors_slug_key unique (slug)
);


-- ---------------------------------------------------------------------
-- 2) Üreticiler
--    slug: detay sayfası URL'inde kullanılır (/producers/<slug>).
--    is_published: RLS okuma koşulu.
--    is_demo: kurgusal kayıt işareti; tek komutla silinebilmesi için.
-- ---------------------------------------------------------------------

create table if not exists public.producers (
    id                bigint generated always as identity primary key,
    slug              text not null,
    display_name      text not null,
    brand             text not null,
    city_id           bigint not null references public.cities (id) on delete restrict,
    sector_id         bigint not null references public.sectors (id) on delete restrict,
    capacity          text not null,
    short_description text not null,
    story             text not null,
    initials          text not null,
    accent_color      text not null,
    instagram         text,
    website           text,
    contact_email     text,
    contact_phone     text,
    is_published      boolean not null default false,
    is_demo           boolean not null default false,
    published_at      date,
    created_at        timestamptz not null default now(),
    updated_at        timestamptz not null default now(),

    constraint producers_slug_key unique (slug),
    constraint producers_capacity_check
        check (capacity in ('small', 'medium', 'large')),
    constraint producers_initials_check
        check (char_length(initials) between 1 and 3),
    constraint producers_accent_color_check
        check (accent_color ~ '^#[0-9A-Fa-f]{6}$')
);

create index if not exists producers_city_id_idx      on public.producers (city_id);
create index if not exists producers_sector_id_idx    on public.producers (sector_id);
create index if not exists producers_capacity_idx     on public.producers (capacity);
create index if not exists producers_is_published_idx on public.producers (is_published);
create index if not exists producers_is_demo_idx      on public.producers (is_demo);


-- ---------------------------------------------------------------------
-- 3) Üreticiye bağlı listeler
--    on delete cascade: üretici silinince bu satırlar da gider,
--    böylece clear-demo tek delete ile temizler.
-- ---------------------------------------------------------------------

create table if not exists public.producer_specialties (
    id          bigint generated always as identity primary key,
    producer_id bigint not null references public.producers (id) on delete cascade,
    label       text not null,
    position    integer not null default 0
);

create index if not exists producer_specialties_producer_id_idx
    on public.producer_specialties (producer_id);

create table if not exists public.producer_interests (
    id          bigint generated always as identity primary key,
    producer_id bigint not null references public.producers (id) on delete cascade,
    label       text not null,
    position    integer not null default 0
);

create index if not exists producer_interests_producer_id_idx
    on public.producer_interests (producer_id);


-- ---------------------------------------------------------------------
-- 4) RLS
--    Herkes yalnızca is_published = true üreticileri okuyabilir.
--    insert / update / delete politikası YOK -> bu rollerle yazma imkânsız.
-- ---------------------------------------------------------------------

alter table public.cities               enable row level security;
alter table public.sectors              enable row level security;
alter table public.producers            enable row level security;
alter table public.producer_specialties enable row level security;
alter table public.producer_interests   enable row level security;

-- cities
drop policy if exists "cities_public_read" on public.cities;
create policy "cities_public_read"
    on public.cities
    for select
    to anon, authenticated
    using (true);

-- sectors
drop policy if exists "sectors_public_read" on public.sectors;
create policy "sectors_public_read"
    on public.sectors
    for select
    to anon, authenticated
    using (true);

-- producers
drop policy if exists "producers_public_read" on public.producers;
create policy "producers_public_read"
    on public.producers
    for select
    to anon, authenticated
    using (is_published = true);

-- producer_specialties
drop policy if exists "producer_specialties_public_read" on public.producer_specialties;
create policy "producer_specialties_public_read"
    on public.producer_specialties
    for select
    to anon, authenticated
    using (
        exists (
            select 1
            from public.producers p
            where p.id = producer_specialties.producer_id
              and p.is_published = true
        )
    );

-- producer_interests
drop policy if exists "producer_interests_public_read" on public.producer_interests;
create policy "producer_interests_public_read"
    on public.producer_interests
    for select
    to anon, authenticated
    using (
        exists (
            select 1
            from public.producers p
            where p.id = producer_interests.producer_id
              and p.is_published = true
        )
    );


-- ---------------------------------------------------------------------
-- 5) Yetkiler
--    Supabase'in varsayılan yetkilerine güvenmek yerine açıkça yazıyoruz:
--    anon ve authenticated yalnızca SELECT yapabilir.
-- ---------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

grant select on
    public.cities,
    public.sectors,
    public.producers,
    public.producer_specialties,
    public.producer_interests
to anon, authenticated;

revoke insert, update, delete on
    public.cities,
    public.sectors,
    public.producers,
    public.producer_specialties,
    public.producer_interests
from anon, authenticated;


-- ---------------------------------------------------------------------
-- 6) Data API şema önbelleğini tazele
--    Detay sayfası ilişkili tabloları tek sorguda (join) çekecek;
--    PostgREST yeni foreign key'leri hemen görsün.
-- ---------------------------------------------------------------------

notify pgrst, 'reload schema';
