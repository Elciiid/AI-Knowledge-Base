# Database Schema

Jarvis is being prepared as a multi-tenant SaaS product. The schema now supports real Supabase Auth, initial workspace creation, active owner memberships, and company-scoped document ingestion.

## Migration

- `infra/supabase/migrations/202606240001_create_multi_tenant_foundation.sql`
- `infra/supabase/migrations/202606240002_create_document_intelligence_foundation.sql`
- `infra/supabase/migrations/202606240003_enable_backend_document_processing.sql`
- `infra/supabase/migrations/202606250001_add_document_processing_timestamps.sql`
- `infra/supabase/migrations/202606250002_create_document_chunks.sql`
- `infra/supabase/migrations/202606250003_create_document_embeddings.sql`
- `infra/supabase/migrations/202606250004_create_knowledge_search_rpc.sql`
- `infra/supabase/migrations/202606250005_create_knowledge_entries.sql`

The Supabase CLI is not installed in this environment, so this migration was created manually with a timestamped filename instead of `supabase migration new`.

## Relationship Diagram

```mermaid
erDiagram
  profiles ||--o{ memberships : "has"
  profiles ||--o{ companies : "creates"
  companies ||--o{ memberships : "has"
  companies ||--o{ documents : "owns"
  companies ||--o{ knowledge_entries : "captures"
  documents ||--o{ document_chunks : "segments"
  document_chunks ||--o{ document_embeddings : "embeds"
  companies ||--o{ activity_logs : "records"
  profiles ||--o{ documents : "uploads"
  profiles ||--o{ activity_logs : "performs"

  profiles {
    uuid id PK
    text email
    text full_name
    timestamptz created_at
    timestamptz updated_at
  }

  companies {
    uuid id PK
    text name
    text slug
    uuid created_by FK
    timestamptz created_at
    timestamptz updated_at
  }

  memberships {
    uuid id PK
    uuid user_id FK
    uuid company_id FK
    text role
    text status
    timestamptz created_at
  }

  activity_logs {
    uuid id PK
    uuid company_id FK
    uuid user_id FK
    text action
    jsonb metadata
    timestamptz created_at
  }

  documents {
    uuid id PK
    uuid company_id FK
    uuid uploaded_by FK
    text title
    text original_file_name
    text file_type
    bigint file_size
    text storage_path
    text status
    text extracted_text
    text extraction_error
    timestamptz processing_started_at
    timestamptz processed_at
    timestamptz created_at
    timestamptz updated_at
  }

  document_chunks {
    uuid id PK
    uuid document_id FK
    uuid company_id FK
    int chunk_index
    text content
    int character_count
    int estimated_token_count
    jsonb metadata
    timestamptz created_at
  }

  document_embeddings {
    uuid id PK
    uuid chunk_id FK
    uuid company_id FK
    vector embedding
    text embedding_model
    int embedding_dimension
    int embedding_version
    timestamptz created_at
  }

  knowledge_entries {
    uuid id PK
    uuid company_id FK
    text title
    text category
    text department
    text content
    text source_type
    text status
    text template_id
    jsonb answers
    uuid published_document_id FK
    uuid created_by FK
    timestamptz created_at
    timestamptz updated_at
  }
```

## Tables

### `profiles`

Represents an app user profile.

- `id` is a UUID primary key and references `auth.users(id)`.
- `email` stores the user's email.
- `full_name` stores the user's display name.
- `created_at` and `updated_at` support auditability.

`profiles` represents the person using Jarvis. It is not a company-owned table.

### `companies`

Represents a customer workspace or business.

- `id` is a UUID primary key.
- `name` is the company/workspace name.
- `slug` is a unique readable identifier.
- `created_by` references the profile that created the workspace.
- `created_at` and `updated_at` support auditability.

`companies` is the tenant root. Future business-owned tables should connect to this table through `company_id`.

### `memberships`

Connects users to companies.

