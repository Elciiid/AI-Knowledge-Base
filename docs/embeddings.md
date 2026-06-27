# Embeddings

Jarvis now prepares processed document chunks for future semantic search by generating vector embeddings and storing them in Postgres with pgvector.

## Current Scope

Implemented:

- pgvector planning migration.
- `document_embeddings` table.
- Gemini embedding provider.
- Backend-only embedding generation during document processing.
- Reprocess behavior that replaces stale vectors.

Not implemented:

- hybrid retrieval
- RAG chat
- citations
- reranking

## Flow

```text
Extract
-> Normalize
-> Chunk
-> Generate Embeddings
-> Store Vectors
-> Processed
```

The browser never generates embeddings. The FastAPI backend loads company-owned chunks after membership and document ownership have already been validated.

## Provider Abstraction

The backend uses one small interface:

```text
EmbeddingProvider.embed(text) -> list[float]
```

Current provider:

- `GeminiEmbeddingProvider`

Future provider:

- `OpenAIEmbeddingProvider`

There is no plugin system, factory layer, event bus, or workflow engine. Jarvis only needs one provider boundary today so the model can be swapped later without rewriting document processing.

## Model And Dimension

Current defaults:

```text
GEMINI_EMBEDDING_MODEL=gemini-embedding-2
GEMINI_EMBEDDING_DIMENSION=768
```

The database column is `extensions.vector(768)`. If the dimension changes later, Jarvis should add a migration and re-embed existing chunks because vectors with different dimensions cannot be compared safely.

## Table

`document_embeddings` stores one vector per chunk, model, and embedding version.

Important fields:

- `chunk_id`: points to the source chunk.
- `company_id`: tenant boundary copied from the source chunk.
- `embedding`: pgvector value.
- `embedding_model`: model used to generate the vector.
- `embedding_dimension`: expected vector size.
- `embedding_version`: internal version for future re-embedding.

## Reprocessing

When a document is reprocessed:

```text
Delete old embeddings
-> Delete old chunks
-> Extract current file
-> Generate fresh chunks
-> Generate fresh embeddings
-> Store fresh vectors
```

This prevents duplicate vectors and stale search results.

## Security

- Embeddings are generated only on the backend.
- Provider keys are read from backend environment variables.
- `GEMINI_API_KEY` must never be exposed with `NEXT_PUBLIC_`.
- Every embedding row has `company_id`.
- RLS allows active company members to read only their company's embeddings.
- Writes are backend-owned through the Supabase service role after application-level authorization.
- Logs include ids and counts only, never chunk text or document contents.

## Future Retrieval

Semantic search now queries `document_embeddings` by vector similarity and filters by `company_id`.

Current retrieval shape:

```text
User question
-> generate query embedding
-> search document_embeddings filtered by company_id
-> join document_chunks
-> return source-grounded context
```

AI generation is still intentionally not implemented.
