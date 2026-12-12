#!/usr/bin/env node
// Structural check for a kickoff review document (02-review.md).
// Usage: node check-review.mjs <path-to-02-review.md> [--root <project-root>] [--final]
// Exit codes: 0 = pass, 1 = problems found, 2 = usage or read error.
// Checks structure, evidence trails and the one-item-per-stop rule. It cannot check whether a claim is true.
// --final: the gate before the plan — it fails while any question or decision is still open.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CLASSES = ["惯例", "实证", "偏好", "不可逆"];
const AWAIT_CLASSES = ["偏好", "不可逆"];
const OPTION_FIELDS = [
  "根本不同之处",
  "用起来什么样",
  "实际怎么实现",
  "取舍",
  "证据",
  "影响面与可逆性",
  "风险",
  "硬约束",
];
const E_FIELDS = ["原型做了什么", "命令", "原始输出", "结论", "没验证的"];
const NONE_RE = /^[ \t]*(?:[-*][ \t]*)?（无[^）]*）[ \t]*$/m;
// The states a roll row (决策结果) can have in 选了什么. 待定 is the pre-0.3.0 spelling of 等你敲定.
const OPEN_DECISIONS = ["等你敲定", "待定"];
const NOT_REACHED = "还没轮到";
const DISSOLVED = "不用定了";
const cellOf = (row, i) => String(row[i] || "").trim();
const isOpen = (cell) => OPEN_DECISIONS.some((s) => cell.startsWith(s));
const isWaiting = (cell) => cell.startsWith(NOT_REACHED);
// A reply that settles several items at once; the document never offers it.
const ACCEPT_ALL = /全部按推荐/;
// What the 状态 line must say once --final passes.
const DONE_STATUS = /✅\s*已(?:全部)?(?:敲定|确认)/;

