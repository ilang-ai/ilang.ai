// The live count of iLang's use at its three doors: the protocol server (mcp.ilang.ai, ilang.ai/mcp), the DSH MCP and site
// (dsh.ilang.guide) and the runtime files (runtime.ilang.app). Two sources, one ledger:
//   1. functions/_pulse-base.json: what Cloudflare recorded at each door before that door counted for itself (the gateway from
//      2026-11-01, the other two from 2026-11-20, to their cutovers on 2026-12-20), pulled once and kept as a file.
//   2. The rows the doors write since (functions/_pulse.js here, pulse.mjs in the two Workers) in Workers Analytics Engine, which
//      keeps 90 days; finished days are added to a running total in KV (PULSE_KV, key "cum"), so the total outlives the rows.
// total = the doors' bases + finished days since the cutover + today so far. /api/pulse serves it as JSON, /api/pulse-badge as an SVG,
// /pulse/ as the board; all cached in ten-minute buckets.
import base from './_pulse-base.json';
export const GENESIS = Date.UTC(2026, 2, 4);   // 2026-03-04, the genesis date iLang declares for itself
export const SINCE = '2026-12-20';             // the day the server began counting for itself
export const TTL = 600;
const DATASET = 'ilang_mcp';
const W30 = " FROM " + DATASET + " WHERE timestamp > NOW() - INTERVAL '30' DAY";
const HOW = 'Running totals. total = what Cloudflare recorded at each door before its cutover (doors) + every row the doors counted since. since = the rows since the cutover: calls, agents (distinct agent ids, added up month by month because the id changes monthly), clients (distinct kinds of client software). by_client, by_tool, by_entry, by_method = the same running totals per key. calls = the last 30 days at the three doors; calls_rows_30d, agents_30d, clients_30d = the rows of the last 30 days. One row per request or JSON-RPC message at each of the three doors of iLang (the protocol server mcp.ilang.ai and ilang.ai/mcp, the DSH MCP and site dsh.ilang.guide, the runtime files runtime.ilang.app): method, tool or path, client software from the User-Agent, host, door, and a keyed hash of network address and client software whose key changes monthly. Nothing a call carries is kept: no arguments, no text, no address. total = what Cloudflare recorded at each door before it counted for itself (see doors) + every row counted since; the 30-day figures are from the rows only. agents = distinct hashes in the window; clients = distinct kinds of client software. Counts are weighted by _sample_interval.';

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

