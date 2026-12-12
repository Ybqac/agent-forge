# Phase 4 — Plan

Goal: turn the options the owner chose, one by one, into a plan an engineer who has never seen this conversation can execute — and write the outcome where the project will remember it.

## 1. Confirm that the decisions are recorded

Every row of the roll in `02-review.md` is decided and the owner's. The gate is mechanical:

```
node scripts/check-review.mjs <path-to-02-review.md> --final
```

It must pass. It fails while a question is unanswered or a row is still 还没轮到 or 等你敲定. Do not plan around an open item, and do not close one now on the owner's behalf: take that one item back through `review.md`.

## 2. Write the ADRs

Append one entry per decision to `.agent_doc/decisions.md`, in the format the agent-doc skill defines (Context / Decision / Consequences), citing the review document. A decision settled by measurement gets its numbers in the Decision line.

## 3. Write `03-plan.md`

Skeleton: `../references/doc-templates.md`. The reader is an engineer with no access to this conversation. They read this plan and the review, nothing else.

**Header — always first:**

- 目标, 架构 (one paragraph), 技术栈.
- 落实的决策 — each D-number with a link to `02-review.md`.
- 全局约束 — the constraint card, with exact values (not "fast" but "p95 < 200 ms").
- Review Focus — the five things most likely to bite, each with where to look.
- 实施契约 — the chosen decisions are the contract.

**Phases:**

1. **地基** — contracts and shared pieces that block everything else (in this project's contract location, per its conventions).
2. **并行批次** — tasks that can run at the same time because they touch different files.
3. **收尾** — integration, removal of what the change replaces, docs.

**Each task looks like this:**

```
### [T004] [P] [落实 D2 · F003] 拼接服务：页面内解码与合成
- **文件**：`apps/web/src/media/compose.ts`（新建）；`packages/shared/src/concat.ts`（契约，已有）
- **接口**：
  - 消费：`openSource(uri: string): Promise<Source>`（T002 产出）
  - 产出：`export async function concat(items: Clip[]): Promise<Blob>`
- **步骤**：
  1. [ ] 实现空输入路径 → 结果：`concat([])` 返回空 Blob，单测通过
  2. [ ] 接入混合器 → 结果：两段素材导出 4.0±0.1 秒
- **验证**：`pnpm --filter web test concat`
```

Rules:

- `[P]` only when the task can truly run beside another: different files, no dependency on an unfinished task.
- Every step ends in a result you can check, not in an activity.
- Interfaces are exact signatures. If two tasks name the same thing, they name it identically.
- Every task traces to a decision or a feature. A task that traces to neither is either unnecessary or a missing decision.
- Nothing from `spikes/` is copied into the plan. If a spike is worth keeping, that is a separate decision for the owner.

## 4. Self-check before you deliver

- Every decision has at least one task. Add a 覆盖对照 table: decision or feature → task numbers.
- No line that decides nothing ("处理边界情况", "完善细节").
- Parallel tasks touch disjoint files.
- Each task has a verify command that exists in this project.
- Every `取决于 D?` in `01-decompose.md` is now resolved.

## 5. Write it back to the logbook

Per the agent-doc skill: the ADRs (step 2), an iteration entry in `.doc/features/<slug>.md`, one row in `.doc/INDEX.md`, and `active.md` updated. If the project has no logbook, offer to create one with `/log:init`; do not create it unasked.

## 6. Hand off

Kickoff ends when the plan is accepted. Tell the owner the plan is ready and what the first task is. Implementing is a new piece of work they start on purpose.

Whoever implements works under the 实施契约: when the same place deviates from a chosen decision twice, they stop and report. They do not patch around it. A deviation that comes from misreading a decision is a correction: record it in `.agent_doc/learnings.md` with the `learnings` skill.
