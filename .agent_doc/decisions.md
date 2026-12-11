# Decisions (ADR-lite, append-only)
Last updated: 2026-12-11

### 2026-11-22 — Plugin, not a bare skill
Context: needed SessionStart auto-injection + slash commands; skills alone provide neither, and config-file hooks are disabled by default.
Decision: ZCode plugin bundling hooks + commands + skill. Plugin hooks auto-enable the runner.
Consequences: manual marketplace install/update flow; hooks depend on `node` on PATH.

### 2026-11-22 — Mixed trigger for logging
Context: full-auto Stop reminders disturb Q&A sessions; pure manual breaks records.
Decision: PostToolUse marks dirty; Stop reminds at most once per session (`.logging` marker); `/log:session` as manual fallback.
Consequences: predictable, non-annoying; second task later in the same long session can be missed (multi-reminder deferred as v0.2 candidate D, rejected for now).

### 2026-11-22 — .doc organized by feature iteration
Context: per-session files fragment features; daily files mix topics.
Decision: one living doc per feature with dated appended 迭代 entries; timeline INDEX.
Consequences: git diff per commit shows one iteration's delta; cross-session features stay coherent.

### 2026-11-22 — Language split EN / zh
Decision: `.agent_doc` English, `.doc` Chinese, interviews Chinese.
Consequences: cheaper injection, better model recall; human reads native language.

### 2026-11-22 — Both trees committed to git
Decision: `.agent_doc/` + `.doc/` both tracked.
Consequences: chronicle is durable and multi-machine; active.md makes git history chatty — accepted.

### 2026-11-22 — Claude-Code-compatible hook JSON
Context: ZCode hook output schema is strict but documented only partially.
Decision: emit `hookSpecificOutput.additionalContext` / `decision:"block"` shapes; defensive fallbacks (silent exit / conservative marking).
Consequences: verified working in real sessions (all three acceptance trials passed 2026-11-22).

### 2026-11-22 — One iteration = one commit (v0.2)
Decision: Stop reminder suggests a single commit bundling code + both doc trees; commit only with user consent.
Consequences: diff-reviewable iterations; aligns plugin with the git-centric workflow the owner chose.

### 2026-11-22 — Docs style layer from mature practice (v0.3)
Context: templates were functional but ignored documented best practice; the owner asked to learn from mature projects' documentation.
Decision: adopt distilled rules — Diátaxis (one job per file), Keep a Changelog (fixed fields, dated, newest-first, human-first), Google style guide (plain/direct/active/short), inverted pyramid (TL;DR first), visible status markers; add a plugin README as the entry point.
Consequences: every future generated doc follows the style; SKILL.md grew by ~12 lines (accepted — it is the constitution); existing dogfood docs retrofitted.

### 2026-12-10 — Merge agent-logbook into agent-forge (v0.1.0)
Context: the owner wanted kickoff planning next to the logbook, in one plugin usable from ZCode and Cursor.
Decision: one plugin, `agent-forge`, with two skills (`kickoff`, `agent-doc`). Logbook commands, hook scripts and skill migrated unchanged apart from three additions to the skill and three path lines in `hooks.json`.
Consequences: the old `agent-logbook` plugin has to be disabled by the user (same skill, commands and hooks would double up); the source moved into a git repository.

### 2026-12-10 — ZCode-only components in non-default folders
Context: Cursor discovers a plugin's default folders (`hooks/`, `agents/`, `commands/`, `skills/`) even when the manifest omits them, so a ZCode-formatted `hooks/hooks.json` would be loaded as a Cursor hook.
Decision: `hooks-zcode/`, `agents-zcode/` and `agents-cursor/`; `skills/` and `commands/` are shared.
Consequences: script paths in `hooks.json` point at `hooks-zcode/scripts/`; `validate.mjs` fails if a default-named `hooks/` or `agents/` folder reappears.

### 2026-12-10 — Decision classes decide who decides
Context: not every choice deserves the owner's time. The owner chose "measure by default, with limits" and "no clarification round; assumptions go in the review".
Decision: four classes — 惯例 (follow the project), 实证 (a throwaway prototype decides), 偏好 (the owner picks from 2–3 structurally different options), 不可逆 (always the owner). A measured tie is demoted to 偏好. Nothing is asked before exploration.
Consequences: explorers may write prototypes, limited to one per decision, inside `.agent_doc/plans/<slug>/spikes/`, with no installs, no project file changes and a ten-minute box; the main agent re-runs every measured number; every assumption is listed in the review for correction.

