# Phase 1 — Decompose

Goal: understand the request well enough to say what "done" means, split it into features you can verify one by one, and find every place where a real choice is hiding. Then close the gaps only the owner can close (step 6) — one question at a time.

Record the steps in your todo list before you start. Write `01-decompose.md` as you go (skeleton: `../references/doc-templates.md`).

Playbooks carry no numbers, so they cannot be mistaken for the documents they help produce: this playbook writes `01-decompose.md`, `review.md` writes `02-review.md`, and `plan.md` writes `03-plan.md`.

## 1. Read the project's memory, not the whole project

Read what the logbook injected (`.agent_doc/INDEX.md`, `active.md`, the rules in force from `learnings.md`), then `tech.md`, `conventions.md` and `decisions.md` if they exist. If `.agent_doc/` exists but nothing was injected, read `INDEX.md`, `active.md` and the active entries of `learnings.md` yourself.

From them build the **constraint card** — the list every explorer receives:

- **Hard constraints** (C1, C2, …): what the project cannot or will not do.
- **Conventions** (K1, K2, …): how this project does things.
- **Past decisions** that touch this request, with date and path.
- **Corrections** (L1, L2, …): active learnings that touch this request. One already covers a decision here → it is 惯例, not a new choice.

*Why:* explorers should not each rediscover the project's rules, and an option that breaks one must be visibly flagged rather than silently dropped. Pointers, not content — cite file paths, not paragraphs.

Example (a project with a logbook): `C1 native binaries are blocked by policy → no dependency that ships one (.agent_doc/tech.md)`; `K1 contracts change in packages/shared first (.agent_doc/conventions.md)`; `2026-11-22 product pivot (.agent_doc/decisions.md)`; `L2 never special-case the export route (.agent_doc/learnings.md)`.

No logbook? Skim the README, package manifests, CI and lint config. Write the card from what you found and mark it `薄：项目没有日志簿`.

## 2. Size the work

| | Small | Project-level |
|---|---|---|
| Modules touched | one | several, or new |
| Decisions an experiment could settle | none | at least one |
| Hard-to-reverse moves | none | some |
| Existing design under strain | no | yes |

Small → tell the owner this is a small change on the fast path, close whatever only the owner can close (step 6), write the short review, stop for a go-ahead. Project-level → continue. Unsure → treat as project-level and say you are unsure.

*Why:* fan-out costs tokens and time, and a small change does not need it. Sizing before you have options keeps you honest.

## 3. Restate the request

In `01-decompose.md`:

- **原话** — the owner's request, verbatim, quoted.
- **我的复述** — your reading, as one paragraph.
- **目标 / 非目标 / 反目标** — what must be true when done; what is explicitly out; what would make the result worse even if it "worked".
- **约束** — from the card and from the request.

It is a draft. Where the request leaves open something only the owner knows, write `[待澄清]` and go on: step 6 asks it. A guess or a default is never written here as fact.

*Why:* a written restatement shows the owner in seconds what you understood, and shows you where the gaps are. A gap filled with a guess is a decision made without the owner, and the owner then has to dig it out of a finished review to correct it.

## 4. Split into blocks, then features

Blocks are the parts that could ship separately (a, b, c). Features are the smallest pieces you can verify on their own. Number them F001, F002, …. For each:

- **行为** — one sentence, user-visible.
- **怎么实现** — the module, the files, the pattern — or `取决于 D?` if a decision gates it.
- **独立怎么验** — a check that passes or fails without the other features.
- **验收场景** — Given / When / Then, one or two.
- **规模** — S / M / L.

Mark anything you cannot specify as `[待澄清]` instead of inventing detail. A `[待澄清]` only the owner can close becomes a question (step 6); the rest stay here as known gaps.

*Why:* 独立怎么验 is the test of whether you really decomposed. A feature whose check needs another feature is not a feature yet.

Example:

```
### F003 多段视频拼接
- **行为**：用户选多段视频，导出成一个文件，顺序可调。
- **怎么实现**：取决于 D2（拼接走哪条链路）。
- **独立怎么验**：给定两段 2 秒素材，导出文件时长 4.0±0.1 秒，且第二段首帧与原素材一致。
- **验收场景**：给定两段不同分辨率的素材，当用户导出时，输出以第一段分辨率为准，第二段等比缩放并留黑边。
- **规模**：M
```

## 5. Find the decision points

Go feature by feature and ask: is there a real choice here? A real choice changes the mechanism, the dependency set, the data model, or what it costs to reverse. For each, write a row:

| 编号 | 问题 | 类别 | 为什么是这个类别 | 谁定 | 回退成本 |
|---|---|---|---|---|---|

