<div align="center">
<img src="../../public/ui/logos/janun-mark.png" width="84" alt="Janun open book logo">

# জানুন · Janun

**Your AI Guide to Every Government Service**

<img src="../../docs/badges/finalist.svg" alt="AIBC 2026 Finalist">
<img src="../../docs/badges/domain.svg" alt="CivicSphere">
<img src="../../docs/badges/challenge.svg" alt="Citizen First">

[**Open Janun**](https://janun-reality-check.dncorleone1211.chatgpt.site/) · [Five-minute demo](../../docs/DEMO_GUIDE.md) · [Screenshots](../../docs/SCREENSHOTS.md) · [Data sheet](../../docs/DATA_SHEET.md) · [GitHub](https://github.com/deepmitra2002/janun)

**26 December 2026** · Daffodil International University, Ashulia Campus, Dhaka
</div>

## Before you make the trip

A passport applicant can look up a fee and still wonder how much to budget for travel, copies and a second visit. Janun helps people in Bangladesh find the right service, check its conditions and leave home with a document list.

Type **নামজারি**, **namjari** or **mutation**. Open a guide, check the source and mark any missing documents. For selected services, **আসল খরচ · Reality Check** puts published requirements beside what people report spending in the same area.

> Janun is an independent guide. Confirm current rules with the responsible agency. Janun cannot guarantee eligibility, submit applications or take payments.

[![Desktop Demo Guide with Bangla mobile home and Under the Hood panel](../../docs/screenshots/desktop.webp)](../../docs/SCREENSHOTS.md)

| Find a service | Compare costs | Prepare a visit |
|:---:|:---:|:---:|
| ![Core Six service and card shortcuts](../../docs/screenshots/core.webp) | ![Passport example for Savar marked as demo](../../docs/screenshots/reality.webp) | ![Readiness checklist for a passport application](../../docs/screenshots/readiness.webp) |

[View all 13 screens](../../docs/SCREENSHOTS.md) including the report form, Ask, Verify, card guides, printable QR card, DIU Admission and source evidence.

## What you can do

| Tool | Try it |
|---|---|
| Search and service guides | Search in Bangla, English or Banglish. Check fees, timing, eligibility, documents, steps, office guidance and dated links where available. |
| [Core Six](https://janun-reality-check.dncorleone1211.chatgpt.site/services?collection=core-six) | Explore passport, birth registration, NID, Family Card, Krishok Card and TCB. |
| Ask and Verify | Ask `passport fee koto`. Compare a specific claim with the applicable fee tier and its source. |
| Readiness | Answer Yes, No or Unsure. Review missing and unresolved requirements before travelling. |
| Reality Check and Janun Card | Compare a service and area, preview the report form, then print a summary with a QR link. |
| Cards and local help | Compare programme rules and check whether a pilot covers your location. |
| Sources, proof and notices | Follow publisher links, inspect indexed PDF pages and check dates on notices. |
| DIU Admission | Open Education → Admission. The first guide covers a private university. Follow DIU links for current fees and intake deadlines. Last checked 13 December 2026. |
| Display and accessibility | Switch between Bangla and English, adjust text size, use light or dark mode and enable data saver. |
| Demo Guide and Under the Hood | Run scenarios in the phone frame and inspect the evidence and counts beside it. |

## What does a trip actually cost?

Imagine Rahim planning a passport visit in Savar. He wants to know both the official charge and how much money he should carry. The official fee depends on the passport option. A visitor's total can also include travel, paperwork and assistance. A difference alone cannot establish overcharging.

In [Reality Check](https://janun-reality-check.dncorleone1211.chatgpt.site/experience?service=passport&area=savar), compare the published fee, time and documents with available local reports. The short anonymous form is designed for about 30 seconds. This is a design target. It asks for the outcome, spending, elapsed days and documents requested. Leave names, numbers and identity details out.

Reviewers decide which reports may count. **Five visible, non-demo reports** are required for medians. Janun checks the last 90 days first, then all available history when needed. The **175 fictional experiences** illustrate the interface and never contribute to real statistics. [Read the method and safeguards](../../docs/REALITY_CHECK.md).

## Five minutes with Janun

1. **0:00–1:00** Open Demo Guide and search `jonmo nibondhon songsodhon`. Check the birth correction result.
2. **1:00–2:00** Run the passport question and Verify. Compare the amount with the linked fee schedule.
3. **2:00–3:00** Open Readiness. Mark one answer Unsure and inspect the remaining work.
4. **3:00–4:00** Choose Passport in Savar. Inspect the fictional label, report form and Janun Card without submitting a report.
5. **4:00–5:00** Open the evidence viewer and DIU Admission. Check the publisher, date and private university label.

[Detailed walkthrough and expected results](../../docs/DEMO_GUIDE.md)

## How Janun works

```mermaid
flowchart TD
  A["Citizen"] --> B["Bangla or English interface"]
  B --> C["Worker routes"]
  C --> D["Bundled guides and evidence"]
  C --> E["D1 reviews and reports"]
  C --> F["Optional model provider"]
  B --> G["Official publisher links"]
```

[Architecture, API and deployment](../../docs/ARCHITECTURE.md) · [Report lifecycle](../../docs/REALITY_CHECK.md)

**Ask** normalizes queries and selects evidence from catalogue records. When configured, the server can request a structured answer from OpenAI or Gemini. It checks the returned citation IDs against the selected evidence. **Verify** compares claims with service information. A valid citation ID cannot establish that every sentence is accurate. Review the publisher's wording, date and scope. Tests use fixtures and simulated provider responses. Live provider performance has not been measured here.

| v33 snapshot | Count |
|---|---:|
| Directory entries across 13 categories | 270 |
| Readiness choices | 244 |
| Source pages | 700 |
| Government / other pages | 441 / 259 |
| PDF links / locally indexed PDFs | 65 / 24 |
| Fictional experiences across 18 service-area combinations | 175 |
| Real reports and citizen outcomes | Not measured |

[Reproduce the counts](../../docs/DATA_SHEET.md) and see why the raw catalogue contains 271 records.

## Run locally

Use Node.js **22.13+**, npm and a Bash-compatible shell. No model credential is required for catalogue browsing. From a clean checkout, run the following once for a fresh local database.

```bash
npm ci
npm run build
cat drizzle/*.sql > .wrangler-init.sql
npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file .wrangler-init.sql
rm .wrangler-init.sql
npm start
```

Open the local URL printed by Wrangler, normally `http://127.0.0.1:8787`. On later starts reuse the local database. Apply only new migrations in order. For development use `npm run dev` after setup. Check the binding and persistence path if the development server uses a separate database.

```bash
npm run lint
npm run typecheck
npm test
node --import tsx scripts/catalogue-counts.mjs
```

[.env.example](../../.env.example) lists optional settings. Configure model credentials and the reviewer allowlist only in the server environment. Never put them in public variables. See the [deployment notes](../../docs/ARCHITECTURE.md#deployment) before hosting.

| Layer | Technology and location |
|---|---|
| Interface | React 19, Next.js 16 App Router conventions, TypeScript and Tailwind CSS 4 in [src/app](../../src/app) and [src/components](../../src/components) |
| Runtime | Vite 8, vinext, Cloudflare Workers and Wrangler in [vite.config.ts](../../vite.config.ts) and [worker](../../worker) |
| Data | D1 SQLite, Drizzle, [db](../../db), [drizzle](../../drizzle) and [src/server](../../src/server) |
| Evidence and tools | [public](../../public), [src/lib](../../src/lib), PDF.js, Tesseract.js and qrcode.react |
| Quality | Node test runner, Vitest, Testing Library and ESLint in [tests](../../tests) and [scripts](../../scripts) |
| Earlier backend | [backend](../../backend) retains FastAPI source and catalogue inputs. The Worker uses the data files. The Python server is separate. |

## Limits and next steps

Expand verified office and dealer coverage, review ageing sources and collect consented reports across more areas. A pilot listing cannot establish nationwide availability. Small samples and volunteered reports may differ from the experience of other applicants. Never put personal documents or contact details in issues or reports.

## Competition and team

**International AI Builder Congress (AIBC) 2026 finalist** · CivicSphere · Citizen First  
**The Fantastic Five** · “#1 or Nothing”  
Final on 26 December 2026 at Daffodil International University, Ashulia Campus, Dhaka.

| Member | Roles | Participation |
|---|---|---|
| Sachin Sarker | Team Lead, AI/ML Engineer, Full-Stack Developer | In person |
| An Nafiew Islam | Domain Expert, Product/UX Designer | In person |
| Md. Marzan Sami | Product/UX Designer, Domain Expert | In person |
| Tammam Ibn Aman | Full-Stack Developer, AI/ML Engineer | In person |
| Deep Mitra | Full-Stack Developer, AI/ML Engineer | In person |
| Samin Sadman Matin | Domain Expert, Full-Stack Developer | Online · NRB |

**Mentor** · Amanur Rahman Khan, Lead Product Manager, Riseup Labs.

## Support and acknowledgements

[Contribute a correction](../../CONTRIBUTING.md) · [Report a security concern](../../SECURITY.md) · [Release notes](../../CHANGELOG.md)

Thanks to the public agencies, universities and programme administrators who publish the source material. Their inclusion does not imply endorsement. Source documents and third-party software retain their respective rights.

**License to be confirmed by team.**
