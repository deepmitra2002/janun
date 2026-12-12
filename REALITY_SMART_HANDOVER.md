# Janun — meeting changes, 10 December 2026

## Baseline and architecture
Updated existing v21, source ee0f84f106db40fe7001022bc8e185fc8b7120fd. Next/Vinext + React/TypeScript/Tailwind, Worker + D1/Drizzle. FastAPI/Postgres archive is retained and not the deployed runtime. Existing 274 services, 5037 research records, PDFs, artwork and reviewed source records are preserved. The teammate prompt's v19 counts and migration 0008 instruction were outdated; new migration is 0009_gray_quicksilver.sql.

Home / directory / help → `/search` → central service registry + live catalogue → service-specific actions → existing card rules, preparation, source-backed operation records and official links. Government evidence is secondary. Six canonical menus: Family Card, Passport, Birth Registration, NID, Farmers Card, TCB Smart Family Card. Catalogue fallback generates only actions supported by populated fields. `/smart-status` lists each action and its honest coverage.

## Search
Registry: `src/lib/smart/registry.ts`, with stable IDs, multilingual aliases, normalization, intents, workflow IDs, priority, support status and existing record mapping. Configuration is maintained through reviewed source changes, not an invented new admin editor. Existing catalogue owners continue managing government records; `/admin/rules` remains the policy review gate. No new extracted policy has been published. Personal eligibility rules are still unseeded. Card questionnaires use the existing engine and explicitly return unsupported when rule coverage is absent. Passport preparation uses the existing sourced questionnaire. Birth/NID preparation uses record-specific readiness; full personalized policy coverage remains partial.

Bangla/English/Banglish matching, native keyboard-operable suggestions, ambiguous correction and multi-service recovery, service/action-only URL state and browser back/forward. Raw home searches are passed through short-lived browser session storage and removed on read; no personal answers enter URLs. Connected actions retain mounted questionnaire state. Saving to My Work uses the existing card/passport controls; no new account requirement. Generic services do not promise fully personalized eligibility or persistence.

## Reality Check
Component `src/components/reality.tsx`, directly below fee/time glance in ServiceGuide. In scope: birth-death-published-fee-schedule, birth-death-national-registration, passport-fees-payment, passport-enrolment, nid-service-portal, nid-information-help. Secondary land records integrated. Other services unchanged.

`GET /api/reality/{slug}?variant=...&office=...`: aggregate only. `POST /api/reality/{slug}`: anonymous structured report. `GET/POST /api/admin/reality`: existing trusted host owner identity required; never public raw reports. `/admin/reality` provides reversible visibility moderation and audit. New D1 table `reality_reports`. Only new migration added; older migrations unchanged.

Reports are pending until owner checks privacy, scope, duplicates and inappropriate text. Citizens see a receipt immediately; public statistics update on a later fetch after owner approval. Reports are NOT independently verified by being visible. Only completed, visible, real records are aggregated by exact service + operation + broad division. Verified priority-service office IDs were absent, so the UI explicitly says division only / office unspecified; it never pretends this is office-level evidence. No fake addresses, office names or real citizen reports.

Minimum 3 reports before publishing headline medians, range, document frequency or unusual count. 90-day window with month precision; widens to 365 days when small and labels it. Full range includes outliers. Unusual means paid >max(3×comparable fee, fee+200); totals include ancillary costs, so it is not a corruption verdict. Different fee variants are never mixed. Read is capped at 10,000 reports per scope and API flags the cap.

`src/lib/reality-demo.ts`: one switch `REALITY_DEMO_ENABLED=false` disables demo UI/data. Every synthetic record has isDemo=true, fictional-office labels and visible DEMO print badges. Demo data is never inserted in D1 or combined with real reports. Birth spelling-correction example: 50,50,50,50,500 BDT, median50, median9days; NID fee is not invented. The demo NID numeric amount is unavailable. Real form resets demo selection and posts to D1, not a local counter.

Birth correction50 and DOB correction100 come from the existing published fee record; source date/status retained. Its processing time is null: the demo's 7–15day assertion was NOT copied as official. Citizen demo NID/SSC labels are not represented as official documents. Passport fee variant is derived from the existing sourced domestic fee overlay. Other absent numeric fees remain unknown. Existing information has not been newly certified current in this change.

Reports do not ask for name, NID, phone, exact address or upload. Unknown fields, numeric identifiers in extra document labels, HTML, oversized payloads and invalid dates/numbers are rejected. Free text is React-escaped and owner-reviewed before aggregated publication. Absolute anonymity is not promised: host access logs may exist. A random session token is hashed with service/type/month to deduplicate without fingerprinting; raw token/IP not persisted. Best-effort per-isolate rate limiting is not complete anti-abuse protection.

Print preview is generated locally with `qrcode-generator` (small pure JS, ~56KiB source, no network QR service). QR uses runtime origin + canonical service URL. Print-only CSS, readable monochrome content, date in Asia/Dhaka, source limitations and DEMO label. Long records may need more than one physical page; A6 output and paper/printer behavior require manual validation.

## Files
- `src/lib/smart/registry.ts`, `src/components/smart/{search,directory-actions}.tsx`, `src/app/search/page.tsx`, `src/app/api/smart/services/route.ts`: registry, action-first routing and API.
- `src/lib/{reality,reality-demo}.ts`, `src/server/reality.ts`, `src/components/{reality,reality-admin}.tsx`, new reality/admin routes: typed data, aggregation, storage, moderation, form and QR print.
- `db/schema.ts`, drizzle0009 and meta: additive durable storage.
- `home.tsx`, `directory.tsx`, `assistance/help.tsx`, `service-guide.tsx`, `admin.tsx`: additive navigation/integration.
- `src/app/smart-features.css`, layout import: isolated responsive/print styles; approved artwork and existing base styles retained.
- `/smart-status`, this public handover, release/update links: honest support status.
- Tests: smart-reality and reality-backend, updated home routing expectation; reversible reviewed insertion fixtures retain original submitted visual hashes.

## Verification
`npm run typecheck`, `npm run lint`, `npm test`, production Sites build. Isolated SQLite/D1-adapter integration tests cover real create/pending/public threshold/owner publication/hide/audit/duplicate/origin validation and live-catalogue search contracts. No synthetic report is sent to the public production dataset. Preview browser search menus tested; preview D1 API access unavailable. Full production browser checks are recorded in the final delivery, not inferred from a successful build. No live owner impersonation, fake user research, WCAG certification, government acceptance or physical print test claimed.

## Deployment / maintenance
Existing Sites audience retained. Apply generated D1 migration before Worker deployment (Sites helper does this). Build with the tracked lockfile and existing build helper; save pushed commit/archive then deploy existing Site. This does not update Render. New standalone hosts require their own trusted authentication gateway before accepting identity headers. Preserve data and owner allowlist; no credentials are added to source.
