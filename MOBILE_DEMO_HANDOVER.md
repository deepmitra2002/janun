# Mobile-view demo layer

Scope: the existing Mobile view option only. Normal desktop and tablet rendering retains its original layout. The new mobile demo is loaded on demand. No dependency, model, policy, record, office assignment, notice refresh or publishing workflow is added.

## Audit and picks

| User-facing capability | Priority / selection | Reason |
|---|---|---|
| Multilingual service search and canonical task routing | High, story 1 | Fast route to a concrete citizen task |
| Source-linked document lists and readiness | High, stories 1 and 2 | Immediate preparation value |
| Age-specific child passport preparation | High, story 4 | Meaningful newborn edge case |
| Separate application, correction and lost-document routes | High, story 5 | Recovery beyond generic guidance |
| Distinct Family, Krishok and TCB guides | High, story 3; More | Avoid conflating programmes |
| Reviewed-rule coverage gate | High, story 6 | No unsupported personal approval |
| Executable deterministic evaluations | High, story 7 | Inspect real logic independently |
| PDF library, page evidence and source comparison | High, More | Deeper evidence inspection |
| Checklist saving, downloads and My work | High, existing tools | Continue preparation |
| Combined plans and task dependencies | Medium, existing tools | Coordinate multiple goals |
| Office referrals and dealer coverage gaps | High, More | Distinguish contacts from certified assignments |
| Fact-check, document comparison and recovery tools | Medium, existing tools | Specific supporting tasks |
| Notice watch and protected review | Medium, listed only | Avoid refreshing or editorial writes in a demo |
| Docs, roadmap, updates and status | Medium, inspector / existing tools | Explain architecture and actual limitations |
| Voice, languages, themes, offline and accessibility preferences | High, retained | Existing citizen controls |
| Protected source, rule and administrative editing | Retained, not run | Public demo must not publish policy |

## Implementation

The two panels surround the functioning 390 CSS-pixel phone on large screens. Each side and phone scroll independently. Below 900 CSS pixels the app fills the width and the two panel buttons open full-screen sheets. Closing, Escape, keyboard containment and returning focus are implemented. Sheets are intentional modal views and disappear before a Run opens the app. The app's own navigation stays inside the iframe.

Story routes, source records and expected content counts use the existing registry, recognition, action selection, cachedService and contentFor functions. Newborn preset is fictional 0 years, 2 months. Badges label dated dry runs as Demo data. The inspector compares that count against the actual rendered document list and warns about disagreement. It does not certify government policy accuracy. The eligibility badge waits for the actual rendered policy guard. Live errors remain visible. Changing the scenario reloads the app frame.

Evaluation uses runEvaluation from the existing project. It is a synthetic deterministic regression set with explicit fixture setup, not ML accuracy or a population study. Human impact, confidence intervals, load capacity and latency distribution remain Not yet measured. System requests only GET /api/backend-status and reports one measured browser request, with no uptime guarantee. No source refresh is triggered by the new panel.

Reset clears only janun-demo: keys from browser local/session storage, current scenario, frame, inspector results and transient answers. Core preparation checklists and search handoff use that prefix inside demo mode. The homepage saved-work summary reads the demo prefix, avoiding display of normal saved plans. Other existing tools are working screens, not all converted into isolated demo workspaces. Normal preferences and saved work are preserved. No credentials, NID numbers, PINs, OTPs or private uploads are required by the story.

Normal source records and bundled files remain in the same repository. No server database migration is required.

## Verification observed in this iteration

- TypeScript typecheck passed. All 14 Node tests and 791 Vitest tests across 35 files passed before the final source-label display adjustment; final unchanged-contract checks are repeated in the publishing workflow.
- Browser: desktop Mobile view opened the three-column layout, normal view remained without panels, Bangla/English switched both app and demo panels. The document dry run matched 10 rendered Bangla passport items and 6 newborn items. The actual executable evaluation returned 21/21 in this browser session.
- Exact-width browser harness, temporary and removed before packaging: 390-pixel demo width and scroll width were both 390; the full-width app frame was 390. A full-screen guide sheet opened at width 390 and height 844 with scroll width 375, then closed. The inspector sheet also opened and closed. At 1440, demo width and scroll width were both 1440; the phone was 390 wide at x=525, exactly centered. Left/right panel client and scroll widths were both 458. These are CSS-pixel layout observations from this session, not device hardware performance results.
- Local live API requests failed, while dated source-linked fallback guidance remained usable with visible errors. Full production API behavior is checked after publication where available. No claim of complete government policy review is made.
- Other existing tools remain real routes and retain their original storage behaviors. The curated core story uses isolated demo preparation keys; the demo does not promise that all legacy tools are isolated sandboxes.

Post-publication smoke checks: the live Mobile view loaded, Passport matched the 10-item dry run, the Family Card policy guard reported no reviewed published rules, live status returned ready/persistent-d1 with 274 catalogue records and generation not configured, and reset restored the start screen. A follow-up regression check covers a late health response arriving after Reset; reset now aborts and ignores that response.
