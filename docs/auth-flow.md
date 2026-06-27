# Auth Flow

Jarvis now uses Supabase Auth for the frontend SaaS foundation.

## Supabase Clients

- Browser client: `apps/web/lib/supabase/browser.ts`
- Server client: `apps/web/lib/supabase/server.ts`
- Middleware session refresh/protection: `apps/web/middleware.ts`

The frontend uses only:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

No service role key is exposed to the browser.

## Sign-In Flow

```text
User submits email/password
-> Supabase Auth verifies credentials
-> Supabase SSR client stores session in cookies
-> user is redirected to /dashboard
-> app shell fetches active workspace context
```

## Sign-Up And Workspace Creation Flow

```text
User submits full name, company name, email, password
-> Supabase Auth creates auth user
-> authenticated browser client calls create_initial_workspace(...)
-> database creates/updates profile
-> database creates company workspace
-> database creates owner membership with status active
-> user is redirected to /dashboard
```

Workspace creation is handled by `public.create_initial_workspace(...)` in the Supabase migration. The frontend does not provide a trusted `company_id`; the database function creates the company id and uses `auth.uid()` to bind the workspace to the signed-in user.

If Supabase email confirmation is enabled and no session is returned immediately after sign-up, the UI asks the user to confirm email before the workspace can finish.

## Protected Route Behavior

Protected routes:

- `/dashboard`
- `/documents`
- `/knowledge`
- `/business-tools`
- `/settings`

Unauthenticated users are redirected to `/auth/sign-in`.

Authenticated users visiting `/auth/sign-in` or `/auth/sign-up` are redirected to `/dashboard`.

The `/chat` compatibility route is still protected by its server-side `AppShell`, which redirects unauthenticated users through `getWorkspaceContext()`.

## Workspace Context

`apps/web/lib/workspace/context.ts` fetches:

- current Supabase user
- profile email/full name
- active membership
- active company name/slug

The app shell displays the company name and user name/email.

## Backend Status

The FastAPI backend now validates Supabase bearer tokens for protected routes by checking the token with Supabase Auth. Document processing routes use the validated user session, then verify active company membership before touching company-owned document records.

Backend processing uses `SUPABASE_SECRET_KEY` only on the server after authorization. This key must never be exposed to frontend code.
