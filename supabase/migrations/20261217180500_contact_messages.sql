create table public.contact_messages (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(btrim(name)) between 1 and 100),
 email text not null check (char_length(email) <= 254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 subject text not null check (subject in ('Suggest a Temple','Report an Error','Partnership','General Query')),
 message text not null check (char_length(btrim(message)) between 5 and 3000),
 date timestamptz not null default now(),
 status text not null default 'New' check (status in ('New','Read'))
);
create index contact_messages_date_idx on public.contact_messages (date desc);
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from public, anon, authenticated;
grant insert(name,email,subject,message) on public.contact_messages to anon,authenticated;
grant select,delete on public.contact_messages to authenticated;
grant update(status) on public.contact_messages to authenticated;
create policy contact_submit on public.contact_messages for insert to anon,authenticated
 with check (status='New');
create policy contact_admin_read on public.contact_messages for select to authenticated
 using ((select public.has_role('admin'::public.app_role)));
create policy contact_admin_update on public.contact_messages for update to authenticated
 using ((select public.has_role('admin'::public.app_role))) with check (status='Read');
create policy contact_admin_delete on public.contact_messages for delete to authenticated
 using ((select public.has_role('admin'::public.app_role)));
