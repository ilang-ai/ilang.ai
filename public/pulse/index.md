# iLang in use: the live board
Source: https://ilang.ai/pulse/

The protocol server, counted live: every call since 2026-11-01, who calls it and with what, refreshed every ten minutes. Counted on the server itself, kept without cookies or addresses.

## The numbers

JSON: https://ilang.ai/api/pulse (cached ten minutes, CORS open). Badge (SVG): https://ilang.ai/api/pulse-badge

- `total`: calls since `total_from` (2026-11-01): the requests Cloudflare recorded at the mcp.ilang.ai gateway before the server began counting on 2026-12-20, plus every JSON-RPC message the server has counted since. Direct calls to ilang.ai/mcp before the cutover are not in it, so it is a floor.
- `rate_per_hour`: messages in the last 60 minutes.
- `calls`, `agents`, `clients`: the last 30 days, from the server's own rows: messages, distinct agent ids, distinct kinds of client software.
- `by_client`, `by_tool`, `by_entry`, `by_method`: the last 30 days, each row with calls and agents.
- `by_day`: calls per day with the source of each day, `gateway` or `server`.
- `day`, `genesis`: the day iLang is on, from its genesis date 2026-03-04.

## How we count

One row per JSON-RPC message the iLang MCP server answers (https://mcp.ilang.ai/mcp, also ilang.ai/mcp): the method, the tool name, the client software named in the User-Agent, the host the call came in by, and an agent id, a keyed hash of the network address and that software name whose key changes every month. No arguments, no text, no address. The rows live in Cloudflare Workers Analytics Engine and go, as events without the address, to Google Analytics 4. Full statement: https://ilang.ai/privacy#counting

The Chinese site mirrors the JSON every ten minutes at https://ilang.cn/api/pulse and shows the same board at https://ilang.cn/pulse/.

---
Markdown rendering of the HTML page for agents; the HTML page is canonical.
