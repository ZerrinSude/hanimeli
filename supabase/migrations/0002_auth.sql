begin;

-- 1. Kullanıcı profilleri

create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    first_name text not null,
    last_name text not null,
    role text not null,
    created_at timestamptz not null default now(),

    constraint profiles_role_check
        check (role in ('producer', 'customer'))
);


-- 2. Üretici profili ile kullanıcı hesabı ilişkisi

alter table public.producers
    add column if not exists user_id uuid
    references public.profiles(id) on delete set null;

create unique index if not exists producers_user_id_idx
    on public.producers(user_id);


-- 3. Kullanıcı kaydolduğunda otomatik profil oluşturma

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (
        id,
        first_name,
        last_name,
        role
    )
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'first_name', ''),
        coalesce(new.raw_user_meta_data ->> 'last_name', ''),
        case
            when new.raw_user_meta_data ->> 'role' = 'producer'
                then 'producer'
            else 'customer'
        end
    );

    return new;
end;
$$;

revoke execute on function public.handle_new_user()
from public, anon, authenticated;

drop trigger if exists on_hanimeli_auth_user_created
on auth.users;

create trigger on_hanimeli_auth_user_created
    after insert on auth.users
    for each row
    execute function public.handle_new_user();


-- 4. Kullanıcı profilleri için RLS güvenliği

alter table public.profiles enable row level security;

drop policy if exists "profiles_read_own"
on public.profiles;

create policy "profiles_read_own"
    on public.profiles
    for select
    to authenticated
    using ((select auth.uid()) = id);


drop policy if exists "profiles_update_own"
on public.profiles;

create policy "profiles_update_own"
    on public.profiles
    for update
    to authenticated
    using ((select auth.uid()) = id)
    with check ((select auth.uid()) = id);


-- 5. Kullanıcı yetkileri

revoke all on public.profiles
from public, anon, authenticated;

grant select on public.profiles
to authenticated;

grant update (first_name, last_name)
on public.profiles
to authenticated;


-- 6. API şema önbelleğini yenile

notify pgrst, 'reload schema';

commit;