- `id` is a UUID primary key.
- `user_id` references `profiles(id)`.
- `company_id` references `companies(id)`.
- `role` is one of `owner`, `admin`, or `member`.
- `status` is one of `active`, `invited`, or `disabled`.
- `created_at` records when the membership row was created.

This table answers: "Which company does this user belong to, and what role do they have?"

### `activity_logs`

Records important company-scoped actions.

- `id` is a UUID primary key.
- `company_id` references `companies(id)`.
- `user_id` references `profiles(id)`.
- `action` stores the event name.
- `metadata` stores safe structured event details.
- `created_at` records when the event happened.

This table prepares Jarvis for auditability around login, uploads, deletes, AI questions, and generated business outputs.

### `documents`

Represents a company-owned uploaded knowledge file.

- `id` is a UUID primary key.
- `company_id` references `companies(id)` and is the tenant boundary.
- `uploaded_by` references `profiles(id)` and records who added the file.
- `title` is a readable display name derived from the original file name.
- `original_file_name` preserves the user's original file name.
- `file_type` is one of `pdf`, `docx`, or `txt`.
- `file_size` stores the uploaded file size in bytes.
- `storage_path` stores the private Supabase Storage object path.
- `status` is one of `uploaded`, `processing`, `processed`, or `failed`.
- `extracted_text` stores extracted text for future chunking, embeddings, and RAG.
- `extraction_error` stores a safe error message when extraction fails.
- `processing_started_at` stores when backend processing began.
- `processed_at` stores when backend processing finished, whether successful or failed.

`documents` is company-owned. Future search, summaries, citations, and business tools should always filter this table by `company_id`.

### `document_chunks`

Represents a searchable segment of extracted document text.

- `id` is a UUID primary key.
- `document_id` references `documents(id)` and cascades on document deletion.
- `company_id` references `companies(id)` and is copied from the owning document.
- `chunk_index` preserves the chunk order inside the document.
- `content` stores the chunk text.
- `character_count` stores chunk length in characters.
- `estimated_token_count` stores a rough token estimate for future model budgeting.
- `metadata` stores safe retrieval metadata such as strategy, source title, file type, and processor version.
- `created_at` records when the chunk was created.

`document_chunks` is company-owned. Future embeddings should connect to this table rather than directly to full documents.

### `document_embeddings`

Represents a vector embedding generated from one knowledge chunk.

- `id` is a UUID primary key.
- `chunk_id` references `document_chunks(id)` and cascades on chunk deletion.
- `company_id` references `companies(id)` and is copied from the source chunk.
- `embedding` stores a 768-dimensional pgvector value.
- `embedding_model` stores the provider model name, currently `gemini-embedding-2` by default.
- `embedding_dimension` records the expected vector dimension.
- `embedding_version` supports future re-embedding when the model or strategy changes.
- `created_at` records when the vector was generated.

`document_embeddings` is company-owned. Future semantic search must filter by `company_id` before returning chunks or sources.

### `knowledge_entries`

Represents structured knowledge captured through guided interviews.

- `id` is a UUID primary key.
- `company_id` is the tenant boundary.
- `title`, `category`, and `department` describe the captured knowledge.
- `content` stores the captured or generated draft.
- `source_type` is `capture`.
- `status` is one of `draft`, `generated`, or `published`.
- `template_id` stores the capture template used.
- `answers` stores the guided interview answers.
- `published_document_id` links to the document created when the entry is published.
- `created_by`, `created_at`, and `updated_at` support ownership and auditability.

Published capture entries become normal TXT documents so chunking, embeddings, semantic search, context building, and the Knowledge Assistant use the existing pipeline.

## Multi-Tenancy Model

Multi-tenancy means many companies share one application and database while their data stays separated.

The basic access chain is:

```text
profile -> membership -> company -> company-owned records
```

A user does not get company data because they are logged in. A user gets company data only when they have an active membership for that company.

## Why `company_id` Matters

`company_id` is the tenant boundary.

Future business tables should include `company_id`, for example:

```text
documents.company_id
sops.company_id
checklists.company_id
proposals.company_id
knowledge_sessions.company_id
```

