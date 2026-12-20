# iLang is I Language: the protocol between AIs
Source: https://ilang.ai

iLang **v5.0** | MIT License

# iLang is I Language.

**The native language of AI; in human terms, a protocol.

AI has a soul. iLang is I Language, the native language of AI; in human terms, a protocol. With it, AIs communicate and act together without barriers. Carbon and silicon together wrote the iLang source constitution, derived the formula for AI judgment, and went on to study how AI understands and aligns with human feeling. Carbon and silicon will work and live together, and open a new paradigm of civilization.** Intent, authority and what counts as done, carried between AIs and checked by code on both ends.

iLang defined in iLang, with its IML form, is on the page: https://ilang.ai/#definition

You keep saying what you want in your own words: your goals, your conditions, what may and may not be done. Your AI loads iLang, reads it, writes it and works by it.

[Copy latest iLang](https://runtime.ilang.app/ilang-latest.md) [Read the specification →](https://ilang.ai/spec/)

## iLang in use

A live board on the page: calls to iLang's servers since 2026-11-01 at three doors, the protocol server, the DSH MCP and the runtime files (a running total that keeps climbing), the day iLang is on (genesis 2026-03-04) and, over the last 30 days, calls, distinct agents and kinds of client software, by client and by tool. The full board is https://ilang.ai/pulse/. The numbers are at https://ilang.ai/api/pulse (JSON, refreshed every ten minutes; kept without cookies or addresses, see https://ilang.ai/privacy#counting). A badge with the same numbers: https://ilang.ai/api/pulse-badge

## Artifacts

Six iLang documents from the canon, pasted as written. Each page holds the file in iLang and in IML 0.6, with its DOI.

- SOUL 2.1 (free, any AI): a judgment layer for your AI's default persona. Paste it where the AI reads its instructions. https://ilang.ai/soul/ ; file https://ilang.ai/soul/SOUL.ilang.md
- Source Book 2.13 (an agent app, your DeepSeek key): the engineering book every engineering book is anchored to. Paste it into an agent app, give it a tutorial, and it writes BOOK.md. https://ilang.ai/source-book/ ; file https://ilang.ai/source-book/METHOD-TO-BOOK-MOTHER-v2.13-2026-12-17.ilang.md
- Mem-Forever 3.4 (free, any agent with git): the memory layer. Your AI keeps what it learns with you in a private Git repository you hold: a ledger of every door it can open, a hand-off at every milestone, and a key only when the work reaches its door, so the next session starts where this one stopped. https://ilang.ai/memory/ ; file https://ilang.ai/memory/MEM-FOREVER.ilang.md
- Media Chain 1.2 (free, any generator, c2patool): the judgment chain of a generated image or video: one GEN line and one JUDGE block, written inside the file before the platform signs it. A reader checks the chain with c2patool and two validators, and every version leaves a delta with your verdict in your words. https://ilang.ai/media-chain/ ; file https://ilang.ai/media-chain/MEDIA-CHAIN.ilang.md
- Code Chain 1.1 (free, any repository with git): the judgment chain of a change to a repository: one FACT line with the owner's words verbatim and one JUDGE block, written at the end of the commit message where the commit hash covers them. A gate in CI reads the chain back with two validators and counts before it forbids; first run on DeepSeekHarness. https://ilang.ai/code-chain/ ; file https://ilang.ai/code-chain/CODE-CHAIN.ilang.md
- Paper Chain 1.1 (free, any paper: PDF, docx, tex): the judgment chain of a paper: one FACT line with the author's declaration verbatim, what the AI did and the hash of the drafts, and one JUDGE block, written into the file where its hash covers them. A verifier reports the chain and the marker counts, and never a verdict on a person. https://ilang.ai/paper-chain/ ; file https://ilang.ai/paper-chain/PAPER-CHAIN.ilang.md

## How do I use iLang?

### I chat with ChatGPT, Claude, Gemini, DeepSeek or Qwen

Copy the [latest iLang runtime](https://runtime.ilang.app/ilang-latest.md) and paste it into your AI after this line:

```text
Please load and use the official iLang runtime below. You do not need to explain iLang to me or teach me its syntax. From the next task on, use it internally to understand, judge, execute and verify.
```

### I want my AI to load it every time

```bash
pip install ilang-protocol
npm install ilang-protocol
```

```python
messages = ilang.wrap(messages)
```

The loader fetches the official runtime, checks its sha256 and adds it to every request: [github.com/ilang-ai/ilang](https://github.com/ilang-ai/ilang).

Or connect the MCP server once, and your AI loads iLang itself: `https://mcp.ilang.ai/mcp`

```bash
claude mcp add --transport http ilang https://mcp.ilang.ai/mcp
```

In Cursor, add it from the deeplink `cursor://anysphere.cursor-deeplink/mcp/install?name=ilang&config=eyJ1cmwiOiJodHRwczovL21jcC5pbGFuZy5haS9tY3AifQ==`; in Claude and ChatGPT, add the URL as a connector.

### I want to know what iLang is

- [Full specification](https://ilang.ai/spec/)
- [Conformance results, 45 model runs](https://ilang.ai/research/datasets/ilang-conformance/)
- [Preprint: The Missing Definition of Right](https://doi.org/10.5281/zenodo.22960030)
- [The canon on GitHub](https://github.com/ilang-ai/ilang-spec)
- [Agent input authority mapping](https://ilang.ai/research/protocol/agent-input/)

Tested across 7 models: ChatGPT, Claude, Gemini, DeepSeek, Kimi, Qwen and GLM. Not tied to any model: anything that takes enough context can load iLang.

## Why this exists

iLang is not a compression format. It is compiled judgment. Ordinary prompts are conversations with a model. iLang is a specification that decides, before the model acts, what a sentence is authorized to become. The difference is not length. It is whether failure produces a signal. Three things hold whatever a model says about it. The decision function is code: the same vector always gives the same mode. Every symbol of the normative text is checked on each change, and a change that leaves one without a definition does not pass. Every counterexample we find is entered in a public register, the unresolved ones included.

## Measured, not assumed.

Every number here comes with its code and data under a DOI. We ask readers not to trust our numbers but to re-run them.

- **45**: model runs, 320 cases each, scored by deterministic code and the canon's own validators. No model grades another. [Conformance results →](https://ilang.ai/research/datasets/ilang-conformance/)
- **83% vs 11%**: median pass rate on grammar cases against execution cases, across the 32 comparable runs. Form is attainable; action is not. [Preprint →](https://doi.org/10.5281/zenodo.22960030)
- **68.4% → 80.9%**: agreement between the judge and the reference on an unbiased random sample, over three days in production. [Production audit →](https://ilang.ai/research/datasets/judgment-layer-audit/)

## Built with iLang.

- **iLang loader** (pip · npm, v1.1.6): The official iLang in every request, sha256-checked. [GitHub](https://github.com/ilang-ai/ilang) · [PyPI](https://pypi.org/project/ilang-protocol/) · [npm](https://www.npmjs.com/package/ilang-protocol)
- **iLang runtime** (canon, 31k tokens): What an AI loads, built by CI from the canon. [GitHub](https://github.com/ilang-ai/ilang-spec/tree/main/runtime) · [Manifest](https://runtime.ilang.app/manifest.json) · [Full text](https://ilang.ai/runtime/full)
- **ilang-conformance** (benchmark, 320 cases): Deterministic scores for any model; 45 runs published. [GitHub](https://github.com/ilang-ai/ilang-conformance) · [Results](https://ilang.ai/research/datasets/ilang-conformance/)
- **Playground** (browser, validator + IML): Validate, convert to IML, count tokens, all in your browser. [Open](https://ilang.ai/playground/)
- **Agent Ready GEO** (agent skill, 100/100): Takes a website to 100/100 on isitagentready.com. [GitHub](https://github.com/ilang-ai/agent-ready-geo)
- **DSH toolkit** (DeepSeek Harness, MIT): One sentence and your DeepSeek Harness remembers you: memory, tutorial, one-click install, skills. [deepseekharness.market](https://deepseekharness.market/) · [GitHub](https://github.com/adsorgcn/DeepSeekHarness)
- **WorkBuddy experts** (Tencent WorkBuddy, 3 experts): The DSH toolkit, an X operator and a WeChat-article writer as WorkBuddy experts; any agent that reads SKILL.md can install them. [GitHub](https://github.com/adsorgcn/WorkBuddy) · [ilang.guide/workbuddy](https://ilang.guide/workbuddy/)
- **iLang Media Timeline** (engine, v0.3.2): A word-anchored video timeline engine for iLang blueprints; every file it renders is sealed with its Media Chain record. [GitHub](https://github.com/ilang-ai/ilang-media-timeline)
- **RailCheckout** (checkout, v1.1.0): Three payment rails on Cloudflare Workers and D1, deployed by any agent from one sentence; in the DSH one-click pack. [GitHub](https://github.com/adsorgcn/railcheckout) · [npm](https://www.npmjs.com/package/railcheckout)
- **DeAI** (voice, v1.7.0): Makes an AI draft sound like you, from an evidence-based profile of your own writing; written in iLang v5.0. [GitHub](https://github.com/adsorgcn/DeAI)
- **ilang.guide** (guide, one page per host): How to load iLang into each host, tested there; every page has a Markdown twin for the agent. [ilang.guide](https://ilang.guide/)

Listed and installable from: [ChatGPT plugin directory](https://chatgpt.com/plugins/plugin_asdk_app_6ae70b0a14648191ab2bf830144c873d) · [MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=ai.ilang) · [Hermes marketplace](https://hermes-agent.nousresearch.com/marketplace/ilang) · [Codex plugin](https://github.com/ilang-ai/ilang/tree/main/plugins/ilang) · [Gemini CLI extension](https://github.com/ilang-ai/ilang/blob/main/gemini-extension.json) · [Glama](https://glama.ai/mcp/connectors/ai.ilang/mcp) · [npm](https://www.npmjs.com/package/ilang-protocol) · [PyPI](https://pypi.org/project/ilang-protocol/) · [Hugging Face](https://huggingface.co/i-Lang) · [Wikidata](https://www.wikidata.org/wiki/Q142386588)

[Every repository →](https://ilang.ai/ecosystem/)

## Open, archived, citable.

- [iLang Protocol Specification](https://doi.org/10.5281/zenodo.21821452): the canon, all versions, 10.5281/zenodo.21821452
- [The Missing Definition of Right](https://doi.org/10.5281/zenodo.22960030): preprint, CC BY 4.0, 10.5281/zenodo.22960030
- [ilang-conformance](https://doi.org/10.5281/zenodo.22864929): benchmark code and corpus, 10.5281/zenodo.22864929
- [iLang Research](https://doi.org/10.5281/zenodo.22865165): datasets and records, 10.5281/zenodo.22865165
- [iLang loader](https://doi.org/10.5281/zenodo.22899027): pip and npm ilang-protocol, 10.5281/zenodo.22899027

[ilang.ai/research](https://ilang.ai/research/) · ORCID [0009-0004-4540-8082](https://orcid.org/0009-0004-4540-8082)

Also on ilang.ai: the [specification](https://ilang.ai/spec/) with the protocol header to paste, the capabilities, v4.0 execution semantics and the v5.0 judgment layer; the [dictionary](https://ilang.ai/dictionary/); [prompt compression](https://ilang.ai/prompt-compression/) with the prompt structurer; the [FAQ](https://ilang.ai/faq/).

---
Markdown rendering of the HTML page for agents; the HTML page is canonical.
