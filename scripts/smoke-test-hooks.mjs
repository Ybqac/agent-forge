#!/usr/bin/env node
// Smoke test for the Agent Logbook hook scripts.
// Adapted from agent-logbook v0.3.0's smoke-test.mjs: the same twelve cases, plus the learnings.md
// and correction-nudge cases of v0.2.0. The fake project and the hook state directory now live in a
// private temp folder, so a run touches neither the repository nor the markers of sessions that
// happen to be open.
// Run: node scripts/smoke-test-hooks.mjs
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const hooksDir = path.join(root, "plugins", "agent-forge", "hooks-zcode", "scripts");
const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "agent-forge-smoke-"));
const proj = path.join(sandbox, "smoke-project");
// The hook scripts keep their markers in os.tmpdir(); pointing TEMP/TMP/TMPDIR at the sandbox
// makes os.tmpdir() resolve there for every child process.
const stateDir = path.join(sandbox, "agent-logbook");
let failed = 0;

function setup() {
  fs.rmSync(proj, { recursive: true, force: true });
  fs.rmSync(stateDir, { recursive: true, force: true });
  for (const d of [".agent_doc", "src", path.join(".doc", "features")]) {
    fs.mkdirSync(path.join(proj, d), { recursive: true });
  }
  fs.writeFileSync(path.join(proj, ".agent_doc", "INDEX.md"), "# Index\nLast updated: 2026-11-22\n");
  fs.writeFileSync(path.join(proj, ".agent_doc", "active.md"), "# Active Context\n## Current focus\nsmoke\n");
  fs.writeFileSync(path.join(proj, "src", "app.js"), "code\n");
}

function run(script, { stdin, project = proj, session = "smoke-1" } = {}) {
  const r = spawnSync(process.execPath, [path.join(hooksDir, script)], {
    input: stdin ?? "",
    encoding: "utf8",
    env: {
      ...process.env,
      CLAUDE_PROJECT_DIR: project,
      CLAUDE_SESSION_ID: session,
      ZCODE_PROJECT_DIR: project,
      TEMP: sandbox,
      TMP: sandbox,
      TMPDIR: sandbox,
    },
    timeout: 15000,
  });
  return { status: r.status, stdout: (r.stdout || "").trim(), stderr: (r.stderr || "").trim() };
}

