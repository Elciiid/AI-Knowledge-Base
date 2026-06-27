# Architecture

Jarvis is organized as a small monorepo so the product can grow without mixing frontend, backend, shared code, and infrastructure concerns.

## Frontend

`apps/web` contains the Next.js application. The current app includes:

- Landing page at `/`
- Dashboard placeholder at `/dashboard`
- Documents placeholder at `/documents`
- Chat placeholder at `/chat`
- Sign-in placeholder at `/auth/sign-in`
- Sign-up placeholder at `/auth/sign-up`

The frontend uses Tailwind for styling and keeps the MVP interface minimal: a SaaS landing page, a dashboard shell, and clear placeholder states.

Feature folders live under `apps/web/features`. They are intentionally light right now:

- `auth` is reserved for authentication UI and session flows.
- `documents` is reserved for document workspace UI.
- `knowledge` is reserved for future knowledge-session and assistant UI.
- `dashboard` contains the shared dashboard shell used by app pages.

## Backend

`apps/api` contains the FastAPI service. The current API includes:

- `GET /api/v1/health` for service status
- `GET /api/v1/documents` for placeholder document records
- `POST /api/v1/chat` for placeholder knowledge-session responses

Routes delegate to service modules, and schemas live separately so domain logic can grow without turning route files into application logic.

API routes are versioned under `app/api/v1` so future breaking changes can be introduced as `v2` without surprising existing clients.

Configuration is centralized in `app/core/config.py`. Logging is configured in `app/core/logging.py` and writes structured messages to the console only.

## Shared Package

`packages/shared` is reserved for shared contracts, constants, or generated types once the frontend and backend need them.

The starter structure is:

- `types` for shared TypeScript types.
- `constants` for stable cross-app product constants.
- `prompts` for future prompt templates.

## Infrastructure

`infra/supabase` is intentionally empty. Supabase will be added later when the data and authentication model is ready.

## Security Direction

Security notes for the future multi-tenant SaaS design live in `docs/security-notes.md`.

Before adding Supabase, authentication, document uploads, or AI/RAG, new work should preserve company isolation, validate backend authorization, avoid trusting frontend `company_id`, and plan audit events for sensitive actions.
