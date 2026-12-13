# Janun v33 data sheet

Snapshot reviewed on 14 December 2026. Counts describe coverage. They do not establish accuracy, adoption or impact.

| Measure | Count | Interpretation |
|---|---:|---|
| Baseline guide records | 271 | Entries in the supplied public/demo-data.json before filtering |
| Categories represented | 13 | Distinct baseline category keys |
| Public guides | 270 | 271 baseline entries plus three card guides and DIU, less five excluded slugs, before any database overrides |
| Preparation guides | 244 | Displayed scope in the supplied Home view. Reference-only entries can be excluded. |
| Source links | 700 | Hosted [source summary](https://janun-reality-check.dncorleone1211.chatgpt.site/api/source-library?summary=1) |
| Government-classified links | 441 | Source classification, independent of review status |
| Other links | 259 | Total less government-classified links |
| PDF links | 65 | Overlaps the two link classes |
| Demo service variants × areas | 6 × 3 | 18 combinations |
| Fictional stories | 175 | Count the records arrays in src/lib/personas.json |
| Simulated moderation entries | 42 | Count the moderation arrays separately |
| Real reports and impact | Unmeasured here | No impact estimate follows from the examples |

## How to audit a change

1. Group baseline services by category. Reconcile slugs against card guides, DIU, stored overrides and the citizen visibility filter.
2. Apply the actionable-service filter to the public catalogue for readiness. Compare the result with the home screen.
3. Query the source summary. Count PDFs separately because a government link can also be a PDF.
4. Check the publication date, scope, review status and last-checked date for each changed claim. Treat missing details as unknown. The supplied DIU guide records 13 December 2026 as its check date.

The data can change after review. Office and dealer coverage is incomplete. A checked link cannot guarantee that a rule still applies to a particular applicant.

[Back to overview](../README.md)
