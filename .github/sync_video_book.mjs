// Follow the book 本机出片 (DSH-BENJI-CHUPIAN) that the MCP tool ilang_video serves.
//
// The book is written and released in adsorgcn/DeepSeekHarness; this site keeps a pinned copy under
// public/books/video/ and names its version in functions/mcp.js and the server card. This script fetches the
// book from DeepSeekHarness main, and when it differs from the pinned copy it checks the new text the way
// ilang_book_check does (two ENGINEERING_BOOK markers, strict validator: zero errors, zero warnings) and then
// rewrites the four places that name the book: the file under public/books/video/, PRODUCTS.ilang_video and
// the ilang_video tool description in functions/mcp.js, and the same description in the server card.
// Version, date, engine version and engine DOI are read from the book's own header; nothing is typed by hand.
//
//   node .github/sync_video_book.mjs             fetch, compare, patch when changed
//   node .github/sync_video_book.mjs --dry-run   same, but print what would change and write nothing
//   node .github/sync_video_book.mjs --source X  read the book from a file or URL instead of DeepSeekHarness main
//
// Exit codes: 0 done (changed or unchanged; GITHUB_OUTPUT gets changed=true|false), 2 the new book fails the
// check (nothing is written; findings are printed), 1 anything else.

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const ILV = require(path.join(ROOT, 'public/playground/ilang-validator.js'));

const DEFAULT_SOURCE = 'https://raw.githubusercontent.com/adsorgcn/DeepSeekHarness/main/.dsh/books/benji-chupian/BOOK.md';
const MCP = path.join(ROOT, 'functions/mcp.js');
const CARD = path.join(ROOT, 'public/.well-known/mcp/server-card.json');
const BOOK_ID = 'DSH-BENJI-CHUPIAN';

const argv = process.argv.slice(2);
const dryRun = argv.includes('--dry-run');
const srcIdx = argv.indexOf('--source');
const source = srcIdx >= 0 ? argv[srcIdx + 1] : DEFAULT_SOURCE;

function out(k, v) {
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `${k}=${String(v).replace(/\n/g, ' ')}\n`);
  console.log(`${k}=${v}`);
}
function fail(code, msg) { console.error(msg); process.exit(code); }

async function readSource(s) {
  if (/^https?:\/\//.test(s)) {
    const r = await fetch(s, { headers: { 'User-Agent': 'ilang.ai sync_video_book' } });
    if (!r.ok) fail(1, `fetch ${s} -> HTTP ${r.status}`);
    return await r.text();
  }
  return fs.readFileSync(s, 'utf8');
}

