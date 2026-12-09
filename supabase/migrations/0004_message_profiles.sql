
begin;

create or replace function public.get_conversation_profiles()
returns table (
    id uuid,
    first_name text,
    last_name text,
    role text
)
language sql
stable
security definer
set search_path = ''
as $$
    select
        p.id,
        p.first_name,
        p.last_name,
        p.role
    from public.profiles p
    where (select auth.uid()) is not null
    and p.id <> (select auth.uid())
    and exists (
        select 1
        from public.conversations c
        where (
            c.participant_one = (select auth.uid())
            and c.participant_two = p.id
        )
        or (
            c.participant_two = (select auth.uid())
            and c.participant_one = p.id
        )
    );
$$;

revoke all
on function public.get_conversation_profiles()
from public, anon, authenticated;

grant execute
on function public.get_conversation_profiles()
to authenticated;

notify pgrst, 'reload schema';

commit;