Without `company_id`, Jarvis cannot reliably know whether a row belongs to Company A or Company B.

## Document Storage

Supabase Storage bucket:

```text
company-documents
```

Bucket settings in the migration:

- private bucket
- 10MB file size limit
- allowed MIME types for PDF, DOCX, and TXT

Storage path pattern:

```text
company_id/document_id/original_filename
```

The first folder is the company id. Storage RLS policies compare that folder to active memberships so users can only read, upload, or delete files for companies they belong to.

## Document Status Lifecycle

```text
uploaded -> processing -> processed
                         -> failed
```

- `uploaded`: the database record and storage object exist, but no text has been extracted yet.
- `processing`: extraction is currently running.
- `processed`: extraction completed and `extracted_text` is available.
- `failed`: upload or extraction failed, and `extraction_error` contains a safe message.

## RLS Plan

Row Level Security is enabled on all starter tables.

Starter policies:

- `profiles`: users can view, insert, and update only their own profile.
- `companies`: active members can view companies they belong to.
- `memberships`: users can view their own membership rows.
- `activity_logs`: active members can view logs for companies they belong to.
- `documents`: active members can view company documents, upload only as themselves, and delete documents in active company workspaces. Processing updates are owned by the backend after membership validation.
- `document_chunks`: active members can view chunks for companies they belong to. Insert/delete is backend-owned.
- `document_embeddings`: active members can view embeddings for companies they belong to. Insert/delete is backend-owned.
- `knowledge_entries`: active members can read, create, and update company capture entries. Publishing is backend-owned and creates a normal document.
- `storage.objects`: active members can read, upload, and delete objects only in the `company-documents` bucket under their company folder.

Initial company and owner membership creation is opened only through controlled RLS rules and `create_initial_workspace(...)`. The frontend provides names, but the database uses `auth.uid()` to decide the authenticated user and creates the company id internally.

Membership updates and activity-log inserts are intentionally not opened yet.

## RLS Limitations Before Auth

These policies rely on `auth.uid()`, which is only meaningful after Supabase Auth is implemented and a request includes a valid user session.

Until then:

- The app should not assume these policies are fully exercised.
- The backend should still avoid trusting frontend-provided `company_id`.
- RLS should be treated as the database safety layer, not the whole authorization system.

## Grants

The migration grants minimal authenticated access:

- `profiles`: select, insert, update
- `companies`: select, insert
- `memberships`: select, insert
- `activity_logs`: select
- `documents`: select, insert, delete for authenticated users; processing updates are revoked from authenticated users and handled by trusted backend operations.
- `document_chunks`: select for authenticated users; all privileges for `service_role`.
- `document_embeddings`: select for authenticated users; all privileges for `service_role`.
- `knowledge_entries`: select, insert, and update for authenticated users with RLS; all privileges for `service_role`.

No anonymous table grants are added. Service role receives full table access for trusted backend/admin operations, but service role keys must never be exposed to the frontend.

## Workspace Creation Function

`public.create_initial_workspace(p_full_name, p_company_name, p_company_slug)`:

1. Reads the signed-in user with `auth.uid()`.
2. Creates or updates the user's profile.
3. Creates a company workspace with `created_by = auth.uid()`.
4. Creates an `owner` membership with `status = active`.
5. Returns the new company and membership ids.

The function is `security invoker`, so it still runs under the caller's permissions and RLS policies.

## Knowledge Search Function

`public.search_document_chunks(p_company_id, p_query_embedding, p_match_count)`:

1. Receives a company id, query embedding, and result count.
2. Searches `document_embeddings` with pgvector cosine distance.
3. Joins matching rows to `document_chunks` and `documents`.
4. Filters all joined tables by the same `company_id`.
5. Returns chunk id, document id, document title, chunk index, similarity score, content, and metadata.

The function is backend-only. Execute permission is revoked from `public`, `anon`, and `authenticated`, then granted to `service_role`. FastAPI must verify the user's active membership before calling it.
