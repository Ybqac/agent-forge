# Tech Context
Last updated: 2026-12-12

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
  - nudge on a prompt: `{"schemaVersion":1,"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","additionalContext":"…"}}` — accepted by the core (read in `zcode.cjs`, 2026-12-11); not yet seen in a live session.
- `UserPromptSubmit` details (read in `zcode.cjs`, 2026-12-11): the matcher is tested with `new RegExp(matcher)` against the prompt wrapped as `{"message":{"content":[{"text":"<prompt>","type":"text"}],"role":"user"}}`; an invalid matcher silently never matches. The stdin payload carries `hook_event_name`, `session_id`, `permission_mode`, `agent_type` and the prompt. `correction-nudge.mjs` reads neither the payload nor stdin — the matcher does the detecting.
- Template vars in hook commands/args: `${CLAUDE_PLUGIN_ROOT}`, `${CLAUDE_PROJECT_DIR}`, `${CLAUDE_SESSION_ID}`. No transcript path exposed.
- Component paths are validated: absolute or escaping paths are rejected.
- Local marketplace: `plugins/marketplace.json` + plugin subfolder; the user adds the `plugins/` folder in the UI. Source edits are NOT hot-reloaded (refresh market → Update).
- Installed copies are cached one folder per version: `%USERPROFILE%\.zcode\cli\plugins\cache\agent-forge\agent-forge\0.2.0\` was present on 2026-12-12 (directory listing only). So a fix that keeps the version number does not reach the installed plugin — reasoned from the layout, not tested; every source change ships with a version bump.
- `AskUserQuestion` (read from a subagent's tool schema on 2026-12-12; not yet seen in a live kickoff): 1–4 questions per call, each with a header of at most 12 characters, a question and 2–4 options (label, description, optional preview); free text is always available through "Other". The kickoff skill asks one question per call, even though the tool takes more.
- `zcode plugins validate <plugin>` runs the loader's validation. The CLI entry needs a Node with built-in `node:sqlite`; on this machine: `node --experimental-sqlite <ZCode>/resources/glm/zcode.cjs plugins validate <plugin>` (ZCode CLI 0.18.0). It reports "Plugin manifest is valid" for v0.1.0 and v0.2.0.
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
- `scripts/` — `validate.mjs`, `check-review.test.mjs` + `fixtures/`, `hooks-json.test.mjs`, `smoke-test-hooks.mjs`, `install-cursor.mjs`.
- `docs/agent-logbook.md` — the v0.3.0 agent-logbook README, kept as it was.
- `.agent_doc/` + `.doc/` at the repo root (NOT inside the plugin dir) so the installed SessionStart hook finds them and they do not ship inside the plugin.
