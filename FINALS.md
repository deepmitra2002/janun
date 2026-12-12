# Finals preparation release — 5 December 2026

## Shipped
- `/prepare`: passport-only guided pilot with answer-dependent questions, source excerpts, saved checklist progress, HTML/print export and revision checks on page open, window focus or manual refresh.
- `/documents`: consent-based browser PDF.js text extraction and Tesseract.js image/scanned-page OCR. English and Bengali assets are self-hosted and loaded on demand. User reviews extracted text before applying labelled name/date/parent fields. Comparison remains editable.
- `/source-review`: owner-only source publications, immutable revisions and review notes in D1, optimistic concurrency protection, and the latest 50 self-reported task-feedback records.
- `/try`: three task scenarios with consent-based feedback and elapsed time. No completed citizen study or independently measured success rate is claimed.
- `/docs`: updated capabilities, privacy, architecture, evaluation scope and remaining milestones.

## Important boundaries
- Published generation-provider integration remains unconfigured on this host. The guided pilot uses explicit question rules, not generated eligibility decisions.
- Three selected references come from the DIP e-passport application form. This is not a complete office-specific requirements assessment.
- Published revisions require owner review. The system does not automatically scrape or verify new government notices.
- The clearly labelled fictional notice simulator is local to the browser and never changes official source references.
- Browser plans are device-local. Document files and extracted fields are not sent to a server or persisted by Janun; close or clear the page afterward. OCR results require manual review.
- File limits: 10 MB, up to five PDF pages, image input up to 20 megapixels. Reading a scanned PDF uses OCR if a page has fewer than 20 text characters.

## Owner access
The hosting platform provides trusted visitor identity. `JANUN_SOURCE_ADMIN_EMAIL` is configured as a server-side environment secret for the site owner. Anonymous visitors cannot read feedback or publish revisions. Changes use same-origin POSTs and an expected version. Do not emulate these identity headers in a standalone public deployment; it needs its own trusted authentication gateway.

## Verification
Run `npm test`, `npm run typecheck` and the Sites build helper. Regression tests cover branching, restoration, stale-task invalidation, labelled extraction, owner access, cross-origin rejection, immutable official URLs and update conflicts. Browser QA exercised actual English OCR using the included fictional scan, text-PDF extraction, field application/comparison, saved progress restoration and the revision demonstration. These checks do not substitute for citizen usability testing or a security audit.

# Evidence and case-workspace release — 7 December 2026

- `/proof`: reads 21 existing archived PDFs (164 pages), page-linked exact text spans, title/authority filters, document text search, original-source links and SHA-256 provenance. Textless scans and unmatchable passages are explicitly labelled. This is archived content, not live verification.
- `/compare-sources`: indexed-line differences with page citations, incomplete-scan warnings, owner-only audited document-relationship publication, optimistic locking and append-only D1 decisions. No automatic contradiction or supersession determination.
- `/case`: combined passport / study-preparation / selected BRAC archived merit-policy checks, deduplicated preparation tasks, task prerequisites, browser persistence, specific condition statuses, sourced HTML/print export and source/review impact detection. Neither admission nor scholarship eligibility is determined. Scope labels and general-policy omissions stay visible.
- `/recover`: five issue categories, editable office questions, contextual evidence links, download and clear. Notes stay in page memory. It does not read actual application status or submit complaints.
- `/evaluation`: 21 executable deterministic scenarios, time-stamped results and JSON export. These are rule-engine regressions, not LLM accuracy or a citizen study.
- `/updates`: the full implemented finals-update story in Bengali and English. `/try` now contains five task-feedback scenarios.

The existing PDF and catalogue claims keep their original review labels. Generation remains unconfigured on this host. Source relationships trigger warnings and re-review; they never silently replace an archive or auto-approve an application.

To refresh the archive text index after adding/replacing a supported local PDF, run `python scripts/index-evidence.py` with PyMuPDF installed, inspect extracted pages and rebuild. Scanned pages are not OCR-indexed by this generator. Pending schema migration: `drizzle/0002_stormy_frog_thor.sql` (Sites applies it on deploy).

# Submitted-baseline correction — 7 December 2026

The uploaded `janun-main(1).zip` is authoritative. The earlier Site was based on an older demo checkout and must not be described as the user's submitted frontend.