List the rows in the order they will be decided — this is the **roll**. A decision that shapes another's options comes first; between independent ones, 不可逆 first, because its answer narrows the rest.

**The four classes:**

- **惯例** — the project already has a way. Follow it. Write one line of 怎么实现 and move on. No exploration.
- **实证** — an experiment can settle it (speed, feasibility, compatibility). A prototype decides. Does not wait for the owner.
- **偏好** — no experiment can settle it: product or experience trade-offs. Explorers bring two or three options; the owner chooses.
- **不可逆** — expensive or impossible to undo: data migration, schema, public interface, deleting data, a dependency that locks you in. Always the owner, always flagged.

Two rules catch most misclassifications:

- If two measured options tie within the noise, it is no longer 实证 — demote it to 偏好 and hand over the numbers.
- If a feature extends existing code and the extension needs special cases, add a decision: **在原结构上扩展，还是重构**. Class it 偏好 when the blast radius is contained, 不可逆 when it is not.

*Why a class for every decision:* the owner's time goes only to what is truly theirs. Everything else follows convention or gets measured.

## 6. Ask what only the owner knows (Phase 2)

Read the draft back and list every gap. Sort each one:

| The gap is | What you do |
|---|---|
| Only the owner can answer it, and the answer changes the options, their ranking, or a decision's class | Ask. It becomes Q1, Q2, … |
| The project states it, or an experiment can settle it | Read it or measure it. Never ask |
| A 小问题 — neither answer changes what gets built | Take the conventional default and list it under 假设与默认值, with its reason |

The test for the first row: *would I explore differently, or rank the finalists differently, under the other plausible answer?* No → it is not a question. What is being built, for whom, on what platform, who writes the code, the scope, the timeline are questions whenever the request does not settle them.

Example — the request is “我想做一个游戏，首先需要先定架构，和我头脑风暴，最后定下来”:

- “2D 还是 3D？上什么平台？” → a question: it decides which engines are candidates at all.
- “代码主要由谁来写？” → a question: it reorders the shortlist for the base.
- “本机装了哪些工具链？” → a command, not a question.
- “界面文案用哪种引号？” → a 小问题: follow the project and list it.

Ask now the gaps that shape what is being built or touch more than one decision. A gap that touches one decision only waits for that decision's turn (`explore.md`, step 1): it is asked before that decision is explored, never assumed. Order them by what each one unlocks — the answer that reshapes the most goes first.

Then, one at a time:

1. Start `02-review.md` if it does not exist yet (skeleton: `../references/doc-templates.md`): the header, 需求与范围 as far as the draft goes, and the roll — one row per decision, 还没轮到 at first (a 惯例 row reads 按惯例 from the start). Add the question as the next Q row of 问过你的事, its answer empty. Set `waiting_on` in `state.md`.
2. Ask (Stops, `SKILL.md`). Offer the plausible answers as options; say in one line what the answer will change.
3. Record the answer verbatim. Update the draft with it: the features marked `[待澄清]`, 目标, 约束 — the answer becomes a constraint whose source is its Q number — the decision list, the classes, the roll. An answer may add a decision, remove one, or change its class.
4. Choose the next question again from the updated draft. An answer often dissolves the next question, or raises one nobody could have planned. Stop asking when no gap is left that passes the test.

The fast path runs the same loop inside its short review, then stops for the go-ahead.

*Why asked, not assumed:* the owner's context is the one input you cannot go and read. Assuming it saves a round trip and moves the correction to the very end — after every option was built on the wrong brief, inside a review the owner has to dig through.

*Why one at a time:* the second question usually depends on the first answer. Asked together, half of them are the wrong questions.

## 7. Prepare the loop — before anyone is sent

**a. Baseline.** If the request carries a number (“快 100 倍”), measure today's number with a command. If it cannot be measured on this machine, mark it `[待澄清：基线没量，因为 …]`. Never state a speed-up without a baseline. A baseline that waits on an owner's answer waits.

Terms and rubrics are not prepared here. They are written per decision, at its turn (`explore.md`, step 1), from what the owner has answered by then.

## 8. Finish the phase

1. Complete `01-decompose.md`. Run the consistency pass: every `取决于 D?` points to a real decision; every decision is referenced by at least one feature or is dropped.
2. Write `state.md`: phase, size, budget (limit 12 explorers, used 0), `waiting_on`, the decisions in roll order.
3. Tell the owner in a few lines: the size, the blocks, how many decisions of each class, the order you will take them in, and the budget. Link the draft — its `[待澄清]` marks are what you are about to ask. Then ask the first question (step 6); if there is none, start the loop at `explore.md`. Stop and ask first if the default budget cannot cover the roll.
