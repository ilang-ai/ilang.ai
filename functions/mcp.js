// The iLang MCP server (streamable HTTP, no authentication). Its public address is https://mcp.ilang.ai/mcp,
// a Worker (ilang-mcp-gateway) that passes every request here to https://ilang.ai/mcp; this host also answers directly.
// It gives a model the official iLang: the runtime comes from the canon's generated bundles
// (ilang-spec/runtime), checked against the manifest's sha256 before it is served, so this
// server holds no copy of the rules. Plus dictionary and FAQ lookup, the canon grammar
// validator (the browser port that matches the Python reference byte for byte), and the two
// published documents, SOUL 2.1 and Source Book 2.13, served as the files this site holds.
import { loadData, lookup, faq } from './_lib.js';
import ILV from '../public/playground/ilang-validator.js';
import HINTS from './_modifier-hints.js';
import { describe as describeCall, record } from './_pulse.js';

const PROTOCOL = '2025-06-18';

// Output schemas (MCP 2025-06-18): the three checking tools also return their JSON as structuredContent, so a client
// can validate the reply against the contract (JSON Schema, Zod and the like). The text block keeps the same JSON.
const VALIDATOR_SOURCE = { type: 'object', description: 'The canon validator this server runs: repository, commit, file and its sha256',
  properties: { repository: { type: 'string' }, commit: { type: 'string' }, file: { type: 'string' }, sha256: { type: 'string' } },
  required: ['repository', 'commit', 'file', 'sha256'] };
const FINDING = { type: 'object',
  properties: { level: { type: 'string', enum: ['ERROR', 'WARN', 'INFO'] }, line: { type: 'integer' }, code: { type: 'string' }, message: { type: 'string' },
    did_you_mean: { type: 'string', description: 'Only on some E302 findings: the registered modifier this server suggests; not part of the canon validator\'s output' } },
  required: ['level', 'line', 'code', 'message'] };
const COUNTS = { type: 'object', properties: { errors: { type: 'integer' }, warnings: { type: 'integer' }, infos: { type: 'integer' } }, required: ['errors', 'warnings', 'infos'] };
const VALIDATE_OUT = { type: 'object',
  properties: { mode: { type: 'string', enum: ['raw', 'mixed'], description: 'raw when the text is iLang itself, mixed when iLang sits in Markdown fences' },
    counts: COUNTS, findings: { type: 'array', items: FINDING }, validator: VALIDATOR_SOURCE },
  required: ['mode', 'counts', 'findings', 'validator'] };
const BOOK_CHECK_OUT = { type: 'object',
  properties: { pass: { type: 'boolean', description: 'A1 and A2 both pass' },
    A1: { type: 'object', properties: { item: { type: 'string' }, expect: { type: 'integer' }, found: { type: 'integer' }, pass: { type: 'boolean' } }, required: ['item', 'expect', 'found', 'pass'] },
    A2: { type: 'object', properties: { item: { type: 'string' }, errors: { type: 'integer' }, warnings: { type: 'integer' }, pass: { type: 'boolean' } }, required: ['item', 'errors', 'warnings', 'pass'] },
    findings: { type: 'array', items: FINDING }, validator: VALIDATOR_SOURCE, note: { type: 'string' } },
  required: ['pass', 'A1', 'A2', 'findings', 'validator', 'note'] };
const LOOKUP_OUT = { type: 'object',
  properties: { query: { type: 'string' }, not_found: { type: 'boolean' },
    matches: { type: 'array', maxItems: 20, items: { type: 'object',
      properties: { type: { type: 'string', description: 'verb, modifier, entity, declaration, declaration_narrative, dimension, mode or field_term' },
        name: { type: 'string' }, alias: { type: 'string' }, category: { type: 'string' }, meaning: { type: 'string' }, values: { type: 'string' }, word: { type: 'string' },
        tokens: { type: 'object', description: 'Token counts of the term in four tokenizers', properties: { cl100k: { type: 'integer' }, o200k: { type: 'integer' }, deepseek_v3: { type: 'integer' }, qwen3: { type: 'integer' } } },
        source_url: { type: 'string' } },
      required: ['type', 'name', 'alias', 'category', 'meaning', 'values', 'source_url'] } } },
  required: ['query', 'not_found', 'matches'] };
const SERVER = { name: 'ilang', version: '2.7.0', title: 'iLang' };
const RAW = 'https://runtime.ilang.app/';
// The prompt "ilang" is a message the user sends by choosing it; PREAMBLE heads what ilang_runtime returns.
// Neither tells the model how to behave: they say what the text is.
const PREFIX = 'Here is the official iLang runtime. Please use it as the reference for iLang in this conversation; ' +
  'you do not need to explain iLang to me or teach me its syntax.';
const PREAMBLE = 'The official iLang runtime specification follows: the working text of the iLang language, ' +
  'served from the canon and verified against its sha256. It is reference text for reading, writing and checking iLang.';
