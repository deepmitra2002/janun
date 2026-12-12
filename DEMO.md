# JANUN citizen demo — October 23, 2026

This hosted application uses the existing 254 service records. It does not claim new human verification or nationwide completeness of local office data.

## Changes
- Six problem-based homepage shortcuts and Bangla/Banglish query normalization.
- Practical service guides: next step, persistent document checklist, fees, processing times, application channels, responsible offices, tracking, collection, rejection and complaints.
- Area filtering uses explicit nationwide scope or matching collected local scope/office text; entering an area is not verification of office jurisdiction.
- Offline HTML guides, print-to-PDF support and a device-local saved guides page. Offline files include source URLs, scope and limitations. Saved dates are not verification dates.
- Concise extractive chat answers with record links and application-type follow-ups. No LLM calls or unsupported translations are made.
- Anonymous wrong/outdated-information reports persist in D1 with a reference ID and pending status. This is feedback to JANUN, not a government complaint submission. Reports have no public read endpoint. Site owners can inspect the reports table using Sites database tools; an authenticated reviewer dashboard is future work.
- Larger-text control and responsive layouts.

## Runtime
The previous static export has been migrated to the supplied Sites Vinext/Cloudflare Worker runtime so report submissions can persist. The existing public audience and project ID are retained. Database binding: DB. Schema migrations are in drizzle/.

`npm install`, `npm run typecheck`, `npm test`, and `npm run build` are the main local commands. Use the Sites dependency/build helpers in the hosted workflow. No AI API key is required. Full legacy FastAPI admin workflows remain in the previously supplied full-app ZIP; this repository is the live demo.

## Verification
TypeScript and 38 automated checks pass, covering existing flows, search, checklist state, offline escaping and report validation. The initial Worker production build passed. Browser QA is blocked by the managed preview returning connection refused; no visual or end-to-end browser pass is claimed. Report tests use a mocked database; hosted schema provisioning is checked after deployment.
