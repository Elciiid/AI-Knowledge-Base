# Product Terminology

Jarvis should use business-oriented language as it grows.

## Internal Naming Direction

- `chat` should become `knowledge` where practical.
- `conversation` should become `knowledge session`.
- `ai tools` should become `business tools`.

## Current MVP Compromise

The public placeholder route is still `/api/v1/chat` because the MVP already has a chat placeholder surface. Internally, the backend now uses `KnowledgeRequest`, `KnowledgeResponse`, and `knowledge.py` service naming behind that route.

When Jarvis gains real retrieval, AI responses, and saved sessions, prefer `knowledge` naming for new modules, database tables, and service boundaries.
