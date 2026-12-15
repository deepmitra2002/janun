import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createMcpHandler } from '../worker/mcp.mjs';
import { citizenService } from '../src/lib/citizen-list.ts';
import { publicSlug, recordSlug } from '../src/lib/public-path.ts';

const catalogue = JSON.parse(readFileSync(new URL('../public/demo-data.json', import.meta.url), 'utf8'));
const endpoint = 'https://janun-citizen.janun.workers.dev/mcp';
const handler = createMcpHandler(catalogue.services);
const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': '2025-11-25' };
const send = (method, params = {}, id = 1, extra = {}) => handler(new Request(endpoint, { method: 'POST', headers: { ...headers, ...extra }, body: JSON.stringify({ jsonrpc: '2.0', id, method, params }) }));
const call = async (name, args) => (await (await send('tools/call', { name, arguments: args })).json());
const init = { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'janun-test', version: '1.0' } };

test('MCP initialize negotiates supported versions; notification returns 202; ping works', async () => {
  for (const protocolVersion of ['2025-03-26', '2025-06-18', '2025-11-25', 'unsupported']) {
    const response = await send('initialize', { ...init, protocolVersion });
    assert.equal(response.status, 200);
    const reply = await response.json();
    assert.equal(reply.id, 1);
    assert.equal(reply.result.protocolVersion, protocolVersion === 'unsupported' ? '2025-11-25' : protocolVersion);
    assert.deepEqual(reply.result.capabilities, { tools: { listChanged: false } });
  }
  const response = await handler(new Request(endpoint, { method: 'POST', headers, body: '{"jsonrpc":"2.0","method":"notifications/initialized"}' }));
  assert.equal(response.status, 202);
  assert.equal(await response.text(), '');
  assert.deepEqual((await (await send('ping')).json()).result, {});
});
test('only search and fetch are advertised, both read-only and schema-described', async () => {
  const { result } = await (await send('tools/list')).json();
  assert.deepEqual(result.tools.map(t => t.name), ['search', 'fetch']);
  for (const tool of result.tools) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.annotations.destructiveHint, false);
    assert.ok(tool.inputSchema.required.length);
    assert.ok(tool.outputSchema.required.length);
  }
  const old = await (await send('tools/list', {}, 1, { 'MCP-Protocol-Version': '2025-03-26' })).json();
  assert.ok(old.result.tools.every(t => !t.outputSchema));
});
test('search uses real catalogue and supports English, Bangla and Banglish', async () => {
  for (const query of ['passport', 'পাসপোর্ট', 'pasport']) {
    const { result } = await call('search', { query });
    assert.equal(result.structuredContent.results[0].id, 'e-passport-new-application');
    assert.ok(result.structuredContent.results.length <= 10);
    assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
  }
  const land = (await call('search', { query: 'namjari' })).result.structuredContent.results;
  assert.equal(land[0].id, 'e-mutation-application');
  assert.deepEqual((await call('search', { query: 'zzzxxyynonexistent' })).result.structuredContent.results, []);
});
test('fetch returns real public text, original citation, review status, and no internal fields', async () => {
  const { result } = await call('fetch', { id: 'e-passport-new-application' });
  assert.equal(result.structuredContent.id, 'e-passport-new-application');
  assert.equal(result.structuredContent.url, 'https://janun-citizen.janun.workers.dev/services/e-passport-new-application');
  assert.match(result.structuredContent.text, /Documents:/);
  assert.match(result.structuredContent.text, /not a live verification/);
  assert.ok(result.structuredContent.metadata.sources.some(s => s.url.includes('epassport.gov.bd')));
  assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
  for (const key of ['raw_fields', 'owner', 'search_text', 'team_records']) assert.ok(!Object.hasOwn(result.structuredContent.metadata, key));
});
test('all 266 eligible records fetch with unique, canonical IDs and valid citation URLs', async () => {
  const records = catalogue.services.filter(citizenService);
  assert.equal(records.length, 266);
  const ids = new Set();
  for (const record of records) {
    const id = publicSlug(record.slug);
    assert.equal(recordSlug(id), record.slug);
    assert.ok(!ids.has(id)); ids.add(id);
    const { result } = await call('fetch', { id });
    assert.equal(result.structuredContent.id, id);
    assert.ok(result.structuredContent.text.includes(record.name_en));
    assert.equal(new URL(result.structuredContent.url).pathname, '/services/' + id);
    assert.ok(result.structuredContent.metadata.sources.every(s => /^https?:\/\//.test(s.url)));
  }
});
test('invalid input, hidden records, arbitrary URLs and write operations are rejected', async () => {
  for (const args of [{}, { query: '' }, { query: 42 }, { query: 'x'.repeat(301) }, { query: 'passport', extra: true }]) assert.equal((await call('search', args)).result.isError, true);
  for (const id of ['national-service-directory', 'team-tammam-job-007', 'https://example.com', '../../admin', 'not-found', '__proto__']) assert.equal((await call('fetch', { id })).result.isError, true);
  assert.equal((await call('delete', { id: 'e-passport-new-application' })).error.code, -32602);
  assert.equal((await (await send('admin/write')).json()).error.code, -32601);
  const excluded = createMcpHandler([{ ...catalogue.services[0], slug: 'test-draft', status: 'draft' }]);
  const response = await excluded(new Request(endpoint, { method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'fetch', arguments: { id: 'test-draft' } } }) }));
  assert.equal((await response.json()).result.isError, true);
});
test('transport checks origin, methods, media types, version, oversized and malformed JSON', async () => {
  assert.equal((await send('ping', {}, 1, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await send('ping', {}, 1, { Origin: new URL(endpoint).origin })).status, 200);
  for (const method of ['GET', 'DELETE', 'PUT']) assert.equal((await handler(new Request(endpoint, { method }))).status, 405);
  assert.equal((await send('ping', {}, 1, { Accept: 'text/plain' })).status, 406);
  assert.equal((await send('ping', {}, 1, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await send('ping', {}, 1, { 'MCP-Protocol-Version': 'invalid' })).status, 400);
  const oversized = await handler(new Request(endpoint, { method: 'POST', headers, body: 'x'.repeat(17_000) }));
  assert.equal(oversized.status, 413);
  const malformed = await handler(new Request(endpoint, { method: 'POST', headers, body: '{' }));
  assert.equal((await malformed.json()).error.code, -32700);
  assert.equal((await (await handler(new Request(endpoint, { method: 'POST', headers, body: '[]' }))).json()).error.code, -32600);
});
test('real localhost HTTP round trip: initialize, discover, search and fetch', async () => {
  const server = createServer(async (req, res) => {
    try {
      const parts = [];
      for await (const part of req) parts.push(part);
      const response = await handler(new Request(`http://${req.headers.host}${req.url}`, { method: req.method, headers: req.headers, body: req.method === 'POST' ? Buffer.concat(parts) : undefined }));
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch { res.writeHead(500).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const url = `http://127.0.0.1:${server.address().port}/mcp`;
    const rpc = async (method, params) => {
      const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
      assert.equal(response.status, 200);
      return (await response.json()).result;
    };
    assert.equal((await rpc('initialize', init)).serverInfo.name, 'janun-public-guidance');
    assert.equal((await rpc('tools/list', {})).tools.length, 2);
    const item = (await rpc('tools/call', { name: 'search', arguments: { query: 'passport' } })).structuredContent.results[0];
    const found = (await rpc('tools/call', { name: 'fetch', arguments: { id: item.id } })).structuredContent;
    assert.equal(found.url, item.url);
    assert.ok(found.metadata.source_count > 0);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
test('Cloudflare worker dispatches MCP before the original application handler', () => {
  const worker = readFileSync(new URL('../worker/index.ts', import.meta.url), 'utf8');
  assert.match(worker, /createMcpHandler\(publicCatalogue.services\)/);
  assert.ok(worker.indexOf('return handleMcp(request)') < worker.indexOf('return runWithConnectorBinding'));
});
