# Phase 1 — Decompose

Goal: understand the request well enough to say what "done" means, split it into features you can verify one by one, and find every place where a real choice is hiding.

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

Small → tell the owner this is a small change on the fast path, write the short review, stop. Project-level → continue. Unsure → treat as project-level and say you are unsure.

*Why:* fan-out costs tokens and time, and a small change does not need it. Sizing before you have options keeps you honest.

## 3. Restate the request

In `01-decompose.md`:

- **原话** — the owner's request, verbatim, quoted.
- **我的复述** — your reading, as one paragraph.
- **目标 / 非目标 / 反目标** — what must be true when done; what is explicitly out; what would make the result worse even if it "worked".
- **约束** — from the card and from the request.

Then continue without asking. Whatever you had to assume goes to 假设与默认值 in the review.

*Why:* the owner corrects a written restatement in seconds. A clarification round costs a round trip on every decision, and most assumptions turn out right.

## 4. Split into blocks, then features

Blocks are the parts that could ship separately (a, b, c). Features are the smallest pieces you can verify on their own. Number them F001, F002, …. For each:

- **行为** — one sentence, user-visible.
- **怎么实现** — the module, the files, the pattern — or `取决于 D?` if a decision gates it.
- **独立怎么验** — a check that passes or fails without the other features.
- **验收场景** — Given / When / Then, one or two.
- **规模** — S / M / L.

Mark anything you cannot specify as `[待澄清]` instead of inventing detail.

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

**The four classes:**

- **惯例** — the project already has a way. Follow it. Write one line of 怎么实现 and move on. No exploration.
- **实证** — an experiment can settle it (speed, feasibility, compatibility). A prototype decides. Does not wait for the owner.
- **偏好** — no experiment can settle it: product or experience trade-offs. Explorers bring two or three options; the owner chooses.
- **不可逆** — expensive or impossible to undo: data migration, schema, public interface, deleting data, a dependency that locks you in. Always the owner, always flagged.

Two rules catch most misclassifications:

- If two measured options tie within the noise, it is no longer 实证 — demote it to 偏好 and hand over the numbers.
- If a feature extends existing code and the extension needs special cases, add a decision: **在原结构上扩展，还是重构**. Class it 偏好 when the blast radius is contained, 不可逆 when it is not.

*Why a class for every decision:* the owner's time goes only to what is truly theirs. Everything else follows convention or gets measured.

## 6. Prepare the exploration — three things, before anyone is sent

**a. Baseline.** If the request carries a number ("快 100 倍"), measure today's number with a command. If it cannot be measured on this machine, mark it `[待澄清：基线没量，因为 …]`. Never state a speed-up without a baseline.

**b. Terminology.** For each 实证 and 偏好 decision, find: what the field calls this problem; the main families of solution; two or three neighbouring fields that solved something shaped like it. Draft from your own knowledge, labelled 猜测, then send one scout to verify it (`briefs/00-terms.md`). This is the first dispatch of the kickoff: do the explorer check at the top of `explore.md` before you send it. Every citation must be opened; anything that cannot be opened is dropped.

*Why:* the term decides the search. "加水印" retrieves ffmpeg; "video compositing in the browser" retrieves WebCodecs and Canvas. Cheap models follow words.

**c. Rubric.** For each 实证 and 偏好 decision, write three to six criteria (`../references/rubric.md`). Keep them out of the explorers' briefs. They go into the review for the owner.

## 7. Finish the phase

1. Complete `01-decompose.md`. Run the consistency pass: every `取决于 D?` points to a real decision; every decision is referenced by at least one feature or is dropped.
2. Write `state.md`: phase = explore, size, budget (limit 12 explorers, used 0), the list of decisions.
3. Tell the owner in a few lines: the size, the blocks, how many decisions of each class, and the budget you intend to spend. Then start Phase 2. Wait only if something is already 不可逆 or you need more than the default budget.
