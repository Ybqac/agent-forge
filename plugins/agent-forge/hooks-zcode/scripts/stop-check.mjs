#!/usr/bin/env node
// agent-logbook Stop hook: if this session changed project files and has not been
// asked yet, request one logbook update (decision: block, with instructions).
// The .logging marker guarantees at most one reminder per session — no loops.
// No .agent_doc/ -> silent no-op.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.env.ZCODE_PROJECT_DIR || "";
const sessionId = process.env.CLAUDE_SESSION_ID || "unknown";

if (!projectDir) process.exit(0);
if (!fs.existsSync(path.join(projectDir, ".agent_doc"))) process.exit(0);

const stateDir = path.join(os.tmpdir(), "agent-logbook");
const dirty = path.join(stateDir, sessionId + ".dirty");
const logging = path.join(stateDir, sessionId + ".logging");

if (fs.existsSync(logging)) {
  // Reminder already given this session (logging just finished or was skipped):
  // pass silently and reset state so later work in this session can be re-flagged.
  fs.rmSync(dirty, { force: true });
  fs.rmSync(logging, { force: true });
  process.exit(0);
}
if (!fs.existsSync(dirty)) process.exit(0);

fs.writeFileSync(logging, String(Date.now()));
fs.rmSync(dirty, { force: true });
process.stdout.write(
  JSON.stringify({
    schemaVersion: 1,
    decision: "block",
    reason:
      "agent-logbook: this session modified project files. Before stopping, briefly: " +
      "(1) update .agent_doc/active.md (current focus, recent changes, next steps, gotchas); " +
      "(2) append a dated iteration entry (written in Chinese) to the matching file under .doc/features/ " +
      "(create it with a short 背景 section if this is a new feature) and add one line to .doc/INDEX.md; " +
      "(3) record any significant decision in .agent_doc/decisions.md; " +
      "(4) if the project uses git, suggest to the user one commit for this iteration — code + .doc/ + .agent_doc/ changes together — so each iteration is a single reviewable diff (commit only with the user's consent); " +
      "(5) if the owner corrected your reasoning during this session and it is not in .agent_doc/learnings.md yet, add it with the learnings skill. " +
      "Follow the agent-doc skill formats, keep it concise, then finish.",
  })
);
process.exit(0);
