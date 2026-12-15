[▶ Watch the latest Janun demo video](https://www.youtube.com/watch?v=UoaUivSzqlg)

<div align="center">
  <img src="docs/brand/janun.png" width="108" alt="Janun’s green open book with red page tips">

# জানুন · Janun

**A Bangla-first guide to 270 services across 13 categories**

সরকারি সেবার ফি, সময় আর কাগজপত্র জেনে নিন ঘরে বসেই।

<a href="https://github.com/deepmitra2002/janun/actions/workflows/ci.yml"><img src="https://github.com/deepmitra2002/janun/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI on main"></a>
<img src="docs/badges/finalist.svg" alt="AIBC 2026 Finalist">
<img src="docs/badges/domain.svg" alt="Domain — CivicSphere">
<img src="docs/badges/challenge.svg" alt="Challenge — Citizen First">

[**Open Janun**](https://janun-citizen.janun.workers.dev/) · [Five-minute demo](docs/DEMO_GUIDE.md) · [Screenshots](#inside-janun) · [Local setup](#run-locally) · [Documentation](#documentation)

</div>

Janun helps people in Bangladesh **plan a visit to a public office**. Search in Bangla, English or Banglish, check the published fee and take a list of the documents you still need.

জানুন দিয়ে বাংলা, ইংরেজি বা বাংলিশে সেবা খুঁজুন। অফিসে যাওয়ার আগে সরকারি উৎস থেকে ফি ও প্রয়োজনীয় কাগজপত্র মিলিয়ে নিন। আসল খরচে এলাকার মানুষের দেওয়া তথ্য আর কাল্পনিক উদাহরণ আলাদা করে দেখানো হয়।

### Desktop tour · Demo Guide

Choose a service on the left, try it in the phone preview and open **Under the Hood** to inspect the evidence behind the answer.

[![Janun desktop with Core Six shortcuts, the mobile search screen and the Under the Hood panel](docs/screenshots/demo-guide-en.webp)](docs/screenshots/demo-guide-en.webp)

## What should I bring, and how much will it cost?

Rahim is applying for a passport in Savar. A friend tells him one price. The published schedule lists several. Neither tells him what to budget for travel and photocopies.

With Janun he can match the fee to his passport and delivery option, open the publisher’s schedule, then use **Reality Check** to see what local visitors report spending. If he is unsure about a document, **My preparation** keeps that question on his checklist.

> Janun is an independent guide. The responsible authority sets the rules, accepts payments and decides applications. Always check the linked source before travelling.

## Inside Janun

### Find a service and check an answer

| Home · খুঁজুন | Ask · জিজ্ঞেস করুন | Verify · যাচাই করুন |
|:---:|:---:|:---:|
| [![Bangla search box and service categories on the mobile home screen](docs/screenshots/home.webp)](docs/screenshots/home.webp) | [![Banglish question about passport fees with a Bangla answer and a source link](docs/screenshots/ask.webp)](docs/screenshots/ask.webp) | [![Bangla comparison of a sample passport fee claim with service information](docs/screenshots/verify.webp)](docs/screenshots/verify.webp) |
| Search by everyday wording or browse a category. | Ask about a fee and open the supporting reference. | Compare a claim with the conditions that apply to it. |

### Plan the visit

| My preparation | Reality Check · আসল খরচ | Proof · প্রমাণ |
|:---:|:---:|:---:|
| [![English checklist for a new e-passport with saved and planning tabs](docs/screenshots/readiness-en.webp)](docs/screenshots/readiness-en.webp) | [![Savar passport comparison separating zero real reports in the local build from 12 fictional examples](docs/screenshots/passport-savar-en.webp)](docs/screenshots/passport-savar-en.webp) | [![Bangla evidence search with a Ministry of Land document in the results](docs/screenshots/proof.webp)](docs/screenshots/proof.webp) |
| Mark what you have and see what still needs attention. | Check the sample size and distinguish official charges from total spending. | Find a document and inspect the relevant page. |

[Browse the full gallery](docs/SCREENSHOTS.md) for Core Six, the report form, Janun Card, card programmes, DIU Admission and Sources.

## Try a passport journey

1. Open [Janun](https://janun-citizen.janun.workers.dev/). Select **Passport** in [Core Six](https://janun-citizen.janun.workers.dev/services?collection=core-six) or search for `পাসপোর্ট`.
2. In **Ask**, type `passport korte koto taka lagbe?` Check the page count, validity and delivery option before using an amount.
3. In **Verify**, compare the claim with the fee schedule. Follow the source link to check its date and scope.
4. Open **My preparation → Checklist**. Answer **Yes**, **No** or **Unsure**. Review anything missing before you travel.
5. Open [Reality Check for Savar](https://janun-citizen.janun.workers.dev/experience?service=passport&area=savar). Check the real count, then open **Janun Card** to print or share the guide by QR.

For a second example, search `namjari` or `নামজারি` to find land mutation guidance. The [judging walkthrough](docs/DEMO_GUIDE.md) includes expected results and a report preview that requires no submission.

## Features

| Feature | What it does | User benefit |
|---|---|---|
| Search and Core Six | Finds services across three writing styles and groups passport, birth registration, NID, Family Card, Krishok Card and TCB. | Start with a familiar name instead of an agency name. |
| Service guides | Assemble steps, fees, timing, eligibility, documents and office guidance where available. | Plan the next visit in one place. |
| Ask and Verify | Answer questions and compare claims with service records. | Check the details behind advice from others. |
| My preparation | Tracks conditional requirements, missing items and uncertain answers. | Return to an unfinished checklist. |
| Reality Check and Janun Card | Separate spending reports from official terms and offer a printable QR summary. | Budget for the trip and carry the guide offline on paper. |
| Cards and local help | Compare programme rules, pilot areas and available contacts. | Check local coverage before making a trip. |
| Sources, Proof and Notices | Link to publishers, indexed PDF pages and dated announcements. | Inspect the original wording and timing. |
| Education → Admission | Lists the private DIU admission guide first, with links to university requirements and fees. | Check the relevant intake directly with DIU. |
| Read-only MCP | Lets AI clients search public guides, compare fees and retrieve checklists with citations. | Reuse Janun’s public knowledge without an extra AI key or database. |
| Display settings | Offer Bangla and English, text sizing, light and dark themes, and data saver. | Adjust reading comfort and data use. |

## MCP server

Janun exposes its public, source-cited citizen-service catalogue to AI clients
through a read-only [Model Context Protocol](https://modelcontextprotocol.io)
server over Streamable HTTP.

**[https://janun-mcp.janun.workers.dev/mcp](https://janun-mcp.janun.workers.dev/mcp)**

**Tools**  
`search_services` (Bangla / English / Banglish), `get_service`,
`check_fee_claim`, `get_preparation_checklist`, `list_categories`,
`get_sources`.

**Resources**  
`janun://services/{slug}`, `janun://about`.

**Prompts**  
`explain_service`, `verify_fee`.

Each service result carries the service's verification status, source URLs, dates,
scope and limitations. The server exposes only public catalogue data.
Do not submit NID numbers, passport numbers, passwords or OTPs.

[Health check](https://janun-mcp.janun.workers.dev/health) · [Implementation](mcp/README.md)

### Built-in two-tool endpoint

The Worker includes a stateless Streamable HTTP endpoint at `/mcp`. After deploying this revision, connect to `https://janun-citizen.janun.workers.dev/mcp` with an MCP client supporting the 2025 handshake-era protocol (2025-03-26, 2025-06-18 or 2025-11-25). The endpoint exposes `search` and `fetch` only, with read-only annotations, structured results and citation URLs. It reads the bundled public catalogue (266 eligible records in this snapshot), not D1, private reports, Gemini, or external URLs. The static snapshot excludes runtime database revisions and separately implemented card/admission guides; verification status and limitations are returned with the source links.

Run `npm run test:mcp` (no dependency installation required on Node 22.13+). After deployment, run `node scripts/check-mcp.mjs https://janun-citizen.janun.workers.dev/mcp` or connect through MCP Inspector to confirm the live endpoint. See [MCP setup, test evidence and limitations](docs/MCP.md). The new endpoint has been tested locally, but the production deployment and MCP Inspector connection have not yet been verified for this revision.

## How Reality Check works

A visitor’s total can include **fees, travel, paperwork and assistance**. An amount above the official fee alone cannot establish overcharging.

| What you see | How to interpret it |
|---|---|
| Official information | Published fee, time and required documents for the selected service variant. |
| Real reports | Consented reports start pending. A reviewer can mark each visible or hidden. Only visible, non-demo reports for the selected service and area count. |
| Local medians | Janun checks the last 90 days first, then includes older reports if needed. Below **five** eligible reports it withholds medians. |
| Demo examples | **175 fictional experiences** across 18 service-area combinations illustrate the interface. They never enter real statistics. |

The short report form asks about spending, elapsed days, outcome and documents requested. Leave names, phone numbers and identity details out. Reviewers can read submissions. Public results show aggregates. [Read the method and privacy safeguards](docs/REALITY_CHECK.md).

## Data and evidence

The v33 catalogue snapshot contains **270 directory entries across 13 categories**, with **244 readiness choices**. Its 700 source pages comprise 441 government and 259 other pages. There are 65 PDF links and 24 locally indexed PDF archives. These counts describe bundled content. They do not measure usage or accuracy.

The [data sheet](docs/DATA_SHEET.md) explains the filters and how to reproduce the counts. The private university guide was checked on 13 December 2026. Confirm current admission deadlines with DIU.

## Architecture

The browser and API share one Worker deployment. The server merges bundled records with D1 updates and applies published source revisions that are still within their review period.

```mermaid
flowchart TD
  UI["Browser"] --> API["Worker routes"]
  API --> C["Service catalogue"]
  C --> B["Bundled guides and evidence"]
  C --> D["D1 revisions and reviews"]
  API --> R["Reality Check"]
  R --> D
  API --> A["Ask"]
  A --> C
  A -->|When configured| P["OpenAI or Gemini"]
```

### What AI does

**14 December update** · Ask matches Bangla, Banglish and English passport questions to the domestic schedule. Select a language to override automatic matching. The mobile service directory has category arrows. Demo reports stay in the current tab. Janun Card and preparation checklists offer a QR print preview.

**Live status on 14 December 2026** · The [live Janun app](https://janun-citizen.janun.workers.dev/) reports [Google Gemini as configured](https://janun-citizen.janun.workers.dev/api/ai/status). The status endpoint does not disclose the model version. [See how evidence is selected, citations are checked and eight examples were evaluated](docs/AI_SYSTEM.md).

**Ask** handles some questions, including supported passport fee queries, with explicit rules. For other questions the [server](src/server/generation.ts) selects relevant catalogue evidence. For questions that need generation, Gemini receives the question and selected evidence, then returns a structured answer with citation IDs. Janun checks those IDs before attaching links. With insufficient evidence it can ask for clarification. Catalogue search remains available without a provider.

**Verify** compares claims with service information. Citation checks cannot guarantee every sentence is correct. A model cannot approve eligibility, moderate reports or change official fees. Avoid entering personal details in questions.

| Layer | Technology |
|---|---|
| Web interface | React 19, TypeScript, Next.js 16 App Router conventions, Tailwind CSS 4 |
| Build and runtime | Vite 8, vinext, Cloudflare Workers, Wrangler |
| Persistence | Cloudflare D1 with SQLite, Drizzle ORM and SQL migrations |
| Document tools | PDF.js, Tesseract.js and qrcode.react |
| Validation | ESLint, TypeScript, Node test runner, Vitest and Testing Library |

[Architecture, API routes and deployment](docs/ARCHITECTURE.md) · [Dependency versions](package.json)

## Run locally

Use **Node.js 22.13 or later**, npm, Git and a Bash-compatible shell. The production preview runs the UI and API together. The retained Python backend does not need to be started.

### 1. Clone and build

```bash
git clone https://github.com/deepmitra2002/janun.git
cd janun
npm ci
npm run build
```

The build prepares document workers and language files. For a catalogue-only preview, leave the optional credentials unset. See [configuration](#configuration) before enabling generation or reviews.

### 2. Initialize a fresh local database

Run this block **once** for an empty local D1 database. For an existing database apply only outstanding migrations in numeric order.

```bash
cat drizzle/*.sql > .wrangler-init.sql
npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file .wrangler-init.sql
rm .wrangler-init.sql
```

### 3. Start the preview

```bash
npm start
```

Open [127.0.0.1:8787](http://127.0.0.1:8787) or the address printed by Wrangler. Check [the local source summary](http://127.0.0.1:8787/api/source-library?summary=1) to confirm the API responds. For later visits, reuse the database and run `npm start`.

For development, `npm run dev` starts the portable development server on port 5173. If it cannot find the tables, check that its D1 binding and persistence path match the database you initialized.

## Configuration

[.env.example](.env.example) lists the variable names. No API key is required for local browsing. For local Worker generation, create an untracked `dist/server/.dev.vars` beside the generated Wrangler configuration **after building**. Set one key and its model ID. A rebuild can replace this directory. Use the hosting environment’s secret store in production.

```dotenv
OPENAI_API_KEY=<your-server-key>
OPENAI_MODEL=<model-id-available-to-your-account>
```

| Variable or binding | Required | Purpose |
|---|---|---|
| `DB` | Yes | D1 binding for the Worker. Wrangler configures the local binding. |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | For OpenAI | Server-only key and explicit model ID. OpenAI takes precedence if both keys exist. |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | For Gemini | Alternative server-only key and model ID. |
| `JANUN_SOURCE_ADMIN_EMAIL` | For review access | Server-side reviewer allowlist. Use only behind a trusted gateway that supplies verified identity headers. |
| `NEXT_PUBLIC_API_BASE_URL` | No | Client API base. Empty selects the same-origin API. |
| `NEXT_PUBLIC_DEMO_MODE` | No | Enables the bundled demo API when true and no API base is set. Separate from the visible demo tour. |
| `NEXT_PUBLIC_HOSTED_BACKEND` | No | Selects hosted administration behaviour. |
| `NEXT_PUBLIC_GEMINI_ENABLED` | No | Controls the client demo integration. It does not configure a provider key. |

The public flags have build-time values in [next.config.ts](next.config.ts). Never put credentials in a `NEXT_PUBLIC_` variable. The [deployment guide](docs/ARCHITECTURE.md#deployment) explains gateway and database requirements.

## Project structure

| Path | Contents |
|---|---|
| [src/app](src/app) and [src/components](src/components) | Pages, API handlers, demo panels and shared interface |
| [src/lib](src/lib) and [src/server](src/server) | Search, checklists, comparisons, catalogue overlays and generation |
| [worker](worker) and [vite.config.ts](vite.config.ts) | Worker entry point and runtime bindings |
| [db](db) and [drizzle](drizzle) | Schema and migrations |
| [public](public) and [backend/data](backend/data) | Assets, evidence, service records and research inputs |
| [backend](backend) | Legacy FastAPI implementation retained for reference. The Worker still reads catalogue inputs from this folder. |
| [.openai](.openai) | Hosting project metadata and the D1 binding name |
| [vendor](vendor) | Bundled shadcn Tailwind stylesheet and its license |
| [scripts](scripts), [tests](tests) and [docs](docs) | Build tools, checks, walkthroughs and technical notes |

## Testing and deployment

| Command | What it checks |
|---|---|
| `npm run lint` | ESLint rules for the source tree |
| `npm run typecheck` | TypeScript compatibility without emitting files |
| `npm test` | Node tests followed by Vitest, including catalogue, interface, report and mocked provider checks |
| `node --import tsx scripts/catalogue-counts.mjs` | Recalculates bundled directory, readiness, source and demo counts |
| `npm run build` | Prepares document assets and builds the client and Worker |

**Verified locally** with Node 24, a fresh D1 database and the production preview. The test suite uses simulated provider responses. The [live Ask check](docs/AI_SYSTEM.md) was separate from these automated tests.

For Workers deployment, replace the local placeholder database ID in a target-specific configuration, bind `DB`, apply migrations and configure secrets. Review the [deployment procedure](docs/ARCHITECTURE.md#deployment) before releasing.

**Docker is experimental.** The [Dockerfile](Dockerfile) expects Next.js standalone output under `.next`, while the current build emits a Worker in `dist/server`. Use the [Wrangler preview](#run-locally) for judging.

## Limitations and roadmap

| Current limitation | Proposed next step |
|---|---|
| Office, dealer and pilot coverage varies by area. | Verify additional locations with the responsible agencies. |
| Voluntary reports can be sparse or unrepresentative. | Collect consented reports across more service and area combinations. |
| Rules and admission dates change. | Prioritize older records for review and flag conflicting sources. |
| Provider tests cannot establish real-world answer accuracy. | Compare answers against dated publisher material across languages. |

After the final, review duplicate OCR WebAssembly variants and evaluate Git LFS or external hosting for evidence PDFs. Preserve the indexed file hashes and offline access when comparing options.

## Competition and team

**International AI Builder Congress (AIBC) 2026 finalist** · CivicSphere · Citizen First  
**The Fantastic Five** · “#1 or Nothing”  
Final on 26 December 2026 at Daffodil International University, Ashulia Campus, Dhaka.

### Team contributions

The team supplied these areas of responsibility. They describe collaborative work rather than individual commit or file ownership.

| Member | Contribution areas | Participation |
|---|---|---|
| Sachin Sarker | Team leadership, AI/ML and full-stack engineering | In person |
| An Nafiew Islam | Domain research and product experience design | In person |
| Md. Marzan Sami | Product and UX design, domain research | In person |
| Tammam Ibn Aman | Full-stack development and AI/ML engineering | In person |
| Deep Mitra | Full-stack development and AI/ML engineering | In person |
| Samin Sadman Matin | Domain research and full-stack development | Online · NRB |

**Mentor** · Amanur Rahman Khan, Lead Product Manager, Riseup Labs.

## Documentation

[Five-minute walkthrough](docs/DEMO_GUIDE.md) · [Screenshots](docs/SCREENSHOTS.md) · [Architecture and APIs](docs/ARCHITECTURE.md) · [Data sheet](docs/DATA_SHEET.md) · [Reality Check](docs/REALITY_CHECK.md) · [Archived v33 README](docs/archive/README-v33.md)

## Contributing and license

[Suggest a correction](CONTRIBUTING.md) · [Report a security concern privately](SECURITY.md) · [Release notes](CHANGELOG.md)

Thank you to the public agencies, universities and programme administrators who publish the source material. Inclusion does not imply endorsement.

Janun’s original code is available under the [MIT License](LICENSE), copyright © 2026 The Fantastic Five / Janun team. Government documents, publisher data and third-party materials are excluded from this grant and retain their respective owners’ rights.
