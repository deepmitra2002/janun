# Janun — separate read-only MCP Worker

**Status:** implemented; 11 dependency-free local tests pass. SDK installation, TypeScript build, Wrangler dry run, Inspector and production deployment are NOT verified yet. No claim of a working live endpoint is made.

This independent Worker exposes the Janun citizen-service catalogue to MCP clients (Claude, Cursor, Inspector). It uses Cloudflare Agents `createMcpHandler` and MCP SDK v2. It has no D1 bindings, Gemini API key, personal data store or write tools. The existing Janun application is unchanged.

## Install and run (Node 22+)

From the repository root:

```sh
cd mcp
npm view agents@latest version peerDependencies
npm install
npm run typecheck
npm test
npx wrangler deploy --dry-run
npm run dev
```

Cloudflare's documented installation uses `agents`, `@modelcontextprotocol/server@2.3.1`, and `zod`. If the installed Agents version requires another exact MCP peer, set that version in this package's `package.json` before running `npm install` again; do not force incompatible peers. Commit the generated `mcp/package-lock.json`. The Worker uses `src/index.mts` rather than `.ts` so the original Next.js root `**/*.ts` glob does not include its SDK dependencies. No root package or tsconfig change is needed. The standalone package has its own TypeScript configuration.

## Test / deploy

With local Wrangler running, open a second terminal inside `mcp/`:

```sh
npm run check:live -- http://localhost:8787/mcp
npx @modelcontextprotocol/inspector
```

Use Streamable HTTP and the `/mcp` URL. Verify all tools, resources and prompts; run the sample search and fee calls below. Then deploy only this Worker:

```sh
npx wrangler login
npm run deploy
```

The CLI reports the real endpoint (expected `https://janun-mcp.<account>.workers.dev/mcp`, e.g. `https://janun-mcp.janun.workers.dev/mcp` if the same account uses `janun` as its subdomain). Run `npm run check:live -- <actual endpoint>` and open `<actual origin>/health`. Save the real URL and evidence in root README and this file after tests pass. Do not deploy from the repository root to deploy MCP. Existing app deployment settings must not be changed. If the main site's automatic GitHub deployment triggers on every commit, check the main app CI too. A separate Worker prevents replacing its deployed code but does not prevent CI from triggering.

For Claude Code, `claude mcp add --transport http janun <actual endpoint>`; in Cursor configure a remote MCP server with the actual URL. For other clients, follow their Streamable HTTP configuration. Compatibility varies by client. Inspector is the primary verification path.

## Six tools

| Tool | Arguments |
|---|---|
| `search_services` | `query`, optional `language`, `category`, `limit` (1–10) |
| `get_service` | `slug` (from search) |
| `check_fee_claim` | `slug`, `claimed_amount_bdt` (number) |
| `get_preparation_checklist` | `slug`, optional `language` |
| `list_categories` | `{}` |
| `get_sources` | `slug` |

Examples: `jonmo nibondhon`, `express passport fee`, `নামজারি`; `land-record-online-copy-fee` with 100 BDT (matches collected amount) and 500 BDT (does not match). Birth correction has no fee in its service record and must return `cannot_verify`. Multi-part fees and schedules also return `cannot_verify` when a single applicable fee cannot be established. `supported` / `contradicted` are comparisons with the recorded fee, not proof of its current legal validity or a total payable cost. The original catalogue wording is retained; language is a client preference, not a translation service.

Resources: `janun://about` and `janun://services/{slug}`. Prompts: `explain_service` and `verify_fee` (prompt fee argument is a decimal string). All tool annotations are read-only; no write implementation exists.

## Data and safety

Live catalogue: `https://janun-citizen.janun.workers.dev/demo-data.json`, fetched only from this fixed URL with timeout and size cap; one-hour per-isolate cache, fallback retry after one minute. `/health` reports `live` or `bundled`. Fallback is a projected snapshot of 266 approved public records in 13 categories from the provided original ZIP. Live reads are restricted to the same reviewed slug allowlist and explicit public fields. New services require a reviewed allowlist update. Research/admin/owner/raw fields are not exposed. The public URL is not proof that individual guidance is current. All bundled records have `needs_review`; sources, dates, scope, conflicts and limitations travel with results. Missing information is represented by null or empty arrays and never invented.

No personal identifiers are needed; Zod limits inputs and obvious credentials/identifier patterns are rejected (heuristic, not a guarantee of detecting all PII). No full-query logging. 32 KiB request cap, best-effort per-IP 60 requests/minute in each isolate, not a global distributed limit. SDK default Host/Origin validation is retained. Public read-only endpoint has no OAuth; add Workers OAuth Provider and authorization before any private/personal/write tools. No service secrets are included in this package.

## Verified and outstanding

- Local Node tests: 11/11, including all 266 public records, six tool logic paths, multilingual ranking, fee match/mismatch/unknown, cache/fallback, excluded records, request cap and rate limiting. Live fetch success/failure tested using local fixtures only.
- npm registry DNS was inaccessible during preparation, so no SDK install/typecheck, real protocol handshake, Wrangler build, Inspector connection, or deployment was performed. The live script must pass before submission claims.
- Original Next.js app source, root package and original Worker not modified; main build not run here.

References: https://developers.cloudflare.com/agents/model-context-protocol/apis/handler-api/ and https://ts.sdk.modelcontextprotocol.io/v2/servers/resources .
