// Tests for the kickoff review checker.
// Run: node --test scripts/check-review.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkReview } from "../plugins/agent-forge/skills/kickoff/scripts/check-review.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const checker = path.join(here, "..", "plugins", "agent-forge", "skills", "kickoff", "scripts", "check-review.mjs");

function fixture(name) {
  const file = path.join(here, "fixtures", name);
  return { text: fs.readFileSync(file, "utf8"), file };
}

const codes = (result) => [...new Set(result.problems.map((p) => p.code))];
const sorted = (result) => codes(result).sort();

// Derives a broken document from a fixture; fails loudly when the anchor text is not there.
function from(text, anchor, replacement) {
  assert.ok(text.includes(anchor), `fixture no longer contains: ${anchor}`);
  return text.replace(anchor, replacement);
}

test("a finished review passes, and passes the final gate", () => {
  const { text, file } = fixture("review-ok.md");
  const result = checkReview(text, { filePath: file });
  assert.deepEqual(result.problems, []);
  assert.equal(result.ok, true);
  assert.deepEqual(result.stats, { mode: "完整流程", decisions: 2, options: 4, empirical: 1 });
  assert.deepEqual(checkReview(text, { filePath: file, final: true }).problems, []);
});

test("a review midway — one decision on the table — passes, but not the final gate", () => {
  const { text, file } = fixture("review-midway-ok.md");
  assert.deepEqual(checkReview(text, { filePath: file }).problems, []);
  const final = checkReview(text, { filePath: file, final: true });
  assert.equal(final.ok, false);
  assert.deepEqual(sorted(final), ["STATUS_NOT_DONE", "STILL_OPEN"]);
  assert.match(final.problems.find((p) => p.code === "STILL_OPEN").message, /D2/);
});

test("a review at the question stage — one question open, no decision shown — passes", () => {
  const { text, file } = fixture("review-ask-ok.md");
  assert.deepEqual(checkReview(text, { filePath: file }).problems, []);
  const final = checkReview(text, { filePath: file, final: true });
  assert.deepEqual(sorted(final), ["STATUS_NOT_DONE", "STILL_OPEN"]);
  assert.match(final.problems.find((p) => p.code === "STILL_OPEN").message, /Q2、D1、D2/);
});

test("the batch flow is rejected: everything handed over at once", () => {
  const { text, file } = fixture("review-batch-broken.md");
  const result = checkReview(text, { filePath: file });
  assert.equal(result.ok, false);
  const expected = [
    "DECISION_BATCH", // five decisions wait for the owner at once
    "QUESTION_BATCH", // two questions are open at once
    "QUESTION_OPEN", // questions are unanswered while decisions are on the table
    "ACCEPT_ALL_SHORTCUT", // the reply "全部按推荐"
    "NOT_YOURS_TO_DECIDE", // D4: a 偏好 recorded as 我代定
    "RESULT_NOT_SHOWN", // D4: decided without ever being shown
    "RESULT_NO_WHO", // D9: decided, and nobody named
    "BLOCK_TOO_EARLY", // D7: written while its row still says 还没轮到
    "OPEN_NO_BLOCK", // D8: 等你敲定, with nothing to look at
    "BLOCK_NOT_IN_ROLL", // D10: a decision the roll does not know
    "ROLL_CLASS", // D1: roll and block disagree on the class; D5: 实证 yet open
    "ROLL_STATE_EMPTY", // D6: no state at all
  ];
  // Nothing else is wrong with the document: it is well-formed, and rejected for the hand-over alone.
  assert.deepEqual(sorted(result), [...expected].sort());
});

test("a second decision put on the table while one is open is rejected", () => {
  const { text, file } = fixture("review-midway-ok.md");
  const doubled = from(text, "| D3 | 惯例 |", "| D4 | 偏好 | 等你敲定 | | | |\n| D3 | 惯例 |");
  assert.deepEqual(sorted(checkReview(doubled, { filePath: file })), ["DECISION_BATCH", "OPEN_NO_BLOCK"]);
});

test("a second question asked while one is open is rejected", () => {
  const { text, file } = fixture("review-ask-ok.md");
  const anchor = "| Q2 | P12 那边的改动什么时候合进来？ | | D2 的两个方案怎么排 | |";
  const doubled = from(text, anchor, `${anchor}\n| Q3 | 可以安装 ffmpeg 吗？ | | E1 的基线能不能量 | |`);
  assert.deepEqual(codes(checkReview(doubled, { filePath: file })), ["QUESTION_BATCH"]);
});

test("a roll written before 0.3.0 (no 类别 column, 待定 rows) is read as decisions still open", () => {
  const { text, file } = fixture("review-ok.md");
  const start = text.indexOf("### 决策结果");
  const end = text.indexOf("### D1：");
  assert.ok(start > 0 && end > start);
  const legacyRoll = [
    "### 决策结果",
    "",
    "| 决策 | 选了什么 | 谁定的 | 日期 | 条件 |",
    "|---|---|---|---|---|",
    "| D1 | 待定 | | | |",
    "| D2 | 待定 | | | |",
    "",
    "",
  ].join("\n");
  const result = checkReview(text.slice(0, start) + legacyRoll + text.slice(end), { filePath: file });
  assert.ok(codes(result).includes("DECISION_BATCH"));
  assert.ok(codes(result).includes("ROLL_CLASS"));
});

test("a fast-path review passes, and passes the final gate once the owner confirmed", () => {
  const { text, file } = fixture("review-fastpath-ok.md");
  const result = checkReview(text, { filePath: file });
  assert.deepEqual(result.problems, []);
  assert.equal(result.ok, true);
  assert.equal(result.stats.mode, "快路径");
  assert.deepEqual(codes(checkReview(text, { filePath: file, final: true })), ["STATUS_NOT_DONE"]);

  const confirmed = from(text, "**状态**：🚧 待你确认", "**状态**：✅ 已确认");
  assert.deepEqual(checkReview(confirmed, { filePath: file, final: true }).problems, []);
});

