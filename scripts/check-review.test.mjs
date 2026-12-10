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

test("a complete review passes", () => {
  const { text, file } = fixture("review-ok.md");
  const result = checkReview(text, { filePath: file });
  assert.deepEqual(result.problems, []);
  assert.equal(result.ok, true);
  assert.deepEqual(result.stats, { mode: "完整流程", decisions: 2, options: 4, empirical: 1 });
});

test("a fast-path review passes", () => {
  const { text, file } = fixture("review-fastpath-ok.md");
  const result = checkReview(text, { filePath: file });
  assert.deepEqual(result.problems, []);
  assert.equal(result.ok, true);
  assert.equal(result.stats.mode, "快路径");
});

test("a review with missing parts is rejected, one problem per defect", () => {
  const { text, file } = fixture("review-broken.md");
  const result = checkReview(text, { filePath: file });
  assert.equal(result.ok, false);
  const expected = [
    "HEADER_MISSING", // no 速览 line
    "SECTION_MISSING", // no 附 section
    "SECTION_EMPTY", // 没验证的 is empty
    "ASSUMPTIONS_EMPTY", // assumptions table has no rows
    "RESULT_SECTION_MISSING", // no 决策结果 table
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
  assert.ok(codes(result).includes("FEATURE_EMPTY"));
  assert.ok(codes(result).includes("MODE_MISMATCH"));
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

test("the CLI exits 0 on pass, 1 on problems, 2 on misuse", () => {
  const run = (args) => spawnSync(process.execPath, [checker, ...args], { encoding: "utf8" });
  const pass = run([path.join(here, "fixtures", "review-ok.md")]);
  assert.equal(pass.status, 0, pass.stdout + pass.stderr);
  assert.match(pass.stdout, /结论：通过/);

  const fail = run([path.join(here, "fixtures", "review-broken.md")]);
  assert.equal(fail.status, 1);
  assert.match(fail.stdout, /结论：未通过/);

  const misuse = run([]);
  assert.equal(misuse.status, 2);
  const absent = run([path.join(here, "fixtures", "no-such-file.md")]);
  assert.equal(absent.status, 2);
});
