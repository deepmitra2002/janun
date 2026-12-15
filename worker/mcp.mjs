// Stateless MCP Streamable HTTP (2025 handshake-era revisions). No database,
// Gemini, connectors, or network access: only the bundled public catalogue.
import { citizenService } from '../src/lib/citizen-list.ts';
import { publicSlug } from '../src/lib/public-path.ts';
import { normalizeServiceQuery, serviceTerms, workflowSlug } from '../src/lib/service-search.ts';

const VERSION = '2025-11-25';
const versions = new Set(['2025-03-26', '2025-06-18', VERSION]);
const MAX_BODY = 16_384;
const MAX_RESULTS = 10;
const guidance = 'Janun is an independent guide, not a government authority. This is bundled catalogue information, not a live verification or eligibility decision. Confirm current rules, fees and dates with the linked authority.';
const annotation = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const string = { type: 'string' };
const resultProperties = { id: string, title: string, url: string };
const resultSchema = { type: 'object', properties: resultProperties, required: ['id', 'title', 'url'], additionalProperties: false };
const tools = [
  { name: 'search', description: 'Search Janun’s bundled public Bangladesh citizen-service guidance in Bangla, English or Banglish; returns up to 10 matching records with citation URLs.', annotations: annotation,
    inputSchema: { type: 'object', properties: { query: { type: 'string', minLength: 1, maxLength: 300 } }, required: ['query'], additionalProperties: false },
    outputSchema: { type: 'object', properties: { results: { type: 'array', items: resultSchema } }, required: ['results'], additionalProperties: false } },
  { name: 'fetch', description: 'Read the public service guidance for an ID returned by search, including source links, evidence status and limitations. Does not fetch arbitrary URLs or private data.', annotations: annotation,
    inputSchema: { type: 'object', properties: { id: { type: 'string', minLength: 1, maxLength: 250 } }, required: ['id'], additionalProperties: false },
    outputSchema: { type: 'object', properties: { ...resultProperties, text: string, metadata: { type: 'object' } }, required: ['id', 'title', 'url', 'text', 'metadata'], additionalProperties: false } },
];
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const has = (value, key) => Object.hasOwn(value, key);
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const json = (value, status = 200) => Response.json(value, { status, headers });
const success = (id, result) => json({ jsonrpc: '2.0', id, result });
const error = (id, code, message, status = 200) => json({ jsonrpc: '2.0', id, error: { code, message } }, status);
const empty = (status, extra = {}) => new Response(null, { status, headers: { ...headers, ...extra } });
const toolError = message => ({ isError: true, content: [{ type: 'text', text: message }] });
const toolResult = (value, version) => ({ content: [{ type: 'text', text: JSON.stringify(value) }], ...(version === '2025-03-26' ? {} : { structuredContent: value }) });
const field = value => typeof value === 'string' ? value.trim() : '';
const list = value => Array.isArray(value) ? value.filter(x => typeof x === 'string' && x.trim()) : [];
function safeUrl(value) {
  try { const u = new URL(value); return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password ? u.href : ''; } catch { return ''; }
}
function sourcesFor(service) {
  return (Array.isArray(service.sources) ? service.sources : []).flatMap(source => {
    const url = safeUrl(source.url);
    return url ? [{ title: field(source.title), url, agency: field(source.agency), review_status: field(source.review_status), checked_at: field(source.checked_at), publication_date: field(source.publication_date) }] : [];
  });
}
function guideText(service, sources) {
  const sections = [[ 'English description', field(service.description_en) ], [ 'বাংলা বিবরণ', field(service.description_bn) ], [ 'Coverage', field(service.scope) ], [ 'Eligibility', list(service.eligibility) ], [ 'Documents', list(service.documents) ], [ 'Steps', list(service.steps) ], [ 'Collected fee', field(service.fees) ], [ 'Processing time', field(service.processing_time) ], [ 'Deadline', field(service.deadline) ], [ 'Evidence status', field(service.verification_status) ], [ 'Record status', field(service.status) ], [ 'Last verified', field(service.last_verified_at) ], [ 'Limitations', list(service.conflicts) ]];
  const update = service.document_update;
  if (object(update)) sections.push(['Supplied document facts (Bangla)', list(update.facts_bn)], ['Supplied document facts (English)', list(update.facts_en)], ['Source date', field(update.source_date)], ['Independent review', field(update.independent_review)], ['Translation status', field(update.translation_status)]);
  const body = sections.map(([label, value]) => `${label}: ${Array.isArray(value) ? (value.length ? '\n- ' + value.join('\n- ') : 'Not supplied') : value || 'Not supplied'}`).join('\n\n');
  const references = sources.map(s => `- ${s.title || 'Source'}: ${s.url}${s.agency ? ` (${s.agency})` : ''}${s.review_status ? `; status: ${s.review_status}` : ''}${s.checked_at ? `; checked: ${s.checked_at}` : ''}${s.publication_date ? `; published: ${s.publication_date}` : ''}`).join('\n');
  return `${service.name_en} / ${service.name_bn}\n\n${guidance}\n\n${body}\n\nOfficial/reference links (as supplied):\n${references || 'No valid source URL supplied.'}`;
}
async function readBody(request) {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0, result = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY) { await reader.cancel(); return null; }
      result += decoder.decode(value, { stream: true });
    }
    return result + decoder.decode();
  } finally { reader.releaseLock(); }
}

