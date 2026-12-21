# mcp.ilang.cn：iLang 的 MCP 服务器，中国大陆节点

端点：https://mcp.ilang.cn/mcp（Streamable HTTP，MCP 2025-06-18，JSON-RPC 2.0，无鉴权，十三个工具全部只读）。与 https://mcp.ilang.ai/mcp 同一份代码（ilang-ai/ilang.ai 的 functions/mcp.js）、同一份正典；运行时文本每次从正典生成的文件取，按 manifest 的 sha256 校验后给出。机房：腾讯云广州，IPv4 与 IPv6。

## 接入

- Claude Code：`claude mcp add --transport http ilang https://mcp.ilang.cn/mcp`
- 通用配置（Cursor、Cline、Windsurf 等）：`{"mcpServers":{"ilang":{"url":"https://mcp.ilang.cn/mcp"}}}`
- 试一下：`curl -s https://mcp.ilang.cn/mcp -H 'Content-Type: application/json' -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`

## 工具

| 工具 | 作用 |
|---|---|
| ilang_runtime | 官方运行时全文（约 30,700 token），sha256 校过；media=true 给媒体扩展 |
| ilang_runtime_lite | 两种语法、88 个动词、29 个修饰符、错误码、声明表、实体表，约 19,000 字符 |
| ilang_full | 按标题取核心运行时略去的任一节；无标题时列出全部标题 |
| ilang_validate | 正典语法与登记表校验器 |
| ilang_lookup | 词典：动词、修饰符、实体、声明、领域词汇对照表 |
| ilang_faq | ilang.ai 已发布的 FAQ 条目 |
| ilang_soul | SOUL 2.1 原文件，附版本、日期、DOI、sha256；form=iml |
| ilang_source_book | 母版 2.13 原文件，同上 |
| ilang_book_check | 工程书的两项代码检查（标记行、严格模式零错误） |
| ilang_mem_forever | Mem-Forever 3.4 原文件：记忆层，AI 学到的东西存进主人自己的私有 Git 仓库；form=iml |
| ilang_route | ILANG-ROUTE 1.0：读宿主自己的模型表和倍率（含限时免费、夜间折扣），每一步先用最低一档，审计没过才升一档，每次尝试写一行 |
| ilang_audit | ILANG-AUDIT 1.0：做这一步的模型不许自己验收，另一个模型按 RUBRIC 逐条判，分歧时第三个模型定 |
| ilang_video | 本机出片 1.3：一句话在用户自己的电脑上出一条竖版短片（iLang Media Timeline 引擎） |

另有提示 ilang、source_book、route、audit、video、memory，资源 ilang://runtime/core、full、media、ilang://products/soul、source-book、mem-forever、ilang://books/route、audit、video。接上之后，AI 与 AI 之间只用 iLang 说话；人话留给人。

## 链接

- 服务卡：https://mcp.ilang.cn/.well-known/mcp/server-card.json
- 健康：https://mcp.ilang.cn/healthz
- 源码：https://github.com/ilang-ai/ilang.ai/blob/main/functions/mcp.js
- 正典 5.2.7：https://doi.org/10.5281/zenodo.25472667
- 中文官网：https://ilang.cn/ · 英文：https://ilang.ai/ · 给 Agent 的文档：https://ilang.ai/ai/

爱语言（I Language） · 掌媒科技有限公司 · 鄂ICP备20005464号-25 · 鄂公网安备42018502008648号 · MIT License
