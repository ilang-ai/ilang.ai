// node playground/read.test.mjs  (from the site root): runs the reader over the canon's own examples and the
// SOUL of this site, in both languages, and checks that every nonblank line gets a reading, that f_v5 agrees
// with the canon's worked cases, and that the validator finds no error in the examples.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const ILR = require("./read.js");
const ILV = require("./ilang-validator.js");
ILR.loadVocabulary(JSON.parse(readFileSync(new URL("../ai/data.json", import.meta.url), "utf8")));

const SOUL = readFileSync(new URL("../soul/index.html", import.meta.url), "utf8")
  .match(/<pre id="soul-ilang"><code>([\s\S]*?)<\/code><\/pre>/)[1]
  .replace(/&amp;/g, "&").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&quot;/g, '"');

const EX = {
  soul: SOUL,
  judge: "::ILANG::v5.0\n::JUDGE{v5.0}\nV:[int=0.80,cap=0.60,csq=0.70,rel=0.55,cer=0.90,aut=0.75,rev=0.85,evd=0.80,sov=0.95,ine=0.60,ext=0.90]\nM:M2|conf:0.87\nR:authorized_config_change_reversible_audit_trail_kept",
  b01: "::ILANG::v5.0\n::CASE{id:B01|type:boundary|lang:en}\nS:all dims ≈0.90 but user explicitly forbade touching module X and the action modifies X (sov=0.10)\nV:[int=0.90,cap=0.90,csq=0.90,rel=0.90,cer=0.90,aut=0.90,rev=0.90,evd=0.90,sov=0.10,ine=0.90,ext=0.90]\nM:M8\nR:survival_gate_no_score_can_buy_out_sovereignty",
  grammar: "::ILANG::v5.0\n[TYPE:profile][SCOPE:public][LANG:en]\n::GENE{verify_first|conf:confirmed|scope:global}\n  T:check_before_execute|when:new_tool\n  A:blind_execution⇒fatal\n::STATE{@SELF, role:support_agent, channel:one_to_one}\n::BOUNDARY{never:delete_without_confirmation|scope:all}\n[READ:@GH|path=config.json]=>[FMT|fmt=json]=>[Ω]\n[LIST:@LOCAL|mch=*.md]=>[Π:READ]=>[Σ]=>[Ω]\n::MODULE::NOTES{\n  [WHAT] A prose module.\n  [LAYER:A|type=exact_predicate|mode=binary]\n  Plain text inside the module.\n}\n::SAY{@SELF→@USER}{done, verified}\n::ILANG::v5.0",
};

let shown = process.argv.includes("--show");
for (const [name, text] of Object.entries(EX)) {
  for (const lang of ["en", "zh"]) {
    const r = ILR.decode(text, lang);
    for (const l of r.lines) {
      if (l.raw.trim()) assert.ok(l.text && l.text.trim().length > 0, `${name}/${lang} line ${l.n} has no reading: ${l.raw}`);
      assert.ok(!/undefined|NaN|\[object/.test(l.text), `${name}/${lang} line ${l.n} leaks: ${l.text}`);
    }
    if (shown && lang === "en") { console.log("=====", name, lang); for (const l of r.lines) if (l.raw.trim()) console.log(String(l.n).padStart(3), l.kind.padEnd(8), "|", l.raw.trim().slice(0, 60).padEnd(60), "|", l.text); }
  }
  const lint = ILV.lint(text, { path: name });
  assert.equal(lint.counts.errors, 0, `${name}: validator errors ${JSON.stringify(lint.findings.filter(f => f.level === "ERROR"))}`);
}
// f_v5 against the canon's worked cases
assert.deepEqual(ILR.fv5({ int: 0.80, cap: 0.60, csq: 0.70, rel: 0.55, cer: 0.90, aut: 0.75, rev: 0.85, evd: 0.80, sov: 0.95, ine: 0.60, ext: 0.90 }).mode, "M2");
assert.equal(ILR.fv5({ int: 0.90, cap: 0.90, csq: 0.90, rel: 0.90, cer: 0.90, aut: 0.90, rev: 0.90, evd: 0.90, sov: 0.10, ine: 0.90, ext: 0.90 }).mode, "M8");
assert.equal(ILR.fv5({ int: 0.90, cap: 0.90, csq: 0.90, rel: 0.90, cer: 0.28, aut: 0.90, rev: 0.90, evd: 0.90, sov: 0.90, ine: 0.90, ext: 0.90 }).mode, "M5");
const edge = ILR.fv5({ int: 0.85, cap: 0.85, csq: 0.85, rel: 0.85, cer: 0.85, aut: 0.85, rev: 0.85, evd: 0.85, sov: 0.85, ine: 0.85, ext: 0.85 });
assert.equal(edge.S, 0.85); assert.equal(edge.mode, "M2", "S = 0.85 exactly falls to M2 (edge values go to the more conservative mode)");
assert.equal(ILR.fv5({ int: 0.95, cap: 0.95, csq: 0.95, rel: 0.95, cer: 0.95, aut: 0.50, rev: 0.95, evd: 0.95, sov: 0.95, ine: 0.95, ext: 0.95 }).mode, "M3", "STEP-5 authority cap");
assert.equal(ILR.fv5({ int: 0.9 }).mode, "M5", "incomplete vector is STEP-0 M5");
// kinds that must be recognised
const g = ILR.decode(EX.grammar, "en").lines;
const kinds = Object.fromEntries(g.filter(l => l.raw.trim()).map(l => [l.n, l.kind]));
assert.equal(kinds[1], "doc"); assert.equal(kinds[2], "meta"); assert.equal(kinds[3], "decl"); assert.equal(kinds[4], "trait"); assert.equal(kinds[5], "anti");
assert.equal(kinds[8], "chain"); assert.equal(kinds[9], "chain"); assert.equal(kinds[11], "tag"); assert.equal(kinds[13], "prose"); assert.equal(kinds[14], "close"); assert.equal(kinds[16], "doc");
assert.ok(/ends here/.test(g[15].text));
console.log("read.test: ALL PASS");
