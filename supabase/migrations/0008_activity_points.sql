-- =====================================================================
-- Hanımeli — 0008_activity_points.sql
--
-- Üreticiler için aktif kullanım puanlaması.
--
-- Kurgu üç katmanlı:
--   1. activity_points       değişmez hareket defteri (tek gerçek kaynak)
--   2. producer_scores       gecelik anlık görüntü (yarılanmış puan + seviye)
--   3. producer_levels       herkese açık projeksiyon (yalnızca seviye adı)
--
-- Puanı YALNIZCA role = 'producer' olan hesaplar kazanır. Müşteriler
-- deftere hiç satır açmaz; "aktif üye" rozeti arayüzde mevcut sayımlardan
-- türetilir.
--
-- Deftere yazmanın tek yolu trigger'lardır: hiçbir role insert/update/
-- delete verilmez. Trigger gövdeleri exception ile sarmalanmıştır; bir
-- puanlama hatası asla gönderi/mesaj işlemini geri almaz.
--
-- Tekrar çalıştırılabilir: tablolar "if not exists", politika ve
-- trigger'lar önce silinir, kural satırları upsert edilir.
-- =====================================================================

begin;


-- ---------------------------------------------------------------------
-- 1) Kural tablosu
--    Puan, günlük kota ve sahte hesap sertleştirmesi migration yazmadan
--    ayarlanabilsin diye veri olarak tutulur.
--
--    min_actor_age_days: hareketi tetikleyen hesabın en az kaç günlük
--    olması gerektiği. 0 = kapalı. Sahte hesap ağına karşı sertleştirme
--    bu kolonun 7 yapılmasıyla açılır; şimdilik KAPALI (sunumda yeni
--    hesapla canlı demo yapılacak).
-- ---------------------------------------------------------------------

create table if not exists public.activity_point_rules (
    kind               text primary key,
    points             smallint not null,
    daily_cap          smallint,
    once_only          boolean  not null default false,
    min_actor_age_days smallint not null default 0,
    is_active          boolean  not null default true,
    description        text     not null,

    constraint activity_point_rules_points_check
        check (points between 1 and 50),
    constraint activity_point_rules_cap_check
        check (daily_cap is null or daily_cap > 0),
    constraint activity_point_rules_age_check
        check (min_actor_age_days between 0 and 365)
);

insert into public.activity_point_rules
    (kind, points, daily_cap, once_only, min_actor_age_days, description)
values
    ('profile_published',  20, null, true,  0,
        'Üretici profilini ilk kez yayına almak. Ömür boyu bir kez.'),

    ('community_post',      5,    3, false, 0,
        'Topluluk gönderisi paylaşmak. Günde en fazla 3.'),

    ('post_like_received',  1,   10, false, 0,
        'Kendi gönderisine beğeni almak. Günde en fazla 10. Kendi '
        'beğenisi sayılmaz; bir hesap bir gönderiye ömür boyu bir kez '
        'puan kazandırır.'),

    ('comment_given',       3,    5, false, 0,
        'Başkasının gönderisine yorum yapmak. Gönderi başına bir kez, '
        'günde en fazla 5 ayrı gönderi.'),

    ('message_reply',       3, null, false, 0,
        'Gelen mesaja 24 saat içinde yanıt vermek. Konuşma başına '
        'günde bir kez.')
on conflict (kind) do update set
    points             = excluded.points,
    daily_cap          = excluded.daily_cap,
    once_only          = excluded.once_only,
    description        = excluded.description;
    -- min_actor_age_days ve is_active bilerek korunur: panelden/SQL'den
    -- yapılan ayar, migration'ın yeniden çalıştırılmasıyla sıfırlanmasın.


-- ---------------------------------------------------------------------
-- 2) Hareket defteri
--
--    İki satır tipi vardır ve check constraint ikisini ayırır:
--
--      gerçek : user_id dolu, producer_id null, is_demo = false
--               -> trigger'lar yazar
--      demo   : producer_id dolu, user_id null, is_demo = true
--               -> yalnızca scripts/seed-activity.ts yazar
--
--    Demo üreticilerin hesabı (profiles satırı) yok, bu yüzden demo
--    hareketler üreticiye doğrudan bağlanır.
--
--    day: kota penceresi. Generated column OLAMAZ, çünkü
--    timezone(text, timestamptz) STABLE'dır, generated column IMMUTABLE
--    ister. Bu yüzden düz kolon; award fonksiyonu doldurur.
-- ---------------------------------------------------------------------

