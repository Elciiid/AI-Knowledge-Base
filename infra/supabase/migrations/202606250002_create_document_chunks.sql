-- Creates company-scoped document chunks for future embeddings and retrieval.

create table if not exists public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  chunk_index integer not null,
  content text not null,
  character_count integer not null,
  estimated_token_count integer not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint document_chunks_content_not_blank check (length(trim(content)) > 0),
  constraint document_chunks_chunk_index_check check (chunk_index >= 0),
  constraint document_chunks_character_count_check check (character_count > 0),
  constraint document_chunks_estimated_token_count_check check (estimated_token_count > 0),
  constraint document_chunks_document_index_unique unique (document_id, chunk_index)
);

create index if not exists document_chunks_company_id_idx
  on public.document_chunks(company_id);
create index if not exists document_chunks_document_id_idx
  on public.document_chunks(document_id);
create index if not exists document_chunks_chunk_index_idx
  on public.document_chunks(chunk_index);
create index if not exists document_chunks_document_chunk_index_idx
  on public.document_chunks(document_id, chunk_index);

grant select on public.document_chunks to authenticated;
grant all on public.document_chunks to service_role;

alter table public.document_chunks enable row level security;

drop policy if exists "Active members can view company document chunks" on public.document_chunks;
create policy "Active members can view company document chunks"
on public.document_chunks
for select
to authenticated
using (
  exists (
    select 1
    from public.memberships m
    where m.company_id = document_chunks.company_id
      and m.user_id = (select auth.uid())
      and m.status = 'active'
  )
);

comment on table public.document_chunks is
  'Company-scoped document text chunks prepared for future embeddings and retrieval.';
comment on column public.document_chunks.company_id is
  'Tenant boundary copied from the owning document.';
comment on column public.document_chunks.metadata is
  'Safe retrieval metadata. Do not store secrets or raw credentials here.';