Restored the submitted homepage artwork, book logo, original navigation and search flow, all six original design stylesheets, mobile memorial artwork, theme/device controls, first-visit tour, service guide, information verification, readiness questions, assistant, journey flow and source library. The submitted catalogue has 271 records and 13 categories. The Python backend source and Gemini Worker implementation are retained as supplied; production Render has not been modified. The Sites runtime contains thin wrappers for the retained Worker chat/status handlers and keeps secrets outside source.

Finals tools are additive: `/case`, `/proof`, `/recover`, `/compare-sources`, `/evaluation`, `/updates`, `/documents`, `/prepare`, `/source-review` and `/workspace`. `/journeys`, `/verify` and `/readiness` keep their submitted implementations. The extra saved-preparation workspace is no longer substituted for the original journey page. Archived PDFs remain supplemental evidence; archive-to-service links now reference the submitted catalogue where a source URL matches.

`submitted-baseline-manifest.json` and its regression tests enforce the original hero, design stylesheets, logo/artwork, catalogue, main core pages and backend source by SHA-256. UI validation must compare the resulting homepage to the user's supplied screenshot, including light/dark and mobile views, before publication.

# Complete hosted-backend integration — 7 December 2026

The frontend no longer uses browser demo mode. Same-origin server API serves the submitted service catalogue and protected team research, with persistent D1 tables for imported records, source versions, review decisions and audit history. The original FastAPI code is retained, while the published Site uses an adapted TypeScript backend because its Worker host does not run Python. This release does not modify or connect to the existing Render/Supabase deployment.

The review desk uses host-managed owner sign-in, supports idempotent data import, source registration, safe text retrieval/browser source-copy extraction, review transitions and publication gates. Public feedback is enabled. Generation, server speech and embeddings remain explicitly unconfigured; source-based answers and all deterministic preparation flows remain usable. `/docs` reads server APIs rather than a separate static client snapshot. See `BACKEND.md` for exact endpoints and boundaries.

# Automatic backend-data loading — 7 December 2026

Opening the app now triggers bounded server-managed loading of the fixed submitted dataset. No admin login or Initialize button is required. Checkpoints persist in D1, interrupted imports resume, and insert-only batches preserve existing edits, source pointers and review decisions. Public callers cannot supply records, offsets or configuration. The loading endpoint grants no access to protected research or administrative writes. Batched JSON inserts keep each load step to at most three data statements.

# Click-navigation repair — 7 December 2026

The user's screen recording exposed a production-only navigation failure: clicking Next/Vinext links left the page unchanged, while direct URL visits worked. Browser logs confirmed the hosted RSC link/prefetch runtime threw `TypeError: … is not a function`. Earlier direct-URL QA did not detect this defect.

Internal links now use native browser anchors and homepage/tour routing uses document navigation. Visual markup, styles, source catalogue and original page flows remain preserved. The baseline regression permits only this explicit navigation-import adapter. Modified clicks and external links retain native behavior, device-preview routes preserve their frame flag, and the guided tour resumes its step across page loads. Validation must click through actual navigation on the published build, including menu links, category cards, search, service detail, readiness, verification and the new tools; database counts alone are insufficient.

# Controlled documentation and provider diagnostics — 7 December 2026

- `/docs` is now a server-gated live pitch and technical guide: 23 bilingual modular sections, live counters, feature matrix, SVG architecture, team cards, search/anchors, print-to-PDF, share link and published-only Markdown export.
- `/docs/edit` uses the same trusted owner gate as source administration. It supports visual plain-text section editing, paragraph/list/quote styles, drag/drop or keyboard-button reordering, bilingual content, team profile uploads resized/cropped to 256×256, private draft preview, save/publish and revision restoration. It never executes editorial HTML.
- Visibility can be public, off or scheduled. Dates use explicit Asia/Dhaka conversion, duration starts now, and the requested June 10–14 default is retained as 2026 (not presented as the current finals window). Existing public availability is preserved until the owner changes the mode.
- Visibility gates the server page, JSON, metrics and Markdown. Drafts and history remain owner-only. Every mutation uses same-origin CSRF checks, revision compare-and-swap and append-only revision/audit records in D1.
- Admin email matching supports an explicit comma-separated allowlist, including the previously provided admin email and the confirmed hosting owner's account. No public administration or research access is enabled.
- `/admin/ai` exposes configuration state without secrets and runs a real generated passport answer/citation check when credentials exist. New hosted generation supports OpenAI Responses structured outputs or an intentionally configured Gemini model, requiring an exact model ID. The original supplied Worker is preserved. Errors trigger an explicitly labelled source-retrieval fallback.
- No generation key exists on this host. The user declined the optional provisioning integration. Source/guide features continue to work; live generation needs a server-side provider key and model. No key is accepted in chat or stored in editorial data.

