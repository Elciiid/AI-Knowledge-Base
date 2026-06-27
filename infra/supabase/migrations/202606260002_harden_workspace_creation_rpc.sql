-- Prevents RLS recursion during initial workspace creation.
-- Normal users create their first company through this RPC instead of direct table inserts.

create or replace function public.create_initial_workspace(
  p_full_name text,
  p_company_name text,
  p_company_slug text
)
returns table (
  company_id uuid,
  company_name text,
  membership_id uuid
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_email text := coalesce((select auth.jwt() ->> 'email'), '');
  v_company_id uuid := gen_random_uuid();
  v_membership_id uuid := gen_random_uuid();
begin
  if v_user_id is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  if length(trim(p_company_name)) = 0 then
    raise exception 'company name is required' using errcode = '22023';
  end if;

  if length(trim(p_company_slug)) = 0 then
    raise exception 'company slug is required' using errcode = '22023';
  end if;

  insert into public.profiles (id, email, full_name)
  values (v_user_id, v_email, nullif(trim(p_full_name), ''))
  on conflict (id) do update
    set email = excluded.email,
        full_name = excluded.full_name,
        updated_at = now();

  insert into public.companies (id, name, slug, created_by)
  values (v_company_id, trim(p_company_name), trim(p_company_slug), v_user_id);

  insert into public.memberships (id, user_id, company_id, role, status)
  values (v_membership_id, v_user_id, v_company_id, 'owner', 'active');

  return query
  select v_company_id, trim(p_company_name), v_membership_id;
end;
$$;

revoke insert on public.companies from authenticated;
revoke insert on public.memberships from authenticated;

revoke all on function public.create_initial_workspace(text, text, text) from public;
revoke all on function public.create_initial_workspace(text, text, text) from anon;
grant execute on function public.create_initial_workspace(text, text, text) to authenticated;

comment on function public.create_initial_workspace(text, text, text) is
  'Creates the signed-in user profile, initial company, and owner membership in one controlled transaction.';
