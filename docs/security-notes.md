# Security Notes

Jarvis is intended to become a sellable multi-tenant SaaS product, so security decisions should be designed before customer data exists.

## Current State

The frontend now has real Supabase Auth, workspace creation, protected route middleware, a server-rendered company-aware app shell, company-scoped document upload management, a FastAPI document processing endpoint, backend embedding generation, pgvector storage, company-scoped semantic retrieval, and a RAG Context Builder. AI chat, AI-generated answers, billing, and invitations are not implemented.

## Current Auth Model

- Frontend sign-in and sign-up use Supabase Auth.
- Supabase SSR stores auth sessions in cookies so App Router middleware/server components can detect the user.
- Protected frontend routes redirect signed-out users to `/auth/sign-in`.
- Backend protected routes validate Supabase bearer tokens through Supabase Auth before returning protected data.
- Secret keys remain backend-only environment variables.
- User metadata may store display information, but it is not used for authorization decisions.

## Future Multi-Tenant Rules

- Every company-owned database record should include `company_id`.
- Backend code must validate the logged-in user's company membership before returning company data.
- Frontend-provided `company_id` values must never be trusted by themselves.
- Roles should be explicit: `owner`, `admin`, and `member`.
- Supabase tables exposed to clients must use Row Level Security when added.
- Membership status should be checked; disabled or invited users should not access company data as active members.

## Current RLS Plan

- `profiles`: users can read, insert, and update only their own profile.
- `companies`: active members can read their companies; authenticated users can create companies only with `created_by = auth.uid()`.
- `memberships`: users can read only their own membership rows; authenticated users can create an initial `owner`/`active` membership only for a company they created.
- `activity_logs`: active members can read logs for their companies.
- `create_initial_workspace(...)`: creates profile, company, and owner membership in one transaction using the signed-in user from `auth.uid()`.
- `documents`: active members can view company documents, upload documents as themselves, and delete documents from companies where they have active membership. Processing updates are backend-owned.
- `document_chunks`: active members can view chunks only for companies where they have active membership. Chunk writes are backend-owned.
- `document_embeddings`: active members can view vector rows only for companies where they have active membership. Embedding writes are backend-owned.
- `search_document_chunks(...)`: backend-only RPC that searches embeddings after FastAPI verifies active membership.
- `storage.objects`: active members can read, upload, and delete files only in the private `company-documents` bucket under a company folder where they have active membership.
- Activity-log inserts are opened for active members so upload/delete events can be recorded without logging document text.

## RLS Limitations Before Auth

- Policies that use `auth.uid()` only work once Supabase Auth exists and requests carry a valid user session.
- RLS does not replace backend authorization checks.
- The backend must still validate membership and role before performing company-scoped actions.
- The frontend must never be trusted as the source of truth for `company_id`.

## Document Upload Rules

- Validate file type and file size before accepting uploads.
- Store files under a company or workspace boundary.
- Never execute uploaded files.
- Treat uploaded documents as untrusted content.
- Prepare for malware scanning later.
- Keep the bucket private.
- Store files at `company_id/document_id/original_filename`.
- Sanitize file names before using them in storage paths.
- Do not log full extracted text or uploaded file contents.

Current implementation:

- Allows PDF, DOCX, and TXT.
- Limits uploads to 10MB.
- Extracts TXT, text-based PDF, and DOCX content server-side through FastAPI.
- Rejects scanned/image-only PDFs with a safe OCR-not-implemented message.
- Segments normalized extracted text into company-scoped chunks.
- Generates backend-only vector embeddings from company-scoped chunks.
- Records `document.uploaded` and `document.deleted` activity events with safe metadata only.
- Records backend processing events: `document_processing_started`, `document_processing_completed`, and `document_processing_failed`.

Current limitation:

- Processing runs synchronously through FastAPI for now. Larger production workloads should move to a queue and worker so retries, large files, parser failures, and malware scanning are isolated from request latency.

## Future AI And RAG Rules

- Retrieval must always filter by `company_id`.
- Sources shown to users must come only from the user's company.
- Uploaded documents must be treated as possible prompt-injection sources.
- Generated business tool outputs should be auditable.

## Future API Rules

- Validate input using schemas.
- Avoid leaking internal errors to clients.
- Log security-relevant events without logging secrets or sensitive document content.
- Add rate limits before exposing abuse-prone endpoints.
- Validate company access on the backend even when RLS exists; RLS is a final database guard, not a substitute for application authorization.
- Verify Supabase JWTs before protected backend routes return user or company data.

## Current Security Risks And Protections

Risks:

- A browser app can be tampered with, so frontend-provided ids cannot be trusted.
- Auth sessions can be stale or absent while pages render.
- If public tables are exposed without RLS/grants, users could access other tenants.
- Uploaded documents can contain sensitive company data or malicious prompt-injection instructions.

Protections added:

- Route middleware checks Supabase sessions before protected app routes render.
- Workspace creation uses `auth.uid()` inside the database and does not trust a frontend `company_id`.
- RLS policies restrict profiles, companies, memberships, and activity logs.
- `.env.example` contains fake placeholders only.
- No service role key is used in the frontend.
- Document rows and storage objects are company-scoped through active membership RLS.
- Upload validation blocks unsupported extensions, mismatched MIME types, and files over 10MB.
- File names are sanitized before storage paths are created.
- Activity logs capture upload/delete events without storing document text.
- FastAPI validates Supabase JWTs before document processing.
- FastAPI verifies active membership and document ownership before downloading from Storage.
- Extraction/status updates use the backend secret key after authorization, not browser-side table updates.
- Storage files are downloaded server-side; raw private storage URLs are not exposed.
- PDF/DOCX parsing handles malformed files with safe public errors rather than stack traces.
- Extracted document contents are never written to logs.
- Chunks inherit `company_id` from the authorized document.
- Chunk metadata is limited to safe retrieval/debugging fields and must not contain secrets.
- Embeddings inherit `company_id` from chunks and are stored in `document_embeddings` with RLS.
- Gemini provider secrets are backend-only environment variables and are not exposed through `NEXT_PUBLIC_`.
- Embedding logs include ids/counts only, not document text or vector payloads.
- Semantic retrieval verifies active membership on the backend, then calls a service-role RPC that filters embeddings, chunks, and documents by the same `company_id`.
- Knowledge Search UI displays retrieved chunks only. It does not send chunks into an AI model yet.
- Context building reuses backend retrieval, removes duplicate chunks, enforces a context size limit, and marks document text as untrusted source material.
- Context Preview UI displays the generated source packet for debugging only; it does not call an AI model.
- Knowledge Capture entries are company-scoped through `knowledge_entries.company_id` and protected by active-membership RLS.
- Knowledge Capture resolves the active company on the backend and does not trust a frontend-provided `company_id`.
- Capture draft generation uses backend-only Gemini calls and instructs the model to mark missing facts as `Requires review.` instead of inventing company facts.
- Publishing captured knowledge creates a private TXT document under the company storage path and reuses document processing, chunking, embeddings, retrieval, and assistant grounding.

Still needed later:

- Role-specific authorization checks for owner/admin/member actions.
- Rate limiting for auth-adjacent and AI routes.
- Background document processing jobs.
- Malware scanning before extraction or AI retrieval.
- Prompt-injection defenses before documents are used in RAG.
- Prompt-injection filtering and citation rules before retrieved chunks are used in AI chat.
- Audit log writes for login, sign-out, AI questions, and generated business tools.

## Audit Events To Plan For

- Login.
- Upload document.
- Delete document.
- Ask AI.
- Generate SOP, checklist, proposal, or other business tool output.
