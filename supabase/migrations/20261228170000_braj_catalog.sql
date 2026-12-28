begin;
create table public.braj_catalog (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('temples','packages')),
 item jsonb not null check(jsonb_typeof(item)='object' and length(trim(coalesce(item->>'name',''))) between 1 and 200),
 created_at timestamptz not null default now()
);
alter table public.braj_catalog enable row level security;
revoke all on public.braj_catalog from public,anon,authenticated;
grant select on public.braj_catalog to anon,authenticated;
grant insert(id,kind,item), update(item), delete on public.braj_catalog to authenticated;
create policy catalog_read on public.braj_catalog for select to anon,authenticated using(true);
create policy catalog_manage on public.braj_catalog for all to authenticated
 using(public.has_role('admin')) with check(public.has_role('admin'));
commit;
