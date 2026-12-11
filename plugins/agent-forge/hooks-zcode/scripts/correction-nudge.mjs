#!/usr/bin/env node
// agent-forge UserPromptSubmit hook: when the owner's message looks like a correction, remind the
// agent to record it in .agent_doc/learnings.md. The hooks.json matcher does the detecting; this
// script only speaks, and only in a project that has a logbook. It never reads stdin.
import fs from "node:fs";
import path from "node:path";

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.env.ZCODE_PROJECT_DIR || "";

if (!projectDir) process.exit(0);
if (!fs.existsSync(path.join(projectDir, ".agent_doc"))) process.exit(0);

process.stdout.write(
  JSON.stringify({
    schemaVersion: 1,
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext:
        "[agent-forge] This message may correct something you got wrong. " +
        "If it rejects a judgement you made — not a new requirement, a taste change or a one-off instruction — " +
        "record it now in .agent_doc/learnings.md with the `learnings` skill, tell the owner in one line, then continue. " +
        "If it is not a correction, ignore this note.",
    },
  })
);