// The ledger: running totals since the cutover that only grow. Finished days add their calls per client, tool, door and
// method; finished months add their distinct agents (the agent id changes monthly, so months are the unit of "distinct").
// Kept in KV (PULSE_KV, key "ledger") so the totals outlive the 90 days of rows; the current day and month are read live.
const DIMS = { client: 'blob3', tool: 'blob2', entry: 'blob4', method: 'blob1', door: 'blob6' };
const at = (day) => "toDateTime('" + day + " 00:00:00')";
const monthOf = (day) => day.slice(0, 7);
const monthStart = (m) => m + '-01';
const nextMonth = (m) => { const [y, mo] = m.split('-').map(Number); return (mo === 12 ? (y + 1) + '-01' : y + '-' + String(mo + 1).padStart(2, '0')); };
const addInto = (map, rows, key, field) => { for (const r of rows) { const k = String(r[key] == null ? '' : r[key]) || '(none)'; map[k] = (map[k] || 0) + n(r[field]); } };
const doorKey = (k) => (k === '(none)' || k === '' ? 'mcp' : k);  // rows written before the door mark belong to the protocol server
async function sums(env, fromDay, toDay) {
  // calls per dimension and in all, for timestamp in [fromDay, toDay)
  const w = ' FROM ' + DATASET + ' WHERE timestamp >= ' + at(fromDay) + (toDay ? ' AND timestamp < ' + at(toDay) : '');
  const [tot, ...dims] = await Promise.all([sql(env, 'SELECT SUM(_sample_interval) AS calls' + w)].concat(
    Object.keys(DIMS).map((d) => sql(env, 'SELECT ' + DIMS[d] + ' AS k, SUM(_sample_interval) AS calls' + w + ' GROUP BY k LIMIT 500'))));
  const out = { total: n((tot[0] || {}).calls), calls: {} };
  Object.keys(DIMS).forEach((d, x) => { out.calls[d] = {}; addInto(out.calls[d], dims[x], 'k', 'calls'); });
  return out;
}
async function distincts(env, fromDay, toDay) {
  // distinct agents in all and per client, tool, door and method, for timestamp in [fromDay, toDay)
  const w = ' FROM ' + DATASET + ' WHERE timestamp >= ' + at(fromDay) + (toDay ? ' AND timestamp < ' + at(toDay) : '');
  const [tot, ...dims] = await Promise.all([sql(env, 'SELECT COUNT(DISTINCT index1) AS agents, COUNT(DISTINCT blob3) AS clients' + w)].concat(
    Object.keys(DIMS).map((d) => sql(env, 'SELECT ' + DIMS[d] + ' AS k, COUNT(DISTINCT index1) AS agents' + w + ' GROUP BY k LIMIT 500'))));
  const out = { agents: n((tot[0] || {}).agents), clients: n((tot[0] || {}).clients), by: {} };
  Object.keys(DIMS).forEach((d, x) => { out.by[d] = {}; addInto(out.by[d], dims[x], 'k', 'agents'); });
  return out;
}
async function ledger(env, today) {
  const yesterday = addDays(today, -1);
  let L = null;
  try { L = env.PULSE_KV ? await env.PULSE_KV.get('ledger', 'json') : null; } catch (e) { L = null; }
  if (!L || !L.through) L = { through: addDays(SINCE, -1), total: 0, calls: { client: {}, tool: {}, entry: {}, method: {}, door: {} }, months: {} };
  for (const d of Object.keys(DIMS)) if (!L.calls[d]) L.calls[d] = {};
  let changed = false;
  if (L.through < yesterday) {
    const add = await sums(env, addDays(L.through, 1), today);
    L.total += add.total;
    for (const d of Object.keys(DIMS)) for (const k of Object.keys(add.calls[d])) L.calls[d][k] = (L.calls[d][k] || 0) + add.calls[d][k];
    L.through = yesterday; changed = true;
  }
  for (let m = monthOf(SINCE); m < monthOf(today); m = nextMonth(m)) {
    if (L.months[m]) continue;
    L.months[m] = await distincts(env, monthStart(m), monthStart(nextMonth(m))); changed = true;
  }
  if (changed) { L.updated = new Date().toISOString(); try { if (env.PULSE_KV) await env.PULSE_KV.put('ledger', JSON.stringify(L)); } catch (e) {} }
  // the live part: days after the ledger, and the current month's distincts
  const live = await sums(env, addDays(L.through, 1), null);
  const cur = await distincts(env, monthStart(monthOf(today)), null);
  const calls = {}, agents = {};
  for (const d of Object.keys(DIMS)) {
    calls[d] = Object.assign({}, L.calls[d]);
    for (const k of Object.keys(live.calls[d])) calls[d][k] = (calls[d][k] || 0) + live.calls[d][k];
    agents[d] = {};
    for (const m of Object.keys(L.months)) for (const k of Object.keys(L.months[m].by[d] || {})) agents[d][k] = (agents[d][k] || 0) + L.months[m].by[d][k];
    for (const k of Object.keys(cur.by[d])) agents[d][k] = (agents[d][k] || 0) + cur.by[d][k];
  }
  const agentsTotal = Object.keys(L.months).reduce((a, m) => a + n(L.months[m].agents), 0) + cur.agents;
  const table = (d) => Object.keys(calls[d]).map((k) => ({ [d]: k, calls: calls[d][k], agents: agents[d][k] || 0 })).sort((a, b) => b.calls - a.calls);
  const byDoor = {}; for (const k of Object.keys(calls.door)) byDoor[doorKey(k)] = (byDoor[doorKey(k)] || 0) + calls.door[k];
  return { since_total: L.total + live.total, through: L.through, today_calls: live.total, months: Object.keys(L.months).length + 1, by_door: byDoor,
    agents_total: agentsTotal, clients_total: Object.keys(calls.client).length, agents_month: cur.agents,
    by_client: table('client').slice(0, 60), by_tool: table('tool').filter((r) => r.tool && !r.tool.startsWith('/') && r.tool !== '(none)').slice(0, 60), by_entry: table('entry').slice(0, 20), by_method: table('method').slice(0, 40) };
}

