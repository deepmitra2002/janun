# Janun office finder release

Date: 12 December 2026, Asia/Dhaka. Baseline: live v26, source `20dc44954e0c1866d43c88fccacd06612d097970`.

## Status

PARTIAL. The shared finder, typed administrative hierarchy, source-linked resolver, persistent versioned storage, protected review desk and bounded source-import tooling are implemented. Nationwide responsibility, current schedules, all metropolitan/local units and TCB dealer coverage are not complete. This is not a certification of personal eligibility or government approval.

## What changed

- `/local-help` and all six core services use the same OfficeFinder and resolver. Service entries preselect their service; the global entry asks for it.
- Division precedes district, then typed thana/upazila. Changing a parent cancels requests and removes descendants and old results. The server independently validates hierarchy and rejects duplicate/unknown query fields and personal identifiers.
- Current address, permanent address, prior voter area, original birth registrar and enrolment area remain distinct. Police thanas are not treated as upazilas or election thanas. Nearest-office guessing is not used.
- Verified area associations, referral contacts, missing context, unknown coverage and explicitly sourced programme unavailability have different results. Absence of data never means a citizen is ineligible or a programme is unavailable.
- Full address, locality-only address, building coordinates and named Maps listings are different fields. Google directions has no user origin or GPS. Third-party business hours were not imported as government hours.
- Schedule logic supports Dhaka time, daily intervals, closures, counters and dated exceptions. No real schedule was verified, so current results show unknown hours rather than a fabricated opening state.
- TCB card help, dealer assignment and distribution events are separate. No real dealer or distribution record was published.
- Saving an area requires an explicit opt-in, is scoped to service/address basis and can be cleared without touching other saved work. Restoring asks the citizen to reconfirm district and area.
- Legacy office-visit question download and print tools remain at `/local-help/visit` and behind the secondary link. Homepage artwork, normal web layout, v26 mobile demo, PDF evidence and existing routes remain.
- `/admin/offices` uses the existing owner identity gate. A draft never changes public results. Publishing/rollback requires explicit source review, a review note and an expected revision. Conflicting revisions fail rather than overwrite a newer decision.

## Data coverage and denominators

| Field | Imported | Limit |
| --- | ---: | --- |
| Divisions | 8 of 8 | Names and district parentage checked in retained national district directory |
| Districts | 64 of 64 | Existing IDs retained; no invented BBS codes |
| Upazila website entries | 502 | Existing dated website snapshot retained; not a certified boundary dataset |
| Police-thana entries | 9 | Only individually read Dhaka entries; national denominator unverified |
| Office identities | 12 | Identity is not nationwide service responsibility |
| Full source address texts | 10 | Exact building pins are not established |
| Locality-only addresses | 1 | Passport Agargaon locality, not a full street address |
| Unknown addresses | 1 | Savar social-services office |
| Source-verified area-office associations | 1 | Savar election office, existing registration-area basis only |
| Referral entries | 11 | 9 election, 1 passport and 1 Family referral; no entitlement implied |
| Identified Maps listings | 1 | Savar election office Place ID; exact building coordinates not independently verified |
| Verified building pins | 0 | Not silently inferred from names |
| Verified office/counter schedules | 0 | All 12 offices show unknown hours/closures |
| Active verified TCB dealers / distributions | 0 / 0 | Official fallback remains |

All six office entries are functional but PARTIAL. `/api/offices/coverage` reads current persisted version when available; `storage` identifies persistent D1 versus the bundled fallback. `/office-finder-coverage.json` is the release snapshot.

## Six service office entries

| Service | Working route | Real data status |
| --- | --- | --- |
| Passport | `/search?service=passport-enrolment&action=office` | Agargaon referral only; official onboarding selector retained; no jurisdiction mapping |
| NID | `/search?service=nid-service-portal&action=office` | One Savar registration-area association; regional contacts are referrals |
| Birth registration | `/search?service=birth-death-national-registration&action=office` | Original registrar distinction and official fallback; no registrar assignment imported |
| Family Card | `/search?service=family-card&action=office` | Savar social-services referral; programme responsibility/enrolment not established |
| Farmers Card | `/search?service=krishok-card&action=office` | Programme guide fallback; no production-area office assignment imported |
| TCB | `/search?service=tcb-smart-family-card&action=office` or `action=dealer` | Separate card help/dealer modes; no current assignment or sale event imported |

The 24 primary action records, source/document counts and review gaps are enumerated in `/core-six-coverage.json`. They remain PARTIAL, and the previous eligibility policy publication gate is unchanged. The six office entries supplement those 24 actions. No reviewed eligibility policy was fabricated to satisfy a checklist.

## Source inventory and reproducibility

`backend/data/office-sources/` retains extracted source responses and bounded listing metadata. These are labelled web-extracted responses, not claimed as raw HTTP responses. `src/lib/offices/dataset.json` stores per-source SHA-256, retrieval date, content/effective dates when supplied, locators, field evidence and review state. Unknown dates stay null.

