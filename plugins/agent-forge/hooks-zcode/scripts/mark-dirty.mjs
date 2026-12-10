#!/usr/bin/env node
// agent-logbook PostToolUse hook (matcher: Edit|Write|ApplyPatch).
// Marks the session as having real file changes so the Stop hook can request one
// logbook update. Silent no-op without .agent_doc/. Writes inside .agent_doc/ or
// .doc/ never count (they are the bookkeeping itself, and must not re-trigger).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.env.ZCODE_PROJECT_DIR || "";
const sessionId = process.env.CLAUDE_SESSION_ID || "unknown";

if (!projectDir) process.exit(0);
const agentDocDir = path.join(projectDir, ".agent_doc");
if (!fs.existsSync(agentDocDir)) process.exit(0);

const changedFile = await readToolFilePath(1500);
if (changedFile && isInside(changedFile, agentDocDir)) process.exit(0);
if (changedFile && isInside(changedFile, path.join(projectDir, ".doc"))) process.exit(0);

const stateDir = path.join(os.tmpdir(), "agent-logbook");
fs.mkdirSync(stateDir, { recursive: true });
fs.writeFileSync(path.join(stateDir, sessionId + ".dirty"), String(Date.now()));
process.exit(0);

function isInside(child, parent) {
  let rel;
  try {
    rel = path.relative(path.resolve(parent), path.resolve(child));
  } catch {
    return false;
  }
  return rel === "" || (!rel.startsWith(".." + path.sep) && rel !== ".." && !path.isAbsolute(rel));
}

async function readToolFilePath(timeoutMs) {
  // Best effort: hooks usually receive a JSON payload on stdin; never block long.
  const raw = await Promise.race([
    new Promise((resolve) => {
      let data = "";
      try {
        process.stdin.setEncoding("utf8");
        process.stdin.on("data", (c) => (data += c));
        process.stdin.on("end", () => resolve(data));
        process.stdin.on("error", () => resolve(""));
      } catch {
        resolve("");
      }
    }),
    new Promise((resolve) => setTimeout(() => resolve(""), timeoutMs)),
  ]);
  if (!raw) return null;
  try {
    const payload = JSON.parse(raw);
    return payload?.tool_input?.file_path || payload?.tool_input?.filePath || null;
  } catch {
    return null;
  }
}
