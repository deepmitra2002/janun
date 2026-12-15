# Janun — read-only MCP integration

## What is implemented

The existing Cloudflare Worker routes the exact `/mcp` path to `worker/mcp.mjs` before the ordinary application handler. This is a dependency-free, stateless JSON-RPC 2.0 / Streamable HTTP server for handshake-era MCP protocol revisions 2025-03-26, 2025-06-18 and 2025-11-25. It supports initialize, initialized notification, ping, tools/list and tools/call. POST returns JSON; GET returns 405 because no standalone SSE stream is offered. No session, new database, AI key or service is required.

| Tool | Arguments | Output |
| --- | --- | --- |
| search | `{ "query": "passport" }` | Up to ten real public service IDs, bilingual titles and canonical Janun citation URLs. |
| fetch | `{ "id": "e-passport-new-application" }` | Public guidance text, coverage, eligibility, documents, steps, collected fee, time, evidence status, limitations and supplied source URLs. |

The server reads `public/demo-data.json`: 271 bundled records, of which 266 pass Janun's existing public directory filter. It uses Janun's existing Bangla/English/Banglish query normalization, workflow routing and canonical public URLs. The result is a static snapshot, not a live government verification or the complete live catalogue; separately implemented card/admission guides and dynamic D1 revisions are outside this initial integration. The existing Gemini integration and website are unchanged.

## Deploy with the existing project pipeline

1. Merge the updated files into the existing repository. Keep the existing Cloudflare project, D1 bindings (if configured) and Gemini secret settings unchanged.
2. Use your normal Janun deployment workflow. For a local build, use `npm run install:ci` and `npm run build` as described in the main README. Do not create a new Worker or replace the production binding with the local placeholder database ID.
3. After deploying, the endpoint should be `https://janun-citizen.janun.workers.dev/mcp`. A normal browser GET returns 405 by design; this is not a website page.
4. Run the live smoke check:

```sh
node scripts/check-mcp.mjs https://janun-citizen.janun.workers.dev/mcp
```

Only a successful check against the deployed endpoint establishes live availability. The script prints the actual returned title, citation URL and source and fails if retrieval or read-only checks fail.

## Test with MCP Inspector

```sh
npx @modelcontextprotocol/inspector
```

In Inspector choose **Streamable HTTP**, enter the deployed `/mcp` URL and use its proxy connection (server-to-server requests do not need browser CORS). Select a handshake-era MCP protocol version if the client requires one. Connect, open **Tools**, list the tools, call `search` with `passport` (or `পাসপোর্ট` / `pasport`), then call `fetch` with an ID returned by search. Confirm the actual text, original source URL and limitations. Try an unknown ID to demonstrate safe failure. Capture these screens for the judging submission only after they succeed.

## Local verification

```sh
npm run test:mcp
```

This runs with Node 22.13+ and the existing files; no npm install is required for this focused suite. The suite checks the actual handler and real catalogue, including a real loopback HTTP round trip. It does not start the full Cloudflare application.

Results for the packaged revision: **9 MCP tests passed**, including all 266 public records retrieved by canonical ID, protocol negotiation, read-only tool discovery, Bangla/English/Banglish searches, citation and evidence output, rejection of arbitrary URLs and write tools, hidden/draft exclusion, origin and request-size validation, and the worker dispatch check. The full application build and live MCP Inspector were not run because dependencies were not installed and the npm registry was unreachable in the editing environment. Production deployment remains the owner's next step.

## Privacy and limits

- Only the two public retrieval tools are dispatched. There is no write capability, arbitrary URL fetch, Gemini call, connector access, database read/write, or access to private team research, feedback, reports or administrative endpoints through MCP.
- Public source fields are explicitly selected; internal raw fields and owner names are not returned as metadata. Source URLs are restricted to HTTP(S) without embedded credentials.
- Rejects foreign Origin headers, malformed requests, unsupported protocol headers, bodies over 16 KiB, overlong queries and non-catalogue IDs. Results are limited to ten per search. There is no authentication because only the already-public snapshot is exposed. For production abuse prevention, configure a Cloudflare rate-limiting rule for `/mcp` if available; this revision does not implement distributed rate limiting.
- No fresh source checking is performed by MCP. Preserve uncertainty and follow the original authority links; Janun does not determine eligibility, issue documents or guarantee fees.
- This is a focused implementation of the 2025 Streamable HTTP transport, not a claim of support for every MCP revision, SDK feature, or client. The newer stateless protocol revision is not implemented. Validate your target client after deployment.

References: [MCP Streamable HTTP specification (2025-11-25)](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports), [OpenAI search/fetch schema](https://developers.openai.com/api/docs/mcp), [MCP Inspector](https://github.com/modelcontextprotocol/inspector).