test("a fast path that asks for a go-ahead while a question is unanswered is rejected", () => {
  const { text, file } = fixture("review-fastpath-ok.md");
  const table = [
    "| 编号 | 我问了什么 | 你的回答 | 它改变了什么 | 日期 |",
    "|---|---|---|---|---|",
    "| Q1 | 水印跟不跟素材走？ | | F001 怎么实现 | |",
  ].join("\n");
  const open = from(text, "（无：需求已经说清）", table);
  assert.deepEqual(codes(checkReview(open, { filePath: file })), ["QUESTION_OPEN"]);
});

test("a review with missing parts is rejected, one problem per defect", () => {
  const { text, file } = fixture("review-broken.md");
  const result = checkReview(text, { filePath: file });
  assert.equal(result.ok, false);
  const expected = [
    "HEADER_MISSING", // no 速览 line
    "SECTION_MISSING", // no 附 section, no feature section
    "SECTION_EMPTY", // 没验证的 is empty
    "ASSUMPTIONS_EMPTY", // assumptions table has no rows
    "RESULT_SECTION_MISSING", // no 决策结果 roll
    "BLOCK_NOT_IN_ROLL", // D1, D2, D3 are not in a roll
    "DECISION_CLASS", // D1 is 惯例, D3 is 实证
    "RUBRIC_COUNT", // D1 has two criteria
    "OPTION_COUNT", // D1 and D3 have one option
    "CONSTRAINT_LINE", // D1 A: "都行"
    "RECOMMEND_MISSING", // D1 has no 推荐
    "FIELD_MISSING", // D2 A: no 取舍
    "FIELD_EMPTY", // D2 B: empty 风险
    "NOT_DISTINCT", // D1 A too short, D2 A and B identical
    "LABEL_MISSING", // D2 A: bare words only
    "LABEL_FORMAT", // D2 A: 实测 outside brackets
    "E_REF_MISSING", // D2 B: [实测] without an E-number
    "LABEL_NO_SOURCE", // D2 B: [推断] without a source
    "REJECTED_EMPTY", // D2: empty rejected list
    "CONSTRAINT_UNFLAGGED", // D3 A violates C2 without ⚠
    "E_REF_UNKNOWN", // D3 A: [实测 E9] does not exist
    "E_FIELD_MISSING", // E1: no 命令
    "RAW_OUTPUT_MISSING", // E2: output file not on disk
  ];
  for (const code of expected) {
    assert.ok(codes(result).includes(code), `expected ${code}, got ${codes(result).join(", ")}`);
  }
});

test("a fast-path review with decisions or no features is rejected", () => {
  const { text, file } = fixture("review-fastpath-broken.md");
  const result = checkReview(text, { filePath: file });
  assert.equal(result.ok, false);
  assert.deepEqual(sorted(result), ["FEATURE_EMPTY", "MODE_MISMATCH"]);
});

test("a raw output path is looked up from --root and from the document's own folder", () => {
  // The document sits outside the repository, so only --root can locate the output.
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), "agent-forge-check-"));
  try {
    const { text } = fixture("review-ok.md");
    const rooted = text.replace("`data/e1.out.txt`", "`scripts/fixtures/data/e1.out.txt`");
    const doc = path.join(outside, "02-review.md");

    const found = checkReview(rooted, { root: path.join(here, ".."), filePath: doc });
    assert.deepEqual(found.problems, []);

    const wrongRoot = checkReview(rooted, { root: outside, filePath: doc });
    assert.ok(codes(wrongRoot).includes("RAW_OUTPUT_MISSING"));

    // A path next to the document resolves without --root.
    const beside = checkReview(text, { root: outside, filePath: path.join(here, "fixtures", "02-review.md") });
    assert.deepEqual(beside.problems, []);
  } finally {
    fs.rmSync(outside, { recursive: true, force: true });
  }
});

test("the CLI exits 0 on pass, 1 on problems, 2 on misuse; --final gates the plan", () => {
  const run = (name, ...flags) =>
    spawnSync(process.execPath, [checker, path.join(here, "fixtures", name), "--root", path.join(here, "fixtures"), ...flags], {
      encoding: "utf8",
    });
  const pass = run("review-ok.md");
  assert.equal(pass.status, 0, pass.stdout + pass.stderr);
  assert.match(pass.stdout, /结论：通过/);

  const fail = run("review-broken.md");
  assert.equal(fail.status, 1);
  assert.match(fail.stdout, /结论：未通过/);

  const misuse = spawnSync(process.execPath, [checker], { encoding: "utf8" });
  assert.equal(misuse.status, 2);
  const absent = spawnSync(process.execPath, [checker, path.join(here, "fixtures", "no-such-file.md")], { encoding: "utf8" });
  assert.equal(absent.status, 2);

  const gatePass = run("review-ok.md", "--final");
  assert.equal(gatePass.status, 0, gatePass.stdout + gatePass.stderr);
  assert.match(gatePass.stdout, /终检/);

  const gateFail = run("review-midway-ok.md", "--final");
  assert.equal(gateFail.status, 1);
  assert.match(gateFail.stdout, /STILL_OPEN/);

  // The flag is accepted before the path as well as after it.
  const flagFirst = spawnSync(
    process.execPath,
    [checker, "--final", path.join(here, "fixtures", "review-ok.md"), "--root", path.join(here, "fixtures")],
    { encoding: "utf8" },
  );
  assert.equal(flagFirst.status, 0, flagFirst.stdout + flagFirst.stderr);
});
