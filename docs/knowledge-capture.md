# Knowledge Capture

Knowledge Capture helps companies create structured knowledge even when they do not already have SOPs, policies, FAQs, or process documents.

## Why It Exists

Many businesses run on tribal knowledge:

- processes live in people's heads
- SOPs are incomplete
- policies are explained verbally
- onboarding knowledge is scattered

Jarvis needs to support those companies too. Knowledge Capture turns guided interview answers into structured knowledge that can enter the same RAG pipeline as uploaded documents.

## Current Scope

Implemented:

- `knowledge_entries` database table
- guided capture templates
- protected `/capture` UI
- save draft
- AI draft generation
- review/edit draft
- publish to document pipeline

Not implemented:

- approval workflows
- version history
- workflow automation
- agents
- task management

## Templates

Initial templates:

- Standard Operating Procedure
- Department Process
- FAQ
- Policy
- Checklist

Templates define questions only. They do not contain AI answers.

## Capture Flow

```text
Choose template
-> answer guided questions
-> save draft
-> generate structured draft
-> review/edit
-> publish to knowledge
```

## Pipeline Integration

Publishing creates a TXT document from the captured draft.

Then Jarvis reuses the existing pipeline:

```text
Captured draft
-> documents row
-> private storage text file
-> backend document processing
-> normalize
-> chunk
-> embed
-> semantic search
-> context builder
-> Knowledge Assistant
```

There is no separate retrieval path for captured knowledge. Once published, captured knowledge is searched alongside uploaded documents.

## Live Verification

Verified with real Supabase and Gemini services:

- capture templates load
- AI draft generation works
- generated drafts publish as TXT knowledge documents
- published captured knowledge is processed, chunked, embedded, and searchable
- the Knowledge Assistant can answer from captured knowledge

Captured TXT files use the same `text/plain` storage MIME type as normal TXT document uploads.

## AI Draft Generation

AI is allowed to improve wording and organization.

AI is not allowed to invent missing facts.

If information is missing, the draft should mark it:

```text
Requires review.
```

## Security

- `knowledge_entries` has `company_id`.
- RLS restricts access to active company members.
- Backend validates active membership.
- Frontend does not provide trusted `company_id`.
- AI calls happen only on the backend.
- Provider keys stay backend-only.
- Published captured knowledge is stored under the company document storage path.
- Activity logs record safe capture events without storing draft contents in logs.

## Future Work

- role-specific publish permissions
- approval workflow
- version history
- audit views
- capture analytics
- template customization
