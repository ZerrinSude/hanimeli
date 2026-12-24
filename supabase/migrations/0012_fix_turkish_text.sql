-- =====================================================================
-- Hanımeli — 0012_fix_turkish_text.sql
--
-- Veritabanına bozuk kodlamayla yazılmış Türkçe metinleri düzeltir.
--
-- ---------------------------------------------------------------------
-- ÖNEMLİ — BU DOSYADA BİLEREK `begin` / `commit` YOK
--
-- Bu düzeltmenin iki denemesi (bu dosyanın önceki hâli ve 0011) SQL
-- Editor'de hatasız göründü, sonuç tablosu doğru harfleri gösterdi, ama
-- veritabanında HİÇBİR değişiklik kalmadı. Sebep: doğrulama sorgusu
-- commit'ten önceki işlemin içinde çalışıp henüz kalıcı olmamış veriyi
-- gösteriyordu; ardından işlem geri sarılıyordu.
--
-- Bu yüzden burada işlem bloğu yok: her ifade autocommit ile tek tek
-- kalıcı olur. Bir ifade hata verirse yalnızca o ifade uygulanmaz,
-- öncekiler kalır — ve hangisinin takıldığı dışarıdan tespit edilebilir.
--
-- Dosya sonunda DOĞRULAMA SORGUSU DA YOK: ekrandaki tabloya bakarak
-- karar vermek bizi iki kez yanılttı. Doğrulama dışarıdan, kod
-- noktaları karşılaştırılarak yapılacak.
--
-- ---------------------------------------------------------------------
-- NE OLDU
--
-- 0008 panoya `Get-Content -Raw` ile kopyalandı. PowerShell 5.1'de bu
-- komut sistem ANSI kod sayfasını kullanır, UTF-8'i değil; Türkçe
-- karakterler iki ayrı karaktere bölünerek yazıldı:
--
--   beklenen "Hanımeli"  -> ı = U+0131
--   yazılan  "Han" + U+00C4 U+00B1 + "meli"
--
-- Doğru aktarım komutu:
--   Get-Content -Raw -Encoding utf8 <dosya> | Set-Clipboard
--
-- ETKİLENMEYENLER (ölçüldü):
--   - community_posts.category ('Soru & Yardım') SAĞLAM.
--   - Sayısal ayarların hiçbiri bozulmadı: puanlar, günlük kotalar,
--     min_actor_age_days = 0, is_active = true.
--   - 0009 ve 0010 veritabanına Türkçe metin yazmıyor.
--
-- Tekrar çalıştırılabilir.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1) Seviye eşikleri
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
-- 2) Panel özeti — next_level metinleri de bozuktu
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
-- 3) Eski CHECK kısıtını düşür
--
--    Kısıt bozuk değerleri kabul ediyor, doğru olanları reddediyor.
--    Sıra önemli: önce kısıt düşer, sonra satırlar düzelir, en son
--    kısıt doğru haliyle geri eklenir.
-- ---------------------------------------------------------------------

alter table public.producer_scores
    drop constraint if exists producer_scores_level_check;


-- ---------------------------------------------------------------------
-- 4) Kayıtlı seviyeleri yeniden türet
--
--    Puanlar doğru, yalnızca metin bozuktu. 1. adım uygulanmadıysa bu
--    adım yine bozuk metin yazar ve 5. adım hata verir — o durumda
--    1. adımın neden geçmediğini bildirin.
-- ---------------------------------------------------------------------

update public.producer_scores
set level = public.activity_level(score);


-- ---------------------------------------------------------------------
-- 5) Kısıtı doğru metinlerle geri ekle
-- ---------------------------------------------------------------------

alter table public.producer_scores
    add constraint producer_scores_level_check
    check (level in ('Tohum', 'Filiz', 'Çiçek', 'Hanımeli'));


-- ---------------------------------------------------------------------
-- 6) Kural açıklamaları
--
--    Uygulama bu metinleri okumuyor (arayüz etiketleri
--    ACTIVITY_KIND_LABELS'tan geliyor), ama veritabanı kendi kendini
--    belgeleyen bir yer olmalı.
--
--    YALNIZCA description güncellenir; puan, kota, min_actor_age_days ve
--    is_active değişmez — sahte hesap sertleştirmesi ayarı korunur.
-- ---------------------------------------------------------------------

update public.activity_point_rules set description =
    'Üretici profilini ilk kez yayına almak. Ömür boyu bir kez.'
where kind = 'profile_published';

update public.activity_point_rules set description =
    'Topluluk gönderisi paylaşmak. Günde en fazla 3.'
where kind = 'community_post';

update public.activity_point_rules set description =
    'Kendi gönderisine beğeni almak. Günde en fazla 10. Kendi beğenisi '
    'sayılmaz; bir hesap bir gönderiye ömür boyu bir kez puan kazandırır.'
where kind = 'post_like_received';

update public.activity_point_rules set description =
    'Başkasının gönderisine yorum yapmak. Gönderi başına bir kez, günde '
    'en fazla 5 ayrı gönderi.'
where kind = 'comment_given';

update public.activity_point_rules set description =
    'Gelen mesaja 24 saat içinde yanıt vermek. Konuşma başına günde bir kez.'
where kind = 'message_reply';


-- ---------------------------------------------------------------------
-- 7) Data API şema önbelleğini tazele
-- ---------------------------------------------------------------------

notify pgrst, 'reload schema';
