# Architecture and operations

[Overview](../README.md) · [Data sheet](DATA_SHEET.md) · [Report lifecycle](REALITY_CHECK.md)

## Citizen journey

```mermaid
flowchart TD
  A["Search or Core Six"] --> B["Service guide"]
  B --> C["Readiness questions"]
  C --> D{"Any gaps?"}
  D -->|Yes| E["Collect missing documents"]
  E --> C
  D -->|No| F["Check official next step"]
  B --> G["Sources and proof"]
  B --> H["Reality Check where supported"]
  H --> I["Print Janun Card"]
```

The mobile and desktop views share routes. On wide screens the demo embeds the app in a phone frame. The guide selects scenarios and the adjacent panel displays counts and evidence. Browser preferences and checklist state are distinct from server-side reviews.

## How sources reach a guide

```mermaid
flowchart TD
  A["Catalogue, cards and DIU"] --> B["Merge by service slug"]
  C["D1 service revisions"] --> B
  D["Source and version records"] --> E{"Published and within review date?"}
  E -->|Yes| F["Overlay approved claims and sources"]
  E -->|No| G["Exclude this revision"]
  B --> F
  F --> H["Apply editorial rules and normalize links"]
  H --> I["Guide and source library"]
```

[Catalogue logic](../src/server/catalogue.ts) removes archived and draft overrides. Source rows identify a service, publisher, URL, title and current version. Versions carry claims, status, verification time and review due date. Imported research alone cannot establish authenticity. A skipped revision does not remove the bundled guide.

## API map

| Request | Purpose and relevant fields |
|---|---|
| GET `/api/categories`, `/api/services?q=namjari` | Category counts and filtered service records |
| GET `/api/services/:slug` | Details, documents, eligibility, steps, fees, processing time, limitations and sources |
| GET `/api/source-library?summary=1` | Grouped pages with total, government and PDF counts |
| POST `/api/chat`, `/api/check` | Ask and claim comparison. Check uses text and service_slug. |
| GET `/api/ai/status`, POST `/api/ai/chat` | Provider configuration and optional generation |
| GET and POST `/api/reality` | Public summary, consented submission and owner review via the review query parameter |
| `/api/source-review`, `/api/document-review` | Restricted review functions |

See the [route handlers](../src/app/api), [backend dispatcher](../src/server/backend.ts) and [migrations](../drizzle). Use the UI for writes. Routes apply origin, validation and permission checks as appropriate.

## Answer quality

The [generator](../src/server/generation.ts) normalizes a query and selects catalogue evidence. With no match it requests clarification. The prompt treats evidence as untrusted input. The returned JSON must pass [validation](../worker/gemini.mjs) before the server attaches matching source links. Provider authentication, quota, timeout and invalid output can all prevent generation. OpenAI takes precedence when its key is present. Set the corresponding model explicitly.

Use [generation tests](../tests/generation.test.tsx) for mocked provider behaviour. Evaluate factual accuracy separately by comparing the service variant, conditions, amount and review date with the publisher. Never paste private identifiers into questions. A configured provider receives the question and selected evidence.

## Deployment

```mermaid
flowchart TD
  A["Locked npm dependencies"] --> B["Document assets and vinext build"]
  B --> C["Client assets"]
  B --> D["Worker bundle and Wrangler config"]
  D --> E["Wrangler local or configured Workers host"]
  C --> E
  E --> F["D1 binding DB"]
  G["Ordered Drizzle migrations"] --> F
```

1. Follow [local setup](../README.md#run-locally). The database ID in the Vite configuration is a local placeholder. Use a separate environment-specific deployment configuration with the target database ID and binding `DB`. Keep generated paths relative to the built server configuration.
2. Provision D1 and apply each outstanding [SQL file](../drizzle) once in numeric order. Back up an existing database first. The combined initialization command is for a new local database only.
3. Configure a trusted gateway that strips incoming identity headers and supplies verified identity. Leave `JANUN_SOURCE_ADMIN_EMAIL` unset unless that gateway is in place. Use server secrets for keys and set the matching model variable from [.env.example](../.env.example).
4. Use the host's Workers deployment workflow with the generated bundle and assets. For standalone Wrangler, review a dry run with `npx wrangler deploy --dry-run --config dist/server/wrangler.json` before using the target configuration. Verify the source summary, a service detail and restricted access in staging.

The retained Python service has its own dependencies and database assumptions. It is outside this deployment path.
