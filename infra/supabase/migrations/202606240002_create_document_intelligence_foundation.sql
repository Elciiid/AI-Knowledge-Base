-- Jarvis document intelligence foundation.
-- Adds company-scoped document records and a private Supabase Storage bucket.

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  uploaded_by uuid references public.profiles(id) on delete set null,
  title text not null,
  original_file_name text not null,
  file_type text not null,
  file_size bigint,
  storage_path text not null unique,
  status text not null default 'uploaded',
  extracted_text text,
  extraction_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint documents_title_not_blank check (length(trim(title)) > 0),
  constraint documents_original_file_name_not_blank check (length(trim(original_file_name)) > 0),
  constraint documents_file_type_check check (file_type in ('pdf', 'docx', 'txt')),
  constraint documents_file_size_check check (file_size is null or file_size >= 0),
  constraint documents_storage_path_not_blank check (length(trim(storage_path)) > 0),
  constraint documents_status_check check (status in ('uploaded', 'processing', 'processed', 'failed'))
);

create index if not exists documents_company_id_created_at_idx
  on public.documents(company_id, created_at desc);
create index if not exists documents_uploaded_by_idx on public.documents(uploaded_by);
create index if not exists documents_status_idx on public.documents(status);

drop trigger if exists set_documents_updated_at on public.documents;
create trigger set_documents_updated_at
before update on public.documents
for each row execute function public.set_updated_at();

grant select, insert, delete on public.documents to authenticated;
grant update (title, status, extracted_text, extraction_error, updated_at) on public.documents to authenticated;
grant all on public.documents to service_role;

alter table public.documents enable row level security;

drop policy if exists "Active members can view company documents" on public.documents;
create policy "Active members can view company documents"
on public.documents
for select
to authenticated
using (
  exists (
    select 1
    from public.memberships m
    where m.company_id = documents.company_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

drop policy if exists "Active members can upload company documents" on public.documents;
create policy "Active members can upload company documents"
on public.documents
for insert
to authenticated
with check (
  uploaded_by = (select auth.uid())
  and exists (
    select 1
    from public.memberships m
    where m.company_id = documents.company_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

drop policy if exists "Uploaders can update extraction state" on public.documents;
create policy "Uploaders can update extraction state"
on public.documents
for update
to authenticated
using (
  uploaded_by = (select auth.uid())
  and exists (
    select 1
    from public.memberships m
    where m.company_id = documents.company_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
)
with check (
  uploaded_by = (select auth.uid())
  and exists (
    select 1
    from public.memberships m
    where m.company_id = documents.company_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

drop policy if exists "Active members can delete company documents" on public.documents;
create policy "Active members can delete company documents"
on public.documents
for delete
to authenticated
using (
  exists (
    select 1
    from public.memberships m
    where m.company_id = documents.company_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

grant insert on public.activity_logs to authenticated;

drop policy if exists "Active members can create safe company activity logs" on public.activity_logs;
create policy "Active members can create safe company activity logs"
on public.activity_logs
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.memberships m
    where m.company_id = activity_logs.company_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'company-documents',
  'company-documents',
  false,
  10485760,
  array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Active members can read company document files" on storage.objects;
create policy "Active members can read company document files"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'company-documents'
  and exists (
    select 1
    from public.memberships m
    where m.company_id::text = (storage.foldername(name))[1]
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

drop policy if exists "Active members can upload company document files" on storage.objects;
create policy "Active members can upload company document files"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'company-documents'
  and exists (
    select 1
    from public.memberships m
    where m.company_id::text = (storage.foldername(name))[1]
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

drop policy if exists "Active members can delete company document files" on storage.objects;
create policy "Active members can delete company document files"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'company-documents'
  and exists (
    select 1
    from public.memberships m
    where m.company_id::text = (storage.foldername(name))[1]
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

comment on table public.documents is 'Company-scoped document records for Jarvis document intelligence.';
comment on column public.documents.company_id is 'Tenant boundary for the document.';
comment on column public.documents.storage_path is 'Private Supabase Storage path: company_id/document_id/original_filename.';
comment on column public.documents.extracted_text is 'Raw extracted text prepared for future chunking, embeddings, and RAG.';
