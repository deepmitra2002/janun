# Janun citizen journey audit — 9 December 2026

Baseline: published Site v15, source commit `0020c13213d17cd0e7ed58de3ee8f45850c217fe`. Scope: the existing public ChatGPT Site; the earlier Render host is separate. The approved homepage hero, artwork, original catalogue JSON, archived PDF bytes and original Python backend remain preserved. This is a simulated expert walkthrough, not research with actual citizens or a measured usability study.

## Observed journeys before edits

| Simulated user / goal | Actions actually attempted | Observed result | Would the next step be clear? |
|---|---|---|---|
| Bangla-speaking citizen finds TCB | Services → search `টিসিবি` | Zero records although a TCB guide exists | No; generic reset gives no alternate card destination |
| Farmer prepares for a card | Home → `krishok card ki lagbe` → answer → guide button → directory → search again → farmer guide | Source-backed response and clear AI fallback; long programme overview rather than requested checklist; `Guide: /cards/krishok-card` is plain text; guide button opens generic directory | Requires extra searching |
| Returning user resumes preparation | Farmer guide → first checklist item → download → reload → workspace | PDF page renders, download works, 1/3 checks survives reload; workspace does not show that saved card preparation | No central way back to the saved card |
| TCB beneficiary compares Family Card | Card comparison → Family Card → existing-benefits section | Programmes and interaction caution are distinguished; no invented Apply button or entitlement decision | Office questions are visible |
| Elderly mobile reader | Family Card → app's 390px mobile view | Loaded content fits: body and content width both 375px; readable cards and wrapping buttons, no horizontal overflow observed | Works in this viewport; no claim of testing with an elderly participant |
| First-time passport applicant | `/prepare` → first passport → identity yes → government employment no | Questions branch and relevant tasks appear with source references; uncertainty is labelled | Selected-field pilot is clear; complete official requirements remain authority-controlled |
| Family helper compares documents | Passport document link → fictional example | Name mismatch flagged; birth and parent fields match; no real personal document supplied | Result distinguishes text consistency from authenticity |

One footer navigation click did not advance; a single normal retry worked. It was recorded as an observation, not presented as a reproduced application defect.

## Priorities implemented

| Category | Problem and evidence | Affected user | Impact | Effort | Fix |
|---|---|---|---|---|---|
| Broken discovery | `টিসিবি` gives zero results | Bangla / Banglish searchers | High | Small | Explicit known aliases shared by directory, card hub and answer retrieval; existing names preserved |
| Usability | Card document question produces a long generic answer and generic next-step links | First-time citizen / farmer | High | Medium | Intent-specific bilingual card answer; sourced service links open its real guide and preparation destination |
| Missing continuation + data integration defect | Saved card task missing from workspace; workspace fetches static `demo-data.json` excluding new card records | Returning user / family helper | High | Medium | Read-only saved-preparation overview on home/workspace; resume existing card/passport/case stores; planner loads paginated public backend catalogue and retries errors |

No government rules, eligibility outcomes, fee values, rollout claims or original source review decisions were changed. No new provider, agent framework or government API was introduced.

## Design and data constraints

- No actual NID, bank account, personal document or PIN is collected by the new features.
- Resume cards expose only guide name and counts / saved-answer counts, not the answer values. Shared-device visibility is disclosed.
- Existing stores remain separate: resuming a card reopens its original checklist; this does not merge different plans or claim all completion tokens are current.
- Older card-guide releases are labelled for renewed review instead of counting old checks as completed. Duplicate checked IDs cannot inflate progress.
- The service planner retains its existing plan and tasks. API errors do not silently substitute an old static catalogue.
- The baseline fingerprint test still checks the original source after reversing only the explicitly recorded guide-link and empty-state insertions. The original baseline manifest is unchanged.
- Stories on `/updates` are fictional examples; the evidence table above records actual test actions.

## Reproduce the improvements

1. `/services`: search `টিসিবি`, `টি সি বি কার্ড`, `কৃষিকার্ড`, `krishokcard`, `familycard`. Open the actual matching guide. Try an unknown term and use a suggested destination or reset.
2. Home or `/ask`: ask `krishok card ki lagbe`, `TCB card documents`, or `ফ্যামিলি কার্ডের খরচ`. Confirm the answer matches the question and the service-specific guide / preparation buttons work. Live model generation still depends on server configuration; retrieval fallback remains explicit.
3. `/cards/krishok-card#preparation`: check a preparation item, reload, then open `/workspace#saved-preparations` or home. Continue the saved checklist. Answer a passport preparation question at `/prepare` and confirm it also appears. Existing stores should be reused without re-entering answers.
4. `/workspace`: search for a newly added card to verify the current backend catalogue is used. Anonymous access should work.

## Verification scope

Automated tests cover the real SQLite-backed public API, known aliases and unknown queries, specific answer links, unsafe destinations, both card-answer languages, persistence / restoration, old release handling, malformed storage, unavailable browser storage, live-catalogue loading and API failure / retry. The prior baseline / PDF fingerprint checks remain in the suite.

Browser evidence before publication covered the real v15 flows above. Updated preview and published-site results are recorded in the completion report. Error and blocked-storage paths are tested through controlled mocks; no actual production outage is induced. Mobile checks use the app's narrow viewport, not a physical phone or a complete assistive-technology audit. Real AI generation and real government beneficiary lookups are not claimed as tested.

## Future validation, not implemented

Test comprehension and task completion with consenting citizens, including older adults and users on slow mobile networks. Do not infer success rates or time savings from this expert walkthrough.

Verified before packaging: all 12 Node checks and 141 Vitest checks passed (153 total). TypeScript checking passed. After the final defensive link validation change, the 27 relevant search / journey / backend / generation tests passed again. In the updated local preview, `টিসিবি` filtered the hub to the TCB guide; a newly checked TCB item appeared in the saved overview alongside already existing card, passport and combined-plan data. The existing service plan was retained. Public live-backend and deployed end-to-end checks remain part of the publication verification described in the completion response.

Published-site verification found that an ordinary TCB document answer also suggested Family Card because the guides share a policy source. The final correction restricts a named-card answer to that card's destination, while explicit comparison questions can retain related guides. A regression test also distinguishes the full name ‘TCB Smart Family Card’ from a comparison request.