create table if not exists public.activity_points (
    id          bigint generated always as identity primary key,

    user_id     uuid   references public.profiles (id)  on delete cascade,
    producer_id bigint references public.producers (id) on delete cascade,
    actor_id    uuid   references public.profiles (id)  on delete set null,

    kind        text     not null,
    points      smallint not null,
    source_id   text,
    day         date     not null,
    is_demo     boolean  not null default false,
    occurred_at timestamptz not null default now(),

    constraint activity_points_kind_check
        check (kind in (
            'profile_published',
            'community_post',
            'post_like_received',
            'comment_given',
            'message_reply'
        )),

    constraint activity_points_points_check
        check (points between 1 and 50),

    -- Gerçek satır kullanıcıya, demo satır üreticiye bağlanır. İkisi bir
    -- arada veya ikisi birden boş olamaz.
    constraint activity_points_subject_check
        check (
            (is_demo = false and user_id is not null and producer_id is null)
            or
            (is_demo = true  and producer_id is not null and user_id is null)
        )
);


-- ---------------------------------------------------------------------
-- 3) Tekillik indeksleri
--
--    Hile savunmasının belkemiği. Günlük kotalar ikinci savunma hattı;
--    asıl işi bu indeksler görür. Tamamı kısmîdir (where user_id is not
--    null), böylece demo satırlar gerçek kayıtların tekilliğine karışmaz.
-- ---------------------------------------------------------------------

-- Profil yayına alma: ömür boyu bir kez.
create unique index if not exists activity_points_once_idx
    on public.activity_points (user_id, kind)
    where user_id is not null and kind = 'profile_published';

-- Gönderi ve yorum: kaynak başına bir kez.
-- (Aynı gönderiye beş yorum yazmak tek puan eder.)
create unique index if not exists activity_points_source_idx
    on public.activity_points (user_id, kind, source_id)
    where user_id is not null
      and kind in ('community_post', 'comment_given');

-- Alınan beğeni: bir hesap bir gönderiye ömür boyu bir kez puan
-- kazandırır. Beğen/geri al/tekrar beğen döngüsü böylece etkisiz kalır.
create unique index if not exists activity_points_like_idx
    on public.activity_points (user_id, kind, source_id, actor_id)
    where user_id is not null and kind = 'post_like_received';

-- Mesaj yanıtı: konuşma başına günde bir kez.
create unique index if not exists activity_points_reply_idx
    on public.activity_points (user_id, kind, source_id, day)
    where user_id is not null and kind = 'message_reply';


-- ---------------------------------------------------------------------
-- 4) Performans indeksleri
--    Kota sayımı her beğenide çalışır; indekssiz tablo taraması olur.
-- ---------------------------------------------------------------------

create index if not exists activity_points_cap_idx
    on public.activity_points (user_id, kind, day)
    where user_id is not null;

create index if not exists activity_points_demo_idx
    on public.activity_points (producer_id)
    where is_demo;

create index if not exists activity_points_occurred_idx
    on public.activity_points (occurred_at);


-- ---------------------------------------------------------------------
-- 5) Anlık görüntü tablosu
--
--    producer_id ile anahtarlanır (user_id ile değil): rozetin tüketicisi
--    her zaman bir üreticidir ve demo üreticilerin hesabı yoktur.
--
--    score         : 30 gün yarılanmalı puan -> SEVİYEYİ belirler
--    ranking_boost : score + yeni üretici bonusu -> yalnızca ES sıralaması
--
--    İkisinin ayrı durma sebebi: yeni üretici bonusu rozete yansımamalı,
--    yoksa hiç çalışmamış bir hesap "Filiz" görünür.
-- ---------------------------------------------------------------------

