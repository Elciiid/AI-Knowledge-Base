create table if not exists public.knowledge_entries (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null,
  category text not null,
  department text,
  content text not null default '',
  source_type text not null default 'capture',
  status text not null default 'draft',
  template_id text not null,
  answers jsonb not null default '{}'::jsonb,
  published_document_id uuid references public.documents(id) on delete set null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint knowledge_entries_title_check check (length(trim(title)) > 0),
  constraint knowledge_entries_category_check check (length(trim(category)) > 0),
  constraint knowledge_entries_source_type_check check (source_type = 'capture'),
  constraint knowledge_entries_status_check check (status in ('draft', 'generated', 'published')),
  constraint knowledge_entries_template_id_check check (length(trim(template_id)) > 0)
);

create index if not exists knowledge_entries_company_id_idx
  on public.knowledge_entries (company_id);

create index if not exists knowledge_entries_created_by_idx
  on public.knowledge_entries (created_by);

create index if not exists knowledge_entries_status_idx
  on public.knowledge_entries (status);

alter table public.knowledge_entries enable row level security;

create policy "Active members can read company knowledge entries"
  on public.knowledge_entries
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.memberships memberships
      where memberships.company_id = knowledge_entries.company_id
        and memberships.user_id = (select auth.uid())
        and memberships.status = 'active'
    )
  );

create policy "Active members can create company knowledge entries"
  on public.knowledge_entries
  for insert
  to authenticated
  with check (
    created_by = (select auth.uid())
    and exists (
      select 1
      from public.memberships memberships
      where memberships.company_id = knowledge_entries.company_id
        and memberships.user_id = (select auth.uid())
        and memberships.status = 'active'
    )
  );

create policy "Active members can update company knowledge entries"
  on public.knowledge_entries
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.memberships memberships
      where memberships.company_id = knowledge_entries.company_id
        and memberships.user_id = (select auth.uid())
        and memberships.status = 'active'
    )
  )
  with check (
    exists (
      select 1
      from public.memberships memberships
      where memberships.company_id = knowledge_entries.company_id
        and memberships.user_id = (select auth.uid())
        and memberships.status = 'active'
    )
  );

grant select, insert, update on table public.knowledge_entries to authenticated;
grant all on table public.knowledge_entries to service_role;

comment on table public.knowledge_entries is
  'Company-scoped structured knowledge captured through guided interviews before publication into the document pipeline.';
comment on column public.knowledge_entries.published_document_id is
  'Document created from the captured draft so existing processing, chunking, embeddings, search, and assistant features can reuse one pipeline.';
