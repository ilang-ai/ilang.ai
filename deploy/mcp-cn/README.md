# mcp.ilang.cn, the China node of the iLang MCP server

The same `functions/mcp.js` as this site, run under Node 22 on a server in Guangzhou (Tencent Cloud Lighthouse), behind nginx with a Let's Encrypt certificate. For agents in China; `mcp.ilang.ai` stays the global endpoint. Both answer the same.

- `server.mjs`: the only code of its own. Turns Node's http request into the web Request the Pages function expects, gives it an `env` whose `ASSETS` reads this site's files from disk, and sends one count row per JSON-RPC message to `runtime.ilang.app/pulse/ingest` (door `cn-mcp`), which writes it where the other doors write. Nothing a call carries leaves the process.
- `ilang-mcp.service`: systemd unit (user `ilang`, 127.0.0.1:8787, `EnvironmentFile=/etc/ilang-mcp.env` holding TELEMETRY_SALT, INGEST_KEY, INGEST_URL).
- `nginx/`: the site (TLS; `/` negotiates on Accept: a page for people, `/index.md` for text/markdown, the JSON description otherwise; everything else to Node) and the default server that drops unknown host names.
- `page/`: the built page served at `/` (Astro + Tailwind build output; its source is not in this repository).
- `.github/workflows/mcp-cn.yml`: on a push to main that touches the MCP server, the files it reads, the two products or this folder, the workflow assembles the bundle, rsyncs it and the page to the node as the `deploy` user, restarts the service and checks that the node's tool list is byte for byte the global one.

Counting: the China node is the fourth door of the Pulse board (https://ilang.ai/pulse/); its rows reach Workers Analytics Engine through the ingest route of the runtime Worker (`runtime-ilang-app`). See `functions/_pulse.js` and `functions/_pulsedata.js`.