create table if not exists public.producer_scores (
    producer_id   bigint primary key references public.producers (id) on delete cascade,
    user_id       uuid references public.profiles (id) on delete set null,

    score         numeric(10,2) not null default 0,
    level         text          not null default 'Tohum',
    is_newcomer   boolean       not null default false,
    ranking_boost numeric(10,2) not null default 0,
    is_demo       boolean       not null default false,
    computed_at   timestamptz   not null default now(),

    constraint producer_scores_level_check
        check (level in ('Tohum', 'Filiz', 'Çiçek', 'Hanımeli'))
);

create index if not exists producer_scores_user_id_idx
    on public.producer_scores (user_id)
    where user_id is not null;


-- ---------------------------------------------------------------------
-- 6) Seviye eşikleri
--
--    Eşikler burada tek yerde durur; arayüz lib/scoring/levels.ts ile
--    aynı sayıları taşır. Gerçek dağılım görülünce yalnızca bu fonksiyon
--    değişir.
-- ---------------------------------------------------------------------

create or replace function public.activity_level(p_score numeric)
returns text
language sql
immutable
set search_path = ''
as $$
    select case
        when p_score >= 200 then 'Hanımeli'
        when p_score >=  80 then 'Çiçek'
        when p_score >=  30 then 'Filiz'
        else                     'Tohum'
    end;
$$;


-- ---------------------------------------------------------------------
-- 7) Yarılanmalı puan
--
--    Yarı ömür 30 gün = 2592000 saniye. 90 günlük bir hareket değerinin
--    yaklaşık %12'sini taşır; bu yüzden defter budanmadan da hafif kalır.
--
--    İki parametre: gerçek üretici user_id ile, demo üretici producer_id
--    ile toplanır. Aynı fonksiyon ikisini de hesaplar.
-- ---------------------------------------------------------------------

create or replace function public.compute_activity_score(
    p_user_id     uuid,
    p_producer_id bigint default null
)
returns numeric
language sql
stable
set search_path = ''
as $$
    select coalesce(sum(
        ap.points * power(
            0.5,
            extract(epoch from (now() - ap.occurred_at)) / 2592000.0
        )
    ), 0)::numeric(10,2)
    from public.activity_points ap
    where (p_user_id     is not null and ap.user_id     = p_user_id)
       or (p_producer_id is not null and ap.producer_id = p_producer_id);
$$;


-- ---------------------------------------------------------------------
-- 8) Tek ödül kapısı
--
--    Trigger'ların tamamı buradan geçer. Sırayla: rol kontrolü, kural
--    okuma, hesap yaşı sertleştirmesi, tek seferlik kontrolü, günlük
--    kota, tekillik.
--
--    Koşullardan biri tutmazsa SESSİZCE çıkar — hata fırlatmaz, çünkü
--    çağıran trigger kullanıcının asıl işlemidir.
-- ---------------------------------------------------------------------

create or replace function public.award_activity_points(
    p_user_id   uuid,
    p_kind      text,
    p_source_id text default null,
    p_actor_id  uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    rule  public.activity_point_rules%rowtype;
    today date := (timezone('Europe/Istanbul', now()))::date;
    used  integer;
begin
    if p_user_id is null then
        return;
    end if;

    -- Puanı yalnızca üreticiler kazanır. Müşteri hareketleri deftere
    -- hiç satır açmaz.
    if not exists (
        select 1 from public.profiles
        where id = p_user_id and role = 'producer'
    ) then
        return;
    end if;

    select * into rule
    from public.activity_point_rules
    where kind = p_kind and is_active;

    if not found then
        return;
    end if;

    -- Sahte hesap sertleştirmesi. min_actor_age_days = 0 iken bu blok
    -- hiçbir şey yapmaz (şu anki durum).
    if rule.min_actor_age_days > 0 and p_actor_id is not null then
        if not exists (
            select 1 from public.profiles
            where id = p_actor_id
              and created_at <= now()
                  - make_interval(days => rule.min_actor_age_days)
        ) then
            return;
        end if;
    end if;

    if rule.once_only and exists (
        select 1 from public.activity_points
        where user_id = p_user_id and kind = p_kind
    ) then
        return;
    end if;

    if rule.daily_cap is not null then
        select count(*) into used
        from public.activity_points
        where user_id = p_user_id
          and kind    = p_kind
          and day     = today;

        if used >= rule.daily_cap then
            return;
        end if;
    end if;

    -- Hedefsiz on conflict: 3. bölümdeki dört kısmî indeksin hangisi
    -- çakışırsa çakışsın satır sessizce atlanır.
    insert into public.activity_points (
        user_id, actor_id, kind, points, source_id, day, is_demo
    )
    values (
        p_user_id, p_actor_id, rule.kind, rule.points, p_source_id, today, false
    )
    on conflict do nothing;
end;
$$;


-- ---------------------------------------------------------------------
-- 9) Trigger fonksiyonları
--
--    Hepsinin gövdesi exception ile sarmalı. Puanlamadaki bir hata
--    kullanıcının gönderisini / mesajını GERİ ALMAMALI. Bu sarmalama
--    olmazsa defterdeki bir constraint ihlali asıl işlemi rollback eder.
-- ---------------------------------------------------------------------

