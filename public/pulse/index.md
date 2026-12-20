# iLang in use: the live board
Source: https://ilang.ai/pulse/

iLang's servers, counted live at three doors: the protocol server (mcp.ilang.ai, ilang.ai/mcp), the DSH MCP and site (dsh.ilang.guide) and the runtime files (runtime.ilang.app). Every call since 2026-11-01, who calls and with what, refreshed every ten minutes. Counted at the doors themselves, kept without cookies or addresses.

## The numbers

JSON: https://ilang.ai/api/pulse (cached ten minutes, CORS open). Badge (SVG): https://ilang.ai/api/pulse-badge

- `total`: calls at the three doors since `total_from` (2026-11-01): what Cloudflare recorded at each door before it began counting for itself on 2026-12-20 (the gateway from 2026-11-01, the other two from 2026-11-20, as far back as Cloudflare keeps), plus every row the doors have counted since. Direct calls to ilang.ai/mcp before the cutover are not in it, so it is a floor.
- `doors`: each door with its base, its hosts and its last 30 days.
- `rate_per_hour`: messages in the last 60 minutes.
- `since`: the rows since 2026-12-20, running: calls, agents (distinct agent ids, added up month by month), clients (distinct kinds of client software). Also `agents_total`, `clients_total`, `peak_day`.
- `calls`, `calls_rows_30d`, `agents_30d`, `clients_30d`: the last 30 days: at the three doors; the doors' own rows.
- `by_client`, `by_tool`, `by_entry`, `by_method`: running totals since 2026-12-20, each row with calls and agents.
- `by_day`: calls per day with the source of each day, `cloudflare` (before the cutover) or `server` (the doors themselves).
- `day`, `genesis`: the day iLang is on, from its genesis date 2026-03-04.

## How we count

One row per request or JSON-RPC message at each door: the method, the tool name or path, the client software named in the User-Agent, the host the call came in by, and an agent id, a keyed hash of the network address and that software name whose key changes every month. No arguments, no text, no address.

The Chinese site mirrors the JSON every ten minutes at https://ilang.cn/api/pulse and shows the same board at https://ilang.cn/pulse/.

---
Markdown rendering of the HTML page for agents; the HTML page is canonical.
