#!/usr/bin/env node
// Repository validator for agent-forge.
// Usage: node scripts/validate.mjs [--fix-agents]
//   --fix-agents  copy each agent body from agents-zcode/ to its Cursor twin first
// Exit codes: 0 = all checks pass, 1 = at least one failed.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkReview } from "../plugins/agent-forge/skills/kickoff/scripts/check-review.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pluginDir = path.join(root, "plugins", "agent-forge");
const NAME_RE = /^[a-z0-9][a-z0-9._-]{0,127}$/;
const SEMVER_RE = /^\d+\.\d+\.\d+$/;
const PLACEHOLDER_RE = /\bTODO\b|\bFIXME\b|<your[-_ ][^>]+>|YOUR_API_KEY/u;
const ZCODE_AGENT_KEYS = [
  "name", "description", "color", "model", "thoughtLevel", "tools", "permissionMode",
  "disallowedTools", "maxTurns", "memory", "skills", "mcpServers", "background", "injectAgentsMd",
];
const CURSOR_AGENT_KEYS = ["name", "description", "model", "readonly", "is_background"];
const COMMAND_KEYS = ["description", "argument-hint", "skills"];
const HOOK_EVENTS = [
  "SessionStart", "UserPromptSubmit", "PreToolUse", "PermissionRequest",
  "PostToolUse", "PostToolUseFailure", "Stop",
];
const COLORS = ["red", "blue", "green", "yellow", "purple", "orange", "pink", "cyan"];
const THOUGHT_LEVELS = ["low", "high", "max"];
const SKILL_LINE_CAP = 150;