-- 9a. Profil yayına alındı (20 puan, ömür boyu bir kez)
create or replace function public.trg_producer_published()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    begin
        if new.user_id is not null and not new.is_demo then
            perform public.award_activity_points(
                new.user_id, 'profile_published', new.id::text, null
            );
        end if;
    exception when others then
        null;
    end;

    return null;
end;
$$;


-- 9b. Topluluk gönderisi (5 puan, günde 3)
create or replace function public.trg_community_post_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    begin
        perform public.award_activity_points(
            new.author_id, 'community_post', new.id::text, null
        );
    exception when others then
        null;
    end;

    return null;
end;
$$;


-- 9c. Gönderiye beğeni geldi (1 puan, günde 10, kendi beğenisi sayılmaz)
--
--     DELETE trigger'ı BİLEREK yok: beğeni geri alınınca puan iade
--     edilmez. Tekillik indeksiyle birlikte beğen/geri al döngüsünü
--     tamamen etkisiz kılan şey budur.
create or replace function public.trg_community_like_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    post_author uuid;
begin
    begin
        select cp.author_id into post_author
        from public.community_posts cp
        where cp.id = new.post_id;

        if post_author is not null and post_author <> new.user_id then
            perform public.award_activity_points(
                post_author, 'post_like_received',
                new.post_id::text, new.user_id
            );
        end if;
    exception when others then
        null;
    end;

    return null;
end;
$$;


-- 9d. Başkasının gönderisine yorum (3 puan, gönderi başına 1, günde 5)
create or replace function public.trg_community_comment_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    post_author uuid;
begin
    begin
        select cp.author_id into post_author
        from public.community_posts cp
        where cp.id = new.post_id;

        if post_author is not null and post_author <> new.author_id then
            perform public.award_activity_points(
                new.author_id, 'comment_given',
                new.post_id::text, post_author
            );
        end if;
    exception when others then
        null;
    end;

    return null;
end;
$$;


-- 9e. Gelen mesaja 24 saat içinde yanıt (3 puan, konuşma başına günde 1)
--
--     Koşul: "karşı taraftan son 24 saatte bir mesaj gelmiş ve şimdi ben
--     yazıyorum". 0003'teki messages_conversation_created_idx bu sorguyu
--     karşılıyor.
create or replace function public.trg_message_reply()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    begin
        if exists (
            select 1
            from public.messages m
            where m.conversation_id = new.conversation_id
              and m.sender_id      <> new.sender_id
              and m.created_at      < new.created_at
              and m.created_at     >= new.created_at - interval '24 hours'
        ) then
            perform public.award_activity_points(
                new.sender_id, 'message_reply',
                new.conversation_id::text, null
            );
        end if;
    exception when others then
        null;
    end;

    return null;
end;
$$;