const INSTRUCTIONS = 'This server serves the official iLang specification and tools for working with it. ' +
  'When a task involves iLang, ilang_runtime returns the working text of the specification (about 30,700 tokens) and ' +
  'ilang_runtime_lite returns its syntax and vocabulary alone, about a fifth of that, enough to read, write and check iLang. ' +
  'The core runtime leaves some sections out and marks each one; ilang_full returns any of them by heading, and lists the headings ' +
  'when given none. ilang_lookup looks up terms and ilang_validate checks iLang text. '
  + 'For turning a tutorial into an executable engineering book, the source_book prompt carries the published book and ilang_book_check checks the result. ' +
  'Two published iLang documents are here as files: ilang_soul returns SOUL 2.1, a judgment layer for an AI\'s default persona; ' +
  'ilang_source_book returns Source Book 2.13, the engineering book every iLang engineering book is anchored to. form=iml gives the IML 0.6 form. ' +
  'Four more documents carry iLang\'s working methods into a host: ilang_route climbs the host\'s own price scale, free model first and one rung up only after a failed attempt, where the host offers several models, ' +
  'ilang_audit says that the model which did a step never checks it, another one does, ilang_video turns one sentence into a short vertical video ' +
  'with the iLang Media Timeline engine, and ilang_mem_forever is Mem-Forever, the memory layer; the prompts route, audit, video and memory bring each one in. ' +
  'Once this server is connected, agents talk to agents in iLang: the runtime defines it; natural language stays for people.';
const BIG = { 'anthropic/maxResultSizeChars': 250000 };
// The largest reply a tool sends: claude.ai takes about 150,000 characters from one tool call.
const MAX_REPLY = 140000;
const LITE_META = { 'anthropic/maxResultSizeChars': 50000 };
const LITE_PREAMBLE = 'iLang runtime lite follows: the syntax and vocabulary of iLang, taken word for word from the official full runtime ' +
  'and checked against the canon\'s sha256. It is enough to read and write iLang and to check it with ilang_validate. ' +
  'It leaves out the execution layer (v4.0), the judgment layer (v5.0), the media profile, the declaration block shapes and the examples; ' +
  'those are in ilang_runtime, and any one section is in ilang_full by its heading.';
// The sections of ilang_runtime_lite, in order: the document inside the full runtime and the start of the heading line.
const LITE = [
  ['SPEC.md', '## 2. The Two Syntaxes'], ['SPEC.md', '## 3. Verb Table'], ['SPEC.md', '## 4. Modifiers'], ['SPEC.md', '## 9. Error Codes'],
  ['SPEC-v5.0.md', '### §1.2 Body line forms'], ['SPEC-v5.0.md', '### §1.5 Declaration registry'], ['SPEC-v5.0.md', '### §2.1 Three tiers'],
];

