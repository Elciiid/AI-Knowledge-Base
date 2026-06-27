-- Moves document processing updates behind the backend.
-- Authenticated users can trigger processing, but FastAPI owns status/extraction updates after membership validation.

drop policy if exists "Uploaders can update extraction state" on public.documents;
drop policy if exists "Active members can update document processing state" on public.documents;

revoke update on public.documents from authenticated;

comment on table public.documents is
  'Company-scoped document records. Processing updates are owned by the backend after auth and membership validation.';
