# iLang in use: the live board
Source: https://ilang.ai/pulse/

iLang's servers, counted live at three doors: the protocol server (mcp.ilang.ai, ilang.ai/mcp), the DSH MCP and site (dsh.ilang.guide) and the runtime files (runtime.ilang.app). Every call since 2026-11-01, who calls and with what, refreshed every ten minutes. Counted at the doors themselves, kept without cookies or addresses.

## The numbers

JSON: https://ilang.ai/api/pulse (cached ten minutes, CORS open). Badge (SVG): https://ilang.ai/api/pulse-badge

- `total`: calls since `total_from` (2026-11-01).
- `rate_per_hour`: calls in the last 60 minutes.
- `calls`: calls in the last 30 days.
- `clients_total`: kinds of client software.
- `peak_day`: the busiest day and its calls.
- `by_day`: calls per day.
- `day`, `genesis`: the day iLang is on, from 2026-03-04.

## How we count

One row per request or JSON-RPC message at each door: the method, the tool name or path, the client software named in the User-Agent, the host the call came in by, and an agent id, a keyed hash of the network address and that software name whose key changes every month. No arguments, no text, no address.

The Chinese site mirrors the JSON every ten minutes at https://ilang.cn/api/pulse and shows the same board at https://ilang.cn/pulse/.

---
Markdown rendering of the HTML page for agents; the HTML page is canonical.
