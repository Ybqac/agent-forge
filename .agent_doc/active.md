# Active Context
Last updated: 2026-12-11
> TL;DR：agent-forge v0.2.0 源码完成、本地校验通过，并已作为一个迭代提交记入 main——新增错题本（纠正记进 .agent_doc/learnings.md，生效规则开会话注入）。提醒 hook 还没在真实会话里看过。

## Current focus
v0.2.0 is complete in source, verified locally, and committed as one iteration on `main` (the owner said “提交” on 2026-12-11). The mistake notebook has not been seen in a live session because the plugin is not installed.

## Recent changes
- 2026-12-11 — **agent-forge v0.2.0**: `learnings` skill (three gates, three tiers, entry format, recurrence and retirement), `/log:correction`, active rules injected at session start, a `UserPromptSubmit` nudge on correction phrases, Stop reminder step (5), kickoff cites active rules in the constraint card and records an overturned recommendation, matcher checks and tests. Boundary confirmed by the owner: an explicit correction is active at once, an implicit signal is a candidate, project scope only.
- 2026-12-10 — **agent-forge v0.1.0**: agent-logbook 0.3.0 merged into `plugins/agent-forge/` and the `kickoff` skill added (SKILL.md, four playbooks, seven references, `check-review.mjs`), three subagents for ZCode and for Cursor, two manifests, two marketplaces, README, repo scripts. ZCode-only folders renamed to `agents-zcode/` and `hooks-zcode/` because Cursor auto-loads default folder names.
- 2026-11-22 — agent-logbook v0.1 → v0.3 (hook lifecycle, git loop, docs style). History in `.doc/features/`.

## Next steps
- Owner: update the installed plugin (ZCode: refresh the market, then Update), then in a project with `.agent_doc/` say "不对，这里的逻辑应该是…" and check three things: a one-line "已记错题 L00x", the entry in `learnings.md`, and the rule in the next session's injected context.
- Owner: at the first `/log:refresh`, settle the four `candidate` entries in this repo's own `learnings.md`.
- Still open from v0.1.0: confirm the `agent-forge:forge-*` agent types load; trial `/kickoff` in flowcine; the Cursor side is untested.
- Backlog: multiple stop reminders per session; `/log:review` weekly digest; injecting only the rules whose *Applies when* matches the files being touched.

## Gotchas / open questions
- The correction nudge is a keyword matcher: a correction phrased without those words is caught only by the `learnings` skill's description and the Stop reminder. Not yet observed in a live session.
- *Recurred* counts are self-reported by the agent; treat them as a signal, not a measurement.
- The pinned models (GLM-5.3-Flash, GLM-5.3) are untested: the kickoff brief dry-run and both learnings dry-runs ran with general subagents on the session model.
- ZCode's guide lists a plugin's `agents` as "recorded but not executed"; plugin agents do load in practice (official plugins). Unverified for this plugin until installed.
- Do not rename `hooks-zcode/` or `agents-zcode/` back to default names: Cursor would load them.
- `zcode plugins validate` needs a Node with built-in `node:sqlite`: `node --experimental-sqlite <ZCode>/resources/glm/zcode.cjs plugins validate <plugin>`. It reports "Plugin manifest is valid" for v0.2.0.
- Marketplace update is manual (refresh market → Update in Personal); source edits are not hot-reloaded.
- Hooks require `node` on PATH (v22.11.0 confirmed).
- A constraint card can carry an ambiguity (the dry-run brief said "no native binaries" while the delusional target meant "no new dependency"). State the intended reading when writing the card.
- Research subagents on this machine: `raw.githubusercontent.com` is often reset, and a `curl` without `--max-time` hangs for minutes. Say both in the brief (candidate L004).
