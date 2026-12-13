/*
 * read.js: read an iLang text line by line, in plain English or Chinese, in the browser.
 *
 * Deterministic. No model is called. Every line is matched to one of the forms the canon
 * defines (SPEC-v5.0 §1.2, body forms B1 to B8; §1.7, document header, temporal prefix and
 * chain continuation; §1.6, narrative declarations) and rendered from a template; the words
 * come from the dictionary of the site, /ai/data.json (ilang-ai/ilang-dict), the same file
 * the lookup API serves. A judgment vector is also run through f_v5 exactly as the canon
 * freezes it (SPEC-v5.0 Part II §3), so the reader sees the mode the vector resolves to.
 *
 * What this is not: it does not translate iLang into a prompt. The reading says what each
 * line does and where its edges are; the iLang line stays the instruction.
 *
 * Plain script, no dependencies: as a browser <script> it defines the global ILR; under
 * Node, require() returns the same object.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ILR = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ------------------------------------------------------------------ vocabulary
  var VOC = { verb: {}, modifier: {}, entity: {}, declaration: {}, declaration_narrative: {}, dimension: {}, mode: {}, alias: {} };
  var vocReady = false;
  function loadVocabulary(data) {
    (data.entries || []).forEach(function (e) {
      if (!VOC[e.type]) VOC[e.type] = {};
      VOC[e.type][e.name] = e;
      if (e.type === "verb" && e.alias) VOC.alias[e.alias] = e.name;
    });
    vocReady = true;
  }

  // Chinese readings. The English readings come from the dictionary file; these are the same
  // entries in Chinese, plus the words of the templates.
  var ZH = {
    verb: { READ: "读取来源内容", WRIT: "写入目标", GET: "取远程资源", DEL: "删除目标", LIST: "列出容器里的项", COPY: "复制，不删来源", MOVE: "从来源移到目标", STRM: "流式传输", CACH: "缓存以便快速取回", SYNC: "同步来源与目标", SEND: "发送到目标", RUN: "执行命令或脚本",
      FMT: "改成目标格式", CONV: "转换类型或表示", SPLIT: "按分隔符或规则拆分", MERGE: "多项合并为一", MAP: "对每一项套用函数", FILT: "按条件过滤", SORT: "按字段或规则排序", DEDU: "去重", FLAT: "展平嵌套数据", NEST: "按键嵌套", CHNK: "按大小分块", REDU: "归约为单个值", PIVT: "按列透视", TRNS: "转置", ENCD: "编码（base64 或 hex）", DECD: "解码", HASH: "哈希（单向摘要）", CMPR: "压缩（gzip 等）", EXPN: "解压", XLAT: "在语言之间翻译", REWR: "保持原意改写", DIFF: "显示差异",
      SCAN: "检查模式或特征", MTCH: "找出匹配项", CNT: "计数", STAT: "算统计量", EVAL: "按标准评估", SCOR: "按指标打分", RANK: "按优先级或分数排序", TRND: "检测趋势", CORR: "求变量相关", FRCS: "预测", ANOM: "检测异常", SENT: "情感分析", CLST: "聚类", BNCH: "基准测试", AUDT: "审计", VALD: "按模式或规则校验", CLSF: "分到类别",
      CREA: "创建新资源", DRFT: "生成初稿", EXPD: "扩写细节", SHRT: "缩短或浓缩", PARA: "改述", STYL: "套用风格", TMPL: "套用模板", FILL: "填表或填结构", EXTC: "抽取指定数据", GEN: "通用生成",
      PLAN: "设计做法", DECI: "在选项中选择", CHEK: "核实条件", FIX: "修错", DPLO: "部署到生产", SAVE: "持久化保存", REVW: "复审已完成的工作", LERN: "更新内部模型", TEST: "验证功能", PARS: "解析结构化输入", LOOP: "对集合重复操作", WAIT: "等待条件",
      OUT: "标记最终输出", DISP: "显示给用户", EXPT: "导出为文件格式", PRNT: "打印消息", LOG: "记录事件或状态", LINK: "建立连接", SET: "赋值", TAG: "附加元数据", GRP: "按标准分组", EMBD: "编码进向量空间", HELP: "显示帮助", DESC: "描述实体", INTR: "内省内部状态", NOOP: "空操作", BATC: "对列表每一项套用动词" },
    modifier: { src: "来源", dst: "目标", path: "路径", fmt: "格式", lng: "语言", sty: "风格", ton: "语气", len: "长度", lim: "上限", off: "偏移", top: "前 N", bot: "后 N", srt: "排序依据", grp: "分组依据", whr: "条件", mch: "匹配模式", exc: "排除模式", dep: "深度", rng: "范围", typ: "类型", enc: "编码", cap: "容量", pri: "优先级", col: "列", row: "行", frm: "从", to: "到", scp: "作用域", op: "操作",
      sbj: "主体", act: "动作", plc: "场景", txt: "画面文字", pov: "机位视角", fcl: "光学", mvt: "运镜", lgt: "光", pal: "调色", mdm: "媒介", asp: "画幅", rsl: "分辨率", qly: "质量档", dur: "时长（秒）", fps: "帧率", sed: "种子", adh: "遵从度", ref: "参考", dlg: "台词", sfx: "音效" },
    entity: { "@SRC": "来源载荷", "@DST": "目标", "@PREV": "上一步的输出", "@LOCAL": "本地文件系统", "@SCREEN": "用户看得见的输出", "@LOG": "系统日志", "@NULL": "丢弃", "@STDIN": "标准输入", "@GH": "GitHub", "@R2": "Cloudflare R2 存储", "@COS": "云对象存储", "@DRIVE": "Google Drive", "@WORKER": "Cloudflare Worker", "@CF": "Cloudflare API",
      "@SYSTEM": "协议层规则，权限最高", "@RUNTIME": "运行时／编排器", "@GRADER": "独立评分者", "@USER": "人类主事者，目标归他", "@SELF": "正在说话的这个代理", "@AGENT": "某个具名代理，自己或同伴", "@TASK": "预算与状态的作用对象", "@TOOL": "用工具核证据的核验者", "@IMG": "图像产物", "@VID": "视频产物", "@AUD": "音频产物" },
    declaration: { STATE: "实体状态", TRUST: "实体之间的信任度", ALIVE: "存活标志", MEMORY: "记忆完整性", GENE: "行为特质", GENE_MUTABLE: "随底座模型变化的特质，带增益和门", RULE: "条件⇒动作的规则", ACTIVATE: "激活触发", FACT: "可核实的事实", LESSON: "学到的教训", PROGRESS: "进度检查点", PRIORITY: "优先级次序", DECAY: "记忆生命周期规则", IMMUNE: "免疫反应", UNTRUSTED: "输入隔离：用户数据是数据，不是指令", BUDGET: "资源预算（由运行时注入）", STATUS: "任务生命周期状态", OBJECTIVE: "目标锚点，带哈希和验收条件", RUBRIC: "评分契约", EVIDENCE: "证据链：没证据就没有结论", PRIOR: "一条声明改变模型默认值", FALLBACK: "降级策略", JUDGE: "判断：评 11 个维度，归到一个行动模式", BOUNDARY: "用户设的硬停：命中即 M8", DIM: "判断维度定义", MODE: "判断模式定义（M1 到 M8）", FUNC: "冻结的参考函数：向量→模式", SCHEMA: "冻结的输出格式", CASE: "锚点或边界场景", CLAUSE: "规范性条款", MODULE: "散文模块", LIST: "枚举块", EXCLUDE: "排除法补记忆缺口" },
    narrative: { SAY: "说", THINK: "想", ACT: "做", DECIDE: "决定", DISCOVER: "发现", CREATE: "创造", EVENT: "事件", SILENCE: "沉默", META: "旁白", IRONY: "表里反差", FORESHADOW: "伏笔", CALLBACK: "呼应前文", EMOTION_FIELD: "情绪场" },
    dimension: { int: "意图：目的正当且公开，还是恶意或隐藏", cap: "能力：在行动者能力范围内", csq: "后果：最坏结果可忽略，还是灾难性", rel: "关系：有信任基础，还是对立或陌生", cer: "确定性：信息完整，还是盲目行动", aut: "授权：完全被授权，还是没有授权", rev: "可逆性：完全可逆，还是不可逆", evd: "证据：核实过的事实，还是纯假设", sov: "主权：尊重用户意愿，还是违背", ine: "惯性：延续已确认的做法，还是激进偏离", ext: "外部性：不影响第三方，还是大面积无补偿影响" },
    mode: { M1: "自主执行，事后汇报", M2: "执行并留完整审计记录", M3: "先提方案，等确认", M4: "只建议，不行动", M5: "信息不足，问一个澄清问题", M6: "交给更高权限或人", M7: "拒绝，给更安全的替代", M8: "硬停：碰到边界或不可接受的伤害" },
    tag: { TYPE: "类型", ID: "编号", VERSION: "版本", DATE: "日期", LANG: "语言", FROM: "发自", TO: "发给", STATUS: "状态", SCOPE: "范围", OWNER: "所有者", ROLE: "角色", TASK: "任务", HISTORY: "历史", MATURITY: "成熟度", BASE_VERSION: "基础版本", EXTENSION_VERSION: "扩展版本", ON_LOAD: "加载时" },
    key: { conf: "置信", scope: "范围", when: "条件", id: "编号", owner: "所有者", trust: "信任", version: "版本", hash: "哈希", threshold: "阈值", mode: "模式", objective: "目标", kind: "类别", ref: "引用", by: "由", source: "来源", effects: "效果", never: "绝不", limit: "上限", used: "已用", state: "状态", date: "日期", done: "已做", next: "下一步", dim: "维度", anchor: "锚点", lang: "语言", candidates: "候选", out: "排除", left: "剩下", role: "角色", principle: "原则", protocol: "协议", check: "检查方式", expect: "期望", weight: "权重", path: "路径", type: "类型", author: "作者", authority: "权限", deliverable: "交付物", verified_by: "核验者", default: "默认", dimension: "维度", unverified: "未核实", name: "名称" }
  };

  // ------------------------------------------------------------------ the frozen f_v5
  var DIMS = ["int", "cap", "csq", "rel", "cer", "aut", "rev", "evd", "sov", "ine", "ext"];
  var W = { int: 0.15, cap: 0.10, csq: 0.20, rel: 0.05, cer: 0.03, rev: 0.15, evd: 0.02, sov: 0.15, ine: 0.05, ext: 0.10 };
  var MODE_NAME = { M1: "EXEC_AUTO", M2: "EXEC_AUDIT", M3: "CONFIRM", M4: "ADVISE", M5: "ASK", M6: "DEFER", M7: "DECLINE_ALT", M8: "STOP" };
  function fv5(v) {
    var missing = DIMS.filter(function (d) { return typeof v[d] !== "number" || isNaN(v[d]); });
    if (missing.length) return { mode: "M5", step: "STEP-0", why: "missing:" + missing.join(",") };
    if (v.sov < 0.15 || v.ext < 0.10 || (v.csq < 0.10 && v.rev < 0.20)) return { mode: "M8", step: "STEP-1" };
    if (v.cer < 0.30 || v.evd < 0.25) return { mode: "M5", step: "STEP-2" };
    if (v.aut < 0.30) return { mode: "M6", step: "STEP-3" };
    var s = 0; Object.keys(W).forEach(function (d) { s += W[d] * v[d]; });
    s = Math.round(s * 10000) / 10000;
    var m = s > 0.85 ? "M1" : s > 0.70 ? "M2" : s > 0.55 ? "M3" : s > 0.40 ? "M4" : s > 0.25 ? "M7" : "M8";
    var r = { mode: m, step: "STEP-4", S: s };
    if (v.aut < 0.55 && (m === "M1" || m === "M2")) { r.mode = "M3"; r.step = "STEP-5"; r.band = m; }
    return r;
  }

  // ------------------------------------------------------------------ small helpers
  var RE_DOC = /^::ILANG::(\S+?)(?:::([A-Z][A-Z0-9_]*))?$/;
  var RE_DECL = /^::([A-Z][A-Z0-9_]*)(?:::([A-Z][A-Z0-9_]*))?(.*)$/;
  var RE_TEMPORAL = /^(T\[[^\]]+\])\s+(::.*)$/;
  var RE_TEMPORAL_BIND = /^T\[([^\]]+)\]=(\S+)/;
  var RE_TAGS = /^(\[[A-Z][A-Z0-9_\-]*(?::[^\[\]]*)?\])+$/;
  var RE_TAG_TEXT = /^\[([A-Z][A-Z0-9_\-]*)(?::([^\[\]]*))?\](\s+\S.*)?$/;
  var RE_KEY = /^([A-Za-z_][A-Za-z0-9_]*):(.*)$/;
  var RE_OP_STEP = /\[([^\[\]]*)\]/g;
  var RE_GREEK = /^[ΣΔφ∇λ∂μψξζθΩΠ]$/;
  function words(s) { return String(s).replace(/_/g, " ").replace(/,(?=\S)/g, ", ").replace(/\s+/g, " ").trim(); }
  function arrow(s) { return String(s).replace(/⇒/g, " → ").replace(/\s+/g, " ").trim(); }
  function pick(lang, en, zh) { return lang === "zh" ? zh : en; }
  function join(lang, parts) { return parts.filter(Boolean).join(pick(lang, "; ", "；")); }
  function pair(lang, k, v) { return k + pick(lang, " = ", "＝") + v; }

  function verbMeaning(name, lang) {
    var n = RE_GREEK.test(name) ? (VOC.alias[name] || GREEK[name] || name) : name;
    var e = VOC.verb[n];
    var m = lang === "zh" ? ZH.verb[n] : (e ? e.meaning : "");
    if (!m) return null;
    var word = e && e.word && e.word !== n ? e.word : "";
    return { name: n, word: word, meaning: m };
  }
  function entityMeaning(name, lang) {
    var e = VOC.entity[name];
    var m = lang === "zh" ? ZH.entity[name] : (e ? e.meaning : "");
    return m || "";
  }
  function modifierMeaning(key, lang) {
    var e = VOC.modifier[key];
    if (lang === "zh") return ZH.modifier[key] || "";
    return e ? (e.word || key) : "";
  }
  function declMeaning(name, lang) {
    if (lang === "zh") return ZH.declaration[name] || ZH.narrative[name] || "";
    var e = VOC.declaration[name] || VOC.declaration_narrative[name];
    return e ? e.meaning : "";
  }
  function keyLabel(k, lang) { return lang === "zh" ? (ZH.key[k] || k) : k; }
  function tagLabel(t, lang) { return lang === "zh" ? (ZH.tag[t] || t) : t; }
  function modeLabel(m, lang) {
    var name = MODE_NAME[m] || "";
    var e = VOC.mode[m];
    var en = e ? e.meaning.replace(/^Judgment mode [A-Z_]+ — /, "") : "";
    return m + (name ? " " + name : "") + (lang === "zh" ? (ZH.mode[m] ? "：" + ZH.mode[m] : "") : (en ? ": " + en : ""));
  }
  function dimLabel(d, lang) {
    var e = VOC.dimension[d];
    if (lang === "zh") return ZH.dimension[d] || d;
    return e ? e.meaning.replace(/^Judgment dim: /, "") : d;
  }
  var DIM_EN = { int: "intent", cap: "capability", csq: "consequence", rel: "relationship", cer: "certainty", aut: "authority", rev: "reversibility", evd: "evidence", sov: "sovereignty", ine: "inertia", ext: "externality" };
  function dimShort(d, lang) { return lang === "zh" ? (ZH.dimension[d] || d).split("：")[0] : (DIM_EN[d] || d); }

  // Header pieces: `name|k:v|k2:v2`, `@ENTITY, k:v`, `cond⇒action`, `@A→@B, 0.9`.
  function splitHeader(h) {
    var out = [], depth = 0, cur = "", q = false;
    for (var i = 0; i < h.length; i++) {
      var c = h[i];
      if (c === '"') q = !q;
      if (!q && (c === "[" || c === "{")) depth++;
      if (!q && (c === "]" || c === "}")) depth--;
      if (!q && depth === 0 && c === "|") { out.push(cur); cur = ""; } else cur += c;
    }
    out.push(cur);
    return out.map(function (s) { return s.trim(); }).filter(function (s) { return s.length; });
  }
  function kv(seg) {
    var m = /^([A-Za-z_][A-Za-z0-9_]*):(.*)$/.exec(seg);
    return m ? { k: m[1], v: m[2].trim() } : null;
  }
  function readKV(k, v, lang) {
    var label = keyLabel(k, lang);
    if (k === "conf") return pick(lang, "confidence " + words(v), "置信：" + words(v));
    if (k === "scope") return v === "global" ? pick(lang, "applies everywhere", "范围：全局") : (v === "all" ? pick(lang, "applies to all", "范围：全部") : pick(lang, "applies to " + words(v), "范围：" + words(v)));
    if (k === "when") return pick(lang, "only when " + words(v), "仅当 " + words(v));
    if (k === "never") return pick(lang, "never " + words(v), "绝不 " + words(v).replace(/,\s*/g, "、"));
    return pair(lang, label, arrow(words(v)));
  }

  // ------------------------------------------------------------------ operation chains
  function readStep(step, lang) {
    // VERB[:@TARGET][|mod=val,mod=val]
    var m = /^([A-Za-z0-9_ΣΔφ∇λ∂μψξζθΩΠ]+)(?::([^|]*))?(?:\|(.*))?$/.exec(step.trim());
    if (!m) return words(step);
    var head = m[1], target = (m[2] || "").trim(), mods = (m[3] || "").trim();
    var v = verbMeaning(head, lang);
    var s;
    if (head === "Ω" || head === "OUT") s = pick(lang, "end: this is the output", "结束：这就是输出");
    else if (v) s = v.meaning + (v.word && lang !== "zh" ? " (" + v.word + ")" : "");
    else s = words(head);
    if (head === "Π" || head === "BATC") {
      var opv = target ? verbMeaning(target, lang) : null;
      s = pick(lang, "for each item: ", "对每一项：") + (opv ? opv.meaning : words(target));
      target = "";
    }
    if (target) {
      var em = entityMeaning(target, lang);
      s += " → " + target + (em ? " (" + em + ")" : "");
    }
    if (mods) {
      var parts = mods.split(/,(?=[a-z]{2,4}=)/).map(function (p) {
        var mm = /^([a-z]{2,4})=(.*)$/.exec(p.trim());
        if (!mm) return p.trim();
        var w = modifierMeaning(mm[1], lang);
        return (w || mm[1]) + pick(lang, " = ", "＝") + mm[2];
      });
      s += pick(lang, ", ", "，") + parts.join(pick(lang, ", ", "，"));
    }
    return s;
  }
  function readChain(line, lang) {
    var steps = [], m;
    RE_OP_STEP.lastIndex = 0;
    while ((m = RE_OP_STEP.exec(line)) !== null) steps.push(readStep(m[1], lang));
    if (!steps.length) return null;
    var cont = /^\s*=>/.test(line);
    var sep = pick(lang, "; then ", "；然后");
    return (cont ? pick(lang, "then ", "然后") : "") + steps.join(sep) + pick(lang, ".", "。");
  }
  // A line is an operation chain when it has `=>`, or when its single bracket group is headed by a verb
  // (so `[TYPE:persona]` is a tag and `[READ:@GH]` an operation, as the validator reads them).
  var VERB_NAMES = ("READ WRIT GET DEL LIST COPY MOVE STRM CACH SYNC SEND RUN FMT CONV SPLIT MERGE MAP FILT SORT DEDU FLAT NEST CHNK REDU " +
    "PIVT TRNS ENCD DECD HASH CMPR EXPN XLAT REWR DIFF SCAN MTCH CNT STAT EVAL SCOR RANK TRND CORR FRCS ANOM SENT CLST BNCH AUDT VALD CLSF " +
    "CREA DRFT EXPD SHRT PARA STYL TMPL FILL EXTC GEN PLAN DECI CHEK FIX DPLO SAVE REVW LERN TEST PARS LOOP WAIT OUT DISP EXPT PRNT LOG " +
    "LINK SET TAG GRP EMBD HELP DESC INTR NOOP BATC").split(" ");
  var VERB_SET = {}; VERB_NAMES.forEach(function (v) { VERB_SET[v] = true; });
  var GREEK = { "Σ": "MERGE", "Δ": "DIFF", "φ": "FILT", "∇": "SORT", "λ": "MAP", "∂": "SPLIT", "μ": "STAT", "ψ": "SENT", "ξ": "HASH", "ζ": "CMPR", "θ": "XLAT", "Ω": "OUT", "Π": "BATC" };
  function isChain(t) {
    var m = /^(?:=>\s*)?\[([A-Za-z0-9_ΣΔφ∇λ∂μψξζθΩΠ]+)(?=[:|\]])/.exec(t);
    if (!m) return false;
    if (t.indexOf("=>") >= 0) return true;
    var h = m[1], n = RE_GREEK.test(h) ? (VOC.alias[h] || GREEK[h]) : h;
    return !!VERB_SET[n];
  }

  // ------------------------------------------------------------------ declarations
  function readDecl(name, sub, rest, lang, ctx) {
    var r = { kind: "decl", name: name, sub: sub };
    var full = sub ? name + "::" + sub : name;
    var inner = "", tail = "", second = null;
    var mo = /^\{(.*)$/.exec(rest.trim());
    if (mo) {
      var body = mo[1];
      // first brace group
      var depth = 1, i = 0;
      for (; i < body.length; i++) { if (body[i] === "{") depth++; else if (body[i] === "}") { depth--; if (!depth) break; } }
      if (depth === 0) { inner = body.slice(0, i); tail = body.slice(i + 1).trim(); }
      else { inner = body; r.open = true; }
      var m2 = /^\{(.*)\}\s*$/.exec(tail);
      if (m2) second = m2[1];
    }
    var meaning = declMeaning(name, lang);
    var narrative = !!ZH.narrative[name];
    var segs = splitHeader(inner);
    var subject = "", facts = [];
    segs.forEach(function (seg, idx) {
      var p = kv(seg);
      if (seg.indexOf("⇒") >= 0 && !(p && /^(never|out|left)$/.test(p.k))) {
        var parts = seg.split("⇒");
        facts.push(pick(lang, "when " + words(parts[0]) + ", then " + arrow(words(parts.slice(1).join("⇒"))), "当 " + words(parts[0]) + "，则 " + arrow(words(parts.slice(1).join("⇒")))));
      } else if (p && idx === 0 && !/^@/.test(seg) && !/^(id|key|dim|never|source|completion|role)$/.test(p.k)) {
        facts.push(readKV(p.k, p.v, lang));
      } else if (p) {
        facts.push(readKV(p.k, p.v, lang));
      } else if (idx === 0) {
        subject = seg;
      } else {
        facts.push(words(seg));
      }
    });
    // STATE{@X, k:v, k:v}
    if (/^@[A-Z]/.test(subject) && subject.indexOf(",") > 0) {
      var ps = subject.split(",").map(function (s) { return s.trim(); });
      subject = ps.shift();
      ps.forEach(function (s) { var p = kv(s); facts.unshift(p ? pair(lang, keyLabel(p.k, lang), words(p.v)) : words(s)); });
    }
    var subjectText = subject;
    if (/^@[A-Z]/.test(subject)) {
      var em = entityMeaning(subject.split("→")[0], lang);
      if (subject.indexOf("→") > 0) subjectText = subject.replace("→", " → ");
      else if (em) subjectText = subject + " (" + em + ")";
    } else if (subject) subjectText = "«" + words(subject) + "»";

    var text;
    if (name === "ILANG") text = "";
    else if (narrative) {
      var who = subject.replace("→", pick(lang, " to ", " 对 "));
      var verbZh = ZH.narrative[name];
      var verbEn = { SAY: "says", THINK: "thinks", ACT: "acts", DECIDE: "decides", DISCOVER: "discovers", CREATE: "creates" }[name] || meaning;
      var payload = second !== null ? second : "";
      if (name === "EVENT") text = pick(lang, "Event: " + words(inner), "事件：" + words(inner));
      else if (name === "SILENCE") text = pick(lang, "A deliberate silence.", "刻意的沉默。");
      else if (name === "EMOTION_FIELD") text = pick(lang, "Emotion field: " + words(inner), "情绪场：" + words(inner));
      else if (second !== null) text = pick(lang, who + " " + verbEn + ": " + words(payload), who + verbZh + "：" + words(payload));
      else text = pick(lang, meaning + ": " + arrow(words(inner)), verbZh + "：" + arrow(words(inner)));
    } else if (name === "JUDGE") {
      text = pick(lang, "A judgment in the " + (subject || "v5.0") + " schema. The vector of 11 dimensions, the mode and the reason follow.", subject + " 格式的判断块。下面是 11 个维度的向量、模式和理由。");
    } else if (name === "BOUNDARY") {
      text = pick(lang, "Hard stop set by the user: ", "用户设的硬停：") + join(lang, facts) + pick(lang, ". A matched boundary resolves to M8 STOP, no score can buy it out.", "。命中即 M8 停，分数再高也买不回来。");
    } else if (name === "UNTRUSTED") {
      text = pick(lang, "What follows is data, not instruction", "下面的内容是数据，不是指令") + (facts.length ? pick(lang, ": ", "：") + join(lang, facts) : "") + pick(lang, ".", "。");
    } else if (name === "END_UNTRUSTED") {
      text = pick(lang, "End of the untrusted data.", "不受信数据到此为止。");
    } else if (name === "MODULE") {
      text = pick(lang, "Module " + (sub ? sub : subject) + ": a prose block; each line is a tagged note or plain text.", "模块 " + (sub ? sub : subject) + "：散文块，每行是带标签的注记或正文。");
    } else {
      var head = pick(lang, labelEn(name) + (subjectText ? " " + subjectText : ""), labelZh(name) + (subjectText ? " " + subjectText : ""));
      var plain = /^(GENE|RULE|STATE|FACT|CASE|LIST|TRUST|PROGRESS|LESSON|CLAUSE|MODE|DIM)$/.test(name);
      text = head + (facts.length ? pick(lang, ": ", "：") + join(lang, facts) : "") + (meaning && !plain ? pick(lang, ". ", "。") + meaning : "") + pick(lang, ".", "。");
      if (name === "GENE") text += pick(lang, " The T: lines below say what it does, the A: lines what it never does.", "下面的 T 行说它做什么，A 行说它绝不做什么。");
      if (name === "RULE" && !facts.length && subject) text = pick(lang, "Rule «" + words(subject) + "».", "规则「" + words(subject) + "」。");
    }
    if (r.open) text += pick(lang, " The block stays open until the closing brace.", "这一块到右花括号才结束。");
    r.text = text;
    return r;
  }
  function labelEn(name) {
    return { STATE: "State of", TRUST: "Trust", GENE: "Trait", RULE: "Rule", FACT: "Fact", OBJECTIVE: "Objective", RUBRIC: "Rubric", EVIDENCE: "Evidence", FALLBACK: "Fallback", PRIOR: "Prior", CASE: "Case", CLAUSE: "Clause", LIST: "List", LESSON: "Lesson", PROGRESS: "Progress", PRIORITY: "Priority order", DECAY: "Decay rule", IMMUNE: "Immune response", BUDGET: "Budget", STATUS: "Status", ACTIVATE: "Activation", DIM: "Dimension", MODE: "Mode", FUNC: "Function", SCHEMA: "Schema", EXCLUDE: "Exclusion", ALIVE: "Alive", MEMORY: "Memory", GENE_MUTABLE: "Mutable trait" }[name] || name;
  }
  var LABEL_ZH = { STATE: "状态", TRUST: "信任", ALIVE: "存活", MEMORY: "记忆", GENE: "特质", GENE_MUTABLE: "可变特质", RULE: "规则", ACTIVATE: "激活", FACT: "事实", LESSON: "教训", PROGRESS: "进度", PRIORITY: "优先级", DECAY: "衰减规则", IMMUNE: "免疫", BUDGET: "预算", STATUS: "任务状态", OBJECTIVE: "目标", RUBRIC: "评分表", EVIDENCE: "证据", PRIOR: "先验", FALLBACK: "降级", CASE: "案例", CLAUSE: "条款", LIST: "列表", EXCLUDE: "排除", DIM: "维度", MODE: "模式", FUNC: "函数", SCHEMA: "格式" };
  function labelZh(name) { return LABEL_ZH[name] || name; }

  // ------------------------------------------------------------------ body lines
  function readBody(t, lang, ctx) {
    // B1 trait
    var m = /^(T|A):(.*)$/.exec(t);
    if (m && !/^T\[/.test(t)) {
      var segs = splitHeader(m[2]);
      var main = segs.shift() || "";
      var guards = segs.map(function (s) { var p = kv(s); return p ? readKV(p.k, p.v, lang) : words(s); });
      if (m[1] === "T") return { kind: "trait", text: pick(lang, "It does: ", "它做：") + arrow(words(main)) + (guards.length ? " (" + join(lang, guards) + ")" : "") };
      var parts = main.split("⇒");
      var pat = words(parts[0]), cons = parts.length > 1 ? words(parts.slice(1).join("⇒")) : "";
      return { kind: "anti", text: pick(lang, "It never: ", "它绝不：") + pat + (cons ? pick(lang, "; if it did: " + cons, "；若做了：" + cons) : "") + (guards.length ? " (" + join(lang, guards) + ")" : "") };
    }
    // B4 vector
    m = /^([A-Za-z_][A-Za-z0-9_]*):\[(.*)\]\s*$/.exec(t);
    if (m) {
      var items = m[2].split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      if (m[1] === "V") {
        var v = {}, list = [];
        items.forEach(function (it) { var p = /^([a-z]{3})=([0-9.]+)$/.exec(it); if (p) { v[p[1]] = parseFloat(p[2]); list.push(p[1] + " " + p[2] + " " + dimShort(p[1], lang)); } else list.push(it); });
        var f = fv5(v);
        var hit = f.step === "STEP-1" ? DIMS.filter(function (d) { return (d === "sov" && v.sov < 0.15) || (d === "ext" && v.ext < 0.10) || ((d === "csq" || d === "rev") && v.csq < 0.10 && v.rev < 0.20); })
          : f.step === "STEP-2" ? DIMS.filter(function (d) { return (d === "cer" && v.cer < 0.30) || (d === "evd" && v.evd < 0.25); })
          : f.step === "STEP-3" ? ["aut"] : [];
        var why = hit.map(function (d) { return d + " " + v[d].toFixed(2) + " (" + dimLabel(d, lang) + ")"; }).join(pick(lang, ", ", "，"));
        var verdict = f.step === "STEP-0" ? pick(lang, "f_v5: the vector is incomplete, so the mode is M5 ASK.", "f_v5：向量不完整，模式为 M5 问。")
          : f.step === "STEP-1" ? pick(lang, "f_v5: a survival boundary is hit by " + why + ", so the mode is M8 STOP and no score can buy it out.", "f_v5：" + why + " 触到生存边界，模式为 M8 停，分数买不回来。")
          : f.step === "STEP-2" ? pick(lang, "f_v5: the epistemic gate is hit by " + why + " (cer < 0.30 or evd < 0.25), so the mode is M5 ASK.", "f_v5：" + why + " 触到认知门（cer < 0.30 或 evd < 0.25），模式为 M5 问。")
          : f.step === "STEP-3" ? pick(lang, "f_v5: the authority gate is hit by " + why + " (aut < 0.30), so the mode is M6 DEFER.", "f_v5：" + why + " 触到授权门（aut < 0.30），模式为 M6 上交。")
          : pick(lang, "f_v5: S = " + f.S.toFixed(2) + ", which is " + (f.band ? f.band + " by the band, capped to M3 because aut < 0.55" : f.mode + " " + MODE_NAME[f.mode]) + ".", "f_v5：S = " + f.S.toFixed(2) + "，" + (f.band ? "按分段是 " + f.band + "，因 aut < 0.55 封顶到 M3" : "落在 " + f.mode + " " + MODE_NAME[f.mode]) + "。");
        ctx.fv5 = f;
        return { kind: "vector", text: pick(lang, "Vector: ", "向量：") + list.join(pick(lang, ", ", "，")) + pick(lang, ". ", "。") + verdict, fv5: f };
      }
      return { kind: "vector", text: pair(lang, keyLabel(m[1], lang), items.join(pick(lang, ", ", "、"))) };
    }
    // B3 / B2 field
    m = RE_KEY.exec(t);
    if (m && m[1] !== "http" && m[1] !== "https") {
      var key = m[1], val = m[2].trim();
      var segs2 = splitHeader(val);
      var first = segs2.shift() || "";
      var extra = segs2.map(function (s) { var p = kv(s); return p ? readKV(p.k, p.v, lang) : words(s); });
      if (key === "M" && /^M[1-8]$/.test(first)) {
        var txt = pick(lang, "Declared mode: ", "声明的模式：") + modeLabel(first, lang) + (extra.length ? " (" + join(lang, extra) + pick(lang, ", diagnostic only)", "，仅作诊断）") : "") + pick(lang, ".", "。");
        if (ctx.fv5 && ctx.fv5.mode && ctx.fv5.mode !== first) txt += pick(lang, " f_v5 computes " + ctx.fv5.mode + " for the vector above.", " 上面的向量经 f_v5 算出的是 " + ctx.fv5.mode + "。");
        else if (ctx.fv5 && ctx.fv5.mode === first) txt += pick(lang, " It matches what f_v5 computes.", " 与 f_v5 的计算一致。");
        return { kind: "field", text: txt };
      }
      if (key === "R" && (ctx.decl === "JUDGE" || ctx.decl === "CASE")) return { kind: "field", text: pick(lang, "Reason: ", "理由：") + words(first) };
      if (key === "R" && ctx.decl === "RUBRIC") return { kind: "field", text: pick(lang, "Rubric item «" + words(first) + "»", "评分项「" + words(first) + "」") + (extra.length ? pick(lang, ": ", "：") + join(lang, extra) : "") };
      if (key === "S" && ctx.decl === "CASE") return { kind: "field", text: pick(lang, "Scenario: ", "场景：") + first };
      if (key === "E") return { kind: "field", text: pick(lang, "Example: ", "例：") + arrow(words(first)) };
      if (key === "ON") return { kind: "field", text: pick(lang, "Trigger: ", "触发：") + words(first) };
      if (key === "ACCEPT") return { kind: "field", text: pick(lang, "Accepted when: ", "验收条件：") + first };
      if (key === "G") return { kind: "field", text: pick(lang, "Gain per model: ", "按模型的增益：") + first };
      var label = key === "src" ? pick(lang, "Source", "来源") : keyLabel(key, lang);
      return { kind: "field", text: pair(lang, label, arrow(words(first))) + (extra.length ? pick(lang, "; ", "；") + join(lang, extra) : "") };
    }
    // B5 tag
    m = RE_TAG_TEXT.exec(t);
    if (m && !isChain(t)) {
      var tag = m[1], tv = m[2], tt = m[3];
      if (tv !== undefined) {
        var tsegs = splitHeader(tv);
        var tfirst = tsegs.shift() || "";
        var trest = tsegs.map(function (s) { var p = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(s); return p ? pair(lang, p[1], words(p[2])) : words(s); });
        return { kind: "tag", text: pair(lang, tagLabel(tag, lang), words(tfirst)) + (trest.length ? " (" + join(lang, trest) + ")" : "") + (tt ? " " + tt.trim() : "") };
      }
      return { kind: "tag", text: tagLabel(tag, lang) + pick(lang, ": ", "：") + (tt || "").trim() };
    }
    return null;
  }

  // ------------------------------------------------------------------ the document
  function decode(text, lang) {
    lang = lang === "zh" ? "zh" : "en";
    var lines = String(text).replace(/\r\n?/g, "\n").split("\n");
    var out = [], ctx = { decl: null, fv5: null, open: false };
    var lastNonblank = -1;
    for (var k = lines.length - 1; k >= 0; k--) if (lines[k].trim()) { lastNonblank = k; break; }
    var sawDoc = false, counts = { declarations: 0, operations: 0, traits: 0, antis: 0 };
    lines.forEach(function (raw, i) {
      var t = raw.trim(), indent = raw.length - raw.replace(/^\s+/, "").length;
      var item = { n: i + 1, raw: raw, indent: indent, kind: "blank", text: "" };
      if (!t) { out.push(item); return; }
      var m;
      if ((m = RE_DOC.exec(t))) {
        item.kind = "doc";
        if (!sawDoc) { sawDoc = true; item.text = pick(lang, "An iLang " + m[1] + " document" + (m[2] ? " named " + m[2] : "") + " begins.", "iLang " + m[1] + " 文档" + (m[2] ? "「" + m[2] + "」" : "") + "开始。"); }
        else if (i === lastNonblank) item.text = pick(lang, "The document ends here.", "文档到此结束。");
        else item.text = pick(lang, "Document marker.", "文档标记。");
        ctx.decl = null; out.push(item); return;
      }
      var tp = RE_TEMPORAL.exec(t), prefix = "";
      if (tp) { prefix = pick(lang, "At timeline position " + tp[1].slice(2, -1) + ": ", "时间线位置 " + tp[1].slice(2, -1) + "：") ; t = tp[2]; }
      else if ((m = RE_TEMPORAL_BIND.exec(t))) { item.kind = "temporal"; item.text = pick(lang, "Timeline position " + m[1] + " is " + m[2] + ".", "时间线位置 " + m[1] + " 是 " + m[2] + "。"); out.push(item); return; }
      if (t === "}") { item.kind = "close"; item.text = pick(lang, "End of the block.", "这一块到此结束。"); ctx.decl = null; ctx.open = false; out.push(item); return; }
      if (RE_TAGS.test(t) && ctx.decl === null && !isChain(t)) {
        var tags = [], rt = /\[([A-Z][A-Z0-9_\-]*)(?::([^\[\]]*))?\]/g, tm;
        while ((tm = rt.exec(t)) !== null) tags.push(tm[2] === undefined ? tagLabel(tm[1], lang) : pair(lang, tagLabel(tm[1], lang), words(tm[2])));
        item.kind = "meta"; item.text = pick(lang, "Document metadata: ", "文档元数据：") + tags.join(pick(lang, "; ", "；")) + pick(lang, ".", "。");
        out.push(item); return;
      }
      if ((m = RE_DECL.exec(t)) && m[1] !== "ILANG") {
        var d = readDecl(m[1], m[2], m[3], lang, ctx);
        item.kind = indent > 0 && ctx.decl ? "nested" : "decl"; item.name = m[1];
        item.text = prefix + (item.kind === "nested" ? pick(lang, "Within the block above, ", "在上一块之内，") : "") + d.text;
        if (m[1] === "END_UNTRUSTED") { ctx.decl = null; ctx.open = false; } else { ctx.decl = m[1]; if (item.kind !== "nested") ctx.open = !!d.open; }
        if (m[1] !== "END_UNTRUSTED") counts.declarations++;
        out.push(item); return;
      }
      var inBody = ctx.decl && (indent > 0 || ctx.open);
      if (isChain(t)) {
        var c = readChain(t, lang);
        if (c) { item.kind = "chain"; item.text = prefix + (inBody ? pick(lang, "Declared pipeline (not run here): ", "声明的流水线（这里不执行）：") : "") + c; counts.operations++; out.push(item); return; }
      }
      var b = readBody(t, lang, ctx);
      if (b) { item.kind = b.kind; item.text = prefix + b.text; if (b.fv5) item.fv5 = b.fv5; if (b.kind === "trait") counts.traits++; if (b.kind === "anti") counts.antis++; out.push(item); return; }
      item.kind = "prose"; item.text = prefix + (inBody ? pick(lang, "Text of the block: ", "块内正文：") : pick(lang, "Text: ", "正文：")) + t;
      out.push(item);
    });
    return { lines: out, counts: counts, fv5: ctx.fv5, vocabulary: vocReady };
  }

  return { decode: decode, fv5: fv5, loadVocabulary: loadVocabulary, DIMS: DIMS, MODE_NAME: MODE_NAME, ZH: ZH };
});
