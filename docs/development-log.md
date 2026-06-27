# Development Log

## 2026-06-24

- Confirmed the repository was effectively empty except for agent configuration and `skills-lock.json`.
- Created the MVP monorepo structure.
- Added a Next.js TypeScript Tailwind frontend in `apps/web`.
- Added placeholder routes for landing, dashboard, documents, chat, sign-in, and sign-up.
- Added a FastAPI backend in `apps/api` with health, documents, and chat placeholder routes.
- Added root environment example and repository documentation.
- Left Supabase, authentication, AI, and ingestion unimplemented by design.

## 2026-06-24 - Foundation Improvements

- Moved API routes under `app/api/v1` and exposed them at `/api/v1/*`.
- Added validated centralized API settings in `app/core/config.py`.
- Added production-friendly console logging in `app/core/logging.py`.
- Improved the health response to include `status`, `service`, and `version`.
- Added starter `packages/shared/types`, `packages/shared/constants`, and `packages/shared/prompts` folders.
- Added frontend feature folders for auth, documents, knowledge, and dashboard.
- Moved the dashboard shell into the dashboard feature folder.
- Added product terminology notes for knowledge sessions and business tools.
- Added `docs/security-notes.md` for future multi-tenant SaaS security decisions.

## 2026-06-24 - Multi-Tenant Database Planning

- Added Supabase planning migration for `profiles`, `companies`, `memberships`, and `activity_logs`.
- Enabled RLS on all starter tables.
- Added conservative starter policies for own-profile, active-company-member, owner/admin update, own-membership, and company-activity-log reads.
- Added explicit grants for authenticated and service-role access; no anonymous grants were added.
- Added backend placeholder schemas and services for companies and memberships without connecting Supabase.
- Added `docs/database-schema.md` and expanded security notes.
