# Active Context
Last updated: 2026-12-13
> TL;DR：v0.3.0 已提交在 `fix/kickoff-one-item-per-stop` 分支（未合 main）——kickoff 改逐个决策的头脑风暴，还没在真实会话里跑过。2026-12-13：README 探索者模型改为示例口径；逐文件核验 agent-logbook 0.3.0 已完整并入（无缺失），独立安装的 dev-draft 日志簿插件可卸载。

## Current focus
v0.3.0 is committed on the local branch `fix/kickoff-one-item-per-stop` (`main` on GitHub is still 0.2.0). It answers the first live `/kickoff` (2026-12-12), which followed the batch flow as written and was rejected: the owner's context assumed as A1–A4, eleven explorers in one batch (terms, nine option scouts, a judge), four decisions at one stop with a “全部按推荐” shortcut. The owner's words are quoted in `decisions.md` (2026-12-12). The new flow has not run in a live session. On 2026-12-13 the owner asked to fold agent-logbook into agent-forge: verified the merge has no gaps (every logbook-0.3.0 file is identical to or extended by the forge copy), and the README now presents subagent models as examples, not requirements.

## Recent changes
- 2026-12-13 — README【探索者与模型】: models are now examples (lead-in sentence + "绑定模型（示例）" column with 如-prefixes); file-by-file verification against the installed dev-draft agent-logbook 0.3.0: commands/log, agent-doc SKILL, all four hook scripts — every diff is a forge-side extension (learnings step 5, plans/learnings rows, hooks-zcode paths, /log:correction), nothing from 0.3.0 is missing. No manifest bump: the repo README is not shipped with the plugin, which stays 0.3.0. Not a learnings entry (gate 3: "model 行可以改" was already written in that section).
- 2026-12-12 — **agent-forge v0.3.0** (committed on `fix/kickoff-one-item-per-stop`): kickoff asks what only the owner knows (one question per stop, before the exploration it shapes) and takes the decisions one at a time in roll order (explore → compare → 2–3 finalists → stop → record). `02-review.md` is a decision log written in pieces, with a roll (`决策结果`) of every decision; `state.md` gained `waiting_on`. `check-review.mjs` rejects the batch hand-over (`DECISION_BATCH`, `BLOCK_TOO_EARLY`, `NOT_YOURS_TO_DECIDE`, `QUESTION_*`, `ACCEPT_ALL_SHORTCUT`) and gates the plan with `--final`; three fixtures added, tests 10 → 17. The judge is sent for 不可逆 and uncertain decisions, plus one reader check at the end.
- 2026-12-11 — **agent-forge v0.2.0**: `learnings` skill (three gates, three tiers, entry format, recurrence and retirement), `/log:correction`, active rules injected at session start, a `UserPromptSubmit` nudge on correction phrases, Stop reminder step (5), kickoff cites active rules in the constraint card and records an overturned recommendation, matcher checks and tests. Boundary confirmed by the owner: an explicit correction is active at once, an implicit signal is a candidate, project scope only.
- 2026-12-10 — **agent-forge v0.1.0**: agent-logbook 0.3.0 merged into `plugins/agent-forge/` and the `kickoff` skill added (SKILL.md, four playbooks, seven references, `check-review.mjs`), three subagents for ZCode and for Cursor, two manifests, two marketplaces, README, repo scripts. ZCode-only folders renamed to `agents-zcode/` and `hooks-zcode/` because Cursor auto-loads default folder names.
- 2026-11-22 — agent-logbook v0.1 → v0.3 (hook lifecycle, git loop, docs style). History in `.doc/features/`.

## Next steps
- Owner: try v0.3.0 in a live session, then merge `fix/kickoff-one-item-per-stop` (v0.3.0 + the README example-models fix) into `main` and push — GitHub `main` is still 0.2.0. `L005` in `learnings.md` sits in the same working tree and is not part of v0.3.0.
- Owner: uninstall the standalone dev-draft `agent-logbook` plugin (Settings → Plugins) — agent-forge provides the same logbook skills/hooks, and both installed together double-inject session context.
- Owner: update the installed agent-forge plugin (ZCode: refresh the market, then Update — the installed copy is cached per version, so 0.3.0 lands beside 0.2.0), then re-run the game kickoff.
- The game project's `state.md` and `02-review.md` were written by 0.2.0. The skill's Resume section says what to do with them: move the old review aside, start the roll at 还没轮到, begin at the questions.
- Owner: overrule or keep the readings flagged in `decisions.md` (2026-12-12): decomposition and behind-the-scenes exploration stay; 惯例 / 实证 decisions do not stop; the judge is sent only when it earns the wait.
- Owner: at the first `/log:refresh`, settle the four `candidate` entries in this repo's own `learnings.md`.
- Still open from v0.1.0: confirm the `agent-forge:forge-*` agent types load (the game project's `state.md` of 2026-12-12 records that all three were listed and no fallback was used); the Cursor side is untested.
- Backlog: multiple stop reminders per session; `/log:review` weekly digest; injecting only the rules whose *Applies when* matches the files being touched.

## Gotchas / open questions
- `check-review.mjs` cannot tell a 小问题 from an assumption about the owner. It stops the batch hand-over; it does not stop a wrongly labelled row under 假设与默认值.
- A question is put to the owner with `AskUserQuestion` in ZCode, one question per call. Read from the tool schema on 2026-12-12; not yet seen in a live kickoff.
- The correction nudge is a keyword matcher: a correction phrased without those words is caught only by the `learnings` skill's description and the Stop reminder. Not yet observed in a live session.
- *Recurred* counts are self-reported by the agent; treat them as a signal, not a measurement.
- The pinned models are untested: the kickoff brief dry-run and both learnings dry-runs ran with general subagents on the session model.
- ZCode's guide lists a plugin's `agents` as "recorded but not executed"; plugin agents do load in practice (official plugins). Unverified for this plugin until installed.
- Do not rename `hooks-zcode/` or `agents-zcode/` back to default names: Cursor would load them.
- `zcode plugins validate` needs a Node with built-in `node:sqlite`: `node --experimental-sqlite <ZCode>/resources/glm/zcode.cjs plugins validate <plugin>`. It reports "Plugin manifest is valid" for v0.2.0; v0.3.0 has not been run through it.
- Marketplace update is manual (refresh market → Update in Personal); source edits are not hot-reloaded.
- Hooks require `node` on PATH (v22.11.0 confirmed).
- A constraint card can carry an ambiguity (the dry-run brief said "no native binaries" while the delusional target meant "no new dependency"). State the intended reading when writing the card.
- Research subagents on this machine: `raw.githubusercontent.com` is often reset, and a `curl` without `--max-time` hangs for minutes. Say both in the brief (candidate L004).
