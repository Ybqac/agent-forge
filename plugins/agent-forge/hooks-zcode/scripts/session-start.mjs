#!/usr/bin/env node
// agent-logbook SessionStart hook: inject persistent context when .agent_doc/ exists.
// No .agent_doc/ -> silent no-op (never interferes with non-logbook projects).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const ACTIVE_LINE_CAP = 120; // mirrors the agent-doc skill's active.md budget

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

const index = display(readDoc("INDEX.md"), 2500, "INDEX.md");
const activeRaw = readDoc("active.md");
const active = display(activeRaw, 9000, "active.md");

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
        "",
        "===== .agent_doc/INDEX.md =====",
        index ?? "(missing — suggest /log:init)",
        "",
        "===== .agent_doc/active.md (current) =====",
        active ?? "(missing — suggest /log:init)",
        ...(oversize ? ["", oversize] : []),
      ].join("\n"),
    },
  });
}

function emit(obj) {
  process.stdout.write(JSON.stringify(obj));
}
