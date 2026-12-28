begin;
create table public.itinerary_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid() references auth.users(id),
  name text not null check (length(trim(name)) between 1 and 100),
  email text not null check (length(email) <= 254 and email like '%@%.%'),
  whatsapp text not null check (length(whatsapp) between 8 and 16),
  travel_date date not null,
  package text not null check (package in ('basic','standard','premium')),
  amount integer generated always as (case package when 'basic' then 99 when 'standard' then 299 when 'premium' then 499 end) stored,
  details text not null check (length(details) between 1 and 4000),
  status text not null default 'Requested' check (status in ('Requested','Contacted','Confirmed','Delivered','Cancelled')),
  payment text not null default 'Pending' check (payment in ('Pending','Paid','Refunded')),
  paid_at timestamptz,
  changed_by uuid,
  revision integer not null default 0
);
alter table public.itinerary_requests enable row level security;
revoke all on public.itinerary_requests from public, anon, authenticated;
grant insert(name,email,whatsapp,travel_date,package,details) on public.itinerary_requests to authenticated;
grant select, update(status,payment) on public.itinerary_requests to authenticated;
create policy customer_request on public.itinerary_requests for insert to authenticated
  with check (user_id = auth.uid() and travel_date >= (now() at time zone 'Asia/Kolkata')::date);
create policy admin_read on public.itinerary_requests for select to authenticated using (public.has_role('admin'));
create policy admin_update on public.itinerary_requests for update to authenticated
  using (public.has_role('admin')) with check (public.has_role('admin'));
create index itinerary_recent on public.itinerary_requests(created_at desc,id);
create function public.track_itinerary_change() returns trigger language plpgsql set search_path='' as $$
begin
  if new.payment <> old.payment then
    if old.payment='Pending' and new.payment='Paid' then new.paid_at := now();
    elsif old.payment='Paid' and new.payment='Refunded' then null;
    else raise exception 'Invalid payment transition'; end if;
  end if;
  new.changed_by := auth.uid();
  new.revision := old.revision+1;
  return new;
end;
$$;
revoke execute on function public.track_itinerary_change() from public,anon,authenticated;
create trigger itinerary_change before update on public.itinerary_requests for each row execute function public.track_itinerary_change();
commit;
