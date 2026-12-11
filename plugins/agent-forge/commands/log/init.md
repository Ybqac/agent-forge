---
description: Set up the agent-logbook for this project (new or existing codebase)
---

# /log:init — logbook bootstrap

Goal: create `.agent_doc/` (agent memory) and `.doc/` (human chronicle) for this workspace, then record this bootstrap as the first iteration. Follow the agent-doc skill for formats.

## 1. Choose mode

- `.agent_doc/` already exists → do **not** re-init; suggest `/log:refresh` instead.
- The codebase has real source files (beyond pure scaffolding) → **existing-project mode**.
- Otherwise → **greenfield mode**.

## 2a. Existing-project mode

1. Quick recon (no deep reading): directory tree (~2 levels), package/dependency manifests, README, entry points, test layout, `git log --oneline -15` if available.
2. Interview the user **in Chinese**, at most 6 questions, each offering a scan-derived default so most answers can be "对":
   - 项目是做什么的、给谁用？（目标与用户）
   - 目前最主要在进行的工作是什么？
   - 已知最大的坑 / 技术债是什么？
   - 有没有必须遵守的约束（部署、兼容性、规范）？
   - 测试和提交的习惯是什么？
   - 还有什么代码里看不出来、但我应该知道的？
3. Draft the docs from scan + answers, show the user a short summary, and confirm before writing.

## 2b. Greenfield mode

Interview first (what are we building, constraints, stack preferences), then scaffold minimal docs marked `early assumptions — update as they firm up`.

## 3. Write `.agent_doc/` (English, agent-doc skill formats)

Write for skimming, not completeness: TL;DR first, fixed field sets, one job per file, honest `(to be filled)` over invention. Full style rules in the agent-doc skill's "Writing style" section.

`INDEX.md`:

```
# Logbook Index
Last updated: YYYY-MM-DD

Read order: active.md → (on demand) tech.md / architecture.md / conventions.md / decisions.md → product.md

- active.md — current focus & recent changes (read every session)
- tech.md — stack, dependencies, constraints
- architecture.md — modules, data flow, patterns
- conventions.md — naming, style, tests, commits
- decisions.md — ADR-lite, append-only
- learnings.md — the mistake notebook: corrections the owner gave (active rules are injected)
- product.md — why this exists, users, goals, non-goals
- archive/ — overflowed active.md snapshots
```

`learnings.md` starts empty; entries are added when the owner corrects the agent (`learnings` skill):

```
# Learnings — corrections the owner gave
Last updated: YYYY-MM-DD
> The active rules below are injected at every session start (ZCode) or read at the start of a task (Cursor).

## Entries

## Retired
```

`active.md`:

```
# Active Context
Last updated: YYYY-MM-DD
> TL;DR：<当前进展一行说清>

## Current focus
## Recent changes
## Next steps
## Gotchas / open questions
```

`product.md`, `tech.md`, `architecture.md`, `conventions.md`, `decisions.md`: short seeded sections from recon/interview; use an honest `(to be filled)` where unknown rather than inventing. Create `archive/` with an empty `.gitkeep`.

## 4. Write `.doc/` (Chinese)

- `.doc/INDEX.md`: header row `| 日期 | 功能 | 一句话 | 状态 | 文档 |`, newest first, plus the first row.
- `.doc/features/project-init.md`: header block (`# 标题` / 一句话定位 / `**现状**`) + `## 背景` (why the logbook exists) + `## 迭代 YYYY-MM-DD　✅` describing what was set up and the key facts learned during recon/interview.

## 5. Close

Tell the user in Chinese: what was created; that future sessions auto-load this context; that finishing file-changing work triggers a short log reminder; and that `/log:session` (manual log) and `/log:refresh` (recalibrate docs) exist.
