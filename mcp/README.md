# Janun MCP server

This independent Cloudflare Worker lets an AI client look up Bangladesh public service guides and cite their evidence. Janun is an independent guide. Issuing authorities determine the applicable fees and rules.

**Streamable HTTP endpoint** — [https://janun-mcp.janun.workers.dev/mcp](https://janun-mcp.janun.workers.dev/mcp). The [citizen app’s two-tool integration](../docs/MCP.md) is separate.

## Try it locally

Use Node 22.13+ and npm with a complete repository checkout. Start in the repository root.

```sh
cd mcp
npm ci
npm run check
npm test
npm run dev
```

In a second terminal run the following commands.

```sh
curl http://localhost:8787/health
npx @modelcontextprotocol/inspector
```

Select **Streamable HTTP** in Inspector, enter `http://localhost:8787/mcp` and connect. List tools, search for `jonmo nibondhon`, then copy a returned slug into `get_service`. Inspect the dates and limitations before quoting any amount. For a CLI check use

```sh
npx @modelcontextprotocol/inspector --cli http://localhost:8787/mcp --transport http --method tools/call --tool-name search_services --tool-arg 'query=নামজারি'
```

## Tools

| Tool | Input and result |
| --- | --- |
| search_services | Send a short public topic in Bangla, English or Banglish. Optional language (bn/en), category slug and limit (1–10, default 5). Returns ranked matches and links. |
| get_service | Send a slug for the full public guide and evidence. An unknown slug returns three alternatives. |
| check_fee_claim | Send a slug and numeric claimed_amount_bdt. Returns supported, contradicted or cannot_verify. The signed difference is the claim minus the nearest comparable listed amount. |
| get_preparation_checklist | Send a slug and optional language for ordered eligibility, documents and steps. Evidence stays in its source language. |
| list_categories | No arguments. Returns category slugs and counts. |
| get_sources | Send a slug for citations, dates and review metadata. |

Read `janun://about` for scope and counts or `janun://services/{slug}` for a public JSON guide. The **explain_service** prompt takes slug and language. **verify_fee** takes slug and claimed_amount_bdt. MCP prompt arguments travel as strings.

### Questions to ask a client

- নামজারি করতে কী কী কাগজ লাগবে?
- Jonmo nibondhon correction fee koto?
- Is ৳1,000 listed in the Bangladesh e-passport guide?

Have the client extract only topic keywords for search, such as `নামজারি`, `jonmo nibondhon` or `express passport fee`. Send amounts only in the fee field. Never send names, phone numbers, NIDs, passport numbers, passwords, OTPs or other personal details.

## Evidence and privacy

The MCP Worker reads the live catalogue through a Cloudflare service binding (`APP` → `janun-citizen`) because same-account Worker requests over workers.dev are blocked. The bundled fallback appears as `"source":"bundled"` in [`/health`](https://janun-mcp.janun.workers.dev/health).

Each isolate caches a validated live response for one hour. If the binding is unavailable or the response is invalid, the Worker serves the bundled snapshot and retries on the next request. Both paths restrict entries to known public slugs and categories and include four supplementary public guides in `src/public-guides.json`. Refresh the snapshot and review these projections when adding guides. The current snapshot has 270 guides in 13 categories.

Source confirmation records a source check. It does not establish human verification. Treat needs_review entries as provisional and confirm the applicable variant with the authority. A supported amount may match just one variant. Missing fields say “not collected/verified yet”. Ambiguous fee comparisons return cannot_verify. No Reality Check reports or private database bindings are used.

The stateless endpoint accepts JSON POST requests up to 16 KiB. It limits each IP to 60 requests per minute in each Worker isolate. This limit resets on isolate restart. Search is restricted to service vocabulary and excludes digits. The Worker does not log full queries. Public reads require no OAuth. Before introducing personal or write tools, implement OAuth 2.1 with Workers OAuth Provider and scoped permissions.

## Deploy and connect

Run from the repository root in an authenticated Cloudflare session. Specify the MCP configuration explicitly to avoid the root `.wrangler/deploy/config.json` redirect. The parent public directory must be present at build time.

```sh
cd mcp && npm i && npx wrangler deploy --config wrangler.jsonc
```

Check [health](https://janun-mcp.janun.workers.dev/health) for `"source":"live"` and repeat the Inspector call against the HTTPS endpoint. A successful tool call alone can also come from the bundled snapshot.

- **Claude Desktop** — In Settings → Connectors, add a custom remote connector named Janun with the complete URL, if enabled for your account.
- **Claude Code** — Run `claude mcp add --transport http janun https://janun-mcp.janun.workers.dev/mcp`.
- **Cursor** — Add the entry below to the existing mcpServers configuration in `.cursor/mcp.json`, preserving other servers.

```json
{
  "mcpServers": {
    "janun": { "url": "https://janun-mcp.janun.workers.dev/mcp" }
  }
}
```

The Worker uses the SDK v2 stateless handler. Keep the SDK pinned to the peer required by agents when upgrading. Check with `npm view agents@0.36.2 peerDependencies`.

