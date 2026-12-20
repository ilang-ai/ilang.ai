// The live count of the protocol server's use. Two sources, one ledger:
//   1. functions/_pulse-base.json: what Cloudflare recorded at the mcp.ilang.ai gateway before the server counted for itself
//      (2026-11-01 to the cutover on 2026-12-20), pulled once and kept as a file.
//   2. The rows the server writes since the cutover (functions/_pulse.js) in Workers Analytics Engine, which keeps 90 days;
//      finished days are added to a running total in KV (PULSE_KV, key "cum"), so the total outlives the rows.
// total = base + finished days since the cutover + today so far. /api/pulse serves it as JSON, /api/pulse-badge as an SVG,
// /pulse/ as the board; all cached in ten-minute buckets.
import base from './_pulse-base.json';
export const GENESIS = Date.UTC(2026, 2, 4);   // 2026-03-04, the genesis date iLang declares for itself
export const SINCE = '2026-12-20';             // the day the server began counting for itself
export const TTL = 600;
const DATASET = 'ilang_mcp';
const W30 = " FROM " + DATASET + " WHERE timestamp > NOW() - INTERVAL '30' DAY";
const HOW = 'One row per JSON-RPC message to the iLang MCP server: method, tool, client software from the User-Agent, entry host, and a keyed hash of network address and client software whose key changes monthly. Nothing a call carries is kept: no arguments, no text, no address. total = requests Cloudflare recorded at the mcp.ilang.ai gateway from ' + base.from.slice(0, 10) + ' to the cutover (base) + every message the server counted since; the 30-day figures are from the rows since the cutover only. agents = distinct hashes in the window; clients = distinct kinds of client software. Counts are weighted by _sample_interval.';

export function bucket() {
  const now = Math.floor(Date.now() / 1000), b = Math.floor(now / TTL);
  return { b, left: (b + 1) * TTL - now };
}
async function sql(env, q) {
  const r = await fetch('https://api.cloudflare.com/client/v4/accounts/' + env.CF_ACCOUNT_ID + '/analytics_engine/sql',
    { method: 'POST', headers: { Authorization: 'Bearer ' + env.CF_PULSE_TOKEN }, body: q });
  if (!r.ok) throw new Error('analytics ' + r.status);
  return ((await r.json()).data) || [];
}
const n = (v) => (v == null ? 0 : Number(v));
const rows = (list, key) => list.map((x) => ({ [key]: x[key], calls: n(x.calls), agents: n(x.agents) }));
const dayOf = (iso) => iso.slice(0, 10);
const addDays = (day, k) => new Date(Date.parse(day + 'T00:00:00Z') + k * 864e5).toISOString().slice(0, 10);

// The running total of finished days since the cutover, kept in KV and advanced from the daily rows when a day has ended.
async function cumulative(env, daily, today) {
  const yesterday = addDays(today, -1);
  let cum = null;
  try { cum = env.PULSE_KV ? await env.PULSE_KV.get('cum', 'json') : null; } catch (e) { cum = null; }
  if (!cum || !cum.through) cum = { through: addDays(SINCE, -1), total: 0 };
  if (cum.through < yesterday) {
    let add = 0;
    for (const r of daily) if (r.day > cum.through && r.day <= yesterday) add += r.calls;
    cum = { through: yesterday, total: cum.total + add, updated: new Date().toISOString() };
    try { if (env.PULSE_KV) await env.PULSE_KV.put('cum', JSON.stringify(cum)); } catch (e) {}
  }
  return cum;
}

// The body /api/pulse serves. calls is null when the counter is not configured or does not answer; the note says why.
export async function pulseData(env) {
  const nowIso = new Date().toISOString(), today = dayOf(nowIso);
  const day = Math.floor((Date.now() - GENESIS) / 864e5) + 1;
  const b = { requests: base.requests, from: base.from, until: base.until, source: base.source };
  const out = { protocol: 'iLang', genesis: '2026-03-04', day, window_days: 30, counting_since: SINCE, base: b, updated: nowIso, how: HOW };
  if (!env.CF_PULSE_TOKEN || !env.CF_ACCOUNT_ID) return Object.assign(out, { total: null, calls: null, agents: null, clients: null, note: 'counter not configured' });
  try {
    const [tot, byClient, byTool, byEntry, byMethod, byDay, lastHour] = await Promise.all([
      sql(env, 'SELECT SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents, COUNT(DISTINCT blob3) AS clients' + W30),
      sql(env, 'SELECT blob3 AS client, SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents' + W30 + ' GROUP BY client ORDER BY calls DESC LIMIT 40'),
      sql(env, 'SELECT blob2 AS tool, SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents' + W30 + " AND blob1 = 'tools/call' GROUP BY tool ORDER BY calls DESC LIMIT 40"),
      sql(env, 'SELECT blob4 AS entry, SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents' + W30 + ' GROUP BY entry ORDER BY calls DESC LIMIT 10'),
      sql(env, 'SELECT blob1 AS method, SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents' + W30 + ' GROUP BY method ORDER BY calls DESC LIMIT 20'),
      sql(env, "SELECT toStartOfInterval(timestamp, INTERVAL '1' DAY) AS d, SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents FROM " + DATASET + " WHERE timestamp > NOW() - INTERVAL '89' DAY GROUP BY d ORDER BY d"),
      sql(env, 'SELECT SUM(_sample_interval) AS calls FROM ' + DATASET + " WHERE timestamp > NOW() - INTERVAL '1' HOUR"),
    ]);
    const t = tot[0] || {};
    const daily = byDay.map((x) => ({ day: String(x.d).slice(0, 10), calls: n(x.calls), agents: n(x.agents), source: 'server' }));
    const cum = await cumulative(env, daily, today);
    const todayRow = daily.find((r) => r.day === today);
    const todayCalls = todayRow ? todayRow.calls : 0;
    const total = base.requests + cum.total + todayCalls;
    // the daily series for the chart: the gateway's days before the cutover, the server's from it
    const hist = base.by_day.filter((r) => r.day < SINCE).map((r) => ({ day: r.day, calls: r.calls, source: 'gateway' }));
    const series = hist.concat(daily.filter((r) => r.day >= SINCE));
    return Object.assign(out, { total, total_from: base.from.slice(0, 10), rate_per_hour: n((lastHour[0] || {}).calls), today_calls: todayCalls,
      cumulative: { finished_days_total: cum.total, through: cum.through },
      calls: n(t.calls), agents: n(t.agents), clients: n(t.clients),
      by_client: rows(byClient, 'client'), by_tool: rows(byTool, 'tool'), by_entry: rows(byEntry, 'entry'), by_method: rows(byMethod, 'method'),
      by_day: series });
  } catch (e) {
    return Object.assign(out, { total: null, calls: null, agents: null, clients: null, note: 'counter unavailable: ' + e.message });
  }
}
