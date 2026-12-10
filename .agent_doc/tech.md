# Tech Context
Last updated: 2026-12-10

## Runtime
- ZCode Desktop (win32, Git Bash shell). Hooks call `node` (v22.11.0 on PATH) — hard dependency.
- Hook scripts: Node ESM (`.mjs`), `type: "process"` hooks (argument vector, no shell) for portability.
- Repo-level scripts (`scripts/*.mjs`) use Node built-ins only.

## ZCode plugin system facts (verified)
- Manifest: `.zcode-plugin/plugin.json`; components: `skills`, `commands`, `hooks`, `mcpServers`, `agents`.
- The official guide lists `agents` as "recorded but not executed"; plugin agents do appear as agent types in practice (official plugins ship `<plugin>:<agent>` such as `documents:visual-judge`). Whether the three forge agents load is unverified until the plugin is installed.
- Agent frontmatter keys seen in official agents: `name`, `description`, `color`, `model` (`providerId/modelId`), `thoughtLevel`, `tools` (`[Read, Bash]`). The loader passes `thoughtLevel` as the reasoning level.
- Hook events (exactly 7): `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PermissionRequest`, `PostToolUse`, `PostToolUseFailure`, `Stop`. No `PreCompact`/`SessionEnd`.
- Hook stdout JSON (Claude-Code-compatible shapes) — **verified working**:
  - inject context: `{"schemaVersion":1,"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"…"}}`
  - request continuation at Stop: `{"schemaVersion":1,"decision":"block","reason":"…"}` (max 3 continuations).
- Template vars in hook commands/args: `${CLAUDE_PLUGIN_ROOT}`, `${CLAUDE_PROJECT_DIR}`, `${CLAUDE_SESSION_ID}`. No transcript path exposed.
- Component paths are validated: absolute or escaping paths are rejected.
- Local marketplace: `plugins/marketplace.json` + plugin subfolder; the user adds the `plugins/` folder in the UI. Source edits are NOT hot-reloaded (refresh market → Update).
- `zcode plugins validate <plugin>` runs the loader's validation. The CLI entry needs a Node with built-in `node:sqlite`; on this machine: `node --experimental-sqlite <ZCode>/resources/glm/zcode.cjs plugins validate <plugin>` (ZCode CLI 0.18.0). It reports "Plugin manifest is valid" for v0.1.0.
- Installing or registering a marketplace is the user's action, never the agent's.

## Cursor plugin facts (read from official docs and templates; not run — Cursor is not installed here)
- Manifest `.cursor-plugin/plugin.json` (`name`, `displayName`, `version`, `description`, `author{name}`, `skills`, `agents`, …). Marketplace `.cursor-plugin/marketplace.json` at the repo root: `{name, owner{name,email}, metadata, plugins[{name, source, description}]}` with plugins under `./plugins/<name>`.
- Default folders are discovered even when the manifest omits them (`skills/`, `agents/`, `commands/`, `hooks/hooks.json`). Hence `agents-zcode/` and `hooks-zcode/` for ZCode-only files.
- Subagent frontmatter: `name`, `description`, `model` (`inherit` or an id), `readonly`, `is_background`.
- Local test: copy into `~/.cursor/plugins/local/<name>`; symlinks pointing elsewhere are skipped.
- Hooks are not ported to Cursor: the two hook contracts differ and cannot be tested here.

## Repo layout
- `plugins/agent-forge/` — plugin source (this is what ships; keep it clean, no scratch files).
- `plugins/marketplace.json` — ZCode catalog; `.cursor-plugin/marketplace.json` — Cursor catalog.
- `scripts/` — `validate.mjs`, `check-review.test.mjs` + `fixtures/`, `smoke-test-hooks.mjs`, `install-cursor.mjs`.
- `docs/agent-logbook.md` — the v0.3.0 agent-logbook README, kept as it was.
- `.agent_doc/` + `.doc/` at the repo root (NOT inside the plugin dir) so the installed SessionStart hook finds them and they do not ship inside the plugin.
