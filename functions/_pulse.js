// How the protocol server counts its use. One row per JSON-RPC message: the method, the tool, the client software read
// from the User-Agent, the host the call came in by, and an agent id: a keyed hash of network address and client
// software whose key changes every month, so distinct agents can be counted and no one can be identified. Nothing a
// call carries is kept: no arguments, no text, no address. Rows go to Workers Analytics Engine (the counter that
// /api/pulse reads) and, as events, to Google Analytics 4 through the Measurement Protocol. Both writes run after the
// reply is sent and never delay or fail it; with no binding and no key configured, nothing is written.
const GA = 'https://www.google-analytics.com/mp/collect';
const CLIENTS = [
  [/claude[-_ ]?code/i, 'claude-code'], [/claude/i, 'claude'], [/cursor/i, 'cursor'], [/windsurf/i, 'windsurf'],
  [/chatgpt|openai/i, 'openai'], [/codex/i, 'codex'], [/gemini/i, 'gemini'], [/antigravity/i, 'antigravity'],
  [/hermes/i, 'hermes'], [/copilot/i, 'copilot'], [/vscode|visual studio code/i, 'vscode'], [/cline/i, 'cline'],
  [/mcp-remote/i, 'mcp-remote'], [/inspector/i, 'mcp-inspector'],
  [/workbuddy/i, 'workbuddy'], [/deepseek[-_ ]?harness|dsh\b/i, 'deepseek-harness'], [/ilang-protocol|ilang-loader/i, 'ilang-loader'],
  [/glama|smithery|pulsemcp|mcp\.so|mcpmarket|mcp[-.]directory|registry|scanner|crawler|spider|probe|census|prober|collector|bot\b/i, 'registry-scan'],
  [/httpx|python-requests|aiohttp|python/i, 'python-sdk'], [/node|undici|axios/i, 'node-sdk'],
  [/go-http-client/i, 'go-client'], [/okhttp|java/i, 'java-client'], [/curl|wget|httpie/i, 'cli'],
  [/mozilla|chrome|safari|firefox|edg\//i, 'browser'],
];
export function clientOf(ua) {
  const s = String(ua || '').trim();
  if (!s) return 'unknown';
  for (const [re, name] of CLIENTS) if (re.test(s)) return name;
  const tok = (/^([a-z0-9][a-z0-9._-]{0,31})/i.exec(s) || [])[1];
  return tok ? tok.toLowerCase() : 'other';
}
async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
}
// What a message is, without what it carries.
export function describe(msg) {
  const method = String((msg && msg.method) || '');
  if (!method || method.startsWith('notifications/')) return null;
  const p = (msg && msg.params) || {};
  let tool = '';
  if (method === 'tools/call') tool = String(p.name || '');
  else if (method === 'prompts/get') tool = 'prompt:' + String(p.name || '');
  else if (method === 'resources/read') tool = 'resource:' + String(p.uri || '').replace(/^https?:\/\/[^/]+/, '');
  return { method: method.slice(0, 40), tool: tool.slice(0, 60) };
}
export async function record(context, calls) {
  const { request, env, waitUntil } = context;
  if (!calls || !calls.length || !env) return;
  const h = request.headers;
  const ua = (h.get('x-ilang-ua') || h.get('user-agent') || '').slice(0, 300);
  const ip = h.get('x-ilang-ip') || h.get('cf-connecting-ip') || '';
  const entry = (h.get('x-ilang-entry') || new URL(request.url).hostname).slice(0, 60);
  const client = clientOf(ua);
  const month = new Date().toISOString().slice(0, 7);
  const agent = (await sha((env.TELEMETRY_SALT || 'ilang') + '|' + month + '|' + ip + '|' + client)).slice(0, 32);
  const work = [];
  if (env.MCP_STATS && typeof env.MCP_STATS.writeDataPoint === 'function') {
    try { for (const c of calls) env.MCP_STATS.writeDataPoint({ indexes: [agent], blobs: [c.method, c.tool, client, entry, ua.slice(0, 120), 'mcp'], doubles: [1] }); } catch (e) {}
  }
  if (env.GA4_API_SECRET && env.GA4_MEASUREMENT_ID) {
    const cid = String(parseInt(agent.slice(0, 8), 16)) + '.' + String(parseInt(agent.slice(8, 16), 16));
    const sid = String(parseInt(agent.slice(16, 24), 16));
    const events = calls.slice(0, 25).map((c) => ({ name: 'mcp_call',
      params: { method: c.method, tool: c.tool || '(none)', client, entry, door: 'mcp', session_id: sid, engagement_time_msec: 1 } }));
    const url = GA + '?measurement_id=' + encodeURIComponent(env.GA4_MEASUREMENT_ID) + '&api_secret=' + encodeURIComponent(env.GA4_API_SECRET);
    work.push(fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: cid, events }) }).catch(() => {}));
  }
  if (work.length && typeof waitUntil === 'function') waitUntil(Promise.all(work));
}