export function checkReview(text, { root = process.cwd(), filePath, final = false } = {}) {
  const problems = [];
  const add = (code, message, where = "") => problems.push({ code, where, message });
  const lines = String(text).replace(/\r\n?/g, "\n").split("\n");

  // ---------- header ----------
  const head = lines.slice(0, 25).join("\n");
  if (!/\*\*状态\*\*\s*[：:]/.test(head)) {
    add("HEADER_MISSING", "文件开头的引用块里缺「**状态**」一行");
  }
  if (!/\*\*速览\*\*\s*[：:]/.test(head)) {
    add("HEADER_MISSING", "文件开头的引用块里缺「**速览**」一行：现在只定哪一件事、推荐什么");
  }
  const status = /\*\*状态\*\*\s*[：:]\s*(.*)/.exec(head)?.[1] || "";
  const mode = /\*\*路径\*\*\s*[：:]\s*快路径/.test(head)
    ? "快路径"
    : /\*\*路径\*\*\s*[：:]\s*完整流程/.test(head)
      ? "完整流程"
      : null;
  if (!mode) add("HEADER_MISSING", "文件开头的引用块里缺「**路径**」一行：完整流程 或 快路径");
  const declaredFast = mode === "快路径";

  // ---------- sections ----------
  const scope = takeSection(lines, (t) => t === "需求与范围");
  const decisionsSec = takeSection(lines, (t) => t === "待你决定的决策");
  const empiricalSec = takeSection(lines, (t) => t === "已由实测定下的事");
  const featureSec = takeSection(lines, (t) => t === "按惯例直接做的小功能");
  const unknownSec = takeSection(lines, (t) => t.startsWith("没验证的"));
  const appendixSec = takeSection(lines, (t) => t.startsWith("附"));
  const eBlocks = empiricalSec ? blocks(empiricalSec.lines, 3, (t) => /^E\d+/.test(t)) : [];

  const expectSection = (sec, title, { allowNone = true } = {}) => {
    if (!sec) {
      add("SECTION_MISSING", `缺少章节「## ${title}」`);
      return false;
    }
    if (!sec.lines.some((l) => l.trim() !== "")) {
      add("SECTION_EMPTY", `章节「## ${sec.title}」是空的${allowNone ? "；确实没有就写一行（无）" : ""}`);
      return false;
    }
    return true;
  };

  expectSection(scope, "需求与范围", { allowNone: false });
  const hasFeatures = expectSection(featureSec, "按惯例直接做的小功能");
  expectSection(unknownSec, "没验证的 / 已知风险");
  expectSection(appendixSec, "附：任务书与原始汇报");
  if (!declaredFast) {
    expectSection(decisionsSec, "待你决定的决策", { allowNone: false });
    expectSection(empiricalSec, "已由实测定下的事");
  }

  // ---------- scope: what was asked, what was defaulted ----------
  const questionBlocks = scope ? blocks(scope.lines, 3, (t) => t.startsWith("问过你的事")) : [];
  if (questionBlocks.length === 0) {
    add("SECTION_MISSING", "「需求与范围」里缺少「### 问过你的事」：问过 owner 什么、owner 怎么答的；没问过就写一行（无）");
  }
  const qRows = questionBlocks
    .flatMap((b) => dataRows(b.lines.join("\n")))
    .filter((r) => /^Q\d+$/.test(cellOf(r, 0)));
  const openQuestions = qRows.filter((r) => !cellOf(r, 2));

  const assumptionBlocks = scope ? blocks(scope.lines, 3, (t) => t.startsWith("假设与默认值")) : [];
  if (assumptionBlocks.length === 0) {
    add("SECTION_MISSING", "「需求与范围」里缺少「### 假设与默认值」");
  } else {
    const text = assumptionBlocks.map((b) => b.lines.join("\n")).join("\n");
    const rows = dataRows(text).filter((r) => r.some(Boolean));
    if (rows.length === 0 && !NONE_RE.test(text)) {
      add("ASSUMPTIONS_EMPTY", "「假设与默认值」是空的：替 owner 定的小问题都要列出来，带理由；一条也没有就写一行（无）");
    }
  }

  // ---------- feature table ----------
  const featureRows = featureSec
    ? dataRows(featureSec.lines.join("\n")).filter((r) => r.length >= 3 && r[0] && r[1] && r[2])
    : [];
  if (hasFeatures && declaredFast && featureRows.length === 0) {
    add("FEATURE_EMPTY", "快路径的「按惯例直接做的小功能」至少要有一行：功能、怎么实现、独立怎么验");
  }

  // ---------- decisions: the blocks ----------
  const decisionBlocks = decisionsSec ? blocks(decisionsSec.lines, 3, (t) => /^D\d+/.test(t)) : [];
  const blockById = new Map(decisionBlocks.map((b) => [/^D\d+/.exec(b.title)[0], b]));
  let optionCount = 0;

  if (decisionBlocks.length > 0 && declaredFast) {
    add("MODE_MISMATCH", "「路径」写的是快路径，但「待你决定的决策」里有决策；改路径，或去掉这一节");
  }

  // Evidence labels are checked against the existing empirical entries.
  const eIds = new Set(eBlocks.map((b) => /^E\d+/.exec(b.title)[0]));

  for (const d of decisionBlocks) {
    const dId = /^D\d+/.exec(d.title)[0];
    const { head: dHead, options, tail } = splitOptions(d.lines);
    const own = fields([...dHead, ...tail].join("\n"));

    const cls = own["类别"] || "";
    if (!CLASSES.includes(cls)) {
      add("DECISION_CLASS", `${dId}：缺「类别」，或不是 惯例 / 实证 / 偏好 / 不可逆 之一`);
    } else if (!AWAIT_CLASSES.includes(cls)) {
      add(
        "DECISION_CLASS",
        `${dId}：类别是「${cls}」，不该出现在待你决定的决策里。惯例直接做；实测没分出高下的，降级为偏好`,
      );
    }

    const rubric = dataRows([...dHead, ...tail].join("\n")).filter((r) => /^R\d+$/.test(r[0] || ""));
    if (rubric.length < 3 || rubric.length > 6) {
      add("RUBRIC_COUNT", `${dId}：评分标准要有 3 到 6 条，现在是 ${rubric.length} 条`);
    }

    if (options.length < 2) {
      add("OPTION_COUNT", `${dId}：入围方案至少 2 个，现在是 ${options.length} 个`);
    }

    const distinct = new Set();
    for (const opt of options) {
      optionCount += 1;
      const label = `${dId} › ${opt.title}`;
      const f = fields(opt.lines.join("\n"));

      for (const name of OPTION_FIELDS) {
        if (!(name in f)) add("FIELD_MISSING", `${label}：缺字段「${name}」`);
        else if (!f[name].trim()) add("FIELD_EMPTY", `${label}：字段「${name}」是空的`);
      }

      const difference = (f["根本不同之处"] || "").replace(/[\s\p{P}\p{S}]+/gu, "");
      if (difference.length < 6) {
        add("NOT_DISTINCT", `${label}：「根本不同之处」要用一句话写明机制上和别的方案差在哪`);
      } else if (distinct.has(difference)) {
        add("NOT_DISTINCT", `${label}：「根本不同之处」和本决策里另一个方案写的是同一句话，它们其实是同一个方案`);
      }
      distinct.add(difference);

      checkEvidence(f["证据"] || "", label, eIds, add);

      const constraint = f["硬约束"] || "";
      if (!/符合|违反/.test(constraint)) {
        add("CONSTRAINT_LINE", `${label}：「硬约束」要写「符合 C1、C2」或「违反 C? —— 怎么违反、多严重」`);
      } else {
        const decisionText = d.lines.join("\n");
        for (const m of constraint.matchAll(/违反\s*(C\d+)/g)) {
          const again = (decisionText.match(new RegExp(`违反\\s*${m[1]}`, "g")) || []).length > 1;
          if (!again && !decisionText.includes("⚠")) {
            add(
              "CONSTRAINT_UNFLAGGED",
              `${label}：违反了 ${m[1]}，但这个决策里没有 ⚠ 提示。加一行「⚠ 注意：违反 ${m[1]} —— …」，并写进速览`,
            );
          }
        }
      }
    }

    if (!own["推荐"] || !own["推荐"].trim()) {
      add("RECOMMEND_MISSING", `${dId}：缺「推荐」——推荐哪个方案、依据什么原则`);
    }
    if (!("落选方案" in own)) {
      add("REJECTED_EMPTY", `${dId}：缺「落选方案」表；确实没有就写一行（无）`);
    } else {
      const rows = dataRows(own["落选方案"]).filter((r) => r.some(Boolean));
      if (rows.length === 0 && !NONE_RE.test(own["落选方案"])) {
        add("REJECTED_EMPTY", `${dId}：「落选方案」是空的；没入围的候选都要列出来并写原因，确实没有就写（无）`);
      }
    }
  }

  // ---------- decisions: the roll (决策结果), one row per decision ----------
  const rollBlocks = decisionsSec ? blocks(decisionsSec.lines, 3, (t) => t.startsWith("决策结果")) : [];
  const roll = rollBlocks
    .flatMap((b) => dataRows(b.lines.join("\n")))
    .filter((r) => /^D\d+$/.test(cellOf(r, 0)));
  const rowById = new Map();
  const openDecisions = [];
  const pending = [];

  if (!declaredFast) {
    if (decisionsSec && rollBlocks.length === 0) {
      add("RESULT_SECTION_MISSING", "「待你决定的决策」开头缺「### 决策结果」台账：每个决策一行，写着 还没轮到 / 等你敲定 / 选了什么、谁定的");
    } else if (rollBlocks.length > 0 && roll.length === 0) {
      add("ROLL_EMPTY", "「决策结果」台账里没有决策行；完整流程至少要有一个决策，否则改走快路径");
    }
  }

  for (const r of roll) {
    const id = cellOf(r, 0);
    rowById.set(id, r);
    // A roll from before 0.3.0 has no 类别 column: 决策 | 选了什么 | 谁定的 | 日期 | 条件.
    const legacy = !CLASSES.includes(cellOf(r, 1)) && isOpen(cellOf(r, 1));
    const cls = legacy ? "" : cellOf(r, 1);
    const what = legacy ? cellOf(r, 1) : cellOf(r, 2);
    const who = legacy ? cellOf(r, 2) : cellOf(r, 3);
    const block = blockById.get(id);
    const open = isOpen(what);
    const waiting = isWaiting(what);
    const awaits = AWAIT_CLASSES.includes(cls);
    if (open) openDecisions.push(id);

    if (!what) add("ROLL_STATE_EMPTY", `${id}：台账的「选了什么」是空的；写 还没轮到 / 等你敲定 / 选了什么`);
    if (legacy) {
      add("ROLL_CLASS", `${id}：台账是 0.3.0 之前的格式，没有「类别」这一列。照模板改回：决策｜类别｜选了什么｜谁定的｜日期｜条件`);
    } else if (!CLASSES.includes(cls)) {
      add("ROLL_CLASS", `${id}：台账里缺「类别」，或不是 惯例 / 实证 / 偏好 / 不可逆 之一`);
    }
    if (open || waiting) pending.push(id);

    if (block && !legacy) {
      const blockClass = fields(splitOptions(block.lines).head.join("\n"))["类别"] || "";
      if (blockClass && blockClass !== cls) {
        add("ROLL_CLASS", `${id}：台账里写的是「${cls}」，决策里写的是「${blockClass}」；改成同一个`);
      }
    }

    // A decision that does not wait for the owner never sits open, and never has a block here.
    if (!awaits && open && !legacy) {
      add("ROLL_CLASS", `${id}：类别是「${cls}」，不等 owner 敲定，台账不能写「等你敲定」。实测没分出高下的，改成偏好`);
    }

    if (awaits) {
      if (open && !block) add("OPEN_NO_BLOCK", `${id}：台账写着「等你敲定」，文档里却没有这个决策的方案`);
      if (waiting && block) {
        add("BLOCK_TOO_EARLY", `${id}：台账还是「还没轮到」，方案却已经写进文档。轮到它再写，一次只摆一个决策`);
      }
    }

    if (!open && !waiting && what) {
      if (!who) add("RESULT_NO_WHO", `${id}：记了结果，但「谁定的」是空的`);
      if (awaits) {
        if (!block && !what.startsWith(DISSOLVED)) {
          add("RESULT_NOT_SHOWN", `${id}：记了结果，文档里却没有这个决策的方案。没给 owner 看过的，不算敲定`);
        }
        if (who && !who.includes("你")) {
          add("NOT_YOURS_TO_DECIDE", `${id}：${cls}只能由 owner 敲定，「谁定的」写的是「${who}」。该问的要问`);
        }
      }
    }
  }
  if (!declaredFast) {
    for (const id of blockById.keys()) {
      if (!rowById.has(id)) add("BLOCK_NOT_IN_ROLL", `${id}：文档里有这个决策的方案，台账里却没有它这一行`);
    }
  }

  // ---------- one item per stop ----------
  if (openDecisions.length > 1) {
    add(
      "DECISION_BATCH",
      `同时有 ${openDecisions.length} 个决策在等 owner（${openDecisions.join("、")}）。一次只摆一个：其余改回「还没轮到」，它们的方案移出文档`,
    );
  }
  if (openQuestions.length > 1) {
    add("QUESTION_BATCH", `同时有 ${openQuestions.length} 个问题没答（${openQuestions.map((r) => cellOf(r, 0)).join("、")}）。一次只问一个`);
  }
  if (openQuestions.length >= 1 && openDecisions.length >= 1) {
    add("QUESTION_OPEN", `有问题（${openQuestions.map((r) => cellOf(r, 0)).join("、")}）还没回答，同时又有决策等着敲定。先把问题问完，再摆方案`);
  }
  if (openQuestions.length === 1 && declaredFast && status.includes("待你确认")) {
    add("QUESTION_OPEN", `${cellOf(openQuestions[0], 0)} 还没回答就要确认。先把问题问完，再要确认`);
  }
  if (ACCEPT_ALL.test(text)) {
    add("ACCEPT_ALL_SHORTCUT", "文档里有“全部按推荐”这种一键全给的回复方式。一次只定一件事，删掉它");
  }

  // ---------- empirical entries ----------
  const bases = [];
  bases.push(path.resolve(root));
  if (filePath) {
    let dir = path.dirname(path.resolve(filePath));
    for (;;) {
      bases.push(dir);
      const parent = path.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }

  for (const e of eBlocks) {
    const eId = /^E\d+/.exec(e.title)[0];
    const f = fields(e.lines.join("\n"));
    for (const name of E_FIELDS) {
      if (!(name in f)) add("E_FIELD_MISSING", `${eId}：缺字段「${name}」`);
      else if (!f[name].trim()) add("E_FIELD_MISSING", `${eId}：字段「${name}」是空的`);
    }
    const raw = f["原始输出"] || "";
    const candidate = /`([^`]+)`/.exec(raw)?.[1] || raw.split(/\s+/)[0] || "";
    if (candidate && !resolvePath(candidate, bases)) {
      add(
        "RAW_OUTPUT_MISSING",
        `${eId}：原始输出文件找不到：${candidate}。路径相对项目根目录；文件要留在 kickoff 目录里`,
      );
    }
  }

  // ---------- the gate before the plan ----------
  if (final) {
    const open = [...openQuestions.map((r) => cellOf(r, 0)), ...pending];
    if (open.length > 0) {
      add("STILL_OPEN", `终检：还没定完——${open.join("、")}。全部敲定之后才能写计划`);
    }
    if (!DONE_STATUS.test(status)) {
      add("STATUS_NOT_DONE", "终检：开头的「状态」还没标成已完成。全部敲定后改成「✅ 已全部敲定」（快路径是「✅ 已确认」）");
    }
  }

  const stats = {
    mode: mode || "未写",
    decisions: decisionBlocks.length,
    options: optionCount,
    empirical: eBlocks.length,
  };
  return { ok: problems.length === 0, problems, stats };
}

// ---------- parsing helpers ----------

function headingOf(line) {
  const m = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
  return m ? { level: m[1].length, text: m[2] } : null;
}

// Lines under a level-2 heading, up to the next heading of level 1 or 2.
function takeSection(lines, match) {
  const start = lines.findIndex((l) => {
    const h = headingOf(l);
    return h && h.level === 2 && match(h.text);
  });
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const h = headingOf(lines[i]);
    if (h && h.level <= 2) {
      end = i;
      break;
    }
  }
  return { title: headingOf(lines[start]).text, lines: lines.slice(start + 1, end) };
}

// Sub-blocks: each starts at a heading of the given level and ends at the next heading of that level or higher.
function blocks(sectionLines, level, match) {
  const out = [];
  let current = null;
  for (const line of sectionLines) {
    const h = headingOf(line);
    if (h && h.level <= level) {
      current = null;
      if (h.level === level && match(h.text)) {
        current = { title: h.text, lines: [] };
        out.push(current);
      }
    } else if (current) {
      current.lines.push(line);
    }
  }
  return out;
}

// A decision block: its own lines (head and tail) and its level-4 option blocks.
// An option ends at the next heading, or at the first decision-level field
// (评分表, 推荐, 落选方案 …). Blank lines, tables, code and indented bullets stay in the option.
function splitOptions(decisionLines) {
  const head = [];
  const tail = [];
  const options = [];
  let current = null;
  let seenOption = false;
  for (const line of decisionLines) {
    const h = headingOf(line);
    if (h && h.level <= 4) {
      current = null;
      if (h.level === 4 && h.text.startsWith("方案")) {
        seenOption = true;
        current = { title: h.text, lines: [] };
        options.push(current);
        continue;
      }
    } else if (current) {
      const name = decisionFieldOf(line);
      if (name) current = null;
    }
    if (current) current.lines.push(line);
    else (seenOption ? tail : head).push(line);
  }
  return { head, options, tail };
}

// The name of a column-0 bold-bullet field that belongs to the decision, not to an option.
// An option owns its eight fields and any ⚠ flag; any other such field ends the option.
function decisionFieldOf(line) {
  const m = /^[-*]\s+\*\*(.+?)\*\*\s*[：:]/.exec(line);
  if (!m) return null;
  const name = m[1].trim();
  return OPTION_FIELDS.includes(name) || name.startsWith("⚠") ? null : name;
}

// Bold bullet fields: `- **名字**：内容`, continuing until the next such line.
function fields(text) {
  const map = new Map();
  let current = null;
  for (const line of text.split("\n")) {
    const m = /^[-*]\s+\*\*(.+?)\*\*\s*[：:]\s*(.*)$/.exec(line);
    if (m) {
      current = m[1].trim();
      if (!map.has(current)) map.set(current, []);
      map.get(current).push(m[2]);
      continue;
    }
    if (current) map.get(current).push(line);
  }
  const out = {};
  for (const [name, parts] of map) out[name] = parts.join("\n").trim();
  return out;
}

// Table data rows: header and separator rows removed.
function dataRows(text) {
  const rows = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line.startsWith("|")) continue;
    const cells = line.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
    if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
    rows.push(cells);
  }
  return rows.slice(1);
}

// Evidence labels must be bracketed: [实测 E1], [推断 <出处>], [猜测].
function checkEvidence(text, where, eIds, add) {
  const found = [];
  const rest = text.replace(/\[([^\[\]]+)\]/g, (whole, inner) => {
    const m = /^(实测|推断|猜测)(?:\s+(.*))?$/.exec(inner.trim());
    if (!m) return whole;
    found.push({ label: m[1], arg: (m[2] || "").trim() });
    return " ";
  });

  if (found.length === 0) {
    add("LABEL_MISSING", `${where} › 证据：没有任何标签。每条都要标 [实测 E1] / [推断 <出处>] / [猜测]`);
  }
  for (const f of found) {
    if (f.label === "实测") {
      const m = /^E(\d+)$/.exec(f.arg);
      if (!m) add("E_REF_MISSING", `${where} › 证据：实测标签要写成 [实测 E1]，指向「已由实测定下的事」里的一条`);
      else if (!eIds.has(`E${m[1]}`)) add("E_REF_UNKNOWN", `${where} › 证据：[实测 E${m[1]}] 指向的条目不存在`);
    } else if (f.label === "推断" && !f.arg) {
      add("LABEL_NO_SOURCE", `${where} › 证据：推断标签要带出处，写成 [推断 <出处>]`);
    }
  }
  if (/实测|推断|猜测/.test(rest)) {
    add(
      "LABEL_FORMAT",
      `${where} › 证据：有没写进方括号的标签。统一写成 [实测 E1] / [推断 <出处>] / [猜测]`,
    );
  }
}

function resolvePath(candidate, bases) {
  const cleaned = candidate.replace(/^<|>$/g, "");
  if (path.isAbsolute(cleaned)) return fs.existsSync(cleaned) ? cleaned : null;
  for (const base of bases) {
    const full = path.resolve(base, cleaned);
    if (fs.existsSync(full)) return full;
  }
  return null;
}

// ---------- CLI ----------

function formatReport(result, label, final = false) {
  const { stats } = result;
  const out = [
    `评审检查${final ? "（写计划前的终检）" : ""}：${label}`,
    `路径：${stats.mode}｜决策 ${stats.decisions}｜入围方案 ${stats.options}｜实测条目 ${stats.empirical}`,
  ];
  if (result.ok) {
    out.push(final ? "结论：通过（没有未答的问题和未定的决策；结构与证据链完整）" : "结论：通过（结构与证据链完整；内容真假不在检查范围内）");
  } else {
    out.push(`问题（${result.problems.length}）：`);
    for (const p of result.problems) {
      out.push(`  - [${p.code}] ${p.where ? `${p.where}：` : ""}${p.message}`);
    }
    out.push("结论：未通过。按上面的清单改文档，然后重跑。");
  }
  return out.join("\n");
}

function main(argv) {
  const args = argv.slice(2);
  const final = args.includes("--final");
  const file = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--root");
  const rootIdx = args.indexOf("--root");
  const root = rootIdx >= 0 ? args[rootIdx + 1] : process.cwd();
  if (!file || (rootIdx >= 0 && !args[rootIdx + 1])) {
    process.stderr.write("用法：node check-review.mjs <02-review.md 的路径> [--root <项目根目录>] [--final]\n");
    return 2;
  }
  let text;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch (err) {
    process.stderr.write(`读不了文件：${file}\n${err.message}\n`);
    return 2;
  }
  const result = checkReview(text, { root, filePath: file, final });
  process.stdout.write(formatReport(result, file, final) + "\n");
  return result.ok ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv);
}