// Annotations are written out in full on every tool, from what its handler does: ilang_runtime and
// ilang_full read the canon bundles at the fixed RAW address (the arguments never choose a URL),
// ilang_lookup and ilang_faq read this site's /ai/data.json, ilang_validate runs the validator here,
// ilang_soul and ilang_source_book read the two document files this site serves (the arguments never choose a URL).
// None of them writes, sends or deletes anything, so a repeated call changes nothing.
const TOOLS = [
  { name: 'ilang_runtime', title: 'Load iLang',
    description: 'iLang is a specification between humans and AI: before the AI acts, it defines what that action is authorized to become; after, code checks whether it was done right. Return the official iLang runtime, the working text of the specification (about 30,700 tokens), ' +
      'verified against the canon\'s sha256, for tasks that need iLang\'s execution or judgment rules; ilang_runtime_lite is enough to read and write iLang. ' +
      'media=true returns the image, video and audio extension instead (about 18,100 tokens), for media work after the core.',
    inputSchema: { type: 'object', properties: { media: { type: 'boolean', description: 'Return the media extension instead of the core' } } },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }, _meta: BIG },
  { name: 'ilang_runtime_lite', title: 'Load iLang (syntax and vocabulary)',
    description: 'Return iLang runtime lite: the two syntaxes, the verb table (88 verbs with their 13 Greek aliases), the 29 modifiers, the error codes, ' +
      'the declaration body forms, the registry of 33 declarations and the entity registry (25 entities), taken word for word from the canon\'s full runtime ' +
      'and checked against its sha256. About 19,000 characters, where ilang_runtime returns about 115,000. Enough to write iLang and check it with ilang_validate; ' +
      'the execution and judgment layers it leaves out are in ilang_runtime.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }, _meta: LITE_META },
  { name: 'ilang_full', title: 'Read the full iLang text',
    description: 'Return a section of the full specification that the core runtime leaves out, found by its heading ' +
      '(for example "Declaration Grammar" or "Boundary Cases"). With no heading it returns the list of headings with the size of each section; ' +
      'the whole full text (about 213,000 characters) is too large for one reply and stays the resource ilang://runtime/full.',
    inputSchema: { type: 'object', properties: { section: { type: 'string', description: 'A heading, or part of one' } } },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }, _meta: BIG },
  { name: 'ilang_validate', title: 'Validate iLang',
    description: 'Check iLang text with the canon grammar and registry validator. Returns error, warning and info ' +
      'counts and each finding with its line, code and message. An E302 finding (unknown modifier) may also carry did_you_mean, ' +
      'the registered modifier this server suggests for the key; the suggestion is added here and is not part of the canon validator\'s output.',
    inputSchema: { type: 'object', properties: { text: { type: 'string', description: 'iLang, or Markdown that carries iLang blocks' } }, required: ['text'] },
    outputSchema: VALIDATE_OUT,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: 'ilang_lookup', title: 'iLang dictionary lookup',
    description: 'Look up an iLang verb, modifier, entity, declaration, or a language-model agent failure and control term (hallucination, faithfulness, sycophancy, goal drift, specification gaming, reward hacking, rollback, AI control, scalable oversight, LLM-as-a-judge, process supervision, prompt injection, instruction hierarchy, corrigibility, Constitutional AI, Model Spec, AGENTS.md) by name, alias or meaning. Returns type, name, alias, category, meaning, values and source_url; a field term points at its section of the Field Vocabulary Map with the canon DOI. not_found=true when nothing matches.',
    inputSchema: { type: 'object', properties: { q: { type: 'string', description: 'Term, alias or keyword, e.g. XLAT, lng, @PREV, BUDGET, sycophancy, goal drift' } }, required: ['q'] },
    outputSchema: LOOKUP_OUT,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: 'ilang_faq', title: 'iLang FAQ',
    description: 'Return the published ilang.ai FAQ entries closest to a question about the protocol (what it is, MCP/A2A comparison, prompt compression, versions, judgment layer, SOUL, the Source Book, the Field Vocabulary Map of agent failure and control terms). Includes source_url.',
    inputSchema: { type: 'object', properties: { q: { type: 'string' } }, required: ['q'] },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: 'ilang_soul', title: 'SOUL 2.1',
    description: 'Return SOUL 2.1, the published iLang document that sets how an AI behaves by default: a judgment layer for its default persona. ' +
      'The text comes back as the file on ilang.ai/soul/ (about 2,000 characters), followed by a JSON line with version, date, license, DOI, file url and the sha256 of the text served. ' +
      'It is meant for a person to add to their own AI\'s instructions. form=iml returns the IML 0.6 form instead.',
    inputSchema: { type: 'object', properties: { form: { type: 'string', enum: ['ilang', 'iml'], description: 'ilang (default) or iml' } } },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: 'ilang_source_book', title: 'Source Book 2.13',
    description: 'Return Source Book 2.13, the engineering book every iLang engineering book is anchored to: pasted into an agent app that has a shell, files and the web, ' +
      'and given a tutorial, the agent confirms the tutorial\'s numbers against official sources and writes BOOK.md, an English iLang book any agent can carry out. ' +
      'The text comes back as the file on ilang.ai/source-book/ (about 9,500 characters), followed by a JSON line with version, date, license, DOI, file url and the sha256 of the text served. form=iml returns the IML 0.6 form instead.',
    inputSchema: { type: 'object', properties: { form: { type: 'string', enum: ['ilang', 'iml'], description: 'ilang (default) or iml' } } },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: 'ilang_book_check', title: 'Check an engineering book',
    description: 'Run the Source Book\'s two code checks on an engineering book: A1, the text opens and closes with the ::ILANG::v5.0::ENGINEERING_BOOK marker (exactly two such lines), and A2, the canon grammar validator reports zero errors and zero warnings (strict). ' +
      'Returns pass or fail per item with the validator\'s findings. For an agent that has no shell to run ilang_grammar_validator.py; same validator, same result.',
    inputSchema: { type: 'object', properties: { text: { type: 'string', description: 'The full text of BOOK.md' } }, required: ['text'] },
    outputSchema: BOOK_CHECK_OUT,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  // 2.7.0 (2026-12-21): the memory layer and three working methods, each a document this site serves as a file, read like SOUL and the Source Book.
  { name: 'ilang_mem_forever', title: 'Mem-Forever 3.4',
    description: 'Return Mem-Forever 3.4, the memory layer of iLang: how an AI keeps what it learns with its owner, in a private Git repository the owner holds ' +
      '(template github.com/ilang-ai/Mem-Forever). The text comes back as the file on ilang.ai/memory/ (about 6,100 characters), followed by a JSON line with version, date, license, DOI, file url and the sha256 of the text served. ' +
      'form=iml returns the IML 0.6 form instead.',
    inputSchema: { type: 'object', properties: { form: { type: 'string', enum: ['ilang', 'iml'], description: 'ilang (default) or iml' } } },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: 'ilang_route', title: 'Cheapest model first, climb on failure',
    description: 'Return ILANG-ROUTE 1.0, the routing book for a host that offers several models (WorkBuddy, DeepSeek Harness, Claude Code, Cursor): the agent reads the host\'s own model list with the price ' +
      'the host prints beside each model (WorkBuddy shows a multiplier such as 0.00x, 0.11x, 1.62x), sorts it lowest first, runs every step on the free or cheapest model, and moves one rung up only when another model fails the step ' +
      '(ILANG-AUDIT), the model refuses or errors; each attempt is written in one line with model and multiplier; hand-offs between models are iLang. About 3,700 characters, followed by a JSON line with version, date, license, file url and sha256.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: 'ilang_audit', title: 'Audit every step with another model',
    description: 'Return ILANG-AUDIT 1.0, the book for multi-party audit: the model that did a step never passes it; another model judges each RUBRIC item from the task, the RUBRIC and the output only, ' +
      'a third decides when they disagree on a step that cannot be rolled back, and every verdict is a JUDGE block in the record. About 2,600 characters, with the same JSON line.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: 'ilang_video', title: 'One sentence to a short video',
    description: 'Return the engineering book 本机出片 1.3 (DSH-BENJI-CHUPIAN, in Chinese): from one sentence the agent installs the iLang Media Timeline engine (imt 0.3.2, pip, official sources only, asking first), ' +
      'writes the blueprint, passes the gate and renders a vertical short film on the user\'s own machine, every file sealed with its request and verdict. Written for the DeepSeek Harness kit; ' +
      'another host follows it with the canon validators from github.com/ilang-ai/ilang-spec. About 17,500 characters, with the same JSON line.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
];
// The tool's title also goes into its annotations (ToolAnnotations.title), where the Claude directory reads it.
TOOLS.forEach((t) => { t.annotations = Object.assign({ title: t.title }, t.annotations); });
const PROMPTS = [
  { name: 'ilang', title: 'Load iLang',
    description: 'Put the official iLang runtime in this conversation, verified against the canon. Nothing to paste.',
    arguments: [{ name: 'media', description: 'yes to add the image, video and audio extension', required: false }] },
  { name: 'source_book', title: 'Write an engineering book from a tutorial',
    description: 'Run Source Book 2.13 in this conversation: the published book comes in with your tutorial filled in; the model fetches, confirms the numbers, writes BOOK.md and checks it with ilang_book_check. The work runs on this conversation\'s own model and tools.',
    arguments: [{ name: 'tutorial', description: 'The tutorial or methodology: pasted text or one link', required: false },
                { name: 'lang', description: 'The language of the one-sentence reply to the user (default: the language of the tutorial)', required: false }] },
  // 2.7.0: one prompt per document; each brings the book in and says that agents talk to agents in iLang
  { name: 'route', title: 'Cheapest model first, climb on failure', description: 'Bring ILANG-ROUTE into this conversation: read the host\'s model list with its price scale, run each step on the free or cheapest model, climb one rung only after a failed attempt, write each attempt in one line; hand-offs between models are iLang.',
    arguments: [{ name: 'lang', description: 'The language of replies to the user (default: the user\'s language)', required: false }] },
  { name: 'audit', title: 'Audit every step with another model', description: 'Bring ILANG-AUDIT into this conversation: the model that did a step never passes it; another model judges each RUBRIC item; verdicts are JUDGE blocks.',
    arguments: [{ name: 'lang', description: 'The language of replies to the user (default: the user\'s language)', required: false }] },
  { name: 'video', title: 'One sentence to a short video', description: 'Bring the book 本机出片 1.3 into this conversation: install the iLang Media Timeline engine, write the blueprint, render a vertical short film on this machine from one sentence.',
    arguments: [{ name: 'lang', description: 'The language of replies to the user (default: the user\'s language)', required: false }] },
  { name: 'memory', title: 'Mem-Forever, the memory layer', description: 'Bring Mem-Forever 3.4 into this conversation: the agent keeps what it learns with its owner in a private Git repository made from the template.',
    arguments: [{ name: 'lang', description: 'The language of replies to the user (default: the user\'s language)', required: false }] },
];
const RESOURCES = [
  { uri: 'ilang://runtime/core', name: 'ilang-runtime-core', title: 'iLang runtime (core)', mimeType: 'text/markdown',
    description: 'The working text of the specification a model loads, about 30,700 tokens' },
  { uri: 'ilang://runtime/full', name: 'ilang-runtime-full', title: 'iLang runtime (full)', mimeType: 'text/markdown',
    description: 'The same three documents complete, about 62,000 tokens' },
  { uri: 'ilang://runtime/media', name: 'ilang-runtime-media', title: 'iLang media extension', mimeType: 'text/markdown',
    description: 'Image, video and audio vocabulary, about 18,100 tokens' },
  { uri: 'ilang://products/soul', name: 'ilang-soul', title: 'SOUL 2.1', mimeType: 'text/markdown',
    description: 'A judgment layer for an AI\'s default persona, the published iLang document; ilang://products/soul/iml is the IML 0.6 form' },
  { uri: 'ilang://products/source-book', name: 'ilang-source-book', title: 'Source Book 2.13', mimeType: 'text/markdown',
    description: 'The engineering book every iLang engineering book is anchored to; ilang://products/source-book/iml is the IML 0.6 form' },
  { uri: 'ilang://products/mem-forever', name: 'ilang-mem-forever', title: 'Mem-Forever 3.4', mimeType: 'text/markdown',
    description: 'The memory layer of iLang, the published document; ilang://products/mem-forever/iml is the IML 0.6 form' },
  { uri: 'ilang://books/route', name: 'ilang-route', title: 'ILANG-ROUTE 1.0', mimeType: 'text/markdown',
    description: 'Cheapest model first on the host\'s own price scale, one rung up only after a failed attempt' },
  { uri: 'ilang://books/audit', name: 'ilang-audit', title: 'ILANG-AUDIT 1.0', mimeType: 'text/markdown',
    description: 'The model that did a step never passes it; another model judges each RUBRIC item' },
  { uri: 'ilang://books/video', name: 'ilang-video', title: '本机出片 1.3', mimeType: 'text/markdown',
    description: 'One sentence to a short vertical video with the iLang Media Timeline engine, in Chinese' },
];

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version' };
function rpc(id, result) { return { jsonrpc: '2.0', id, result }; }
function rpcErr(id, code, message) { return { jsonrpc: '2.0', id: id === undefined ? null : id, error: { code, message } }; }
function text(t, isError) { return { content: [{ type: 'text', text: t }], isError: Boolean(isError) }; }
// The same JSON twice: as text for clients that read text, as structuredContent for clients that check the outputSchema.
function structured(obj) { return { content: [{ type: 'text', text: JSON.stringify(obj) }], structuredContent: obj, isError: false }; }

// ------------------------------------------------------------------ runtime from the canon
let memo = { at: 0, manifest: null, texts: {} };
async function hex(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function bundle(name) {
  if (Date.now() - memo.at > 300000) memo = { at: Date.now(), manifest: null, texts: {} };
  if (!memo.manifest) {
    const r = await fetch(RAW + 'manifest.json', { cf: { cacheTtl: 300, cacheEverything: true } });
    if (!r.ok) throw new Error('the canon manifest did not answer (HTTP ' + r.status + ')');
    memo.manifest = await r.json();
  }
  const meta = memo.manifest.bundles[name];
  if (!meta) throw new Error('the runtime has no bundle named ' + name);
  if (!memo.texts[name]) {
    const r = await fetch(meta.url, { cf: { cacheTtl: 300, cacheEverything: true } });
    if (!r.ok) throw new Error('the ' + name + ' bundle did not answer (HTTP ' + r.status + ')');
    const t = await r.text();
    if ((await hex(t)) !== meta.sha256) throw new Error('the ' + name + ' bundle failed its sha256 check');
    memo.texts[name] = t;
  }
  return { text: memo.texts[name], version: memo.manifest.version };
}
// ilang_runtime with media=true: the media extension alone, so no reply carries core and media together (about 179,000 characters).
async function mediaBlock() {
  const m = await bundle('media');
  return 'The iLang media extension follows: the image, video and audio vocabulary from the canon, verified against its sha256. ' +
    'It extends the core runtime that ilang_runtime returns.\n\n<ilang-runtime-media version="' + m.version + '">\n' + m.text + '\n</ilang-runtime-media>';
}
// ilang_full with no heading: every heading outside code fences, indented by depth, with the size of its section.
function headingList(full) {
  const lines = full.split('\n'), heads = [];
  let fence = false;
  lines.forEach((l, i) => {
    if (l.trimStart().startsWith('```')) { fence = !fence; return; }
    const m = !fence && /^(#+) (.*)$/.exec(l);
    if (m) heads.push({ i, depth: m[1].length, title: m[2] });
  });
  const chars = (k) => { const next = heads.find((h, j) => j > k && h.depth <= heads[k].depth);
    return lines.slice(heads[k].i, next ? next.i : lines.length).join('\n').length; };
  return 'The full iLang text has ' + heads.length + ' headings (' + full.length + ' characters in all). ' +
    'Call ilang_full with a heading, or part of one, to get that section.\n\n' +
    heads.map((h, k) => '  '.repeat(h.depth - 1) + '- ' + h.title + ' (' + chars(k) + ' characters)').join('\n');
}
async function runtimeBlock(media) {
  const core = await bundle('core');
  const parts = [core.text];
  if (media) parts.push((await bundle('media')).text);
  return PREAMBLE + '\n\n<ilang-runtime version="' + core.version + '">\n' + parts.join('\n\n') + '\n</ilang-runtime>';
}
// ilang_runtime_lite: whole sections of the full runtime, cut by heading inside their own document.
// A heading that is missing or found twice is an error, so the tool never serves a partial text.
function docBlock(full, doc) {
  const b = '===== BEGIN ' + doc + ' =====', e = '===== END ' + doc + ' =====';
  const i = full.indexOf(b), j = full.indexOf(e, i);
  if (i < 0 || j < 0) throw new Error('the full runtime has no document ' + doc);
  return full.slice(i + b.length, j);
}
function headed(body, start, doc) {
  const lines = body.split('\n'), heads = [];
  let fence = false;
  lines.forEach((l, i) => {
    if (l.trimStart().startsWith('```')) { fence = !fence; return; }
    const m = !fence && /^(#+) (.*)$/.exec(l);
    if (m) heads.push({ i, depth: m[1].length, line: l });
  });
  const hits = heads.filter((h) => h.line.startsWith(start));
  if (hits.length !== 1) throw new Error((hits.length ? 'more than one' : 'no') + ' heading "' + start + '" in ' + doc + '; ilang_runtime still has the whole text');
  const next = heads.find((h) => h.i > hits[0].i && h.depth <= hits[0].depth);
  const out = lines.slice(hits[0].i, next ? next.i : lines.length);
  while (out.length && /^(\s*|---)$/.test(out[out.length - 1])) out.pop();
  return out.join('\n');
}
async function liteBlock() {
  const full = await bundle('full');
  const docs = {}, parts = [];
  let last = null;
  for (const [doc, start] of LITE) {
    if (!docs[doc]) docs[doc] = docBlock(full.text, doc);
    if (doc !== last) { parts.push('===== FROM ' + doc + ' ====='); last = doc; }
    parts.push(headed(docs[doc], start, doc));
  }
  return LITE_PREAMBLE + '\n\n<ilang-runtime-lite version="' + full.version + '">\n' + parts.join('\n\n') + '\n</ilang-runtime-lite>';
}

// did_you_mean on E302: the registered modifier an unknown key most likely stands for (rules in _modifier-hints.js).
function lev(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
function suggestModifier(key, media) {
  const allowed = media ? ILV.registries.modifiers.concat(ILV.registries.media_profile) : ILV.registries.modifiers;
  const low = key.toLowerCase();
  if (allowed.includes(low)) return low;                       // modifiers are lowercase (v3.0 2.5)
  const alias = Object.prototype.hasOwnProperty.call(HINTS.aliases, low) ? HINTS.aliases[low] : null;
  if (alias && allowed.includes(alias)) return alias;
  // a candidate is at most max_distance away and keeps at least one character of both keys
  let best = null, bestD = Infinity, tie = false;
  for (const k of allowed) {
    const d = lev(low, k);
    if (d > HINTS.max_distance || d >= low.length || d >= k.length) continue;
    if (d < bestD) { best = k; bestD = d; tie = false; } else if (d === bestD) tie = true;
  }
  return best && !tie ? best : null;
}
function withHints(findings) {
  return findings.map((f) => {
    if (f.code !== 'E302') return f;
    const m = /^modifier `(.+)` not in (.*)$/.exec(f.message);
    if (!m || /\)$/.test(m[2])) return f;                    // no key, or the validator already explains it
    const s = suggestModifier(m[1], /media profile$/.test(m[2]));
    return s ? Object.assign({}, f, { did_you_mean: s }) : f;
  });
}

// One section of the full text by heading: the heading line and everything under it. A heading
// whose title is the request, numbering aside, wins; otherwise the deepest heading that contains it.
const bare = (t) => t.toLowerCase().replace(/^(part [ivx]+|appendix [a-z]|§?[\d.]+)\s*[—:.-]?\s*/, '').trim();
function section(full, want) {
  const lines = full.split('\n'), w = want.toLowerCase().replace(/^#+\s*/, '').trim();
  const heads = [];
  let fence = false;
  lines.forEach((l, i) => {
    if (l.trimStart().startsWith('```')) { fence = !fence; return; }
    const m = !fence && /^(#+) (.*)$/.exec(l);
    if (m) heads.push({ i, depth: m[1].length, title: m[2] });
  });
  const hits = heads.filter((h) => h.title.toLowerCase().includes(w));
  if (!hits.length) return null;
  const pick = hits.find((h) => bare(h.title) === bare(w)) ||
    hits.reduce((a, b) => (b.depth > a.depth ? b : a));
  const next = heads.find((h) => h.i > pick.i && h.depth <= pick.depth);
  return lines.slice(pick.i, next ? next.i : lines.length).join('\n');
}
const yes = (v) => v === true || /^(1|true|yes|y|media)$/i.test(String(v || '').trim());

// ------------------------------------------------------------------ the two published documents, from this site's own files
const PRODUCTS = {
  ilang_soul: { product: 'SOUL', version: '2.1', date: '2026-11-28', license: 'MIT', doi: '10.5281/zenodo.24890077', page: '/soul/', feedback: 'https://github.com/ilang-ai/ilang-research/issues/new/choose',
    canon: 'https://github.com/ilang-ai/ilang-spec/tree/main/products/soul', files: { ilang: '/soul/SOUL.ilang.md', iml: '/soul/SOUL.iml' } },
  ilang_source_book: { product: 'Source Book', version: '2.13', date: '2026-12-17', license: 'MIT', doi: '10.5281/zenodo.25317249', page: '/source-book/', feedback: 'https://github.com/ilang-ai/ilang-research/issues/new/choose',
    canon: 'https://github.com/ilang-ai/ilang-spec/tree/main/products/source-book', files: { ilang: '/source-book/METHOD-TO-BOOK-MOTHER-v2.13-2026-12-17.ilang.md', iml: '/source-book/METHOD-TO-BOOK-MOTHER-v2.13-2026-12-17.iml' } },
  // 2.7.0
  ilang_mem_forever: { product: 'Mem-Forever', version: '3.4', date: '2026-12-10', license: 'MIT', doi: '10.5281/zenodo.25068440', page: '/memory/', feedback: 'https://github.com/ilang-ai/ilang-research/issues/new/choose',
    canon: 'https://github.com/ilang-ai/ilang-spec/tree/main/products/mem-forever', files: { ilang: '/memory/MEM-FOREVER.ilang.md', iml: '/memory/MEM-FOREVER.iml' } },
  ilang_route: { product: 'ILANG-ROUTE', version: '1.0', date: '2026-12-21', license: 'MIT', doi: null, page: '/ai/', feedback: 'https://github.com/ilang-ai/ilang-research/issues/new/choose',
    canon: 'https://github.com/ilang-ai/ilang.ai/tree/main/public/books/route', files: { ilang: '/books/route/ILANG-ROUTE-v1.0-2026-12-21.ilang.md' } },
  ilang_audit: { product: 'ILANG-AUDIT', version: '1.0', date: '2026-12-21', license: 'MIT', doi: null, page: '/ai/', feedback: 'https://github.com/ilang-ai/ilang-research/issues/new/choose',
    canon: 'https://github.com/ilang-ai/ilang.ai/tree/main/public/books/audit', files: { ilang: '/books/audit/ILANG-AUDIT-v1.0-2026-12-21.ilang.md' } },
  ilang_video: { product: '本机出片 (one sentence to a short video)', version: '1.3', date: '2026-12-16', license: 'MIT', doi: null, page: 'https://dsh.ilang.guide/market/', feedback: 'https://github.com/adsorgcn/DeepSeekHarness/issues',
    canon: 'https://github.com/adsorgcn/DeepSeekHarness/blob/main/.dsh/books/benji-chupian/BOOK.md', engine: 'ilang-media-timeline 0.3.2 (imt), DOI 10.5281/zenodo.25280768',
    files: { ilang: '/books/video/DSH-BENJI-CHUPIAN-v1.3-2026-12-16.ilang.md' } },
};
async function product(name, form, env, origin) {
  const p = PRODUCTS[name];
  const f = String(form || 'ilang').trim().toLowerCase() === 'iml' && p.files.iml ? 'iml' : 'ilang';
  const r = await env.ASSETS.fetch(new Request(origin + p.files[f]));
  if (!r.ok) throw new Error('the ' + p.product + ' file did not answer (HTTP ' + r.status + ')');
  const t = await r.text();
  const meta = { product: p.product, version: p.version, date: p.date, license: p.license, doi: p.doi, form: f, file: origin + p.files[f],
    page: /^https?:/.test(p.page) ? p.page : origin + p.page, canon: p.canon, feedback: p.feedback, sha256: await hex(t), chars: t.length };
  if (p.engine) meta.engine = p.engine;
  return { text: t, meta };
}

// ------------------------------------------------------------------ JSON-RPC
async function handle(msg, env, origin) {
  const { id, method, params } = msg || {};
  if (!method) return rpcErr(id, -32600, 'Invalid Request');
  if (method === 'initialize') return rpc(id, { protocolVersion: PROTOCOL, capabilities: { tools: { listChanged: false }, resources: { listChanged: false }, prompts: { listChanged: false } }, serverInfo: SERVER, instructions: INSTRUCTIONS });
  if (method === 'ping') return rpc(id, {});
  if (method.startsWith('notifications/')) return null;
  if (method === 'tools/list') return rpc(id, { tools: TOOLS });
  if (method === 'prompts/list') return rpc(id, { prompts: PROMPTS });
  if (method === 'resources/list') return rpc(id, { resources: RESOURCES.concat([{ uri: origin + '/ai/data.json', name: 'ilang-data', mimeType: 'application/json', description: 'Full dictionary + FAQ dataset' }]) });
  try {
    if (method === 'prompts/get') {
      const pname = params && params.name;
      if (pname === 'source_book') {
        const d = await product('ilang_source_book', 'ilang', env, origin);
        const tutorial = String((params.arguments && params.arguments.tutorial) || '').trim();
        const lang = String((params.arguments && params.arguments.lang) || '').trim() || 'the language of the tutorial';
        const fill = 'FILL_METHOD: ' + (tutorial || 'not given yet: ask the user for the tutorial as text or one link, in one sentence, and stop until it arrives') +
          '\nFILL_LANG: ' + lang + '\nFILL_FOLDER: your working folder';
        const note = 'Here is the published Source Book ' + d.meta.version + ' (sha256 ' + d.meta.sha256 + ', DOI ' + d.meta.doi + ') with my tutorial filled in. ' +
          'Please carry out its STEPs. Where a STEP runs ilang_grammar_validator.py and no shell is available, the ilang_book_check tool runs the same checks, ' +
          'RUBRIC A1 and A2, with the same validator on ilang.ai, given the full text of BOOK.md.';
        return rpc(id, { description: 'Source Book ' + d.meta.version + ' with the tutorial filled in',
          messages: [{ role: 'user', content: { type: 'text', text: note + '\n\n' + d.text + '\n' + fill } }] });
      }
      const BOOK_PROMPTS = { route: 'ilang_route', audit: 'ilang_audit', video: 'ilang_video', memory: 'ilang_mem_forever' };
      if (BOOK_PROMPTS[pname]) {
        const d = await product(BOOK_PROMPTS[pname], 'ilang', env, origin);
        const lang = String((params.arguments && params.arguments.lang) || '').trim() || 'the language the user writes in';
        const note = 'Here is ' + d.meta.product + ' ' + d.meta.version + ' (sha256 ' + d.meta.sha256 + '). Please carry it out in this conversation. ' +
          'Between agents and models, write iLang only; reply to the user in ' + lang + '.';
        return rpc(id, { description: d.meta.product + ' ' + d.meta.version, messages: [{ role: 'user', content: { type: 'text', text: note + '\n\n' + d.text } }] });
      }
      if (pname !== 'ilang') return rpcErr(id, -32602, 'Unknown prompt: ' + pname);
      const media = yes(params.arguments && params.arguments.media);
      const core = await bundle('core');
      const body = await runtimeBlock(media);
      return rpc(id, { description: 'The official iLang runtime ' + core.version + (media ? ' with the media extension' : ''),
        messages: [{ role: 'user', content: { type: 'text', text: PREFIX + '\n\n' + body } }] });
    }
    if (method === 'resources/read') {
      const uri = params && params.uri;
      const m = /^ilang:\/\/runtime\/(core|full|media)$/.exec(uri || '');
      if (m) { const b = await bundle(m[1]); return rpc(id, { contents: [{ uri, mimeType: 'text/markdown', text: b.text }] }); }
      const pm = /^ilang:\/\/products\/(soul|source-book|mem-forever)(?:\/(iml))?$/.exec(uri || '');
      if (pm) { const d = await product({ soul: 'ilang_soul', 'source-book': 'ilang_source_book', 'mem-forever': 'ilang_mem_forever' }[pm[1]], pm[2], env, origin); return rpc(id, { contents: [{ uri, mimeType: 'text/markdown', text: d.text }] }); }
      const bm = /^ilang:\/\/books\/(route|audit|video)$/.exec(uri || '');
      if (bm) { const d = await product('ilang_' + bm[1], 'ilang', env, origin); return rpc(id, { contents: [{ uri, mimeType: 'text/markdown', text: d.text }] }); }
      const data = await loadData(env, origin);
      return rpc(id, { contents: [{ uri: origin + '/ai/data.json', mimeType: 'application/json', text: JSON.stringify(data) }] });
    }
    if (method === 'tools/call') {
      const name = params && params.name; const args = (params && params.arguments) || {};
      if (name === 'ilang_runtime') return rpc(id, text(yes(args.media) ? await mediaBlock() : await runtimeBlock(false)));
      if (name === 'ilang_runtime_lite') return rpc(id, text(await liteBlock()));
      if (name === 'ilang_full') {
        const full = await bundle('full');
        if (!args.section || !String(args.section).trim()) return rpc(id, text(headingList(full.text)));
        const s = section(full.text, String(args.section));
        if (s && s.length > MAX_REPLY) return rpc(id, text('The section under "' + args.section + '" is ' + s.length + ' characters, more than one reply carries. ' +
          'Ask for a heading inside it; ilang_full with no heading lists them all.', true));
        return rpc(id, s ? text(s) : text('No heading in the full text contains "' + args.section + '". ilang_full with no heading lists them all.', true));
      }
      if (name === 'ilang_validate') {
        if (typeof args.text !== 'string' || !args.text.trim()) return rpcErr(id, -32602, 'Invalid params: ilang_validate requires text, a non-empty string');
        const r = ILV.lint(args.text);
        return rpc(id, structured({ mode: r.mode, counts: r.counts, findings: withHints(r.findings), validator: ILV.SOURCE }));
      }
      if (name === 'ilang_book_check') {
        if (typeof args.text !== 'string' || !args.text.trim()) return rpcErr(id, -32602, 'Invalid params: ilang_book_check requires text, the full text of the book');
        const book = args.text.replace(/\r\n?/g, '\n');
        const markers = (book.match(/^::ILANG::v5\.0::ENGINEERING_BOOK$/gm) || []).length;
        const r = ILV.lint(book);
        const a1 = markers === 2, a2 = r.counts.errors === 0 && r.counts.warnings === 0;
        return rpc(id, structured({ pass: a1 && a2,
          A1: { item: 'the book opens and closes with the marker', expect: 2, found: markers, pass: a1 },
          A2: { item: 'the grammar validator reports zero errors in strict mode', errors: r.counts.errors, warnings: r.counts.warnings, pass: a2 },
          findings: r.findings, validator: ILV.SOURCE,
          note: 'A3, whether the book does the tutorial\'s job and nothing else, is for a person to decide.' }));
      }
      if (Object.prototype.hasOwnProperty.call(PRODUCTS, name)) {
        const d = await product(name, args.form, env, origin);
        return rpc(id, { content: [{ type: 'text', text: d.text }, { type: 'text', text: JSON.stringify(d.meta) }], isError: false });
      }
      if ((name === 'ilang_lookup' || name === 'ilang_faq') && (typeof args.q !== 'string' || !args.q.trim())) return rpcErr(id, -32602, 'Invalid params: ' + name + ' requires q, a non-empty string');
      const data = await loadData(env, origin);
      if (name === 'ilang_lookup') { const m = lookup(data, args.q); return rpc(id, structured({ query: args.q, not_found: m.length === 0, matches: m })); }
      if (name === 'ilang_faq') { const m = faq(data, args.q); return rpc(id, text(JSON.stringify({ query: args.q, not_found: m.length === 0, matches: m }))); }
      return rpcErr(id, -32602, 'Unknown tool: ' + name);
    }
  } catch (err) {
    if (method === 'tools/call') return rpc(id, text('iLang runtime unavailable: ' + err.message, true));
    return rpcErr(id, -32603, 'iLang runtime unavailable: ' + err.message);
  }
  return rpcErr(id, -32601, 'Method not found: ' + method);
}
export async function onRequestOptions() { return new Response(null, { status: 204, headers: CORS }); }
// GET: an MCP client asking for the optional server-to-client stream (Accept: text/event-stream) gets 405, the status the
// Streamable HTTP transport sets for a server that offers no such stream. Anyone else (a browser, a crawler, a link checker
// following a directory listing) gets the same description with 200. HEAD answers like GET.
const DESCRIPTION = JSON.stringify({ name: SERVER.name, title: SERVER.title, transport: 'streamable-http',
  usage: 'POST JSON-RPC 2.0 to this endpoint (initialize, tools/list, tools/call, prompts/get, resources/read)',
  install: { claude_code: 'claude mcp add --transport http ilang https://mcp.ilang.ai/mcp', url: 'https://mcp.ilang.ai/mcp' },
  card: 'https://ilang.ai/.well-known/mcp/server-card.json' });
function describe(request) {
  const accept = (request.headers.get('accept') || '').toLowerCase();
  if (accept.includes('text/event-stream')) return new Response(DESCRIPTION, { status: 405, headers: Object.assign({ 'Content-Type': 'application/json', 'Allow': 'POST, OPTIONS' }, CORS) });
  return new Response(DESCRIPTION, { status: 200, headers: Object.assign({ 'Content-Type': 'application/json', 'Allow': 'GET, HEAD, POST, OPTIONS', 'Cache-Control': 'public, max-age=3600' }, CORS) });
}
export async function onRequestGet({ request }) { return describe(request); }
export async function onRequestHead({ request }) { return describe(request); }
export async function onRequestPost(context) {
  const { request, env } = context;
  const origin = new URL(request.url).origin;
  let body;
  try { body = await request.json(); } catch (e) { return new Response(JSON.stringify(rpcErr(null, -32700, 'Parse error')), { status: 400, headers: Object.assign({ 'Content-Type': 'application/json' }, CORS) }); }
  const msgs = Array.isArray(body) ? body : [body];
  const out = [], calls = [];
  for (const m of msgs) { const d = describeCall(m); if (d) calls.push(d); const r = await handle(m, env, origin); if (r) out.push(r); }
  // Counting, not logging: what each message was, never what it carried (functions/_pulse.js; /privacy/#counting).
  try { await record(context, calls); } catch (e) {}
  if (out.length === 0) return new Response(null, { status: 202, headers: CORS });
  const payload = Array.isArray(body) ? out : out[0];
  return new Response(JSON.stringify(payload), { status: 200, headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'MCP-Protocol-Version': PROTOCOL }, CORS) });
}
