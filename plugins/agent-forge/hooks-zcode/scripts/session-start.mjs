#!/usr/bin/env node
// agent-logbook SessionStart hook: inject persistent context when .agent_doc/ exists.
// No .agent_doc/ -> silent no-op (never interferes with non-logbook projects).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const ACTIVE_LINE_CAP = 120; // mirrors the agent-doc skill's active.md budget
const RULE_CAP = 15; // active learnings.md rules injected; the rest are counted, not injected
const RULES_CHAR_CAP = 2500;

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.env.ZCODE_PROJECT_DIR || "";
const sessionId = process.env.CLAUDE_SESSION_ID || "unknown";

if (!projectDir) process.exit(0);
const agentDocDir = path.join(projectDir, ".agent_doc");
if (!fs.existsSync(agentDocDir)) process.exit(0);

// Fresh session: clear stale state markers for this session id.
const stateDir = path.join(os.tmpdir(), "agent-logbook");
for (const suffix of [".dirty", ".logging"]) {
  try {
    fs.rmSync(path.join(stateDir, sessionId + suffix), { force: true });
  } catch {}
}

function readDoc(file) {
  try {
    return fs.readFileSync(path.join(agentDocDir, file), "utf8").trim();
  } catch {
    return null;
  }
}

function display(text, limit, file) {
  if (text == null) return null;
  if (!text) return "(empty)";
  return text.length > limit
    ? text.slice(0, limit) + `\n... [truncated — read the full ${file} on demand]`
    : text;
}

// Active rules from learnings.md. Each entry heading is the rule ("### L003 · <rule>") and its
// status line follows; candidates and retired entries never enter the context window.
function activeRules(text) {
  const lines = text.split(/\r?\n/);
  const rules = [];
  const broken = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^### (L\d+) · (.+)$/.exec(lines[i]);
    if (!m) continue;
    const status = lines.slice(i + 1, i + 4).map((l) => /^status:\s*(\S+)/.exec(l)).find(Boolean);
    if (status && status[1] === "active") rules.push(`- [${m[1]}] ${m[2]}`);
    else if (!status) broken.push(m[1]);
  }
  return { rules, broken };
}

const index = display(readDoc("INDEX.md"), 2500, "INDEX.md");
const activeRaw = readDoc("active.md");
const active = display(activeRaw, 9000, "active.md");

const learningsRaw = readDoc("learnings.md");
const { rules, broken } = learningsRaw == null ? { rules: [], broken: [] } : activeRules(learningsRaw);
const rulesBlock =
  rules.length === 0 && broken.length === 0
    ? null
    : [
        "===== .agent_doc/learnings.md — rules in force (corrections the owner gave) =====",
        ...(rules.length ? rules.slice(0, RULE_CAP) : ["(no active rules)"]),
        ...(rules.length > RULE_CAP
          ? [`... [${rules.length - RULE_CAP} more not injected — merge or retire at /log:refresh]`]
          : []),
        ...(broken.length ? [`... [${broken.join(", ")}: no status line — not injected; fix the entry]`] : []),
        "When a rule's trigger matches what you are about to do, read its entry first.",
      ].join("\n");
const rulesOut = display(rulesBlock, RULES_CHAR_CAP, "learnings.md");

// Oversize self-check: warn when active.md has outgrown its injection budget.
const activeLines = activeRaw ? activeRaw.split("\n").length : 0;
const oversize =
  activeLines > ACTIVE_LINE_CAP
    ? `[agent-logbook] active.md is ${activeLines} lines (>${ACTIVE_LINE_CAP}) — archive older "Recent changes" into archive/ or run /log:refresh.`
    : null;

if (!index && active == null) {
  emit({
    schemaVersion: 1,
    hookSpecificOutput: {
      hookEventName: "SessionStart",
      additionalContext:
        "[agent-logbook] A .agent_doc/ directory exists but has no INDEX.md / active.md yet. Ask the user whether to run /log:init to finish setting up the logbook.",
    },
  });
} else {
  emit({
    schemaVersion: 1,
    hookSpecificOutput: {
      hookEventName: "SessionStart",
      additionalContext: [
        "[agent-logbook] Persistent project context loaded below (working set).",
        "Read other .agent_doc/ files on demand via INDEX.md instead of re-scanning the project.",
        "When you finish a unit of work that changed files: update .agent_doc/active.md and append an iteration entry under .doc/features/ (formats in the agent-doc skill).",
        "When the owner corrects your reasoning, record it now in .agent_doc/learnings.md with the `learnings` skill.",
        "",
        "===== .agent_doc/INDEX.md =====",
        index ?? "(missing — suggest /log:init)",
        "",
        "===== .agent_doc/active.md (current) =====",
        active ?? "(missing — suggest /log:init)",
        ...(oversize ? ["", oversize] : []),
        ...(rulesOut ? ["", rulesOut] : []),
      ].join("\n"),
    },
  });
}

function emit(obj) {
  process.stdout.write(JSON.stringify(obj));
}
