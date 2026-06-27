# Chunking

Jarvis now turns extracted document text into company-scoped knowledge chunks.

## Why Chunking Exists

Future RAG will not send an entire handbook, contract, or SOP to an AI model. Retrieval will find the most relevant chunks, then those chunks become the evidence for an answer.

Good chunking improves:

- retrieval accuracy
- answer quality
- citation quality
- hallucination resistance

Chunking does not call AI APIs. It prepares text for future embeddings.

## Pipeline

```text
Upload
-> Extract
-> Normalize
-> Chunk
-> Save Chunks
-> Processed
```

Embeddings, pgvector, semantic search, and AI chat are intentionally not implemented yet.

## Default Strategy

The default strategy is `RecursiveChunkStrategy`.

Defaults:

- `chunk_size`: 1000 characters
- `overlap`: 200 characters

The strategy:

- preserves paragraph boundaries when possible
- splits long paragraphs on sentence or word boundaries when possible
- avoids empty chunks
- estimates tokens using roughly 4 characters per token
- adds overlap so adjacent chunks retain context

## Why Overlap Matters

If a sentence or concept sits near the edge of a chunk, retrieval may miss important context. Overlap repeats a small amount of text from the previous chunk so later vector search has a better chance of retrieving complete meaning.

## Metadata

Each chunk stores safe metadata:

```json
{
  "document_title": "...",
  "file_type": "pdf",
  "chunk_strategy": "recursive",
  "chunk_size": 1000,
  "overlap": 200,
  "processor_version": "v1"
}
```

Metadata helps future retrieval filter, debug, and explain where a chunk came from. Do not store secrets, raw credentials, or sensitive operational data in metadata.

## Reprocessing

When a document is reprocessed:

```text
Delete existing chunks
-> extract normalized text
-> generate fresh chunks
-> insert new chunks
```

This prevents duplicate chunks and stale retrieval results.

## Future Strategies

The service depends on a `ChunkingStrategy` interface, so future strategies can be added without changing the whole pipeline:

- `MarkdownChunkStrategy`
- `SemanticChunkStrategy`
- `CodeChunkStrategy`
- `OCRChunkStrategy`

## Security

Chunks are company-owned records.

- Every chunk has `company_id`.
- RLS allows users to read only chunks for companies where they have active membership.
- Chunk insert/delete is backend-owned through the server-side Supabase key.
- The frontend cannot create or mutate chunks directly.