## 7 December 2026 — Family, Farmers and TCB guides

Added `/cards` and three bilingual source-linked guides: `/cards/family-card`, `/cards/krishok-card`, `/cards/tcb-smart-family-card`. Original homepage artwork, submitted catalogue files and Python backend source are preserved. Three append-only service records extend the hosted public catalogue from 271 to 274. The public idempotent import checkpoint is advanced for catalogue records only; research records and existing owner decisions remain protected and unchanged.

Guide sources: final Family Card gazette (20 Aug 2026), DSS household preparation notice reported by BSS (21 Nov 2026), September 2026 Farmers Card guideline attached to a Fisheries letter, and Commerce's TCB 2026 guideline (29 Sep 2026). Selected cited pages were visually inspected on 7 Dec 2026. This is editorial source review, not independent approval or a beneficiary lookup. Sources have a next-review label; they do not auto-sync with government changes.

Three PDF copies add 78 pages: the evidence reader now has 24 PDFs / 242 pages. Fingerprints are recorded. Card PDFs are scanned or have unreliable encoding; they are deliberately excluded from extracted-text search. The PDF viewer can open cited pages for visual inspection.

Preparation checks contain only checklist IDs and a guide release, stay in browser storage and reset on a new guide release. Markdown export includes both checked and unchecked tasks, office questions and original citations. Print / Save PDF uses the browser print dialog. There is no online application, government API connection, individual eligibility decision, current-price guarantee or collection of NID / bank information. Local rollout, fees not established by selected pages, processing times and personal deadlines require confirmation with the responsible office. Family Card / TCB benefit interaction is flagged without instructing users to cancel benefits. The original farmer pre-pilot record remains accessible with a link to the new dated guide.

## 9 December 2026 — citizen journey improvements

The v15 citizen walkthrough found a missing Bangla alias (`টিসিবি` returned no records), overly broad card answers with generic guide links, and no central route back to card preparation. The existing workspace also searched the original static dataset rather than the public backend catalogue.

Added explicit service aliases, concise intent-specific card retrieval answers and validated service-specific guide / preparation destinations. Added a read-only resume overview on home and workspace for existing browser-stored card checks, passport answers and combined plans. Switched the original planner's catalogue search to the paginated public backend, with visible retry. No plan migration, beneficiary lookup or new government rule is introduced. The approved homepage hero, original data and PDF bytes remain protected. See `USER_JOURNEY_AUDIT.md` for observed evidence, simulated persona journeys, scope and limitations. Team-facing fictional stories are on `/updates`.

# Local office and official-notice release — 9 December 2026

This release adds `/local-help`, `/notices`, `/admin/notices` and `/notices/demo`. Scope, verified references, cache behaviour, review gates, task invalidation and operational steps are documented in `NOTICE_MONITORING.md`. Local coverage is Dhaka–Savar only. Notice-index checks are now implemented for three national ministries; this supersedes the earlier release's statement that no automatic notice fetching exists. Checking an index is not verification of every government rule or PDF. Only owner-reviewed publication changes checklist guidance. Existing card preparations are preserved; affected tasks carry revision tokens. Homepage entry points, card next steps, saved preparation summaries, owner navigation and the bilingual update story include the new paths.

Validation at implementation: 172 automated checks (12 Node tests plus 160 Vitest cases) passed; TypeScript passed. Preview browser exercised Bangla local contacts, English unsupported-area fallback, the Farmers Card regional-referral distinction and the two-stage fictional notice publication, with only its affected checkbox reset. Live deployment verification and scheduling status must be reported from actual hosting results, not inferred from the source.


# Janun 2.0 citizen-assistance release — 9 December 2026

The teammate specification is mapped in `JANUN2_HANDOVER.md` and public `/release`: all 28 feature areas have working retained or added portions, with data-dependent gaps labelled Partial. `/help` joins problem routing, three-card preparation, reasons, conditional document tasks, dependencies, source review, local save and office routes. `/my-work` provides opt-in family profiles and reminders; `/benefits/compare`, `/fact-check`, `/forms`, `/offline.html` and `/admin/rules` add the bounded capabilities documented in the handover. No real eligibility rules are seeded; an empty rule registry returns NOT_SUPPORTED and preserves preparation access. The original homepage artwork, all source records, PDFs and expert routes remain. F01's requested headline and routing changes are explicitly documented in the submitted-design regression fixture.