- National district directory: `https://bangladesh.gov.bd/views/district-list/`, checked 12 December 2026. All 64 names/division parents asserted against the retained response.
- National upazila website snapshot: `https://bangladesh.gov.bd/views/upazila-list/`, retained original 10 December snapshot; not claimed as a new full read of all 502 rows.
- Election Commission office directory and field-office roles: `https://ecs.gov.bd/office-addresses` and `https://ecs.gov.bd/page/ecs-field-offices`. Ten directory office rows read. Regional contact is not an assertion of every district's election-region membership. Older telephone data was not promoted as current.
- Dhaka police directory: `https://dmp.gov.bd/find-your-local-police/`. Nine individually seen thana entries only. Further excerpts were unavailable; remaining names were not invented.
- Agargaon office contact page: `https://passport.dhakadiv.gov.bd/pages/static-pages/6995cbbf35ce18e1c07a6ee1`. Locality identity only. Conflicting 12-versus-13 thana notices and address exceptions remain disputed, so no passport assignment was published.
- Savar social-services officer directory: `https://dss.savar.dhaka.gov.bd/pages/officers`. Office landline only, no personal staff mobile. Source lists the office, not proof it administers Family Card enrolment.
- Savar election-office Maps listing: named listing Place ID `ChIJiU5ZG7brVTcRa0jGiSnKZ3U`, cross-checked with official office name/locality. No reviews, ratings, precise citizen location or third-party opening hours retained.

Direct executor HTTP retrieval of ECS returned HTTP 403. Readable web-source responses were retained instead; no access restriction was bypassed. Some passport pages could not be read fully. These limitations are part of the source gap, not successful HTTP checks.

`python scripts/prepare-office-dataset.py` reproduces the checked release dataset. `python scripts/fetch-office-sources.py --output <new-directory>` is a manual, fixed-allowlist, bounded snapshot tool, not an automatic live verification service. Its output is draft material for review. No arbitrary URL input, cron or notice-monitoring schedule was added.

## Storage and rollback

Additive schema-only migration: `drizzle/0010_square_senator_kelly.sql`. Existing migrations and records are unchanged. Office bootstrap runs through the existing public data loader, outside migrations. Fixed source data is idempotently loaded; the completion marker prevents repeated work. `INSERT OR IGNORE` and the current-version pointer preserve newer owner decisions.

Versioned tables: office_versions, office_state, office_sources, geo_units, geo_relationships, office_entities, office_assignments, office_field_evidence, office_supplement and office_review_events. Published reads validate data; a storage failure displays a dated bundled fallback rather than claiming persistence. Draft, publish and rollback are owner-only, source-reviewed and audited. Source rollback is a version-pointer change. A previous Site source version can separately restore code; no destructive database rollback is needed.

## Verification

- Complete Node regression suite: 14 checks.
- Complete Vitest suite: 810 checks in 39 files passed. TypeScript passed. Synthetic office fixtures are confined to tests. Production build passed. Live persistence is checked separately at publication.
- Real SQLite tests apply the new migration, bootstrap twice, check foreign keys and real data counts, exercise anonymous GETs, draft/publish/CAS/rollback and preserve a newer owner version.
- Pure resolver tests cover hierarchical validation, area-basis mismatch, referral versus assignment, source expiry/disputes, multiple matches, narrower-unit context, Dhaka schedule intervals/exceptions and Maps URL construction.
- UI tests cover division-first selection, descendant reset, a stale response arriving after parent change, opt-in area saving and clearing without touching unrelated work.
- Browser preview: NID, existing registration area, Dhaka → Dhaka → Savar returned the real election office and its named Maps listing; unknown hours/contact were displayed. Changing division cleared the result. The preserved 390px mobile frame rendered the Family Card referral in English and Bangla with document scroll width equal to client width (373 CSS px after the scrollbar). Desktop viewport was 1363px; an exact 1440px viewport and physical devices were not available in this browser surface.

## Owner test story

Open `/local-help`, select NID, existing registration area, Dhaka division, Dhaka district, Savar upazila and Find office. Expect the source-listed Savar election office with Maps directions, but unknown current hours/contact. Change division and verify the old result disappears. Repeat with Family Card: the social-services office is a referral, not a certified programme assignment. Repeat with TCB dealer mode: an honest unverified result and official route, not a guessed dealer. Open Sources and verification dates for the evidence.

## What still prevents COMPLETE

Obtain and independently review current lawful national office responsibility datasets; complete metropolitan/election-thana and registrar/union/ward hierarchy; reconcile passport address rules and conflicting notices; obtain current Family/Farmers local rollout, TCB dealer assignments and distribution notices; establish building pins from reliable evidence; obtain official office/counter schedules, public holidays and exceptions. Independently validate each service's policy/document rules and physical office availability. There is no basis to label these missing data as complete, infer approval or guarantee the next visit succeeds.
