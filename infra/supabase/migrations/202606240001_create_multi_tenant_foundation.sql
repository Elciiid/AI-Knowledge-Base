-- Jarvis multi-tenant database foundation.
-- Planning migration only: not yet applied to a Supabase project.
-- This prepares companies, memberships, profiles, and audit logs before app auth is implemented.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_email_not_blank check (length(trim(email)) > 0)
);

alter table public.profiles
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint companies_name_not_blank check (length(trim(name)) > 0),
  constraint companies_slug_not_blank check (length(trim(slug)) > 0)
);

create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  role text not null default 'member',
  status text not null default 'invited',
  created_at timestamptz not null default now(),
  constraint memberships_role_check check (role in ('owner', 'admin', 'member')),
  constraint memberships_status_check check (status in ('active', 'invited', 'disabled')),
  constraint memberships_company_user_unique unique (company_id, user_id)
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint activity_logs_action_not_blank check (length(trim(action)) > 0)
);

create index if not exists profiles_email_idx on public.profiles(email);
create index if not exists companies_created_by_idx on public.companies(created_by);
create index if not exists memberships_user_id_idx on public.memberships(user_id);
create index if not exists memberships_company_id_idx on public.memberships(company_id);
create index if not exists memberships_active_lookup_idx
  on public.memberships(user_id, company_id)
  where status = 'active';
create index if not exists activity_logs_company_id_created_at_idx
  on public.activity_logs(company_id, created_at desc);
create index if not exists activity_logs_user_id_idx on public.activity_logs(user_id);

grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.companies to authenticated;
grant select, insert on public.memberships to authenticated;
grant select on public.activity_logs to authenticated;

grant all on public.profiles to service_role;
grant all on public.companies to service_role;
grant all on public.memberships to service_role;
grant all on public.activity_logs to service_role;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_companies_updated_at on public.companies;
create trigger set_companies_updated_at
before update on public.companies
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.memberships enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
on public.profiles
for select
to authenticated
using ((select auth.uid()) is not null and id = (select auth.uid()));

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
on public.profiles
for insert
to authenticated
with check ((select auth.uid()) is not null and id = (select auth.uid()));

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using ((select auth.uid()) is not null and id = (select auth.uid()))
with check ((select auth.uid()) is not null and id = (select auth.uid()));

drop policy if exists "Active members can view their companies" on public.companies;
create policy "Active members can view their companies"
on public.companies
for select
to authenticated
using (
  exists (
    select 1
    from public.memberships m
    where m.company_id = companies.id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

drop policy if exists "Users can create their first company workspace" on public.companies;
create policy "Users can create their first company workspace"
on public.companies
for insert
to authenticated
with check (
  (select auth.uid()) is not null
  and created_by = (select auth.uid())
);

drop policy if exists "Users can view their own memberships" on public.memberships;
create policy "Users can view their own memberships"
on public.memberships
for select
to authenticated
using (
  (select auth.uid()) is not null
  and user_id = (select auth.uid())
);

drop policy if exists "Users can create owner membership for their created company" on public.memberships;
create policy "Users can create owner membership for their created company"
on public.memberships
for insert
to authenticated
with check (
  (select auth.uid()) is not null
  and user_id = (select auth.uid())
  and role = 'owner'
  and status = 'active'
  and exists (
    select 1
    from public.companies c
    where c.id = memberships.company_id
      and c.created_by = (select auth.uid())
  )
);

drop policy if exists "Active members can view company activity logs" on public.activity_logs;
create policy "Active members can view company activity logs"
on public.activity_logs
for select
to authenticated
using (
  exists (
    select 1
    from public.memberships m
    where m.company_id = activity_logs.company_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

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
security invoker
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

revoke all on function public.create_initial_workspace(text, text, text) from public;
grant execute on function public.create_initial_workspace(text, text, text) to authenticated;

comment on table public.profiles is 'Application user profile linked 1:1 to Supabase auth.users.';
comment on table public.companies is 'Customer workspace/business tenant root.';
comment on table public.memberships is 'Join table connecting users to companies with role and status.';
comment on table public.activity_logs is 'Company-scoped audit trail for important actions.';
comment on column public.companies.created_by is 'Authenticated user who created the company workspace.';
comment on column public.memberships.role is 'Membership role: owner, admin, or member.';
comment on column public.memberships.status is 'Membership status: active, invited, or disabled.';
comment on function public.create_initial_workspace(text, text, text) is 'Creates the signed-in user profile, initial company, and active owner membership in one transaction.';
