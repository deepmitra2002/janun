# Janun core-six iteration — 11 December 2026

Build label: core-six-2026-12-11. Source baseline b4fca9327be3ad0b8afabf3b4321db1634d3488c, native live baseline v24. Scope is Passport, Family Card, Birth Registration, NID, Krishok Card and TCB only. No new wider-catalogue service content added. Original catalogue, research records, PDF assets and existing saved preparation keys remain unchanged.

## Acceptance status

| Service | Overall | Working implementation | Release blockers |
|---|---|---|---|
| Passport | PARTIAL | Four focused actions; named documents; newborn age first; conditional under-six photo; concise application/reissue; official external office selector | Independent document/age-boundary, guardian and reissue-scenario review; no local certified office assignments |
| Family Card | PARTIAL | General source-linked conditions; survey preparation; distinct enrolment and benefits; no fake form | Published reviewed rules are absent; exhaustive document/scenario and district implementation review |
| Birth Registration | PARTIAL | Bangla named documents; filing-age categories; child/new/correction separation | Current registrar-specific exceptions and each correction field's evidence incomplete; no reviewed registrar jurisdiction map |
| NID | PARTIAL | Separate new/correction/lost paths; field-specific evidence; lost-card official process | Age guidance conflicts remain unresolved; complete replacement paperwork and current field exceptions need review; election-office mapping absent |
| Krishok Card | PARTIAL | Separate activity/selection guidance, document preparation, enrolment and conditional benefit scope; activity-specific office referral | Published reviewed rules absent; current phase, incentive category and local mappings need review |
| TCB | PARTIAL | Separate card/selection process; documents; dealer distinguished from office; honest dealer-data gap | Published reviewed rules absent; zero reviewed dealer assignments or current distribution/price records |

No service is certified COMPLETE. An honest unsupported fallback is not counted as completing missing functionality. Personal entitlement and government approval are never promised.

## Reproduced baseline / bug-to-fix-to-test matrix

| ID | Evidence/root cause | Change | Test |
|---|---|---|---|
| C6-01 | Aliases normalized punctuation but not Bangla digits; dealer routed by shared office intent; child explicit intent not selected | Shared canonical routing, digit normalization, specific dealer/child intents and exact labels | Multilingual task fixtures; legacy aliases; Family/TCB ambiguity |
| C6-02 | TCB dealer live screen rendered the administrative-office component | Separate dealer mode; no Savar referral presented as assigned dealer; separate office secondary action | Dhaka/Savar fixture plus live UI checks |
| C6-03 | Live public rules endpoints for Family, Krishok and TCB each returned rules:null on 11 December | No personal questionnaire without reviewed published rule coverage; practical authority/preparation fallback | Null/error rule tests; actual production JSON read in browser |
| C6-04 | Passport document display reused question strings such as “ready?”; child age appeared after a checklist | Named document labels; age-first child view; newborn and invalid-age handling | Newborn and adult-age rejection fixtures; existing age-boundary tests |
| C6-05 | Card/identity document source IDs could refer to IDs absent from returned source collection | Correct per-item reference mapping; independent review date separated from source read date | All six document source-reference checks |
| C6-06 | Search fetched all pages of services even for a known core service | 22-record core seed plus three guide records; remaining catalogue cache lazy-loaded when needed; selected-record API remains | No page_size requests for core entry; all 274 wider-record regressions retained |
| C6-07 | Catalogue and answer links could bypass canonical task view | Shared core destination for catalogue cards, sourced-answer links and core /services routes | Canonical entry tests; safe destination validation preserved |
| C6-08 | Repeated home tool sections and long footer cluttered basic journeys | Homepage search/six shortcuts/saved work; tools remain in labeled menu and collapsed footer | Original artwork fingerprint checks; homepage navigation test |

## Data, coverage and migrations

`/core-six-coverage.json` lists every visible primary and secondary action, operation record, sources, review gap and geographic coverage for these six services. It is a content inventory, not independent policy acceptance.

- Four primary actions per service, 24 total. Each has a distinct office secondary link; dealer and office are separate.
- Administrative directory: 64 districts and 502 listed upazila entries from the existing official-directory snapshot. These IDs are internal snapshot identifiers; they are NOT certified BBS/geocode identifiers.
- Reviewed service jurisdiction coverage: **0 certified mappings** across the six services. Existing Savar contact references are provisional referrals, not certified assignments. All other districts, metropolitan police thanas, municipal/union/ward scopes remain unmapped. No nationwide completion claim.
- Reviewed TCB dealer mappings: **0**. The component states this clearly and offers the government information route, not a pretend live locator.
- Passport uses the existing external government district/police-station selector. No local jurisdiction import inferred from distance.
- No SQL migration or production data mutation. No eligibility rules published, contacts altered or notice automation changed. Source/data baseline is already retained in the previous ZIP. Existing saved records remain on their original keys; changed actual requirements invalidate relevant ticks.
- Core cache is an exact subset of the original seed, not a new or invented policy dataset. Wider catalogue still has a lazy compatibility cache and existing routes. Its completeness is outside this release.

## Source and review ledger

