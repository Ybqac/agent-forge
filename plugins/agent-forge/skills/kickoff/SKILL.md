---
name: kickoff
description: "Plan a feature or project before any code is written, as a brainstorm with the owner. Decomposes the request into numbered features and classified decision points, asks what only the owner knows instead of assuming it, then takes the decisions one at a time: low-cost explorers compare structurally different approaches behind the scenes (with throwaway prototypes where a measurement can settle it), the owner is shown the few finalists and stops to decide each one, and an implementation plan follows. Run only when the user invokes /kickoff or explicitly asks for kickoff / 开工规划 — not for ordinary implementation requests."
---

# Kickoff — brainstorm with the owner, decide one thing at a time

One job: turn a raw requirement into a plan the owner chose on purpose. It is a brainstorm with the owner: you ask what only they know, you take the work one small requirement at a time, and every decision is signed off by them. Behind each stop you send cheap explorers to widen the space and measure what can be measured; the owner sees only what survived that comparison.

The default plan is not good enough. A model asked to "add a watermark" reaches for ffmpeg because it is the most common answer, not because it is the best one here. So: find the common answer, name it, then go look for what else is true.

## Non-negotiables

Each rule says when it applies. None is optional.

1. **Size before you spend.** *At entry.* Small change → fast path, no explorers. If the work grows mid-way, stop and ask before spending more.
2. **The owner decides; measurement decides what can be measured.** *Every decision point.* Classify first (惯例 / 实证 / 偏好 / 不可逆). Only 偏好 and 不可逆 wait for the owner.
3. **Ask what only the owner knows.** *Before you explore, and whenever such a gap appears.* What is being built, for whom, on what platform, who writes the code, the scope, the timeline — ask; *never* assume them. Ask only where the answer would change the options or their ranking. What the project states or an experiment can settle, you read or measure. What is not worth the owner's time, you default and list.
4. **One thing per stop.** *Every stop.* One question or one decision: ask, wait, record, then the next. *Never* several at once, and *never* a reply that accepts them all.
5. **Words before search.** *Before any explorer is sent.* Find what the field calls the thing, and what neighbouring fields do. Explorers search with the terms you give them; the wrong term guarantees the common answer.
6. **Rubric before options.** *Before any explorer is sent for a decision.* Three to six checkable criteria, written at that decision's turn from everything the owner has said so far. Explorers never see the rubric; the owner always does and may swap it.
7. **Structurally different, not cosmetically.** *Every decision that waits for the owner.* Two or three finalists whose mechanisms differ. Two variants of one approach count as one. The owner sees the few that survived the comparison — *never* every candidate.
8. **Label every claim.** *Everywhere.* 实测 / 推断 / 猜测. 实测 means a command and a raw output, re-run by you. A speed claim without a measured baseline is 推断.
9. **Prototypes are throwaway.** *Any 实证 decision.* One per decision, inside the spike directory, no installs, no project files, ten minutes. The plan never builds on spike code.
10. **Refactor on purpose, not by patching.** *When a feature touches existing code.* If extending the current design needs special cases, raise "extend or restructure" as its own decision, with the cost stated. Never patch quietly to avoid the question.
11. **Only what they said is theirs.** *In every document.* The owner's words and answers are quoted verbatim. Your restatement and your defaults are labelled as yours.
12. **Explore behind the scenes, one decision at a time.** *Each 偏好 and 不可逆 decision, at its turn.* Explore a decision only when its turn comes, after the decisions it depends on are settled. Raw reports, rejected candidates and score sheets stay in files and are linked — *never* pasted into the conversation.
13. **Stop at every open decision.** *Always.* No plan and no implementation until the owner has decided every open item. `check-review.mjs --final` is the gate to the plan.

## Flow

Record the phases in your todo list first, then do them one at a time; in Phase 3, one todo per decision, in the order they will be asked. The full procedure for each is in `playbooks/`.

| Phase | Read | Produces |
|---|---|---|
| 0. Size and set up | this file | `state.md`, document directory |
| 1. Decompose | `playbooks/decompose.md` §1–5 | `01-decompose.md` |
| 2. Ask — **one question per stop** | `playbooks/decompose.md` §6 | `02-review.md` begun: scope, the owner's answers |
| 3. Decide — **one decision per stop** | `playbooks/explore.md`, then `playbooks/review.md` | briefs, raw reports, spikes, the decision log |
| 4. Plan | `playbooks/plan.md` | `03-plan.md` |

Phase 3 is a loop over the **roll** — the `决策结果` table in `02-review.md`, one row per decision, in the order they will be taken. For each 偏好 and 不可逆 row: explore, compare, present, stop, record the answer, then the next. A 实证 row is settled by its prototype and a 惯例 row by convention; neither stops, and both are told at the next stop. An answer may send *one* earlier row back through the loop. It never sends you back to explore everything, and nothing of a later decision is explored or written before its turn.

No gap passes the test of `playbooks/decompose.md` §6? Phase 2 is empty: go straight to Phase 3.