const main = async () => {
  const book = (await readSource(source)).replace(/\r\n?/g, '\n');
  const mcp = fs.readFileSync(MCP, 'utf8');

  // where the pinned copy lives now, read from PRODUCTS.ilang_video in mcp.js
  const videoStart = mcp.indexOf('  ilang_video: {');
  const videoEnd = mcp.indexOf('\n};', videoStart);
  if (videoStart < 0 || videoEnd < 0) fail(1, 'functions/mcp.js: PRODUCTS.ilang_video not found');
  const videoBlock = mcp.slice(videoStart, videoEnd);
  const curFile = (videoBlock.match(/files: \{ ilang: '(\/books\/video\/[^']+)' \}/) || [])[1];
  if (!curFile) fail(1, 'functions/mcp.js: PRODUCTS.ilang_video.files.ilang not found');
  const curPath = path.join(ROOT, 'public', curFile);
  const cur = fs.existsSync(curPath) ? fs.readFileSync(curPath, 'utf8').replace(/\r\n?/g, '\n') : null;

  if (cur === book) {
    console.log(`unchanged: ${curFile} equals ${source}`);
    out('changed', 'false');
    return;
  }

  // header: id, version, date, engine version and DOI
  const id = (book.match(/^\[ID:([^\]]+)\]$/m) || [])[1];
  if (id !== BOOK_ID) fail(2, `the fetched book is not ${BOOK_ID} (found ${id || 'no ID'}); nothing written`);
  const version = (book.match(/^\[VERSION:([0-9]+(?:\.[0-9]+)*)\]$/m) || [])[1];
  const date = (book.match(/^\[DATE:(\d{4}-\d{2}-\d{2})\]$/m) || [])[1];
  const engineLine = (book.match(/^::STATE\{@ENGINE,.*$/m) || [])[0] || '';
  const engineVersion = (engineLine.match(/\bversion:([0-9]+(?:\.[0-9]+)+)/) || [])[1];
  const engineDoi = (engineLine.match(/\bdoi:(10\.\d{4,9}\/zenodo\.\d+)/) || [])[1];
  if (!version || !date) fail(2, `the fetched book has no [VERSION] or [DATE] header; nothing written`);
  if (!engineVersion || !engineDoi) fail(2, `the fetched book's @ENGINE line has no version or doi; nothing written`);

  // the two checks ilang_book_check runs
  const markers = (book.match(/^::ILANG::v5\.0::ENGINEERING_BOOK$/gm) || []).length;
  const r = ILV.lint(book);
  if (markers !== 2 || r.counts.errors !== 0 || r.counts.warnings !== 0) {
    console.error(`the fetched book fails the check: markers=${markers} (want 2), errors=${r.counts.errors}, warnings=${r.counts.warnings}`);
    for (const f of r.findings) console.error(`  ${f.severity || f.level || ''} ${f.code || ''} line ${f.line ?? '?'}: ${f.message || f.msg || JSON.stringify(f)}`);
    out('changed', 'false');
    out('blocked', 'true');
    out('blocked_reason', `markers=${markers} errors=${r.counts.errors} warnings=${r.counts.warnings}`);
    process.exit(2);
  }

  const newFile = `/books/video/${BOOK_ID}-v${version}-${date}.ilang.md`;
  const newPath = path.join(ROOT, 'public', newFile);
  const bytes = Buffer.byteLength(book, 'utf8');                       // the descriptions count bytes, as the other tools do
  const about = (Math.round(bytes / 100) * 100).toLocaleString('en-US');

  // functions/mcp.js: PRODUCTS.ilang_video
  let newVideoBlock = videoBlock
    .replace(/version: '[^']*'/, `version: '${version}'`)
    .replace(/date: '[^']*'/, `date: '${date}'`)
    .replace(/engine: '[^']*'/, `engine: 'ilang-media-timeline ${engineVersion} (imt), DOI ${engineDoi}'`)
    .replace(/files: \{ ilang: '[^']*' \}/, `files: { ilang: '${newFile}' }`);
  let newMcp = mcp.slice(0, videoStart) + newVideoBlock + mcp.slice(videoEnd);

  // functions/mcp.js: the ilang_video tool description (only inside that tool's entry)
  const toolStart = newMcp.indexOf("{ name: 'ilang_video'");
  const toolEnd = newMcp.indexOf('annotations:', toolStart);
  if (toolStart < 0 || toolEnd < 0) fail(1, 'functions/mcp.js: ilang_video tool entry not found');
  const patchDesc = (s) => s
    .replace(/本机出片 [0-9]+(?:\.[0-9]+)* \(DSH-BENJI-CHUPIAN/, `本机出片 ${version} (DSH-BENJI-CHUPIAN`)
    .replace(/\(imt [0-9]+(?:\.[0-9]+)+,/, `(imt ${engineVersion},`)
    .replace(/About [0-9,]+ characters, with the same JSON line\./, `About ${about} characters, with the same JSON line.`);
  newMcp = newMcp.slice(0, toolStart) + patchDesc(newMcp.slice(toolStart, toolEnd)) + newMcp.slice(toolEnd);

  // the server card carries the same description
  const card = JSON.parse(fs.readFileSync(CARD, 'utf8'));
  const tool = (card.tools || []).find(t => t.name === 'ilang_video');
  if (!tool) fail(1, 'server-card.json: tool ilang_video not found');
  tool.description = patchDesc(tool.description);
  const newCard = JSON.stringify(card, null, 2) + '\n';

  console.log(`changed: ${BOOK_ID} ${version} (${date}), engine ${engineVersion} DOI ${engineDoi}, ${bytes} bytes`);
  console.log(`  book: ${curFile} -> ${newFile}`);
  if (dryRun) {
    console.log('--- dry run: functions/mcp.js PRODUCTS.ilang_video would become ---');
    console.log(newVideoBlock);
    console.log('--- dry run: ilang_video description would become ---');
    console.log(newMcp.slice(toolStart, toolEnd));
    console.log('--- dry run: nothing written ---');
    out('changed', 'true');
    out('version', version); out('date', date); out('file', newFile);
    return;
  }

  fs.mkdirSync(path.dirname(newPath), { recursive: true });
  fs.writeFileSync(newPath, book);
  if (path.resolve(curPath) !== path.resolve(newPath) && fs.existsSync(curPath)) fs.unlinkSync(curPath);
  fs.writeFileSync(MCP, newMcp);
  fs.writeFileSync(CARD, newCard);
  out('changed', 'true');
  out('version', version); out('date', date); out('file', newFile);
  out('old_file', curFile);
  out('engine', `${engineVersion} DOI ${engineDoi}`);
};

main().catch(e => fail(1, e && e.stack || String(e)));
