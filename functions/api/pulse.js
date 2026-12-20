// The live count of the protocol server's use, read from the rows the server writes (functions/_pulse.js): calls,
// distinct agents and kinds of client software over the last 30 days, by tool, by client and by entry host. The home
// page reads it; anyone may. Nothing here identifies anyone: the rows hold no address and no text. Cached in ten-minute buckets.
import { json } from '../_lib.js';
const GENESIS = Date.UTC(2026, 2, 4);   // 2026-03-04, the genesis date iLang declares for itself
const SINCE = '2026-12-20';             // the day counting began; nothing before it is in these numbers
const DATASET = 'ilang_mcp';
const WINDOW = " FROM " + DATASET + " WHERE timestamp > NOW() - INTERVAL '30' DAY";
const HOW = 'One row per JSON-RPC message to the iLang MCP server: method, tool, client software from the User-Agent, entry host, and a keyed hash of network address and client software whose key changes monthly. Nothing a call carries is kept: no arguments, no text, no address. agents = distinct hashes in the window; clients = distinct kinds of client software. Counts are weighted by _sample_interval.';

async function sql(env, q) {
  const r = await fetch('https://api.cloudflare.com/client/v4/accounts/' + env.CF_ACCOUNT_ID + '/analytics_engine/sql',
    { method: 'POST', headers: { Authorization: 'Bearer ' + env.CF_PULSE_TOKEN }, body: q });
  if (!r.ok) throw new Error('analytics ' + r.status);
  return ((await r.json()).data) || [];
}
const n = (v) => (v == null ? 0 : Number(v));
const rows = (list, key) => list.map((x) => ({ [key]: x[key], calls: n(x.calls), agents: n(x.agents) }));

export async function onRequestGet(context) {
  const { request, env, waitUntil } = context;
  // The cache key carries the ten-minute bucket, so an entry ends with its bucket and never needs purging.
  const TTL = 600, now = Math.floor(Date.now() / 1000), bucket = Math.floor(now / TTL), left = (bucket + 1) * TTL - now;
  const key = new Request(new URL(request.url).origin + '/api/pulse?b=' + bucket, { method: 'GET' });
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return hit;
  const day = Math.floor((Date.now() - GENESIS) / 864e5) + 1;
  const base = { protocol: 'iLang', genesis: '2026-03-04', day, window_days: 30, counting_since: SINCE, updated: new Date().toISOString(), how: HOW };
  if (!env.CF_PULSE_TOKEN || !env.CF_ACCOUNT_ID) return json(Object.assign(base, { calls: null, agents: null, clients: null, note: 'counter not configured' }), 200, { 'Cache-Control': 'no-store' });
  let body;
  try {
    const [tot, byClient, byTool, byEntry, byMethod] = await Promise.all([
      sql(env, 'SELECT SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents, COUNT(DISTINCT blob3) AS clients' + WINDOW),
      sql(env, 'SELECT blob3 AS client, SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents' + WINDOW + ' GROUP BY client ORDER BY calls DESC LIMIT 40'),
      sql(env, 'SELECT blob2 AS tool, SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents' + WINDOW + " AND blob1 = 'tools/call' GROUP BY tool ORDER BY calls DESC LIMIT 40"),
      sql(env, 'SELECT blob4 AS entry, SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents' + WINDOW + ' GROUP BY entry ORDER BY calls DESC LIMIT 10'),
      sql(env, 'SELECT blob1 AS method, SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents' + WINDOW + ' GROUP BY method ORDER BY calls DESC LIMIT 20'),
    ]);
    const t = tot[0] || {};
    body = Object.assign(base, { calls: n(t.calls), agents: n(t.agents), clients: n(t.clients),
      by_client: rows(byClient, 'client'), by_tool: rows(byTool, 'tool'), by_entry: rows(byEntry, 'entry'), by_method: rows(byMethod, 'method') });
  } catch (e) {
    return json(Object.assign(base, { calls: null, agents: null, clients: null, note: 'counter unavailable: ' + e.message }), 200, { 'Cache-Control': 'no-store' });
  }
  const res = json(body, 200, { 'Cache-Control': 'public, max-age=' + left });
  if (typeof waitUntil === 'function') waitUntil(cache.put(key, res.clone()));
  return res;
}
