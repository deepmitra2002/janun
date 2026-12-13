# Inside the hosted v33 build

This document describes the supplied v33 source. The branch checkout still contains an earlier implementation.

## System context

```mermaid
flowchart TD
  Citizen --> UI[Bangla and English interface]
  UI --> Search[Catalogue search and guide rules]
  UI --> API[Worker routes]
  API --> DB[(D1 via Drizzle)]
  API --> AI[Optional generation providers]
  Search --> Evidence[Source links and archived evidence]
  Reviewer --> Review[Restricted source and report review]
  Review --> DB
```

## Citizen journey

```mermaid
flowchart TD
  Q[Question or claim] --> S{Intent}
  S -->|Find| G[Service guide]
  S -->|Check| V[Compare claim with evidence]
  G --> R[Readiness checklist]
  G --> C[Area cost comparison]
  V --> P[Inspect source]
  R --> P
  C --> P
  P --> O[Confirm with responsible office]
```

## Source review

```mermaid
flowchart TD
  A[Catalogue and source records] --> B[Review scope and dates]
  B --> C{Approved revision?}
  C -->|Yes| D[Merge published claims into guide]
  C -->|No| E[Keep existing guidance and uncertainty]
  D --> F[Show evidence and review date]
  E --> F
```

Source records carry a URL, title, agency, review state and available check dates. Approved revisions can supply updated fees, time, documents, eligibility, steps and deadlines. A new revision requires another review.

## Runtime and delivery

```mermaid
flowchart TD
  A[React 19 and TypeScript] --> B[Vinext and Vite build]
  C[PDF.js and Tesseract assets] --> B
  B --> D[Cloudflare Worker and static assets]
  D --> E[(D1 binding DB)]
  F[Drizzle migrations] --> E
```

The hosted project uses Next.js conventions, Tailwind CSS 4 and a Worker runtime. The Python backend remains in the archive. The diagrams describe the Worker path. The [report lifecycle](REALITY_CHECK.md) covers moderation separately.

| v33 route | Responsibility |
|---|---|
| GET /api/categories | Public counts after filtering |
| GET /api/services | Search and service list |
| GET /api/source-library?summary=1 | Grouped source counts |
| GET /api/reality | Service and area comparison |
| POST /api/reality | Consent, validation and pending report creation |
| /api/source-review | Restricted review actions |

## Ask and Verify

Alias matching, guide retrieval and structured fee rules can answer common questions. Verify compares a claim with the selected evidence and can return support, conflict or insufficient evidence. The code includes optional provider integrations. Their presence cannot confirm which provider served a particular response.

Evaluate with the same question in Bangla, Banglish and English. Change one passport condition and check that the amount and source still agree. Test a conflicting amount and an incomplete claim. A rewrite should preserve figures, dates, conditions and uncertainty.

## Operating requirements

For the v33 archive use Node 22.13+, npm ci, npm run dev, npm run typecheck, npm test, npm run lint and npm run build. The built preview uses npm start with local Wrangler. Provision DB and apply drizzle migrations in order before testing persistent features. Configure reviewer identity through JANUN_SOURCE_ADMIN_EMAIL behind trusted hosting authentication. Keep provider credentials server-side. The hosting project and its bindings must be configured separately for a new deployment.

[Back to overview](../README.md)