-- ---------------------------------------------------------------------
-- 10) Trigger bağlantıları
--
--     producers'ta iki kol var: ilk kayıt da is_published = true gelebilir
--     (save_producer_profile'ın p_publish parametresi), bu yüzden hem
--     INSERT hem UPDATE bağlanır.
-- ---------------------------------------------------------------------

drop trigger if exists producers_award_published_ins on public.producers;
create trigger producers_award_published_ins
    after insert on public.producers
    for each row
    when (new.is_published)
    execute function public.trg_producer_published();

drop trigger if exists producers_award_published_upd on public.producers;
create trigger producers_award_published_upd
    after update on public.producers
    for each row
    when (new.is_published and old.is_published is distinct from true)
    execute function public.trg_producer_published();

drop trigger if exists community_posts_award on public.community_posts;
create trigger community_posts_award
    after insert on public.community_posts
    for each row
    execute function public.trg_community_post_created();

drop trigger if exists community_likes_award on public.community_likes;
create trigger community_likes_award
    after insert on public.community_likes
    for each row
    execute function public.trg_community_like_created();

drop trigger if exists community_comments_award on public.community_comments;
create trigger community_comments_award
    after insert on public.community_comments
    for each row
    execute function public.trg_community_comment_created();

drop trigger if exists messages_award_reply on public.messages;
create trigger messages_award_reply
    after insert on public.messages
    for each row
    execute function public.trg_message_reply();


-- ---------------------------------------------------------------------
-- 11) Gecelik anlık görüntü tazeleme
--
--     pg_cron her gece çağırır. Yayımlanmamış üreticilerin satırı silinir;
--     böylece producer_levels view'i sızdırmaz.
-- ---------------------------------------------------------------------

create or replace function public.refresh_producer_scores()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
    affected integer;
begin
    insert into public.producer_scores as ps (
        producer_id, user_id, score, level,
        is_newcomer, ranking_boost, is_demo, computed_at
    )
    select
        p.id,
        p.user_id,
        s.score,
        public.activity_level(s.score),
        newcomer.flag,
        -- Yeni üretici bonusu YALNIZCA sıralamaya gider, seviyeye değil.
        -- Demo kayıtlara verilmez: yoksa 40 demo üretici gerçek
        -- üreticilerin önüne geçer.
        s.score + case when newcomer.flag then 25 else 0 end,
        p.is_demo,
        now()
    from public.producers p
    cross join lateral
        public.compute_activity_score(p.user_id, p.id) as s(score)
    cross join lateral (
        select (not p.is_demo)
               and p.published_at is not null
               and p.published_at >= current_date - 30 as flag
    ) as newcomer
    where p.is_published
    on conflict (producer_id) do update set
        user_id       = excluded.user_id,
        score         = excluded.score,
        level         = excluded.level,
        is_newcomer   = excluded.is_newcomer,
        ranking_boost = excluded.ranking_boost,
        is_demo       = excluded.is_demo,
        computed_at   = excluded.computed_at;

    get diagnostics affected = row_count;

    delete from public.producer_scores ps
    where not exists (
        select 1 from public.producers p
        where p.id = ps.producer_id and p.is_published
    );

    return affected;
end;
$$;


-- ---------------------------------------------------------------------
-- 12) Panel / profil özeti
--
--     Üreticinin kendi puanı, seviyesi, bir sonraki seviyeye kalan farkı
--     ve BUGÜN kalan kotaları. Kendi verisi olduğu için sayısal puanı
--     görmesinde sakınca yok.
-- ---------------------------------------------------------------------

create or replace function public.get_my_activity_summary()
returns table (
    score           numeric,
    level           text,
    next_level      text,
    points_to_next  numeric,
    is_newcomer     boolean,
    remaining_today jsonb
)
language plpgsql
security definer
set search_path = ''
as $$
declare
    uid   uuid := (select auth.uid());
    today date := (timezone('Europe/Istanbul', now()))::date;
    s     numeric;
begin
    if uid is null then
        return;
    end if;

    if not exists (
        select 1 from public.profiles
        where id = uid and role = 'producer'
    ) then
        return;
    end if;

    s := public.compute_activity_score(uid, null);

    return query
    select
        s,
        public.activity_level(s),

        case
            when s >= 200 then null
            when s >=  80 then 'Hanımeli'
            when s >=  30 then 'Çiçek'
            else               'Filiz'
        end,

        case
            when s >= 200 then 0::numeric
            when s >=  80 then 200 - s
            when s >=  30 then  80 - s
            else                30 - s
        end,

        coalesce((
            select pscore.is_newcomer
            from public.producer_scores pscore
            where pscore.user_id = uid
            limit 1
        ), false),

        (
            select jsonb_object_agg(
                r.kind,
                greatest(0, r.daily_cap - coalesce(u.used, 0))
            )
            from public.activity_point_rules r
            cross join lateral (
                select count(*) as used
                from public.activity_points ap
                where ap.user_id = uid
                  and ap.kind    = r.kind
                  and ap.day     = today
            ) u
            where r.daily_cap is not null and r.is_active
        );
