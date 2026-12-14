# v33 data sheet

Snapshot from the supplied build on 14 December 2026. Run `node --import tsx scripts/catalogue-counts.mjs` after `npm ci`. The [script](../scripts/catalogue-counts.mjs) reads bundled files and applies the app's own filtering and source grouping. A deployed database can override this snapshot.

| Measure | Result | Interpretation |
|---|---:|---|
| Baseline services | 271 | [Bundled catalogue](../public/demo-data.json) before additions |
| Combined records | 275 | Baseline plus three card guides and one DIU entry |
| Directory | 270 | Five internal or duplicate routes excluded by [visibility rules](../src/lib/citizen-list.ts) |
| Categories | 13 | Directory groups, including education and welfare |
| Readiness index | 244 | Actionable entries after filtering reference-only material. Question depth varies. |
| Source pages | 700 | 441 government and 259 other pages using the app classifier |
| PDF links | 65 | Subset of source pages whose URLs match the PDF filter |
| Indexed archives | 24 | Local PDF files with fingerprints and page indexes in the [manifest](../src/lib/proof-manifest.json) |
| Report keys | 29 | Accepted by the route across the baseline. The standalone picker highlights five service families. |
| Areas | 3 | Savar, Dhaka City and Other |
| Fictional examples | 175 | Six variants across 18 service-area combinations |
| Real reports, completion rate, time saved, AI accuracy | Unmeasured | No production database or field evaluation used |

## Cross-checks

The fresh local Worker returned 700 pages, 441 government pages and 65 PDF links at `/api/source-library?summary=1`. The category counts summed to 270 and the service index contained 244 items. The PDF test checks indexed files against SHA-256 hashes. This proves file consistency only.

The six fictional variants cover birth record corrections with and without date-of-birth changes, passport, NID correction, mutation and old age allowance. Their distribution illustrates different outcomes. It cannot estimate a national or local average.

## Review policy

Check the publisher, last checked date and applicable conditions on each guide. Published D1 versions must remain within their review period to override bundled claims. A source classification is separate from a verification decision. Check deadlines and fees directly with the publisher, especially for intake-specific notices. [DIU](../src/lib/diu.ts) is a private university guide checked on 13 December 2026. Historical admissions notices may refer to closed intakes.
