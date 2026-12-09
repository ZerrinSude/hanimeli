
begin;

-- 1. Konuşmalar
create table public.conversations (
    id uuid primary key default gen_random_uuid(),

    participant_one uuid not null
        references public.profiles(id) on delete cascade,

    participant_two uuid not null
        references public.profiles(id) on delete cascade,

    created_at timestamptz not null default now(),

    constraint conversations_participant_order
        check (participant_one < participant_two),

    constraint conversations_unique_pair
        unique (participant_one, participant_two)
);

-- 2. Mesajlar
create table public.messages (
    id uuid primary key default gen_random_uuid(),

    conversation_id uuid not null
        references public.conversations(id) on delete cascade,

    sender_id uuid not null
        references public.profiles(id) on delete cascade,

    content text not null,

    created_at timestamptz not null default now(),

    read_at timestamptz,

    constraint messages_content_check
        check (char_length(btrim(content)) between 1 and 5000)
);

-- 3. Performans indeksleri
create index conversations_participant_two_idx
    on public.conversations(participant_two);

create index messages_conversation_created_idx
    on public.messages(conversation_id, created_at);

-- 4. Row Level Security
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- 5. Konuşmaları görüntüleme
create policy "conversations_select_own"
on public.conversations
for select
to authenticated
using (
    (select auth.uid()) in (
        participant_one,
        participant_two
    )
);

-- 6. Konuşma oluşturma
create policy "conversations_insert_own"
on public.conversations
for insert
to authenticated
with check (
    (select auth.uid()) in (
        participant_one,
        participant_two
    )
);

-- 7. Mesajları görüntüleme
create policy "messages_select_own"
on public.messages
for select
to authenticated
using (
    exists (
        select 1
        from public.conversations c
        where c.id = messages.conversation_id
        and (select auth.uid()) in (
            c.participant_one,
            c.participant_two
        )
    )
);

-- 8. Mesaj gönderme
create policy "messages_insert_own"
on public.messages
for insert
to authenticated
with check (
    sender_id = (select auth.uid())
    and read_at is null
    and exists (
        select 1
        from public.conversations c
        where c.id = messages.conversation_id
        and (select auth.uid()) in (
            c.participant_one,
            c.participant_two
        )
    )
);

-- 9. Mesajı okundu olarak işaretleme
create policy "messages_update_read"
on public.messages
for update
to authenticated
using (
    sender_id <> (select auth.uid())
    and exists (
        select 1
        from public.conversations c
        where c.id = messages.conversation_id
        and (select auth.uid()) in (
            c.participant_one,
            c.participant_two
        )
    )
)
with check (
    sender_id <> (select auth.uid())
    and read_at is not null
    and exists (
        select 1
        from public.conversations c
        where c.id = messages.conversation_id
        and (select auth.uid()) in (
            c.participant_one,
            c.participant_two
        )
    )
);

-- 10. Tablo izinleri
revoke all on public.conversations
from public, anon, authenticated;

revoke all on public.messages
from public, anon, authenticated;

grant select on public.conversations
to authenticated;

grant insert (participant_one, participant_two)
on public.conversations to authenticated;

grant select on public.messages
to authenticated;

grant insert (conversation_id, sender_id, content)
on public.messages to authenticated;

grant update (read_at)
on public.messages to authenticated;

-- 11. Realtime
alter publication supabase_realtime
add table public.conversations;

alter publication supabase_realtime
add table public.messages;

-- 12. Şema önbelleğini yenile
notify pgrst, 'reload schema';

commit;
