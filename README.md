# Jarvis

Jarvis is a multi-tenant AI business knowledge platform. Companies upload documents, SOPs, policies, and FAQs — Jarvis processes them into a searchable knowledge base and answers business questions with grounded, cited responses using retrieval-augmented generation.

## Live Demo

**URL:** `http://localhost:3000`

**Demo credentials:**
- Email: `demo@gmail.com`
- Password: `password`

## What's Built

- **Supabase Auth** — sign-up, sign-in, session management, protected routes
- **Multi-tenant workspaces** — each company gets isolated storage, documents, and knowledge
- **Document upload** — PDF, DOCX, and TXT support (10MB limit), private Supabase Storage
- **Backend document processing** — text extraction, normalization, recursive chunking (1000 char / 200 overlap)
- **Gemini embeddings** — 768-dimensional vectors stored in Postgres with pgvector
- **Semantic search** — cosine similarity search scoped to the authenticated company
- **RAG context builder** — deduplication, context limits, formatted source packets
- **Knowledge Assistant** — Gemini-backed single-turn grounded answers with inline citations
- **Knowledge Capture** — guided interview templates → AI draft → published into the RAG pipeline
- **Document management** — status lifecycle, detail view, reprocess, delete
- **Activity logging** — upload, delete, and processing events

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | FastAPI, Python |
| Database | Supabase Postgres + pgvector |
| Auth | Supabase Auth (SSR + JWT validation) |
| Storage | Supabase Storage (private bucket) |
| AI | Google Gemini (embeddings + chat) |

## Architecture Pipeline

```
Upload → Extract text → Normalize → Chunk → Gemini embed → pgvector
Question → Embed query → Cosine search (company-scoped) → Context builder → Gemini → Cited answer
```

## Run the Frontend

```powershell
cd E:\Work\Code\Jarvis
npm.cmd --workspace apps/web run dev -- --port 3000
```

Runs at `http://localhost:3000`.

## Run the Backend

```powershell
cd E:\Work\Code\Jarvis\apps\api
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Runs at `http://localhost:8000`.

## API Endpoints

All routes are versioned under `/api/v1`:

| Method | Route | Description |
|---|---|---|
| GET | `/health` | Service health check |
| GET | `/documents` | List company documents |
| POST | `/documents/{id}/process` | Trigger document processing |
| GET | `/capture/templates` | List capture templates |
| POST | `/capture/draft` | Save a capture draft |
| POST | `/capture/generate` | AI draft generation |
| POST | `/capture/publish` | Publish capture to document pipeline |
| POST | `/search` | Semantic search |
| POST | `/context` | Build RAG context |
| POST | `/assistant` | Grounded knowledge assistant |
| GET | `/auth/me` | Authenticated user info |

## Project Structure

```
apps/web          Next.js frontend
apps/api          FastAPI backend
packages/shared   Shared types and constants
infra/supabase    Database migrations
docs              Architecture and feature documentation
```

## Not Built Yet

- Multi-turn chat and conversation memory
- Inline answer citations *(in progress)*
- OCR for scanned PDFs
- Background document processing queue
- Billing and team invitations
- Workflow automation and AI agents
