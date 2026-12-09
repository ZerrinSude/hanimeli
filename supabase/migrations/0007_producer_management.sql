begin;

-- TRUNCATE bypasses row-level security. Keep it restricted to trusted roles.
revoke truncate on
    public.cities, public.sectors, public.producers,
    public.producer_specialties, public.producer_interests
    from public, anon, authenticated;

-- Fail the transaction if a grant through another role still permits TRUNCATE.
do $$
declare
    remaining_grants text;
begin
    select string_agg(format('%I: %s', api_role, target_table), ', '
                      order by api_role, target_table)
    into remaining_grants
    from (values ('anon'), ('authenticated')) as roles(api_role)
    cross join (values
        ('public.cities'), ('public.sectors'), ('public.producers'),
        ('public.producer_specialties'), ('public.producer_interests')
    ) as tables(target_table)
    where has_table_privilege(api_role, target_table, 'TRUNCATE');

    if remaining_grants is not null then
        raise exception 'Effective TRUNCATE privileges remain for %', remaining_grants
            using errcode = '42501';
    end if;
end;
$$;

create policy producers_owner_read
    on public.producers for select to authenticated
    using (
        user_id = (select auth.uid())
        and exists (
            select 1 from public.profiles
            where id = (select auth.uid()) and role = 'producer'
        )
    );

create policy producer_specialties_owner_read
    on public.producer_specialties for select to authenticated
    using (
        exists (
            select 1
            from public.producers p
            join public.profiles owner on owner.id = p.user_id
            where p.id = producer_id
              and owner.id = (select auth.uid())
              and owner.role = 'producer'
        )
    );

create policy producer_interests_owner_read
    on public.producer_interests for select to authenticated
    using (
        exists (
            select 1
            from public.producers p
            join public.profiles owner on owner.id = p.user_id
            where p.id = producer_id
              and owner.id = (select auth.uid())
              and owner.role = 'producer'
        )
    );

-- Keep direct writes closed. This RPC is the only write entry point for users.
revoke insert, update, delete on
    public.producers, public.producer_specialties, public.producer_interests
    from public, anon, authenticated;

create function public.save_producer_profile(
    p_display_name text,
    p_brand text,
    p_city_id bigint,
    p_sector_id bigint,
    p_capacity text,
    p_short_description text,
    p_story text,
    p_specialties text[],
    p_interests text[],
    p_contact_phone text default null,
    p_contact_email text default null,
    p_instagram text default null,
    p_website text default null,
    p_publish boolean default false
)
returns table (producer_id bigint, slug text, is_published boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
    owner_id uuid := auth.uid();
    saved_id bigint;
    saved_slug text;
    saved_is_published boolean;
    display_name text := btrim(p_display_name);
    brand text := btrim(p_brand);
    short_description text := btrim(p_short_description);
    story text := btrim(p_story);
    instagram text := nullif(btrim(p_instagram), '');
    website text := nullif(btrim(p_website), '');
begin
    if owner_id is null or not exists (
        select 1 from public.profiles
        where id = owner_id and role = 'producer'
    ) then
        raise exception 'A producer account is required' using errcode = '42501';
    end if;

    if nullif(display_name, '') is null
        or nullif(brand, '') is null
        or p_city_id is null
        or p_sector_id is null
        or p_capacity is null
        or p_capacity not in ('small', 'medium', 'large')
        or short_description is null
        or story is null
        or p_publish is null
    then
        raise exception 'Invalid producer profile fields' using errcode = '22023';
    end if;

    if website is not null and website !~* '^https?://[^[:space:]]+$' then
        raise exception 'Invalid website URL' using errcode = '22023';
    end if;

    if instagram is not null
        and instagram !~* '^https?://(www\.)?instagram\.com/[^[:space:]]+$'
        and instagram !~ '^@?[A-Za-z0-9_.]+$'
    then
        raise exception 'Invalid Instagram URL or handle' using errcode = '22023';
    end if;

    if p_specialties is null or p_interests is null
        or coalesce(array_ndims(p_specialties), 1) <> 1
        or coalesce(array_ndims(p_interests), 1) <> 1
        or exists (
            select 1 from unnest(p_specialties || p_interests) as entry(label)
            where nullif(btrim(entry.label), '') is null
        )
    then
        raise exception 'Invalid producer profile lists' using errcode = '22023';
    end if;

    -- The unique owner index serializes concurrent saves for the same profile.
    -- Keep an existing public URL and first publication date on subsequent saves.
    insert into public.producers as p (
        user_id, slug, display_name, brand, city_id, sector_id, capacity,
        short_description, story, initials, accent_color, contact_phone,
        contact_email, instagram, website, is_published, published_at
    )
    values (
        owner_id, 'producer-' || gen_random_uuid()::text, display_name, brand,
        p_city_id, p_sector_id, p_capacity, short_description, story,
        left(upper(display_name), 2), '#AD477A', nullif(btrim(p_contact_phone), ''),
        nullif(btrim(p_contact_email), ''), instagram, website, p_publish,
        case when p_publish then current_date end
    )
    on conflict (user_id) do update set
        display_name = excluded.display_name,
        brand = excluded.brand,
        city_id = excluded.city_id,
        sector_id = excluded.sector_id,
        capacity = excluded.capacity,
        short_description = excluded.short_description,
        story = excluded.story,
        initials = excluded.initials,
        contact_phone = excluded.contact_phone,
        contact_email = excluded.contact_email,
        instagram = excluded.instagram,
        website = excluded.website,
        is_published = p.is_published or excluded.is_published,
        published_at = coalesce(p.published_at, excluded.published_at),
        updated_at = now()
    returning p.id, p.slug, p.is_published
    into saved_id, saved_slug, saved_is_published;

    -- Drafts can be saved before the description and story are ready.
    if saved_is_published and (short_description = '' or story = '') then
        raise exception 'Published profiles require a description and story'
            using errcode = '22023';
    end if;

    delete from public.producer_specialties s where s.producer_id = saved_id;
    insert into public.producer_specialties (producer_id, label, position)
    select saved_id, btrim(entry.label), (entry.ordinality - 1)::integer
    from unnest(p_specialties) with ordinality as entry(label, ordinality);

    delete from public.producer_interests i where i.producer_id = saved_id;
    insert into public.producer_interests (producer_id, label, position)
    select saved_id, btrim(entry.label), (entry.ordinality - 1)::integer
    from unnest(p_interests) with ordinality as entry(label, ordinality);

    return query select saved_id, saved_slug, saved_is_published;
end;
$$;

revoke all on function public.save_producer_profile(
    text, text, bigint, bigint, text, text, text, text[], text[],
    text, text, text, text, boolean
) from public, anon, authenticated;

grant execute on function public.save_producer_profile(
    text, text, bigint, bigint, text, text, text, text[], text[],
    text, text, text, text, boolean
) to authenticated;

notify pgrst, 'reload schema';

commit;
