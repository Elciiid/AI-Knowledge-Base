# Knowledge Retrieval

Jarvis now has a reusable semantic retrieval engine for company documents.

## Current Scope

Implemented:

- `POST /api/v1/search`
- backend `RetrievalService`
- query embedding generation using the existing embedding provider
- pgvector similarity search through a backend-only Postgres RPC
- company-scoped result filtering
- Knowledge Search UI at `/knowledge`

Not implemented:

- AI-generated answers
- RAG prompts
- citations
- reranking
- hybrid keyword/vector search
- agents
- workflow automation

## Retrieval Flow

```text
User enters search query
-> Frontend sends query to FastAPI
-> FastAPI validates the Supabase session
-> RetrievalService finds the user's active company membership
-> EmbeddingProvider embeds the query
-> Postgres compares query vector to stored chunk vectors
-> Results are filtered by company_id
-> Ranked chunks return to the frontend
```

## Semantic Similarity

Semantic search compares meaning instead of exact keywords.

Example:

```text
Query: "vacation rules"
May retrieve: "Paid time off policy"
```

This works because both the query and document chunks are converted into vectors by the same embedding model.

## pgvector Search

The database function uses cosine distance:

```sql
1 - (document_embeddings.embedding <=> p_query_embedding)
```

`<=>` measures cosine distance. Subtracting from `1` creates a similarity score where higher is better.

The query orders by distance:

```sql
order by document_embeddings.embedding <=> p_query_embedding asc
```

Ordering by the distance operator directly prepares the function for future vector indexes.

## Company Isolation

The retrieval RPC filters every table by `company_id`:

- `document_embeddings.company_id`
- `document_chunks.company_id`
- `documents.company_id`

FastAPI also validates that the authenticated user has an active membership before calling the backend-only RPC.

## Why Retrieval Is Separate From AI Generation

Retrieval answers the question:

```text
Which source chunks are relevant?
```

AI generation answers a different question:

```text
How should Jarvis explain or act on those chunks?
```

Keeping them separate makes the system safer and easier to test. We can inspect retrieval quality before allowing an AI model to generate business-facing answers.

## Future RAG Integration

Future RAG flow:

```text
Question
-> RetrievalService
-> top company-scoped chunks
-> prompt builder
-> AI answer
-> source citations
```

The same retrieval engine should power:

- Knowledge Search UI
- RAG Context Builder
- AI Chat
- SOP Generator
- Checklist Generator
- Proposal Generator
- Agents

## Context Builder

The RAG Context Builder now consumes this retrieval engine and formats bounded source context for future generation.

Retrieval remains responsible for finding relevant chunks. Context building is responsible for deduping, limiting, and formatting those chunks. AI generation is still intentionally separate.
