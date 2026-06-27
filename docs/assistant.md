# Jarvis Knowledge Assistant

Jarvis Knowledge Assistant is the first AI-powered feature in the product.

It is not a general chatbot. It answers one question at a time using company knowledge retrieved from uploaded documents.

## API

```http
POST /api/v1/assistant
```

Input:

```json
{
  "question": "What is our PTO approval process?",
  "limit": 5
}
```

Output:

```json
{
  "answer": "...",
  "sources": [],
  "confidence": "medium",
  "used_chunks": []
}
```

## UI

Protected page:

```text
/assistant
```

The page supports:

- question input
- send button
- loading state
- grounded answer
- confidence indicator
- source documents
- supporting chunk previews

It does not support multi-turn conversations yet.

## Generation Service

`AIGenerationService` receives Context Builder output and calls the chat provider.

Responsibilities:

- build final prompt
- call provider
- return grounded answer
- attach sources
- attach used chunks
- calculate retrieval-based confidence

## Provider

Current provider:

- `GeminiChatProvider`

Future provider:

- `OpenAIChatProvider`

There is no factory or plugin framework. One small provider boundary is enough for this milestone.

## Unsupported Questions

If retrieved context does not support an answer, Jarvis should respond:

```text
I don't know based on the available company information.
```

If no chunks are retrieved, the backend returns this answer without calling the model.

## Security

- Protected route required.
- Backend authentication required.
- Context Builder validates company membership through retrieval.
- No frontend `company_id` is trusted.
- Gemini API key stays backend-only.
- The assistant does not expose raw private storage URLs.
- Uploaded documents are treated as untrusted source material.