export function createMcpHandler(records) {
  // Explicit public-record filter; do not expose raw fields, owners, team catalogue,
  // draft records, administrative endpoints, or caller-supplied paths/URLs.
  const entries = new Map();
  for (const service of records) {
    if (!citizenService(service) || !['demo', 'source_confirmed_document', 'published'].includes(service.status)) continue;
    const id = publicSlug(service.slug);
    const title = `${service.name_en} / ${service.name_bn}`;
    const name = normalizeServiceQuery(`${title} ${id}`);
    entries.set(id, { service, id, title, name });
  }
  const identify = (entry, origin) => ({ id: entry.id, title: entry.title, url: `${origin}/services/${encodeURIComponent(entry.id)}` });
  function search(query, origin) {
    const tokens = serviceTerms(query);
    if (!tokens.length) return { results: [] };
    const target = workflowSlug(query);
    const scored = [...entries.values()].map(entry => {
      const score = tokens.reduce((sum, term) => sum + (entry.name.split(' ').includes(term) ? 10 : entry.name.includes(term) ? 3 : 0), 0);
      return { entry, score: entry.service.slug === target ? score + 1000 : score };
    });
    return { results: scored.filter(x => x.score > 0).sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id)).slice(0, MAX_RESULTS).map(x => identify(x.entry, origin)) };
  }
  return async function handleMcp(request) {
    const origin = new URL(request.url).origin;
    const suppliedOrigin = request.headers.get('Origin');
    if (suppliedOrigin !== null && suppliedOrigin !== origin) return error(null, -32600, 'Origin not allowed', 403);
    if (request.method !== 'POST') return empty(405, { Allow: 'POST' }); // No standalone SSE or sessions.
    const version = request.headers.get('MCP-Protocol-Version') || '2025-03-26';
    if (!versions.has(version)) return error(null, -32600, 'Unsupported MCP-Protocol-Version', 400);
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) return error(null, -32600, 'Content-Type must be application/json', 415);
    const accept = (request.headers.get('Accept') || '').toLowerCase();
    if (!accept.includes('application/json') || !accept.includes('text/event-stream')) return error(null, -32600, 'Accept must include application/json and text/event-stream', 406);
    if (Number(request.headers.get('Content-Length')) > MAX_BODY) return error(null, -32600, 'Request too large', 413);
    let message;
    try {
      const body = await readBody(request);
      if (body === null) return error(null, -32600, 'Request too large', 413);
      message = JSON.parse(body);
    } catch { return error(null, -32700, 'Parse error', 400); }
    if (!object(message) || message.jsonrpc !== '2.0') return error(null, -32600, 'Invalid Request', 400);
    const id = message.id;
    const notification = !has(message, 'id');
    if (!notification && !(typeof id === 'string' || Number.isInteger(id))) return error(null, -32600, 'Invalid request ID', 400);
    if (typeof message.method !== 'string') {
      // Client response to a server request: accepted, though this server sends none.
      if (!notification && (has(message, 'result') || has(message, 'error'))) return empty(202);
      return error(null, -32600, 'Invalid Request', 400);
    }
    if (notification) return empty(202);
    const params = message.params === undefined ? {} : message.params;
    if (!object(params)) return error(id, -32602, 'Invalid params');
    switch (message.method) {
      case 'initialize': {
        if (typeof params.protocolVersion !== 'string' || !object(params.capabilities) || !object(params.clientInfo) || typeof params.clientInfo.name !== 'string' || typeof params.clientInfo.version !== 'string') return error(id, -32602, 'Invalid initialize params');
        return success(id, { protocolVersion: versions.has(params.protocolVersion) ? params.protocolVersion : VERSION, capabilities: { tools: { listChanged: false } }, serverInfo: { name: 'janun-public-guidance', version: '1.0.0' }, instructions: guidance });
      }
      case 'ping': return success(id, {});
      case 'tools/list':
        if (params.cursor !== undefined) return error(id, -32602, 'No additional pages');
        return success(id, { tools: version === '2025-03-26' ? tools.map(({ outputSchema: _schema, ...tool }) => { void _schema; return tool; }) : tools });
      case 'tools/call': {
        const name = params.name;
        if (name !== 'search' && name !== 'fetch') return error(id, -32602, 'Unknown tool');
        const args = params.arguments;
        const key = name === 'search' ? 'query' : 'id';
        const max = name === 'search' ? 300 : 250;
        if (!object(args) || Object.keys(args).length !== 1 || typeof args[key] !== 'string' || !args[key].trim() || args[key].length > max) return success(id, toolError(`Expected a non-empty ${key} string (maximum ${max} characters).`));
        if (name === 'search') return success(id, toolResult(search(args.query, origin), version));
        const entry = entries.get(args.id);
        if (!entry) return success(id, toolError('Public service not found. Use an ID returned by search.'));
        const sources = sourcesFor(entry.service);
        return success(id, toolResult({ ...identify(entry, origin), text: guideText(entry.service, sources), metadata: { dataset: 'bundled public catalogue', verification_status: field(entry.service.verification_status), source_count: sources.length, sources } }, version));
      }
      default: return error(id, -32601, 'Method not found');
    }
  };
}
