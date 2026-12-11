---
name: kickoff
description: "Plan a feature or project before any code is written. Decomposes the request into numbered features and classified decision points, sends low-cost explorers after structurally different approaches (with throwaway prototypes where a measurement can settle it), and writes a review the owner decides on, then an implementation plan. Run only when the user invokes /kickoff or explicitly asks for kickoff / 开工规划 — not for ordinary implementation requests."
---

# Kickoff — widen, measure, then let the owner decide

One job: turn a raw requirement into a plan the owner chose on purpose. You decompose, you send cheap explorers to widen the space, you measure what can be measured, and you stop for every decision that is the owner's.

The default plan is not good enough. A model asked to "add a watermark" reaches for ffmpeg because it is the most common answer, not because it is the best one here. So: find the common answer, name it, then go look for what else is true.

## Non-negotiables

Each rule says when it applies. None is optional.

1. **Size before you spend.** *At entry.* Small change → fast path, no explorers. If the work grows mid-way, stop and say so before spending more.
2. **The owner decides; measurement decides what can be measured.** *Every decision point.* Classify first (惯例 / 实证 / 偏好 / 不可逆). Only 偏好 and 不可逆 wait for the owner.
3. **No questions up front.** *Always.* Do not run a clarification round. Pick a sensible default, list it under 假设与默认值 with its reason, and let the owner correct it.
4. **Words before search.** *Before any explorer is sent.* Find what the field calls the thing, and what neighbouring fields do. Explorers search with the terms you give them; the wrong term guarantees the common answer.
5. **Rubric before options.** *Before any explorer is sent.* Three to six checkable criteria per decision. Explorers never see the rubric; the owner always does and may swap it.
6. **Structurally different, not cosmetically.** *Every decision that waits for the owner.* Two or three finalists whose mechanisms differ. Two variants of one approach count as one.
7. **Label every claim.** *Everywhere.* 实测 / 推断 / 猜测. 实测 means a command and a raw output, re-run by you. A speed claim without a measured baseline is 推断.
8. **Prototypes are throwaway.** *Any 实证 decision.* One per decision, inside the spike directory, no installs, no project files, ten minutes. The plan never builds on spike code.
9. **Refactor on purpose, not by patching.** *When a feature touches existing code.* If extending the current design needs special cases, raise "extend or restructure" as its own decision, with the cost stated. Never patch quietly to avoid the question.
10. **Only what they said is theirs.** *In every document.* The owner's words are quoted verbatim. Your restatement, your assumptions and your defaults are labelled as yours.
11. **Stop at the review.** *Always.* No plan and no implementation until the owner has decided every open item.

## Flow

Record the phases in your todo list first, then do them one at a time. The full procedure for each is in `playbooks/`.

| Phase | Read | Produces |
|---|---|---|
| 0. Size and set up | this file | `state.md`, document directory |
| 1. Decompose | `playbooks/decompose.md` | `01-decompose.md` |
| 2. Explore | `playbooks/explore.md` | briefs, raw reports, spikes |
| 3. Review — **hard stop** | `playbooks/review.md` | `02-review.md` |
| 4. Decide and plan | `playbooks/plan.md` | decisions recorded, `03-plan.md` |

**Fast path.** The request is small when it is clear, touches one module, has nothing hard to reverse, and no decision an experiment could settle. Then skip the explorers: write a short `02-review.md` with only 需求与范围, the feature table, and 假设与默认值, and stop for a go-ahead.

**Growing mid-way.** More decisions than you planned, a decision turning 不可逆, or the budget running out: stop, tell the owner what changed and what it would cost, and wait.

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
| `forge-judge` | scores the review; reads it as owner and as engineer | the review path |

Every brief is saved under `briefs/` before it is sent. Every raw report is saved under `reports/` when it returns. Templates: `references/brief.md`.

**Budget per requirement:** at most 12 explorers; per decision at most 1 prototype and 1 judge, plus 1 reader check. State the budget to the owner before the first dispatch.

## Resume

`/kickoff 继续` — read `state.md` and continue from the recorded phase. If the review is still undecided, go back to the hard stop; do not explore again.

## Voice

Talk to the owner in their language. Lead with what they must decide. One decision is one short block: what it is, the options, what you recommend and why, what it costs to reverse. Link to files; do not paste them.

## Done means

- Phase 1: every feature is numbered with its own acceptance check; every decision point is classified.
- Phase 2: every 实证 decision has a number you re-ran, or an honest "没量出来" with the reason.
- Phase 3: `02-review.md` passes `node scripts/check-review.mjs <file>` (the script sits in this skill's directory).
- Phase 4: each decision is recorded with who decided; every decision has a task in `03-plan.md`; the ADRs and the logbook entry are written.

## References

Load only what the current step needs.

- `references/lenses.md` — choosing lenses and delusional targets
- `references/rubric.md` — writing criteria a judge can score
- `references/brief.md` — brief templates (scout / spiker / judge)
- `references/option-fields.md` — the fixed fields of a finalist
- `references/doc-templates.md` — skeletons of the three documents and `state.md`
- `references/evidence.md` — labels, baselines, prototype rules
- `references/host-differences.md` — ZCode versus Cursor, and fallbacks
