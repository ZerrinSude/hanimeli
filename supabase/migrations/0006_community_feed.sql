
begin;

create or replace function public.get_community_feed()
returns table (
    id uuid,
    author_id uuid,
    author text,
    business text,
    initials text,
    avatar_color text,
    category text,
    title text,
    content text,
    created_at timestamptz,
    likes bigint,
    is_liked boolean,
    comments jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
    select
        p.id,
        p.author_id,

        concat_ws(
            ' ',
            pr.first_name,
            pr.last_name
        ) as author,

        coalesce(
            producer.brand,
            'Hanımeli Üreticisi'
        ) as business,

        upper(
            left(pr.first_name, 1) ||
            left(pr.last_name, 1)
        ) as initials,

        coalesce(
            producer.accent_color,
            '#AD477A'
        ) as avatar_color,

        p.category,
        p.title,
        p.content,
        p.created_at,

        (
            select count(*)
            from public.community_likes l
            where l.post_id = p.id
        ) as likes,

        exists (
            select 1
            from public.community_likes l
            where l.post_id = p.id
              and l.user_id = auth.uid()
        ) as is_liked,

        coalesce(
            (
                select jsonb_agg(
                    jsonb_build_object(
                        'id', c.id,
                        'author_id', c.author_id,
                        'author', concat_ws(
                            ' ',
                            cp.first_name,
                            cp.last_name
                        ),
                        'initials', upper(
                            left(cp.first_name, 1) ||
                            left(cp.last_name, 1)
                        ),
                        'text', c.content,
                        'created_at', c.created_at
                    )
                    order by c.created_at asc
                )
                from public.community_comments c

                join public.profiles cp
                    on cp.id = c.author_id

                where c.post_id = p.id
            ),
            '[]'::jsonb
        ) as comments

    from public.community_posts p

    join public.profiles pr
        on pr.id = p.author_id

    left join public.producers producer
        on producer.user_id = p.author_id
        and producer.is_published = true

    order by p.created_at desc

    limit 100;
$$;

revoke all
on function public.get_community_feed()
from public, anon, authenticated;

grant execute
on function public.get_community_feed()
to anon, authenticated;

notify pgrst, 'reload schema';

commit;
