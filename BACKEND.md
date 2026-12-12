# Janun hosted backend — 7 December 2026

The submitted ZIP is the UI and data baseline. The original FastAPI/PostgreSQL source remains unchanged under `backend/`. This Site runs a same-origin TypeScript Worker API with D1 persistent storage. It is an adapted hosted backend, not a deployed copy of Python or a connection to the user's Render/Supabase database.

## Data

- Public: 271 supplied service records, 13 categories and original slug aliases.
- Owner-only: all 5,037 team research records, including their original payloads, provenance and import flags. Import never publishes these records.
- Original document-release and evidence-overlay files remain preserved in `backend/data/`.
- Before the one-time owner import, public API reads the exact submitted catalogue on the server and overlays D1 review decisions. After import, D1 records drive the same API. There is no silent fallback to browser demo mode when the database fails.
- Opening the app automatically runs a resumable, idempotent import through `/api/data/load`; no account or admin action is needed. Only fixed records from the submitted ZIP can be inserted, and the endpoint accepts no caller-supplied records, stage or offsets. A persistent cursor resumes interrupted loads. `/admin` retains an optional owner-only import control. Existing edits, source pointers and review decisions are never overwritten. `/api/backend-status` reports actual persisted and expected counts.

## Endpoints

Public: `/api/data/load`, `/api/categories`, `/api/services`, `/api/services/:slug`, `/api/categories/:slug/services`, `/api/chat`, `/api/check`, `/api/journeys`, `/api/capabilities`, `/api/backend-status`, `/api/feedback`.

Owner: `/api/admin/overview`, `/api/admin/initialize`, `/api/admin/services`, `/api/admin/services/:id/publish`, `/api/admin/services/:id/archive`, `/api/admin/sources`, `/api/admin/sources/:id/fetch`, `/api/admin/sources/:id/upload`, `/api/admin/versions/:id/review`, `/api/admin/team-data`, `/api/admin/team-data/record`, `/api/admin/feedback`, `/api/admin/audit`, `/api/admin/ai-test`.

Feedback, source revisions, document decisions, catalogue changes and review audit records persist in D1. Citizen preparation checklists remain browser-local as labelled. Uploaded citizen PDFs/images stay in the browser; only reviewed claim text is sent for temporary comparison and is not saved.

## Access and review

The hosting gateway supplies authenticated identity. `JANUN_SOURCE_ADMIN_EMAIL` authorizes the owner; no default admin password exists. Nonowners cannot read team research or mutate catalogue/review data. Writes require a same-origin application request. Standalone deployments must provide their own trusted gateway; do not trust caller-supplied identity headers on an unprotected Worker.

Source content is untrusted. Imported research is labelled as research, not original verified government text. Source decisions follow pending → review → verified → published, with review notes, structured-claim validation and expiration gates. Current-version checks and conditional updates reject obsolete/concurrent decisions. Service publication requires a current published source. Source fetches are limited to official HTTPS domains, bounded text responses and validated redirects; PDF source copies are extracted in the owner's browser before upload as review text.

## Generation and speech

Source retrieval, claim checks, readiness and journeys work without model credentials. No generation-provider key is currently configured on this host. Optional retained Gemini support requires an operator-provided valid key and model; an unconfigured provider is not reported as working AI. Speech input/playback use supported browser services. Server speech and vector embeddings are explicitly unconfigured.

## Verification

`npm test`, `npm run typecheck`, and the supported Sites build. Backend integration tests execute schema and API operations against SQLite with a D1-compatible adapter: complete import, payload preservation, access denial, search/pagination, claim checks, answers, journeys, publication gates, obsolete source versions, idempotence and expired-source rejection. Hosted browser checks verify actual D1 and account behavior separately.
