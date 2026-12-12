# Architecture
Last updated: 2026-12-12

## Components
```
plugins/agent-forge/
├─ .zcode-plugin/plugin.json        # ZCode manifest: skills, commands, agents-zcode, hooks-zcode
├─ .cursor-plugin/plugin.json       # Cursor manifest: skills, agents-cursor (commands: default folder)
├─ skills/
│  ├─ agent-doc/SKILL.md            # logbook reading/writing protocol (the "constitution")
│  ├─ learnings/SKILL.md            # the mistake notebook: three gates, three tiers, entry format
│  └─ kickoff/
│     ├─ SKILL.md                   # principles, flow, budgets (capped at 150 lines)
│     ├─ playbooks/{decompose,explore,review,plan}.md
│     ├─ references/                # lenses, rubric, brief, option-fields, doc-templates, evidence, host-differences
│     └─ scripts/check-review.mjs   # structure, evidence trails and the one-item-per-stop rule; `--final` gates the plan
├─ commands/
│  ├─ kickoff.md                    # /kickoff <需求>
│  └─ log/{init,session,refresh,correction}.md
├─ agents-zcode/forge-{scout,spiker,judge}.md    # pinned models, ZCode frontmatter
├─ agents-cursor/forge-{scout,spiker,judge}.md   # same bodies, Cursor frontmatter
└─ hooks-zcode/hooks.json + scripts/{session-start,correction-nudge,mark-dirty,stop-check}.mjs
```

ZCode-only folders carry no default name: Cursor discovers a plugin's default folders on its own and would otherwise load ZCode-formatted hooks and agents as its own.

## Kickoff flow
`/kickoff` sizes the request first. A small change takes a fast path (short review, no explorers, one go-ahead). Otherwise it is a brainstorm with one item per stop:

1. **Decompose** → `01-decompose.md`: constraint card from the project's logbook, features F001…, decision points D1… classified 惯例 / 实证 / 偏好 / 不可逆 and listed in the order they will be decided (the roll).
2. **Ask** — one question per stop: what only the owner knows, and changes the options, is asked before the exploration it shapes; the answers are quoted verbatim under 问过你的事. `02-review.md` starts here with the scope and the roll (`决策结果`, one row per decision, every row 还没轮到).
3. **Decide** — one decision per stop, for each 偏好 and 不可逆 row in roll order: terms, rubric, scouts (one lens each) and spikers (one prototype each) for that decision only → finalists with fixed fields → `check-review.mjs` → stop → the owner's answer goes into the roll. A 实证 row is settled by measurement and a 惯例 row by convention; both are told at the next stop, not asked.
4. **Finish**: one reader check over the whole log; its owner-only questions are asked one at a time; `check-review.mjs --final`.
5. **Plan** → `03-plan.md`: decisions recorded, ADRs, tasks with exact interfaces, logbook entry.

`state.md` carries `waiting_on`, the one item the owner owes an answer to, so a stop survives a lost context. An answer that undermines an earlier decision sends only that decision back through step 3.

Working state lives in the project being planned: `.agent_doc/plans/<slug>/` with `state.md`, `briefs/`, `reports/`, `spikes/`.

## Explorers
| Agent | Does | ZCode model |
|---|---|---|
| `forge-scout` | read-only research through one lens | GLM-5.3-Flash |
| `forge-spiker` | one throwaway prototype, one measurement | GLM-5.3-Flash |
| `forge-judge` | scores one 不可逆 or uncertain decision; reads the finished decision log as owner and as engineer | GLM-5.3 |

All three use `thoughtLevel: high`. The two agent folders share one body per agent; `node scripts/validate.mjs --fix-agents` copies bodies from `agents-zcode/` to `agents-cursor/`. When an agent type is missing from the session, the skill falls back to a general subagent with the agent's rules pasted into the brief.

## Logbook lifecycle
1. **SessionStart** → no `.agent_doc/` in project? exit 0 silently. Else clear stale markers, inject `INDEX.md` (≤2500 chars) + `active.md` (≤9000 chars) + the active rules of `learnings.md` (≤15 headings, ≤2500 chars; candidates are not injected; an entry without a status line is reported); warn if active.md >120 lines.
2. **UserPromptSubmit** (matcher on correction phrases) → no `.agent_doc/`? silent. Else one line of `additionalContext`: if this message corrects a judgement, record it now with the `learnings` skill. The script never reads stdin.
3. **PostToolUse** (`Edit|Write|ApplyPatch`) → no `.agent_doc/`? silent. Write path inside `.agent_doc/` or `.doc/`? ignored (bookkeeping must not re-trigger). Otherwise create `<tmp>/agent-logbook/<session-id>.dirty`. Unparseable stdin → mark conservatively.
4. **Stop** → `.logging` marker present? reset state, pass silently (anti-loop: max one reminder per session). `.dirty` present? write `.logging`, emit `decision:"block"` instructing: update active.md → append Chinese iteration entry to `.doc/features/<slug>.md` + INDEX line → record decisions → suggest one git commit per iteration (code + both doc trees, user consent) → record an unrecorded correction in `learnings.md`.

## Mistake notebook (`.agent_doc/learnings.md` in the project)
A correction is recorded when it corrects a judgement the agent made, will recur, and could not be learned by reading. The owner's explicit corrections and review overturns become `active` entries at once; reverts without a reason, errors caught by a check and errors the agent finds itself become `candidate` entries, which wait for `/log:refresh`. Each entry heading is the rule and is what gets injected. A repeat adds to *Recurred* instead of creating a sibling; at two recurrences the rule is strengthened. Nothing retires by age. Only the project file is written; cross-project entries are flagged and listed for the owner.

## State
Session markers in `os.tmpdir()/agent-logbook/`: `<sid>.dirty` (unlogged changes exist), `<sid>.logging` (reminder already given). Both cleaned on next SessionStart.

## Update flow
Edit source → bump the version in both manifests and both marketplace files → `node scripts/validate.mjs` → ZCode: refresh the market, then Update the plugin. Cursor: `node scripts/install-cursor.mjs`.
