-- Adds processing timestamps for document extraction observability.

alter table public.documents
add column if not exists processing_started_at timestamptz,
add column if not exists processed_at timestamptz;

comment on column public.documents.processing_started_at is
  'Timestamp when backend document processing started.';
comment on column public.documents.processed_at is
  'Timestamp when backend document processing finished, whether processed or failed.';