let failed = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `  -> ${detail}`}`);
  if (!ok) failed += 1;
}

function readText(file) {
  return fs.readFileSync(file, "utf8");
}

function readJson(file) {
  try {
    return JSON.parse(readText(file));
  } catch (err) {
    return { __error: err.message };
  }
}

function parseFrontmatter(text) {
  const lines = String(text).replace(/\r\n?/g, "\n").split("\n");
  if (lines[0] !== "---") return { keys: {}, order: [], raw: [], body: lines.join("\n").trim() };
  const keys = {};
  const order = [];
  const raw = [];
  let end = lines.length;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === "---") {
      end = i;
      break;
    }
    raw.push(lines[i]);
    const m = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(lines[i]);
    if (m) {
      keys[m[1]] = m[2];
      order.push(m[1]);
    }
  }
  return { keys, order, raw, body: lines.slice(end + 1).join("\n").trim() };
}

const inside = (base, target) => {
  const rel = path.relative(base, target);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
};

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const mdFilesIn = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".md")) : []);

// ---------- agents: keep the two hosts in sync ----------
function syncAgentBodies() {
  const zcodeDir = path.join(pluginDir, "agents-zcode");
  const cursorDir = path.join(pluginDir, "agents-cursor");
  for (const file of mdFilesIn(zcodeDir)) {
    const zcode = parseFrontmatter(readText(path.join(zcodeDir, file)));
    const target = path.join(cursorDir, file);
    let frontmatter = ["---", `name: ${zcode.keys.name}`, zcode.raw.find((l) => /^description:/.test(l)), "model: inherit", "---"];
    if (fs.existsSync(target)) {
      const cursor = parseFrontmatter(readText(target));
      if (cursor.raw.length) frontmatter = ["---", ...cursor.raw, "---"];
    }
    fs.writeFileSync(target, `${frontmatter.join("\n")}\n\n${zcode.body}\n`);
  }
}

// ---------- manifests ----------
function checkManifests() {
  const zcodePath = path.join(pluginDir, ".zcode-plugin", "plugin.json");
  const cursorPath = path.join(pluginDir, ".cursor-plugin", "plugin.json");
  const zcode = readJson(zcodePath);
  const cursor = readJson(cursorPath);
  check(".zcode-plugin/plugin.json parses", !zcode.__error, zcode.__error);
  check(".cursor-plugin/plugin.json parses", !cursor.__error, cursor.__error);
  if (zcode.__error || cursor.__error) return null;

  check("ZCode manifest: valid name", NAME_RE.test(zcode.name), zcode.name);
  check("ZCode manifest: semver version", SEMVER_RE.test(zcode.version || ""), zcode.version);
  check("ZCode manifest: has description", Boolean(zcode.description));
  check("Cursor manifest: same name", cursor.name === zcode.name, `${cursor.name} vs ${zcode.name}`);
  check("Cursor manifest: same version", cursor.version === zcode.version, `${cursor.version} vs ${zcode.version}`);

  for (const [label, manifest, components] of [
    ["ZCode", zcode, ["skills", "commands", "agents", "hooks"]],
    ["Cursor", cursor, ["skills", "commands", "agents", "hooks"]],
  ]) {
    for (const key of components) {
      const value = manifest[key];
      if (value === undefined) continue;
      if (typeof value !== "string") {
        check(`${label} manifest: ${key} is a path`, false, "inline or array values are not used in this plugin");
        continue;
      }
      const target = path.resolve(pluginDir, value);
      if (!inside(pluginDir, target)) {
        check(`${label} manifest: ${key} stays inside the plugin`, false, value);
        continue;
      }
      if (!fs.existsSync(target)) {
        check(`${label} manifest: ${key} exists`, false, value);
        continue;
      }
      const isFile = key === "hooks" ? value.endsWith(".json") : false;
      check(`${label} manifest: ${key} exists`, isFile ? fs.statSync(target).isFile() : fs.statSync(target).isDirectory(), value);
    }
  }

  // Cursor discovers default directories on its own, so a `hooks/` or `agents/` folder at the plugin
  // root would be loaded there with ZCode-only content.
  for (const dir of ["hooks", "agents"]) {
    check(`plugin root has no default-dir "${dir}/" (Cursor would auto-load it)`, !fs.existsSync(path.join(pluginDir, dir)));
  }

  return { zcode, cursor };
}

// ---------- marketplaces ----------
function checkMarketplaces(zcode) {
  const zcodeMarket = readJson(path.join(root, "plugins", "marketplace.json"));
  const cursorMarket = readJson(path.join(root, ".cursor-plugin", "marketplace.json"));
  check("plugins/marketplace.json parses", !zcodeMarket.__error, zcodeMarket.__error);
  check(".cursor-plugin/marketplace.json parses", !cursorMarket.__error, cursorMarket.__error);
  if (zcodeMarket.__error || cursorMarket.__error || !zcode) return;

  const entryOf = (market) => (market.plugins || []).find((p) => p.name === zcode.name);
  const zEntry = entryOf(zcodeMarket);
  const cEntry = entryOf(cursorMarket);

  check("ZCode marketplace: lists the plugin", Boolean(zEntry));
  check("Cursor marketplace: lists the plugin", Boolean(cEntry));
  if (zEntry) {
    check("ZCode marketplace: version matches the manifest", zEntry.version === zcode.version, `${zEntry.version} vs ${zcode.version}`);
    check("ZCode marketplace: description matches the manifest", zEntry.description === zcode.description);
    check("ZCode marketplace: source points at the plugin folder", path.resolve(root, "plugins", zEntry.source) === pluginDir, zEntry.source);
  }
  if (cEntry) {
    check("Cursor marketplace: source points at the plugin folder", path.resolve(root, cEntry.source) === pluginDir, cEntry.source);
  }
  check("Cursor marketplace: has an owner name", Boolean(cursorMarket.owner?.name));
}

// ---------- skills and commands ----------
function checkSkillsAndCommands() {
  const skillsDir = path.join(pluginDir, "skills");
  const skillNames = [];
  for (const name of fs.readdirSync(skillsDir)) {
    const file = path.join(skillsDir, name, "SKILL.md");
    if (!fs.existsSync(file)) continue;
    skillNames.push(name);
    const { keys, body } = parseFrontmatter(readText(file));
    check(`skill ${name}: frontmatter name matches its folder`, keys.name === name, keys.name);
    check(`skill ${name}: has a description`, Boolean(keys.description));
    if (name === "kickoff") {
      check(`skill kickoff: at most ${SKILL_LINE_CAP} lines`, body.split("\n").length <= SKILL_LINE_CAP, `${body.split("\n").length} lines`);
    }
  }

  // Every playbook / reference / script path mentioned inside the kickoff skill must exist.
  const kickoffDir = path.join(skillsDir, "kickoff");
  for (const file of walk(kickoffDir).filter((f) => f.endsWith(".md"))) {
    const text = readText(file);
    for (const m of text.matchAll(/((?:\.\.\/)*(?:playbooks|references|scripts)\/[\w./-]+\.(?:md|mjs))/g)) {
      const candidates = [path.resolve(path.dirname(file), m[1]), path.resolve(kickoffDir, m[1])];
      check(`${path.relative(root, file)}: link ${m[1]} exists`, candidates.some((c) => fs.existsSync(c)));
    }
  }

  const commandsDir = path.join(pluginDir, "commands");
  const walkCommands = (dir) =>
    walk(dir)
      .filter((f) => f.endsWith(".md"))
      .map((f) => path.relative(commandsDir, f).replace(/\\/g, "/").replace(/\.md$/, ""));
  for (const name of walkCommands(commandsDir)) {
    const file = path.join(commandsDir, `${name}.md`);
    const { keys, body, order } = parseFrontmatter(readText(file));
    const label = `command /${name.replace("/", ":")}`;
    check(`${label}: has a description`, Boolean(keys.description));
    check(`${label}: only known frontmatter keys`, order.every((k) => COMMAND_KEYS.includes(k)), order.join(", "));
    if (keys.skills) {
      for (const skill of keys.skills.split(/[\s,]+/).filter(Boolean)) {
        check(`${label}: skill "${skill}" exists`, skillNames.includes(skill));
      }
    }
    if (keys["argument-hint"]) {
      check(`${label}: body uses $ARGUMENTS`, body.includes("$ARGUMENTS"));
    }
  }
}

// ---------- agents ----------
function checkAgents() {
  const zcodeDir = path.join(pluginDir, "agents-zcode");
  const cursorDir = path.join(pluginDir, "agents-cursor");
  const zcodeFiles = mdFilesIn(zcodeDir);
  const cursorFiles = mdFilesIn(cursorDir);
  check("agents-zcode/ and agents-cursor/ list the same agents", zcodeFiles.join() === cursorFiles.join(), `${zcodeFiles.join(", ")} vs ${cursorFiles.join(", ")}`);
  const readonlyAgents = new Set(["forge-scout", "forge-judge"]);

  for (const file of zcodeFiles) {
    const stem = file.replace(/\.md$/, "");
    const { keys, order, body } = parseFrontmatter(readText(path.join(zcodeDir, file)));
    const label = `agent ${stem} (ZCode)`;
    check(`${label}: name matches its file`, keys.name === stem, keys.name);
    check(`${label}: has a description`, Boolean(keys.description));
    check(`${label}: only known frontmatter keys`, order.every((k) => ZCODE_AGENT_KEYS.includes(k)), order.join(", "));
    check(`${label}: valid color`, COLORS.includes(keys.color), keys.color);
    check(`${label}: model is provider/model`, /^[\w.:-]+\/[\w.-]+$/.test(keys.model || ""), keys.model);
    check(`${label}: valid thoughtLevel`, THOUGHT_LEVELS.includes(keys.thoughtLevel), keys.thoughtLevel);
    check(`${label}: tools is an inline array`, /^\[[\w,\s]+\]$/.test(keys.tools || ""), keys.tools);
    check(`${label}: body is not empty`, body.length > 0);

    const cursorPath = path.join(cursorDir, file);
    if (!fs.existsSync(cursorPath)) continue;
    const cursor = parseFrontmatter(readText(cursorPath));
    const cLabel = `agent ${stem} (Cursor)`;
    check(`${cLabel}: name matches its file`, cursor.keys.name === stem, cursor.keys.name);
    check(`${cLabel}: only known frontmatter keys`, Object.keys(cursor.keys).every((k) => CURSOR_AGENT_KEYS.includes(k)), Object.keys(cursor.keys).join(", "));
    check(`${cLabel}: model is inherit or an id`, cursor.keys.model === "inherit" || /^[\w[,\]=-]+$/.test(cursor.keys.model || ""), cursor.keys.model);
    if (readonlyAgents.has(stem)) {
      check(`${cLabel}: readonly: true`, cursor.keys.readonly === "true", cursor.keys.readonly);
    }
    check(`${cLabel}: body identical to the ZCode agent`, cursor.body === body, "run with --fix-agents to copy the ZCode body over");
  }
}

// ---------- hooks ----------
function checkHooks(zcode) {
  const hooksFile = path.resolve(pluginDir, zcode?.hooks || "hooks-zcode/hooks.json");
  const hooks = readJson(hooksFile);
  check("hooks.json parses", !hooks.__error, hooks.__error);
  if (hooks.__error) return;
  const events = Object.keys(hooks.hooks || {});
  check("hooks.json: only known events", events.every((e) => HOOK_EVENTS.includes(e)), events.join(", "));
  check("hooks.json: declares at least one hook", events.length > 0);
  let scriptCount = 0;
  for (const event of events) {
    for (const group of hooks.hooks[event]) {
      // An invalid matcher never matches and fails silently, so it must at least compile; and a
      // UserPromptSubmit hook without a matcher would spawn on every prompt.
      if (group.matcher === undefined) {
        check(`hooks.json: ${event} has a matcher`, event !== "UserPromptSubmit", "without one it would run on every prompt");
      } else {
        let compiles = true;
        try {
          new RegExp(group.matcher);
        } catch {
          compiles = false;
        }
        check(`hooks.json: ${event} matcher compiles`, compiles, group.matcher);
      }
      for (const hook of group.hooks || []) {
        for (const arg of hook.args || []) {
          const script = arg.replace("${CLAUDE_PLUGIN_ROOT}/", "");
          if (!script.endsWith(".mjs")) continue;
          scriptCount += 1;
          check(`hooks.json: ${event} script exists`, fs.existsSync(path.join(pluginDir, script)), script);
        }
      }
    }
  }
  check("hooks.json: every script exists", scriptCount > 0);
}

// ---------- whole plugin ----------
function checkPluginFiles() {
  const textFiles = walk(pluginDir).filter((f) => /\.(md|json|mjs|cmd|sh|txt)$/i.test(f));
  const placeholders = textFiles.filter((f) => PLACEHOLDER_RE.test(readText(f)));
  check("no placeholder text in the plugin", placeholders.length === 0, placeholders.map((f) => path.relative(root, f)).join(", "));

  for (const file of textFiles.filter((f) => f.endsWith(".mjs"))) {
    const run = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    check(`syntax ${path.relative(root, file)}`, run.status === 0, (run.stderr || "").split("\n")[0]);
  }

  const fixturesDir = path.join(root, "scripts", "fixtures");
  const fixture = readText(path.join(fixturesDir, "review-ok.md"));
  check("check-review.mjs accepts its good fixture", checkReview(fixture, { root: fixturesDir }).ok);
  check("check-review.mjs passes the good fixture through the --final gate", checkReview(fixture, { root: fixturesDir, final: true }).ok);
  // A review that hands over every decision at once is what v0.3.0 removed; the checker must keep rejecting it.
  const batch = readText(path.join(fixturesDir, "review-batch-broken.md"));
  check("check-review.mjs rejects a review that hands over everything at once", !checkReview(batch, { root: fixturesDir }).ok);
}

// ---------- run ----------
if (process.argv.includes("--fix-agents")) {
  syncAgentBodies();
  console.log("Synced agent bodies from agents-zcode/ to agents-cursor/.\n");
}
const manifests = checkManifests();
checkMarketplaces(manifests?.zcode);
checkSkillsAndCommands();
checkAgents();
checkHooks(manifests?.zcode);
checkPluginFiles();

console.log(failed === 0 ? "\nVALIDATION PASSED" : `\nVALIDATION FAILED (${failed})`);
process.exitCode = failed === 0 ? 0 : 1;
