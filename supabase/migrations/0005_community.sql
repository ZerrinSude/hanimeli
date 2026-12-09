
begin;

-- ==========================================
-- 1. TOPLULUK GÖNDERİLERİ
-- ==========================================

create table public.community_posts (
    id uuid primary key default gen_random_uuid(),

    author_id uuid not null
        references public.profiles(id)
        on delete cascade,

    title text not null,
    content text not null,
    category text not null,

    created_at timestamptz not null default now(),

    constraint community_post_title_length
        check (char_length(btrim(title)) between 1 and 150),

    constraint community_post_content_length
        check (char_length(btrim(content)) between 1 and 5000),

    constraint community_post_category_check
        check (category in (
            'Genel',
            'Soru & Yardım',
            'Deneyim Paylaşımı',
            'Üretim & Tasarım',
            'İş Birliği'
        ))
);

-- ==========================================
-- 2. BEĞENİLER
-- ==========================================

create table public.community_likes (
    post_id uuid not null
        references public.community_posts(id)
        on delete cascade,

    user_id uuid not null
        references public.profiles(id)
        on delete cascade,

    created_at timestamptz not null default now(),

    primary key (post_id, user_id)
);

-- ==========================================
-- 3. YORUMLAR
-- ==========================================

create table public.community_comments (
    id uuid primary key default gen_random_uuid(),

    post_id uuid not null
        references public.community_posts(id)
        on delete cascade,

    author_id uuid not null
        references public.profiles(id)
        on delete cascade,

    content text not null,

    created_at timestamptz not null default now(),

    constraint community_comment_content_length
        check (char_length(btrim(content)) between 1 and 1000)
);

-- ==========================================
-- 4. INDEXLER
-- ==========================================

create index community_posts_author_idx
    on public.community_posts(author_id);

create index community_posts_created_idx
    on public.community_posts(created_at desc);

create index community_posts_category_idx
    on public.community_posts(category);

create index community_likes_user_idx
    on public.community_likes(user_id);

create index community_comments_post_idx
    on public.community_comments(post_id, created_at);

create index community_comments_author_idx
    on public.community_comments(author_id);

-- ==========================================
-- 5. ROW LEVEL SECURITY
-- ==========================================

alter table public.community_posts
    enable row level security;

alter table public.community_likes
    enable row level security;

alter table public.community_comments
    enable row level security;

-- ==========================================
-- 6. GÖNDERİ POLİTİKALARI
-- ==========================================

create policy "Everyone can read community posts"
on public.community_posts
for select
to anon, authenticated
using (true);

create policy "Producers can create community posts"
on public.community_posts
for insert
to authenticated
with check (
    author_id = (select auth.uid())
    and exists (
        select 1
        from public.profiles
        where id = (select auth.uid())
        and role = 'producer'
    )
);

create policy "Authors can delete their own posts"
on public.community_posts
for delete
to authenticated
using (
    author_id = (select auth.uid())
);

-- ==========================================
-- 7. BEĞENİ POLİTİKALARI
-- ==========================================

create policy "Users can read their own likes"
on public.community_likes
for select
to authenticated
using (
    user_id = (select auth.uid())
);

create policy "Users can like posts"
on public.community_likes
for insert
to authenticated
with check (
    user_id = (select auth.uid())
);

create policy "Users can remove their own likes"
on public.community_likes
for delete
to authenticated
using (
    user_id = (select auth.uid())
);

-- ==========================================
-- 8. YORUM POLİTİKALARI
-- ==========================================

create policy "Everyone can read community comments"
on public.community_comments
for select
to anon, authenticated
using (true);

create policy "Users can create comments"
on public.community_comments
for insert
to authenticated
with check (
    author_id = (select auth.uid())
);

create policy "Users can delete their own comments"
on public.community_comments
for delete
to authenticated
using (
    author_id = (select auth.uid())
);

-- ==========================================
-- 9. TABLO ERİŞİM YETKİLERİ
-- ==========================================

revoke all on public.community_posts
    from public, anon, authenticated;

revoke all on public.community_likes
    from public, anon, authenticated;

revoke all on public.community_comments
    from public, anon, authenticated;

grant select on public.community_posts
    to anon, authenticated;

grant select on public.community_comments
    to anon, authenticated;

grant select on public.community_likes
    to authenticated;

grant insert (author_id, title, content, category)
    on public.community_posts
    to authenticated;

grant delete on public.community_posts
    to authenticated;

grant insert (post_id, user_id)
    on public.community_likes
    to authenticated;

grant delete on public.community_likes
    to authenticated;

grant insert (post_id, author_id, content)
    on public.community_comments
    to authenticated;

grant delete on public.community_comments
    to authenticated;

notify pgrst, 'reload schema';

commit;