### 2026-12-10 — Cheap explorers with lenses; fallback to general subagents
Context: the owner wants to squeeze low-cost models by sending them in different directions. ZCode's guide lists a plugin's `agents` as recorded but not executed.
Decision: three agents — `forge-scout` and `forge-spiker` on GLM-5.3-Flash, `forge-judge` on GLM-5.3, all at `thoughtLevel: high`. A lens is a search direction, not a persona. Every scout names the default answer first, lists five candidates and develops the tail.
Consequences: when an agent type is missing from the session, the skill uses a general subagent with the agent's rules pasted into the brief and records the fallback. The pinned models stay unverified until the plugin is installed.

### 2026-12-10 — A review the owner decides from, checked mechanically
Context: the owner asked to know how each option is actually implemented and to be the one who decides.
Decision: one review document with fixed sections and fields (用起来什么样 → 实际怎么实现 → 取舍 → 证据 → 影响面与可逆性 → 风险), evidence labels 实测 / 推断 / 猜测, two score columns (main agent and an independent judge), a rejected list and an assumptions list. `check-review.mjs` must pass before the review is shown. Hard stop until every decision is answered.
Consequences: review documents keep fixed Chinese headings; the judge and the reader check cost one extra agent per requirement.

### 2026-12-10 — Cursor hooks not ported
Context: the two hosts' hook contracts differ, and Cursor is not installed on the dev machine.
Decision: Cursor gets skills, commands and agents only. Where hooks are absent, the `agent-doc` skill tells the agent to read and update the logbook itself.
Consequences: no auto-injection and no stop reminder in Cursor.

### 2026-12-11 — The mistake notebook: three gates, three tiers (v0.2.0)
Context: the owner asked that a logic error they explicitly corrected be recorded like a mistake notebook, with the boundary confirmed first and taken from open-source practice. Read first-hand: continual-learning (cursor/plugins), superpowers, gstack `/learn`, and the Claude Code, Cursor and Kiro docs.
Decision: a correction is recorded only when it corrects a judgement the agent made, will recur, and was not already written down in the code, the docs or a convention (a rule that was written down and ignored is a recurrence). The owner's explicit corrections and review overturns are `active` at once. Reverts without a reason, errors caught by a check and errors the agent finds itself are `candidate`: written, not injected, waiting for the owner. Only the project's `.agent_doc/learnings.md` is written.
Consequences: nothing is asked — an unclear case becomes a candidate; every code, assumption, process and environment correction is in scope; only the owner makes an entry active.

### 2026-12-11 — The entry heading is the injected rule
Context: a separately maintained list of rules would drift away from the entries it summarises.
Decision: each entry is `### Lnnn · <rule>` followed by a `status:` line. `session-start.mjs` extracts the `active` headings mechanically (15 at most, 2500 chars) and reports an entry that has no status line instead of dropping it silently.
Consequences: the heading states what to do, not what went wrong; candidates and retired entries cost no context.

### 2026-12-11 — A keyword nudge when the owner's message looks like a correction
Context: a correction is easy to notice and easy to forget to record. ZCode's core tests a `UserPromptSubmit` matcher with `new RegExp` over the wrapped prompt and injects the hook's `additionalContext` (read in `zcode.cjs`: `qMo`, `T4a`).
Decision: a matcher on correction phrases (不对, 错了, 想错, wrong …) runs `correction-nudge.mjs`, which emits one line pointing at the `learnings` skill. The Stop reminder carries the same reminder.
Consequences: detection is a keyword heuristic — a correction phrased another way is caught only by the skill's description and the Stop reminder. Not ported to Cursor, and not yet seen in a live session.

### 2026-12-11 — No global notebook, no retirement by age
Context: the owner chose project scope only.
Decision: a clearly cross-project entry is flagged `applies-beyond-project: true` and listed for the owner; the agent never writes outside the project. An entry retires only when absorbed elsewhere, dropped by the owner, stale (a path that no longer exists) or contradicted by another active rule — the two flags gstack's `/learn` uses.
Consequences: the same lesson may have to be given once per project; at two recurrences the rule is strengthened instead of repeated louder.
