# Janun information-first fix — 10 December 2026

## Baseline / reproduced issue
Existing v22 commit3ebef8a2c1d474686234b9eb3cc53b4bde99af4f retained. Live Passport documents action was executable but opened a preparation questionnaire before showing a useful baseline document list. Four autocomplete choices were also different from the requested four primary actions. This was a workflow/content barrier; not every button lacked a click handler.

## Changes
- Exact four Passport primary actions: documents, application, child passport, renewal. Existing deep links and unusual cases remain in secondary help. Family, NID, Birth, Farmers and TCB have their specified four primary selections.
- Generic catalogue services keep data-backed actions. Empty document/fee/timeline actions are excluded. Shared UI does not invent shared policy questionnaires.
- New pure `contentFor` resolver returns baseline, classified checklist, evidence, known next steps, official channel, review metadata and explicit coverage limitations. Uses existing public records, source overlays and card guides. No duplicate or overwritten government catalogue.
- Dated local baseline renders before live refresh, and remains on offline/error states. Refresh includes the current operation and base records. Stale responses are cancelled; changing a service separates preparation answers.
- Baseline passport checkboxes appear before optional age/NID/type/location/employment inputs. Existing source-overlay under6/minor/young-adult/domestic/mission conditions update the list, including age0years/months. Unchanged documents keep their completion token. This is limited preparation coverage, not a new eligibility decision or approval of pending source content.
- Application gives immediate short instructions and the official onboarding start, labelled as a start with possible later account/sign-in, not an anonymous final submission. Child and reissue panels show baseline before choosing a branch. Renewal can select recorded lost/damaged/correction instructions. Birth/NID correction types expose the existing source-backed general process and explicitly disclose incomplete per-type evidence.
- Optional explicit checklist save to existing My Work; no automatic new persistence, no identity/account numbers. Reset removes this saved checklist and its current preparation answers. Existing profile/reminder and legacy plans remain.
- District and upazila/city/thana inputs are session-only. Existing Savar offices are reused with scope, original source date and unknown contact/hours. Passport links to official district/thana jurisdiction selector. No fabricated office/map, street address, geolocation permission or nationwide coverage.
- Ask Janun recognized-service queries now use the same action flow. Free-form conversational questions retain the existing chat/history feature. Homepage/popular query routing, directory and help entry points remain connected.
- Existing `/smart-status` now enumerates all274 cached services and enabled action coverage; existing release and story pages updated. Reality Check remains on service pages.

## Files
`src/lib/smart/content.ts`: pure content/checklist resolver, cached baseline, existing age conditions, vetted official domains.
`src/lib/smart/registry.ts`: primary/secondary configuration and existing action mappings.
`src/components/smart/information-action.tsx`: immediate baseline, checklist, conditional personalization, save/reset, office lookup and source/error state.
`src/components/smart/search.tsx`: four-action panel, source cache, shared compatible answer state, heading focus and guarded responses.
`src/app/api/smart/action/route.ts`: validated structured public action content; service/action/language only, no personal answers in URLs or logs.
`src/lib/saved-preparations.ts`: existing My Work listing integration.
`src/components/assistant.tsx`: recognized-service action routing, free-form chat retained.
`src/app/smart-features.css`: isolated focus, checklist and responsive styles.
`scripts/validate-smart-registry.mjs` + build script: actual registry handler/primary-contract validation before production build.
`backend/data/review-drafts/information-policy-2026-12-10.json`: unpublished review handover, never active policy.
`tests/information-first.test.tsx`: 274 service rendering cases plus menu, offline-baseline, age0/child threshold, stable ticks/explicit saving and immediate renewal/application tests.
Existing flows/smart/API tests and reviewed-insertion fixture adjusted for intentional routing/menu changes. Original visual hashes and prior meaningful chat behavior remain tested.

## Source and review boundaries
Existing source overlay cites e-Passport instructions §§5,6,18,21 and original record sources, with independent publication review still pending. New official searches located onboarding, instructions, enrolment notice34, EC correction/reissue FAQ and BDRIS correction. The opened e-Passport text pages were not readable through text extraction; browser verification of the safe onboarding start and further link results are reported separately. Draft extraction is NOT a new approved rule, and no active eligibility rule was inserted or published. Existing three-card review gate remains owner-only; broader policy coverage and specialized review workflows remain incomplete. Family/TCB selection, official survey and exceptions are not replaced by a self-reported PMT estimate.

## API / migration / rollback
GET `/api/smart/action?service=<slug>&action=<id>&language=bn|en`, typed structured baseline including public source records. Same existing D1 catalogue; no new schema migration. It never accepts a source URL, personal identifier or editorial writes. Revert the source version to v22 to roll back UI logic; no database downgrade or deletion needed. Optional local information checklist key is `janun-information-work-v1`; resetting is user controlled.

## Tests and verification limits
508 checks:14 Node +494 Vitest, including prior regressions, substantive server-rendered information for every enabled action of every baseline service, and isolated structured API checks. TypeScript, basic safety lint and production build must pass before publishing. These counts are software cases, not a user study, WCAG certification or official-policy accuracy claim.
Preview browser confirmed four-action menu and a visible source-backed document list despite unavailable preview D1. Full live checks, actual deployment version, desktop/mobile interactions and link outcomes are reported in the delivery. Generated SSR tests do not prove all interactive journeys across all274 services are complete. Broader special-case policy coverage, countrywide office/dealer data, all official URL checks, all screen readers and physical print remain incomplete; do not report100% completion.

## Hosting
Publish to the existing Sites project only, preserving audience, admin boundaries, D1 data, source reviews, PDFs, notice schedules and secrets. Render is not updated by this workflow. Standard source helper builds/commits/packages; native save/deploy confirms the actual version. No new API keys or hosted credentials enter source.
