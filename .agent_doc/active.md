# Active Context
Last updated: 2026-12-10
> TL;DR：agent-forge v0.1.0 源码完成并通过本地校验——agent-logbook 并入，新增 kickoff 技能；待用户添加市场、安装、在 flowcine 里试用。Cursor 侧未实测。

## Current focus
v0.1.0 of the merged plugin is complete in source and verified locally. Everything that can be checked without installing passes. Registration, installation and the end-to-end trial are the owner's manual steps and are pending.

## Recent changes
- 2026-12-10 — **agent-forge v0.1.0**: agent-logbook 0.3.0 merged into `plugins/agent-forge/` and the `kickoff` skill added (SKILL.md, four playbooks, seven references, `check-review.mjs`), three subagents for ZCode and for Cursor, two manifests, two marketplaces, README, repo scripts. ZCode-only folders renamed to `agents-zcode/` and `hooks-zcode/` because Cursor auto-loads default folder names.
- 2026-11-22 — agent-logbook v0.1 → v0.3 (hook lifecycle, git loop, docs style). History in `.doc/features/`.

## Next steps
- Owner: add the market folder `plugins/`, install Agent Forge, disable the old Agent Logbook plugin, then in flowcine run `/kickoff 给时间线导出加水印，并支持多段视频拼接`.
- After the trial: confirm the agent types `agent-forge:forge-scout`, `agent-forge:forge-spiker` and `agent-forge:forge-judge` exist. If `state.md` recorded a fallback, plugin agents did not load — fix the loading or keep the fallback.
- Owner, if Cursor is used: `node scripts/install-cursor.mjs`, then check Customize for two skills and three subagents. Untested so far.
- Backlog: multiple stop reminders per session; `/log:review` weekly digest.

## Gotchas / open questions
- The pinned models (GLM-5.3-Flash, GLM-5.3) are untested: the brief dry-run ran with general subagents on the session model.
- ZCode's guide lists a plugin's `agents` as "recorded but not executed"; plugin agents do load in practice (official plugins). Unverified for this plugin until installed.
- Do not rename `hooks-zcode/` or `agents-zcode/` back to default names: Cursor would load them.
- `zcode plugins validate` needs a Node with built-in `node:sqlite`: `node --experimental-sqlite <ZCode>/resources/glm/zcode.cjs plugins validate <plugin>`. It reports "Plugin manifest is valid" for v0.1.0.
- Marketplace update is manual (refresh market → Update in Personal); source edits are not hot-reloaded.
- Hooks require `node` on PATH (v22.11.0 confirmed).
- A constraint card can carry an ambiguity (the dry-run brief said "no native binaries" while the delusional target meant "no new dependency"). State the intended reading when writing the card.