**Fast path.** The request is small when it is clear, touches one module, has nothing hard to reverse, and no decision an experiment could settle. Then skip the explorers: write a short `02-review.md` with only 需求与范围, the feature table, and 假设与默认值; ask whatever only the owner knows, one question per stop; then stop for a go-ahead. *Clear* means exactly that: nothing only the owner knows is missing.

**Growing mid-way.** More decisions than you planned, a decision turning 不可逆, or the budget running out: stop and ask — one question — saying what changed and what it costs.

## Stops

A stop is one question or one decision, then silence until the owner answers.

1. **Write it down first.** The item goes into `02-review.md` — a row under 问过你的事, or the decision's block — and `state.md` gets `waiting_on: <Q? | D?>`.
2. **Check.** `node scripts/check-review.mjs <02-review.md>` must pass. It fails a document with two things open at once, a decision written before its turn, or a decision recorded as anyone's but the owner's.
3. **Ask.** With the host's question tool where there is one (`AskUserQuestion` in ZCode); otherwise end the turn with that single question. One item per call, per message, per turn, even where the tool takes more.
4. **Wait.** Nothing is dispatched, written or decided while the owner thinks. If the owner is away, the work waits.
5. **Record.** The answer goes in verbatim where the item was written. Clear `waiting_on`, say in one line what the answer changes, then take the next item.

## Where things live

- Kickoff home: `.agent_doc/plans/<slug>/` — `state.md`, `briefs/`, `reports/`, `spikes/`. Working state; never injected at session start.
- Corrections the owner gave: `.agent_doc/learnings.md`. Its active rules arrive with the injected context; cite the ones that touch this request in the constraint card.
- Documents for the owner: `01-decompose.md`, `02-review.md`, `03-plan.md` — where the project keeps its design docs (check `.agent_doc/conventions.md`); otherwise `.doc/plans/<slug>/`.
- `<slug>`: short kebab-case English derived from the request.
- The documents keep the fixed Chinese headings of the templates (`references/doc-templates.md`), because `check-review.mjs` reads them. The prose inside follows the owner's language.
- Project without `.agent_doc/`: proceed, and say so — the constraint card will be thin and nothing is remembered afterwards.

## Explorers

Use the plugin's agents when the session lists them; otherwise fall back as `references/host-differences.md` describes, and record the fallback in `state.md`.

| Agent | Does | Gets |
|---|---|---|
| `forge-scout` | read-only research through one lens | a scout brief |
| `forge-spiker` | one throwaway prototype, one measurement | a spiker brief |
| `forge-judge` | scores one 不可逆 or uncertain decision; reads the finished log once | a judge brief |

Every brief is saved under `briefs/` before it is sent. Every raw report is saved under `reports/` when it returns. Templates: `references/brief.md`.

**Budget per requirement:** at most 12 explorers; per decision at most 1 prototype and 1 judge; one reader check, at the end. Say what you are about to spend before each dispatch: “D2 这一轮派 2 个探索者（已用 3 / 12）”.

## Resume

`/kickoff 继续` — read `state.md` and continue from the recorded phase. If `waiting_on` is set, the owner owes one answer: show that item again as it stands in the document, ask, and stop. Do not explore again, do not skip ahead, and do not re-ask what is already answered.

**A `state.md` from before 0.3.0** (no `waiting_on`, a review already written for every decision): do not present it. Keep the decomposition, the briefs and the raw reports; move the old review aside (say, `02-review-0.2.0.md`). Start a new `02-review.md` with a roll that carries every decision at 还没轮到. The old review's rows under 假设与默认值 that describe the owner or what is being built, rather than a 小问题, are the first questions. Begin there (`playbooks/decompose.md` §6). Reuse an archived report when the decision it belongs to comes up and the answers have not undone it.

## Voice

Talk to the owner in their language. A stop is short — about a dozen lines, one item. A question says what it asks and what the answer will change. A decision says what it is, names two or three options with one line each, compares them in a few plain rows, and states what you recommend, why, and what it costs to reverse. Link to files; do not paste them. You may name what is still to come; never show its options.

## Done means

- Phase 1: every feature is numbered with its own acceptance check; every decision point is classified and in the roll.
- Phase 2: nothing only the owner knows is left as a guess; every question that changes the options has its answer, verbatim, under 问过你的事.
- Phase 3: each 偏好 and 不可逆 decision was shown alone and decided by the owner; each 实证 decision has a number you re-ran, or an honest “没量出来” with the reason; `02-review.md` passes `check-review.mjs` before every stop and with `--final` before the plan.
- Phase 4: each decision is recorded with who decided; every decision has a task in `03-plan.md`; the ADRs and the logbook entry are written.

## References

Load only what the current step needs.

- `references/lenses.md` — choosing lenses and delusional targets
- `references/rubric.md` — writing criteria a judge can score
- `references/brief.md` — brief templates (scout / spiker / judge)
- `references/option-fields.md` — the fixed fields of a finalist
- `references/doc-templates.md` — skeletons of the three documents and `state.md`
- `references/evidence.md` — labels, baselines, prototype rules
- `references/host-differences.md` — ZCode versus Cursor, asking the owner, fallbacks
