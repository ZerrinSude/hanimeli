-- =====================================================================
-- Hanımeli — 0009_backfill_activity_points.sql
--
-- Mevcut verilerden geriye dönük puan üretir. 0008'DEN SONRA, BİR KEZ
-- çalıştırılır.
--
-- Neden ayrı dosya: 0008 bir şema migration'ı ve tekrar çalıştırılabilir
-- olmalı. Backfill ise tek atışlık bir veri işlemi. Aynı dosyada olsalardı
-- 0008'i yeniden çalıştırmak backfill'i de tetiklerdi.
--
-- Yine de bu dosya güvenle tekrar çalıştırılabilir: 0008'deki kısmî
-- tekillik indeksleri + "on conflict do nothing" sayesinde ikinci çalışma
-- hiçbir satır eklemez.
--
-- Trigger'lar yerine doğrudan INSERT kullanılır, çünkü geçmiş kayıtların
-- KENDİ tarihleriyle yazılması gerekir (award_activity_points her zaman
-- "bugün"ü damgalar). Günlük kotalar burada pencere fonksiyonlarıyla
-- elle uygulanır.
--
-- Kapsam dışı bırakılanlar ve sebepleri:
--   message_reply  : her mesaj çifti için 24 saat analizi gerekir;
--                    getirisi küçük, sorgu karmaşası büyük.
--   demo üreticiler: user_id'leri yok. Onların rozeti
--                    scripts/seed-activity.ts ile üretilir.
--   müşteriler     : puan kazanmaz (role = 'producer' filtresi).
-- =====================================================================

begin;


-- ---------------------------------------------------------------------
-- 1) Profil yayına alma (20 puan)
--
--    published_at bir date; timestamptz'e çevrilince yerel gece yarısı
--    olur. Yarılanma için bu hassasiyet fazlasıyla yeterli.
-- ---------------------------------------------------------------------

insert into public.activity_points (
    user_id, kind, points, source_id, day, occurred_at, is_demo
)
select
    p.user_id,
    'profile_published',
    20,
    p.id::text,
    coalesce(p.published_at, p.created_at::date),
    coalesce(p.published_at::timestamptz, p.created_at),
    false
from public.producers p
join public.profiles pf
    on pf.id = p.user_id
   and pf.role = 'producer'
where p.is_published
  and p.user_id is not null
  and not p.is_demo
on conflict do nothing;


-- ---------------------------------------------------------------------
-- 2) Topluluk gönderileri (5 puan, günde en fazla 3)
--
--    Kota, yazarın kendi günü içinde en eski gönderiden başlayarak
--    uygulanır.
-- ---------------------------------------------------------------------

insert into public.activity_points (
    user_id, kind, points, source_id, day, occurred_at, is_demo
)
select
    x.author_id,
    'community_post',
    5,
    x.id::text,
    x.day,
    x.created_at,
    false
from (
    select
        cp.id,
        cp.author_id,
        cp.created_at,
        (timezone('Europe/Istanbul', cp.created_at))::date as day,
        row_number() over (
            partition by
                cp.author_id,
                (timezone('Europe/Istanbul', cp.created_at))::date
            order by cp.created_at
        ) as rn
    from public.community_posts cp
    join public.profiles pf
        on pf.id = cp.author_id
       and pf.role = 'producer'
) x
where x.rn <= 3
on conflict do nothing;


-- ---------------------------------------------------------------------
-- 3) Verilen yorumlar (3 puan, gönderi başına 1, günde en fazla 5)
--
--    İki aşama: önce (yorumcu, gönderi) çiftinin EN ESKİ yorumu seçilir
--    (gönderi başına tek puan), sonra günlük kota uygulanır.
-- ---------------------------------------------------------------------

with first_comment_per_post as (
    select distinct on (cc.author_id, cc.post_id)
        cc.author_id,
        cc.post_id,
        cp.author_id as post_author,
        cc.created_at
    from public.community_comments cc
    join public.community_posts cp
        on cp.id = cc.post_id
    join public.profiles pf
        on pf.id = cc.author_id
       and pf.role = 'producer'
    -- Kendi gönderisine yorum puan getirmez.
    where cp.author_id <> cc.author_id
    order by cc.author_id, cc.post_id, cc.created_at
),
capped as (
    select
        f.*,
        (timezone('Europe/Istanbul', f.created_at))::date as day,
        row_number() over (
            partition by
                f.author_id,
                (timezone('Europe/Istanbul', f.created_at))::date
            order by f.created_at
        ) as rn
    from first_comment_per_post f
)
insert into public.activity_points (
    user_id, actor_id, kind, points, source_id, day, occurred_at, is_demo
)
select
    c.author_id,
    c.post_author,
    'comment_given',
    3,
    c.post_id::text,
    c.day,
    c.created_at,
    false
from capped c
where c.rn <= 5
on conflict do nothing;


-- ---------------------------------------------------------------------
-- 4) Alınan beğeniler (1 puan, günde en fazla 10)
--
--    Kendi beğenisi sayılmaz. community_likes'ın birincil anahtarı
--    (post_id, user_id) olduğu için bir kişi bir gönderiyi zaten yalnızca
--    bir kez beğenmiş olabilir; ek tekilleştirme gerekmez.
-- ---------------------------------------------------------------------

with received as (
    select
        cp.author_id as owner_id,
        cl.user_id   as liker_id,
        cl.post_id,
        cl.created_at
    from public.community_likes cl
    join public.community_posts cp
        on cp.id = cl.post_id
    join public.profiles pf
        on pf.id = cp.author_id
       and pf.role = 'producer'
    where cp.author_id <> cl.user_id
),
capped as (
    select
        r.*,
        (timezone('Europe/Istanbul', r.created_at))::date as day,
        row_number() over (
            partition by
                r.owner_id,
                (timezone('Europe/Istanbul', r.created_at))::date
            order by r.created_at
        ) as rn
    from received r
)
insert into public.activity_points (
    user_id, actor_id, kind, points, source_id, day, occurred_at, is_demo
)
select
    c.owner_id,
    c.liker_id,
    'post_like_received',
    1,
    c.post_id::text,
    c.day,
    c.created_at,
    false
from capped c
where c.rn <= 10
on conflict do nothing;


commit;


-- ---------------------------------------------------------------------
-- 5) Anlık görüntüyü kur
--
--    Ayrı çalıştırılır ki dönen sayı (kaç üretici puanlandı) görünsün.
-- ---------------------------------------------------------------------

select public.refresh_producer_scores() as puanlanan_uretici;
