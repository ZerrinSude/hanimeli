-- =====================================================================
-- Hanımeli — 0010_instant_score_refresh.sql
--
-- Rozetin anında güncellenmesi.
--
-- 0008'de seviye yalnızca gecelik refresh_producer_scores() ile
-- tazeleniyordu; yeni bir üretici profilini yayına aldığında rozet ertesi
-- geceye kadar görünmüyordu. Canlı demoda bu kabul edilemez.
--
-- Bu migration iki şey yapar:
--   1. refresh_one_producer_score() — TEK üreticinin satırını yeniden
--      hesaplar. Gecelik iş tüm tabloyu tazelemeye devam eder.
--   2. award_activity_points() yeniden tanımlanır: deftere satır
--      EKLENDİYSE o üreticinin puanını hemen tazeler.
--
-- Tazeleme çağrısı kendi exception bloğundadır: puan satırı yazıldıktan
-- sonra tazeleme patlasa bile kullanıcının asıl işlemi (gönderi, mesaj,
-- profil yayını) geri alınmaz. En kötü ihtimalle rozet gecelik işi
-- bekler — yani 0008'deki davranışa düşer.
--
-- Tekrar çalıştırılabilir: yalnızca "create or replace" ve grant içerir.
-- =====================================================================

begin;


-- ---------------------------------------------------------------------
-- 1) Tek üreticinin puanını tazele
--
--    refresh_producer_scores() ile AYNI formül; tek fark WHERE koşulu.
--    İkisi ayrışırsa seviyeler tutarsız olur, bu yüzden formülü
--    değiştirirken ikisini birlikte güncelleyin.
--
--    Yayımlanmamış üreticiye satır açılmaz: producer_levels view'i
--    yalnızca yayımlanmışları gösterdiği için zaten görünmezdi.
-- ---------------------------------------------------------------------

create or replace function public.refresh_one_producer_score(
    p_user_id     uuid   default null,
    p_producer_id bigint default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    target_id bigint;
begin
    if p_user_id is null and p_producer_id is null then
        return;
    end if;

    select p.id into target_id
    from public.producers p
    where p.is_published
      and (
          (p_producer_id is not null and p.id = p_producer_id)
          or
          (p_user_id is not null and p.user_id = p_user_id)
      )
    limit 1;

    if target_id is null then
        return;
    end if;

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
    where p.id = target_id
    on conflict (producer_id) do update set
        user_id       = excluded.user_id,
        score         = excluded.score,
        level         = excluded.level,
        is_newcomer   = excluded.is_newcomer,
        ranking_boost = excluded.ranking_boost,
        is_demo       = excluded.is_demo,
        computed_at   = excluded.computed_at;
end;
$$;


-- ---------------------------------------------------------------------
-- 2) Ödül kapısı — anında tazeleme eklendi
--
--    0008'deki gövdenin aynısı; tek fark en sondaki tazeleme bloğu.
--    Satır gerçekten eklenmediyse (kota dolu, tekillik çakıştı) tazeleme
--    çağrılmaz: puan değişmemiştir.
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
    rule     public.activity_point_rules%rowtype;
    today    date := (timezone('Europe/Istanbul', now()))::date;
    used     integer;
    inserted integer;
begin
    if p_user_id is null then
        return;
    end if;

    -- Puanı yalnızca üreticiler kazanır.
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

    -- Sahte hesap sertleştirmesi. min_actor_age_days = 0 iken kapalı.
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

    insert into public.activity_points (
        user_id, actor_id, kind, points, source_id, day, is_demo
    )
    values (
        p_user_id, p_actor_id, rule.kind, rule.points, p_source_id, today, false
    )
    on conflict do nothing;

    get diagnostics inserted = row_count;

    -- Rozet anında güncellensin. Kendi exception bloğunda: tazeleme
    -- hatası puanı da asıl işlemi de geri almamalı.
    if inserted > 0 then
        begin
            perform public.refresh_one_producer_score(p_user_id, null);
        exception when others then
            null;
        end;
    end if;
end;
$$;


-- ---------------------------------------------------------------------
-- 3) Yetkiler
--
--    refresh_one_producer_score yalnızca award_activity_points'in
--    içinden çağrılır; dışarıya kapalı.
-- ---------------------------------------------------------------------

revoke all on function public.refresh_one_producer_score(uuid, bigint)
    from public, anon, authenticated;

grant execute on function public.refresh_one_producer_score(uuid, bigint)
    to service_role;


-- ---------------------------------------------------------------------
-- 4) Script'ler için açık yetkiler
--
--    0008 yazma yetkilerini PUBLIC'ten geri aldı. service_role'ün
--    Supabase varsayılanlarıyla yetkili kalmasına güvenmek yerine
--    gerekli yetkileri açıkça veriyoruz; scripts/seed-activity.ts ve
--    scripts/clear-demo-activity.ts bunlara dayanır.
--
--    Bu yetkiler yalnızca service_role'edir: anahtar tarayıcıya hiç
--    gitmez, yalnızca yerel script'ler okur.
-- ---------------------------------------------------------------------

grant select, insert, delete on public.activity_points to service_role;
grant select, insert, update, delete on public.producer_scores to service_role;
grant select on public.activity_point_rules to service_role;
grant select on public.producer_levels to service_role;


notify pgrst, 'reload schema';

commit;
