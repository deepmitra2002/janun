// Run against an actually deployed Worker; exits nonzero on any failure.
import assert from 'node:assert/strict';
const endpoint = process.argv[2];
if (!endpoint) { console.error('Usage: node scripts/check-mcp.mjs https://YOUR-HOST/mcp'); process.exit(2); }
const url = new URL(endpoint);
assert.ok(['http:', 'https:'].includes(url.protocol) && url.pathname === '/mcp', 'Use the exact MCP endpoint');
let id = 0;
const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
async function rpc(method, params = {}, notify = false) {
  const response = await fetch(url, { method: 'POST', headers, redirect: 'error', signal: AbortSignal.timeout(15_000), body: JSON.stringify({ jsonrpc: '2.0', ...(!notify ? { id: ++id } : {}), method, params }) });
  assert.equal(response.status, notify ? 202 : 200, `${method}: HTTP ${response.status}`);
  if (notify) return;
  const message = await response.json();
  assert.equal(message.jsonrpc, '2.0'); assert.equal(message.id, id);
  return message;
}
const initialized = await rpc('initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'janun-smoke-check', version: '1.0.0' } });
assert.equal(initialized.result.serverInfo.name, 'janun-public-guidance');
headers['MCP-Protocol-Version'] = initialized.result.protocolVersion;
await rpc('notifications/initialized', {}, true);
console.log('PASS: MCP handshake');
const tools = (await rpc('tools/list')).result.tools;
assert.deepEqual(tools.map(t => t.name).sort(), ['fetch', 'search']);
assert.ok(tools.every(t => t.annotations.readOnlyHint === true && t.annotations.destructiveHint === false));
console.log('PASS: two read-only tools advertised');
const call = (name, args) => rpc('tools/call', { name, arguments: args });
const unpack = result => result.structuredContent || JSON.parse(result.content[0].text);
const search = unpack((await call('search', { query: 'passport' })).result);
assert.ok(search.results.length > 0 && search.results.length <= 10);
const item = search.results[0];
console.log('PASS: real search result:', item.title, item.url);
const found = unpack((await call('fetch', { id: item.id })).result);
assert.equal(found.id, item.id); assert.equal(found.url, item.url);
assert.ok(found.text.includes('Documents:') && found.metadata.source_count > 0);
console.log('PASS: retrieved guidance and source:', found.metadata.sources[0].url);
assert.equal((await call('fetch', { id: 'https://example.com' })).result.isError, true);
assert.equal((await call('fetch', { id: 'national-service-directory' })).result.isError, true);
assert.equal((await call('delete', { id: item.id })).error.code, -32602);
console.log('PASS: arbitrary URLs, excluded record and write tool blocked');
console.log('LIVE MCP SMOKE TEST PASSED:', endpoint);