end;
$$;


-- ---------------------------------------------------------------------
-- 13) Herkese açık projeksiyon
--
--     Kartlar ve detay sayfası buradan okur. SAYISAL PUAN YOK — yalnızca
--     dört kademeli seviye adı. Böylece bir üreticinin günlük aktivitesi
--     dışarıdan geri hesaplanamaz.
--
--     View bilerek security_invoker = false (varsayılan): sahibinin
--     yetkisiyle çalışır, producer_scores'un RLS'ini aşar ve yalnızca
--     seçtiği kolonları gösterir. producer_scores'a anon SELECT verilmez.
-- ---------------------------------------------------------------------

drop view if exists public.producer_levels;

create view public.producer_levels as
select
    ps.producer_id,
    p.slug,
    ps.level,
    ps.is_newcomer
from public.producer_scores ps
join public.producers p on p.id = ps.producer_id
where p.is_published;


-- ---------------------------------------------------------------------
-- 14) RLS
-- ---------------------------------------------------------------------

alter table public.activity_points      enable row level security;
alter table public.activity_point_rules enable row level security;
alter table public.producer_scores      enable row level security;

-- Defter: yalnızca kendi geçmişi. Demo satırların user_id'si null
-- olduğu için bu politika onları hiç kimseye göstermez.
drop policy if exists "activity_points_read_own" on public.activity_points;
create policy "activity_points_read_own"
    on public.activity_points
    for select
    to authenticated
    using (user_id = (select auth.uid()));

-- Kurallar okunabilir: arayüz "günde en fazla 3" gibi metinleri buradan
-- üretir.
drop policy if exists "activity_point_rules_read" on public.activity_point_rules;
create policy "activity_point_rules_read"
    on public.activity_point_rules
    for select
    to authenticated
    using (true);

-- Sayısal puan: yalnızca sahibi.
drop policy if exists "producer_scores_read_own" on public.producer_scores;
create policy "producer_scores_read_own"
    on public.producer_scores
    for select
    to authenticated
    using (user_id = (select auth.uid()));

-- Üç tabloda da insert/update/delete politikası YOK -> bu rollerle
-- yazma imkânsız.


-- ---------------------------------------------------------------------
-- 15) Yetkiler
-- ---------------------------------------------------------------------

revoke all on public.activity_points      from public, anon, authenticated;
revoke all on public.activity_point_rules from public, anon, authenticated;
revoke all on public.producer_scores      from public, anon, authenticated;

grant select on public.activity_points      to authenticated;
grant select on public.activity_point_rules to authenticated;
grant select on public.producer_scores      to authenticated;

-- Seviye rozetini oturumsuz ziyaretçi de görür.
grant select on public.producer_levels to anon, authenticated;

-- Ödül kapısı ve tazeleme dışarıya kapalı: ilki yalnızca trigger'ların
-- içinden, ikincisi pg_cron / service_role ile çağrılır.
revoke all on function public.award_activity_points(uuid, text, text, uuid)
    from public, anon, authenticated;

revoke all on function public.refresh_producer_scores()
    from public, anon, authenticated;

grant execute on function public.refresh_producer_scores()
    to service_role;

revoke all on function public.compute_activity_score(uuid, bigint)
    from public, anon, authenticated;

revoke all on function public.activity_level(numeric)
    from public, anon, authenticated;

-- Panel özeti: oturum açmış üretici kendisi çağırır.
revoke all on function public.get_my_activity_summary()
    from public, anon, authenticated;

grant execute on function public.get_my_activity_summary()
    to authenticated;


-- ---------------------------------------------------------------------
-- 16) Data API şema önbelleğini tazele
-- ---------------------------------------------------------------------

notify pgrst, 'reload schema';

commit;
