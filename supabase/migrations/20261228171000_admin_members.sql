begin;
create function public.braj_admin_members(p_page integer) returns table(user_id uuid, full_name text, created_at timestamptz, email text, confirmed boolean, last_sign_in_at timestamptz) language plpgsql security definer set search_path='' as $$
begin if not coalesce(public.has_role('admin'),false) then raise insufficient_privilege; end if;
return query select u.id,p.full_name::text,u.created_at,u.email::text,u.email_confirmed_at is not null,u.last_sign_in_at from auth.users u left join public.profiles p on p.user_id=u.id order by u.created_at desc,u.id limit 200 offset (greatest(p_page,1)::bigint-1)*200; end; $$;
create function public.braj_admin_rename(p_id uuid,p_name text) returns boolean language plpgsql security definer set search_path='' as $$
begin if not coalesce(public.has_role('admin'),false) then raise insufficient_privilege; end if;
if length(trim(coalesce(p_name,''))) not between 1 and 100 then return false; end if;
update public.profiles set full_name=trim(p_name) where user_id=p_id; return found; end; $$;
revoke all on function public.braj_admin_members(integer),public.braj_admin_rename(uuid,text) from public,anon;
grant execute on function public.braj_admin_members(integer),public.braj_admin_rename(uuid,text) to authenticated;
commit;