// The body /api/pulse serves. calls is null when the counter is not configured or does not answer; the note says why.
export async function pulseData(env) {
  const nowIso = new Date().toISOString(), today = dayOf(nowIso);
  const day = Math.floor((Date.now() - GENESIS) / 864e5) + 1;
  const b = { requests: base.requests, doors: base.doors.map((d) => ({ door: d.door, requests: d.requests, from: d.from, until: d.until, source: d.source })) };
  const out = { protocol: 'iLang', genesis: '2026-03-04', day, window_days: 30, counting_since: SINCE, base: b, updated: nowIso, how: HOW };
  if (!env.CF_PULSE_TOKEN || !env.CF_ACCOUNT_ID) return Object.assign(out, { total: null, calls: null, agents: null, clients: null, note: 'counter not configured' });
  try {
    const [tot, byDay, lastHour, byDoor, led] = await Promise.all([
      sql(env, 'SELECT SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents, COUNT(DISTINCT blob3) AS clients' + W30),
      sql(env, "SELECT toStartOfInterval(timestamp, INTERVAL '1' DAY) AS d, SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents FROM " + DATASET + " WHERE timestamp > NOW() - INTERVAL '89' DAY GROUP BY d ORDER BY d"),
      sql(env, 'SELECT SUM(_sample_interval) AS calls FROM ' + DATASET + " WHERE timestamp > NOW() - INTERVAL '1' HOUR"),
      sql(env, 'SELECT blob6 AS door, SUM(_sample_interval) AS calls, COUNT(DISTINCT index1) AS agents' + W30 + ' GROUP BY door ORDER BY calls DESC LIMIT 10'),
      ledger(env, today),
    ]);
    const t = tot[0] || {};
    const daily = byDay.map((x) => ({ day: String(x.d).slice(0, 10), calls: n(x.calls), agents: n(x.agents), source: 'server' }));
    const total = base.requests + led.since_total;
    // the daily series for the chart: what Cloudflare recorded at the doors before the cutover day, the doors' own rows from it
    const hist = {};
    for (const d of base.doors) for (const r of d.by_day) if (r.day < SINCE) hist[r.day] = (hist[r.day] || 0) + r.calls;
    const series = Object.keys(hist).sort().map((day) => ({ day, calls: hist[day], source: 'cloudflare' })).concat(daily.filter((r) => r.day >= SINCE));
    let peak = { day: null, calls: 0 };
    for (const r of series) if (r.calls > peak.calls) peak = { day: r.day, calls: r.calls };
    const from30 = addDays(today, -29);
    let calls30 = 0;
    for (const r of series) if (r.day >= from30) calls30 += r.calls;
    const doors = base.doors.map((d) => ({ door: d.door, name: d.name, hosts: d.hosts, base_requests: d.requests, base_from: d.from, base_until: d.until,
      calls_since: n(led.by_door[d.door]), calls_total: d.requests + n(led.by_door[d.door]),
      calls_30d: n((byDoor.find((x) => (x.door || 'mcp') === d.door) || {}).calls), agents_30d: n((byDoor.find((x) => (x.door || 'mcp') === d.door) || {}).agents) }));
    return Object.assign(out, { total, total_from: '2026-11-01', rate_per_hour: n((lastHour[0] || {}).calls), today_calls: led.today_calls, doors,
      since: { from: SINCE, calls: led.since_total, agents: led.agents_total, clients: led.clients_total, ledger_through: led.through, months: led.months },
      peak_day: peak, agents_total: led.agents_total, clients_total: led.clients_total, agents_month: led.agents_month,
      calls: calls30, calls_rows_30d: n(t.calls), agents_30d: n(t.agents), clients_30d: n(t.clients),
      by_client: led.by_client, by_tool: led.by_tool, by_entry: led.by_entry, by_method: led.by_method,
      by_day: series });
  } catch (e) {
    return Object.assign(out, { total: null, calls: null, agents: null, clients: null, note: 'counter unavailable: ' + e.message });
  }
}
