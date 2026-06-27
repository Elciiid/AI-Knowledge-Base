create extension if not exists vector with schema extensions;

create table if not exists public.document_embeddings (
  id uuid primary key default gen_random_uuid(),
  chunk_id uuid not null references public.document_chunks(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  embedding extensions.vector(768) not null,
  embedding_model text not null,
  embedding_dimension integer not null,
  embedding_version integer not null default 1,
  created_at timestamptz not null default now(),
  constraint document_embeddings_embedding_model_check check (length(trim(embedding_model)) > 0),
  constraint document_embeddings_embedding_dimension_check check (embedding_dimension = 768),
  constraint document_embeddings_embedding_version_check check (embedding_version > 0),
  constraint document_embeddings_chunk_model_version_key unique (chunk_id, embedding_model, embedding_version)
);

create index if not exists document_embeddings_chunk_id_idx
  on public.document_embeddings (chunk_id);

create index if not exists document_embeddings_company_id_idx
  on public.document_embeddings (company_id);

alter table public.document_embeddings enable row level security;

create policy "Active members can read company document embeddings"
  on public.document_embeddings
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.memberships memberships
      where memberships.company_id = document_embeddings.company_id
        and memberships.user_id = (select auth.uid())
        and memberships.status = 'active'
    )
  );

grant select on table public.document_embeddings to authenticated;
grant all on table public.document_embeddings to service_role;

comment on table public.document_embeddings is
  'Company-scoped vector embeddings generated from document_chunks for future semantic retrieval.';
comment on column public.document_embeddings.company_id is
  'Tenant boundary copied from the source chunk/document. Retrieval must always filter by this value.';
comment on column public.document_embeddings.embedding is
  'pgvector embedding generated server-side from a normalized document chunk.';