| Source | This iteration's verification | Status |
|---|---|---|
| e-Passport instructions, sections 5/6/18/21: https://www.epassport.gov.bd/instructions/instructions | Official search surfaced current instructions dated 3 August 2026; existing limited source overlay retained; text extraction remains limited | Independent age/guardian/document publication review pending |
| e-Passport checklist: https://www.epassport.gov.bd/landing/notices/160 | Official dated checklist surfaced; no newly extracted rule promoted | Review against later instructions and applicant categories required |
| EC FAQ: https://services.nidw.gov.bd/nid-pub/faq?tab=faq-lost | Read official lost/reissue/correction text. Lost process now explains reprint, official fee lookup, approval notification/download and replacement before correction | Editorial summary; full current case-specific evidence not certified |
| BDRIS: https://bdris.gov.bd/br/application and https://bdris.gov.bd/br/correction | Existing recorded routes retained. Web extraction of correction failed; no new correction evidence invented | Correction and local registrar gaps remain |
| ORGBDR archived document list (existing guide source) | Existing Bangla editorial summary retained, not re-dated as independently reviewed | Current applicability/parental exceptions require review |
| Family final gazette index: https://www.dpp.gov.bd/bgpress/index.php/document/get_extraordinary/62772 | Official index confirms 20 August 2026 final policy, pages 24001–24048. Earlier drafts were not substituted for the final policy | Exact predicates, exclusions and exceptions await authorized review |
| Farmers guide: https://farmerscard.gov.bd/user-guide/ | Page opened but only short generic text extract available | Existing dated guideline retained; no current rollout inferred |
| TCB: https://tcb.gov.bd/ | Search locates official site; direct web extraction failed | Not certified as an available live dealer locator |

Known contradiction: EC FAQ contains differing age descriptions in different sections. This iteration does not infer a new registration/voting age rule. Eligibility remains distinct from enrolment and official selection. No amount, deadline, police-report requirement, street address or current rollout was invented.

## Published rules and authorized reviewer

Actual public JSON read in the browser on 11 December 2026:
- family-card: rules = null
- krishok-card: rules = null
- tcb-smart-family-card: rules = null

No published version number exists in these returned results. The UI now treats that as unsupported personal assessment, not a reason to ask a questionnaire that always returns unknown. Future usable reviewed rule sets use the existing deterministic three-valued engine, only relevant question keys, localized matched/unmet/unknown/exception reasons and no identity-number collection.

Review packets in `backend/data/review-drafts/` are files, not a claim of submission to the production review queue. An authorized reviewer must use `/admin/rules`, inspect exact policy pages, scope/effective dates/exceptions, save a versioned draft and validate positive/unmet/unknown/exception fixtures (including empty answers) before publishing. Do not publish a synthetic engine fixture. Broader Passport/NID/Birth policy publication is not implemented by the three-card rule API.

## Verification and limits

Automated commands: `npm run typecheck`; `npm test`; production build via the existing Sites build helper. Actual counts and final deployed smoke checks are reported with the delivered release. Existing source-artwork and PDF fingerprints, server authorization, deterministic-rule and privacy tests remain. Wider catalogue tests still enumerate all 274 records after core cache splitting; no reduction of test scope disguised as passing coverage.

Browser baseline: actual TCB dealer/office conflation reproduced, all three missing published rule sets read, age-first newborn guidance exercised in preview. Preview's persistent API refresh failed; cached guidance remained usable and the limitation was recorded. Final deployment checks are separate from preview checks. Browser task checks do not certify all policy clauses or every geographic assignment.

Not fully verified: independent source reviewer acceptance, exhaustive real primary/secondary E2E across every variant, all government links/redirects, 360px width and physical devices, independent screen-reader audit, all metropolitan/rural office scenarios, current dealer distribution records. These remain release blockers/limits; software pass counts do not clear them.

## Maintainer / rollback

Existing Sites project and public audience retained. Build label is core-six-2026-12-11. Only the Sites host is updated; Render is unchanged. Revert to source commit b4fca9327be3ad0b8afabf3b4321db1634d3488c / prior native v24 to roll back. No database rollback required.

## Modified / added source files

- CORE_SIX_HANDOVER.md
- public/core-six-coverage.json
- public/core-six-handover.md
- scripts/audit-core-six.ts
- scripts/audit-focused-coverage.ts
- src/app/api/smart/action/route.ts
- src/app/smart-status/page.tsx
- src/components/answer-links.tsx
- src/components/assistance/help-flow.tsx
- src/components/common.tsx
- src/components/directory.tsx
- src/components/home.tsx
- src/components/shell.tsx
- src/components/smart/focused-action.tsx
- src/components/smart/office-lookup.tsx
- src/components/smart/reviewed-eligibility.tsx
- src/components/smart/search.tsx
- src/lib/smart/catalogue-cache.ts
- src/lib/smart/content.ts
- src/lib/smart/core-cache.json
- src/lib/smart/identity-content.ts
- src/lib/smart/registry.ts
- tests/assistance.test.tsx
- tests/citizen-journey.test.tsx
- tests/core-six.test.tsx
- tests/fixtures/reviewed-ui-insertions.json
- tests/focused-repair.test.tsx
- tests/information-first.test.tsx
- tests/submitted-baseline.test.mjs
