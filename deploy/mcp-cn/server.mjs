// mcp.ilang.cn: the iLang MCP server (ilang-ai/ilang.ai functions/mcp.js, unchanged) run under Node on a server in China.
// This file is the only new code: it turns Node's http request into the web Request the Pages function expects and gives
// it an env whose ASSETS reads the site's files from disk. Counting goes to a local JSONL (one row per message, same
// fields as functions/_pulse.js, nothing a call carries), until it is wired into the Pulse board.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as mcp from './site/functions/mcp.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(HERE, 'site', 'public');
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.ENTRY || 'mcp.ilang.cn';
// The handler builds file and page URLs from the request origin; those files live on ilang.ai, not here.
const ORIGIN = process.env.ORIGIN || 'https://ilang.ai';
const LOG = process.env.PULSE_LOG || path.join(HERE, 'pulse', 'calls.jsonl');
const TYPES = { '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.iml': 'text/plain; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.html': 'text/html; charset=utf-8' };

function fileResponse(pathname) {
  const rel = decodeURIComponent(pathname).replace(/^\/+/, '');
  const abs = path.normalize(path.join(PUBLIC, rel));
  if (!abs.startsWith(PUBLIC) || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) return new Response('not found', { status: 404 });
  return new Response(fs.readFileSync(abs), { status: 200, headers: { 'Content-Type': TYPES[path.extname(abs)] || 'application/octet-stream' } });
}
// Counting: each row goes to the local JSONL and, in small batches, to runtime.ilang.app/pulse/ingest (bearer INGEST_KEY), which
// writes it to the same Analytics Engine dataset and GA4 stream as the other doors, as door cn-mcp. The agent id is hashed here with
// the same TELEMETRY_SALT the doors use, so one agent at two doors is one agent. Nothing a call carries leaves this process.
const INGEST_URL = process.env.INGEST_URL || '', INGEST_KEY = process.env.INGEST_KEY || '';
let queue = [], timer = null;
async function flush() {
  timer = null;
  if (!INGEST_URL || !INGEST_KEY || !queue.length) { queue = []; return; }
  const rows = queue.splice(0, 200);
  try { const r = await fetch(INGEST_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + INGEST_KEY }, body: JSON.stringify({ rows }), signal: AbortSignal.timeout(15000) });
    console.log('pulse flush', rows.length, 'rows ->', r.status, (await r.text()).slice(0, 60)); }
  catch (e) { console.log('pulse flush failed', rows.length, 'rows:', String(e && e.message || e).slice(0, 80)); }
  if (queue.length) timer = setTimeout(flush, 1000);
}
const env = {
  ASSETS: { fetch: async (req) => fileResponse(new URL(req.url).pathname) },
  TELEMETRY_SALT: process.env.TELEMETRY_SALT || 'ilang-cn',
  MCP_STATS: { writeDataPoint: (row) => {
    const r = { agent: row.indexes[0], method: row.blobs[0], tool: row.blobs[1], client: row.blobs[2], entry: 'mcp.ilang.cn', ua: row.blobs[4] };
    try { fs.mkdirSync(path.dirname(LOG), { recursive: true }); fs.appendFileSync(LOG, JSON.stringify(Object.assign({ t: new Date().toISOString() }, r, { door: 'cn-mcp' })) + '\n'); } catch (e) {}
    queue.push(r); if (queue.length >= 50) flush(); else if (!timer) timer = setTimeout(flush, 2000);
  } },
};
const DESCRIPTION = JSON.stringify({ name: 'ilang', transport: 'streamable-http', endpoint: 'https://' + HOST + '/mcp', same_as: 'https://mcp.ilang.ai/mcp',
  authentication: 'none', card: 'https://' + HOST + '/.well-known/mcp/server-card.json', docs: 'https://ilang.ai/ai/' });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version', 'Access-Control-Expose-Headers': 'Mcp-Session-Id, MCP-Protocol-Version' };

async function route(request) {
  const { pathname } = new URL(request.url);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (pathname === '/mcp' || (pathname === '/' && request.method === 'POST')) {
    if (request.method === 'POST') { const pending = []; const ctx = { request, env, waitUntil: (p) => pending.push(p) }; const r = await mcp.onRequestPost(ctx); await Promise.allSettled(pending); return r; }
    if (request.method === 'GET') return mcp.onRequestGet({ request });
    if (request.method === 'HEAD') return mcp.onRequestHead({ request });
    return new Response('method not allowed', { status: 405, headers: { Allow: 'GET, HEAD, POST, OPTIONS' } });
  }
  if (pathname === '/' && (request.method === 'GET' || request.method === 'HEAD')) return new Response(DESCRIPTION, { status: 200, headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }, CORS) });
  if (pathname === '/.well-known/mcp/server-card.json') { const r = fileResponse(pathname); for (const [k, v] of Object.entries(CORS)) r.headers.set(k, v); return r; }
  if (pathname === '/healthz') return new Response(JSON.stringify({ ok: true, entry: HOST, node: process.version }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  return new Response(JSON.stringify({ error: 'not_found', endpoint: 'https://' + HOST + '/mcp' }), { status: 404, headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, CORS) });
}

http.createServer(async (req, res) => {
  try {
    const chunks = []; for await (const c of req) chunks.push(c);
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v); else if (Array.isArray(v)) headers.set(k, v.join(', '));
    // behind nginx: the caller's address and software arrive in the headers functions/_pulse.js reads
    if (!headers.get('x-ilang-entry')) headers.set('x-ilang-entry', HOST);
    const url = ORIGIN + (req.url || '/');
    const init = { method: req.method, headers };
    if (req.method !== 'GET' && req.method !== 'HEAD') init.body = Buffer.concat(chunks);
    const r = await route(new Request(url, init));
    const out = {}; r.headers.forEach((v, k) => { out[k] = v; });
    res.writeHead(r.status, out);
    if (req.method === 'HEAD') return res.end();
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ error: 'server_error', message: String(e && e.message || e) }));
  }
}).listen(PORT, '127.0.0.1', () => console.log('ilang mcp on 127.0.0.1:' + PORT + ' as ' + HOST));
