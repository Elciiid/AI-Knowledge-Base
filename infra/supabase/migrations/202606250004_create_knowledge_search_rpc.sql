create or replace function public.search_document_chunks(
  p_company_id uuid,
  p_query_embedding extensions.vector(768),
  p_match_count int default 5
)
returns table (
  chunk_id uuid,
  document_id uuid,
  document_title text,
  chunk_index integer,
  similarity_score double precision,
  content text,
  metadata jsonb
)
language sql
stable
security invoker
set search_path = public, extensions
as $$
  select
    document_chunks.id as chunk_id,
    document_chunks.document_id,
    documents.title as document_title,
    document_chunks.chunk_index,
    1 - (document_embeddings.embedding <=> p_query_embedding) as similarity_score,
    document_chunks.content,
    document_chunks.metadata
  from public.document_embeddings
  inner join public.document_chunks
    on document_chunks.id = document_embeddings.chunk_id
  inner join public.documents
    on documents.id = document_chunks.document_id
  where document_embeddings.company_id = p_company_id
    and document_chunks.company_id = p_company_id
    and documents.company_id = p_company_id
  order by document_embeddings.embedding <=> p_query_embedding asc
  limit least(greatest(p_match_count, 1), 20);
$$;

revoke all on function public.search_document_chunks(uuid, extensions.vector, integer) from public;
revoke all on function public.search_document_chunks(uuid, extensions.vector, integer) from anon;
revoke all on function public.search_document_chunks(uuid, extensions.vector, integer) from authenticated;
grant execute on function public.search_document_chunks(uuid, extensions.vector, integer) to service_role;

comment on function public.search_document_chunks(uuid, extensions.vector, integer) is
  'Backend-only semantic retrieval over company-scoped document chunks. FastAPI must validate membership before calling.';