function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : "  -> " + detail}`);
  if (!ok) failed++;
}

// A hook that printed nothing is a failed run, not an empty result: show why it died.
function parse(r) {
  if (!r.stdout) throw new Error(`hook printed nothing (exit ${r.status})\n${r.stderr}`);
  return JSON.parse(r.stdout);
}

function markers() {
  try {
    return fs.readdirSync(stateDir).sort();
  } catch {
    return [];
  }
}

const payload = (filePath) =>
  JSON.stringify({ session_id: "smoke-1", tool_name: "Write", tool_input: { file_path: filePath } });

try {
  setup();

  // --- SessionStart ---
  let r = run("session-start.mjs");
  let parsed = JSON.parse(r.stdout);
  check("session-start: injects context when .agent_doc exists",
    parsed.hookSpecificOutput?.hookEventName === "SessionStart" &&
    parsed.hookSpecificOutput?.additionalContext?.includes("smoke"),
    r.stdout.slice(0, 200));

  r = run("session-start.mjs", { project: path.join(proj, "src") });
  check("session-start: silent without .agent_doc", r.status === 0 && r.stdout === "", r.stdout);

  // --- SessionStart: oversize warning (v0.2) ---
  fs.writeFileSync(path.join(proj, ".agent_doc", "active.md"),
    Array.from({ length: 130 }, (_, i) => `line ${i}`).join("\n"));
  r = run("session-start.mjs");
  parsed = parse(r);
  check("session-start: warns when active.md exceeds ~120 lines",
    /lines \(>120\)/.test(parsed.hookSpecificOutput?.additionalContext || ""), r.stdout.slice(0, 120));
  fs.writeFileSync(path.join(proj, ".agent_doc", "active.md"), "# Active Context\n## Current focus\nsmoke\n");

  // --- mark-dirty filtering ---
  run("mark-dirty.mjs", { stdin: payload(path.join(proj, ".doc", "features", "x.md")) });
  check("mark-dirty: .doc write does NOT mark", markers().length === 0, JSON.stringify(markers()));

  run("mark-dirty.mjs", { stdin: payload(path.join(proj, ".agent_doc", "active.md")) });
  check("mark-dirty: .agent_doc write does NOT mark", markers().length === 0, JSON.stringify(markers()));

  run("mark-dirty.mjs", { stdin: payload(path.join(proj, "src", "app.js")) });
  check("mark-dirty: source write marks session", markers().includes("smoke-1.dirty"), JSON.stringify(markers()));

  run("mark-dirty.mjs", { stdin: "not json at all" });
  check("mark-dirty: unparseable stdin falls back to marking", markers().includes("smoke-1.dirty"), JSON.stringify(markers()));

  // --- Stop flow ---
  run("mark-dirty.mjs", { stdin: payload(path.join(proj, "src", "app.js")) }); // ensure dirty
  r = run("stop-check.mjs");
  parsed = parse(r);
  check("stop-check: requests log update once (block + reason)",
    parsed.decision === "block" && /active\.md/.test(parsed.reason), r.stdout.slice(0, 200));
  check("stop-check: .logging marker set", markers().includes("smoke-1.logging"), JSON.stringify(markers()));
  check("stop-check: reminder names learnings.md", /learnings\.md/.test(parsed.reason));

  r = run("stop-check.mjs");
  check("stop-check: second stop is silent (no loop) and resets state",
    r.status === 0 && r.stdout === "" && markers().length === 0, JSON.stringify(markers()));

  r = run("stop-check.mjs", { session: "smoke-clean" });
  check("stop-check: silent when session made no file changes", r.status === 0 && r.stdout === "", r.stdout);

  // --- Post-logging cleanup ---
  fs.rmSync(stateDir, { recursive: true, force: true });
  run("mark-dirty.mjs", { stdin: payload(path.join(proj, "src", "app.js")) });
  run("stop-check.mjs"); // reminder fires, .logging set
  run("mark-dirty.mjs", { stdin: payload(path.join(proj, ".doc", "features", "x.md")) }); // logging write, filtered
  run("mark-dirty.mjs", { stdin: payload(path.join(proj, ".agent_doc", "active.md")) }); // logging write, filtered
  r = run("stop-check.mjs");
  check("full loop: after logging, stop passes silently with clean state",
    r.status === 0 && r.stdout === "" && markers().length === 0, JSON.stringify(markers()));

  // --- learnings.md rules in the session-start injection (v0.2) ---
  setup();
  const learningsFile = path.join(proj, ".agent_doc", "learnings.md");
  r = run("session-start.mjs");
  parsed = parse(r);
  let ctx = parsed.hookSpecificOutput?.additionalContext || "";
  check("session-start: names the learnings skill while learnings.md is absent",
    /`learnings` skill/.test(ctx) && !ctx.includes("rules in force"), r.stdout.slice(0, 200));

  fs.writeFileSync(learningsFile, [
    "# Learnings — corrections the owner gave",
    "## Entries",
    "### L001 · Quote the owner verbatim, never paraphrase",
    "status: active",
    "kind: process",
    "### L002 · Set a timeout on every curl in a brief",
    "status: candidate",
    "kind: process",
    "### L003 · A rule the owner dropped",
    "status: retired",
    "kind: code",
    "### L004 · Heading without a status line",
    "kind: code",
    "### L005 · Independent rule",
    "status: active",
    "",
  ].join("\n"));
  r = run("session-start.mjs");
  parsed = parse(r);
  ctx = parsed.hookSpecificOutput?.additionalContext || "";
  check("session-start: injects the active rules of learnings.md",
    ctx.includes("rules in force") && ctx.includes("- [L001] Quote the owner verbatim"), r.stdout.slice(-300));
  check("session-start: candidates and retired entries are not injected",
    !ctx.includes("L002") && !ctx.includes("L003"), r.stdout.slice(-300));
  check("session-start: an entry without a status line is reported, not injected",
    /L004: no status line/.test(ctx) && !ctx.includes("[L004]"), r.stdout.slice(-300));
  check("session-start: the next heading keeps its own status",
    ctx.includes("- [L005] Independent rule"), r.stdout.slice(-300));

  fs.writeFileSync(learningsFile, ["## Entries", ...Array.from({ length: 16 }, (_, i) =>
    `### L${String(i + 1).padStart(3, "0")} · Rule number ${i + 1}\nstatus: active`)].join("\n"));
  r = run("session-start.mjs");
  parsed = parse(r);
  ctx = parsed.hookSpecificOutput?.additionalContext || "";
  check("session-start: injects at most 15 rules and counts the rest",
    ctx.includes("[L015]") && !ctx.includes("[L016]") && /1 more not injected/.test(ctx), r.stdout.slice(-300));

  fs.writeFileSync(learningsFile, [
    "### L001 · Missing status", "## Other section", "status: active",
    `### L002 · ${"x".repeat(2501)}`, "status: active",
    ...Array.from({ length: 16 }, (_, i) => `### L${100 + i} · Short rule ${i}\nstatus: active`),
  ].join("\n"));
  r = run("session-start.mjs");
  ctx = parse(r).hookSpecificOutput.additionalContext;
  const block = ctx.slice(ctx.indexOf("===== .agent_doc/learnings.md"));
  check("session-start: status lookup stops at non-rule headings too",
    block.includes("L001: no status line") && !block.includes("[L001]"), block.slice(-300));
  check("session-start: skips oversized rules and fills all 15 slots with complete rules",
    block.length <= 2500 && !block.includes("[L002]") && !block.includes("[L115]") &&
    Array.from({ length: 15 }, (_, i) => `- [L${100 + i}] Short rule ${i}\n`).every((line) => block.includes(line)),
    block.slice(-300));
  check("session-start: counts both omissions and preserves the final reminder",
    block.includes("[2 more not injected") &&
    block.endsWith("When a rule's trigger matches what you are about to do, read its entry first."), block.slice(-300));
  fs.rmSync(learningsFile);

  // --- correction nudge (UserPromptSubmit) ---
  r = run("correction-nudge.mjs", { stdin: JSON.stringify({ hook_event_name: "UserPromptSubmit", prompt: "不对" }) });
  parsed = parse(r);
  check("correction-nudge: reminds to record in a project with .agent_doc",
    parsed.hookSpecificOutput?.hookEventName === "UserPromptSubmit" &&
    /learnings\.md/.test(parsed.hookSpecificOutput?.additionalContext || ""), r.stdout.slice(0, 200));

  r = run("correction-nudge.mjs", { project: path.join(proj, "src"), stdin: "not json at all" });
  check("correction-nudge: silent without .agent_doc", r.status === 0 && r.stdout === "", r.stdout);
} finally {
  fs.rmSync(sandbox, { recursive: true, force: true });
}

console.log(failed === 0 ? "\nALL TESTS PASSED" : `\n${failed} TEST(S) FAILED`);
process.exit(failed === 0 ? 0 : 1);
