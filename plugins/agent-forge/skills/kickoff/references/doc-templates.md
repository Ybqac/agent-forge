# Document templates

Skeletons for the three kickoff documents and the state file. Keep the fixed Chinese headings exactly as written: `check-review.mjs` finds sections and fields by them. The prose inside follows the owner's language.

## `state.md`

Lives at `.agent_doc/plans/<slug>/state.md`. Updated at the end of every phase; `/kickoff 继续` starts from here.

````markdown
# Kickoff state — <slug>

- phase: decompose | explore | review | plan | done
- size: small | project
- doc_dir: <文档所在目录>
- budget: used <n> / 12
- fallback: <无 | 哪个 agent 退回了通用子 agent，原因>
- updated: YYYY-MM-DD

## 决策

| 决策 | 类别 | 状态 | 备注 |
|---|---|---|---|
| D1 | 实证 | 已测（E1） | |

## 已派出的探索者

| 编号 | agent | 对象 | 任务书 | 原始汇报 |
|---|---|---|---|---|
| 01 | forge-scout | D1 · 默认解 | briefs/01-scout-default.md | reports/01-default.md |

## 下一步

- <接下来做什么>
````

## `01-decompose.md`

````markdown
# <需求名>：拆解

> **规模**：项目级 / 小改动　　更新：YYYY-MM-DD

## 原话与复述

| 你的原话 | 我的复述 |
|---|---|
| “…” | … |

## 目标 / 非目标 / 反目标

- **目标**：
- **非目标**：
- **反目标**：

## 约束卡

| 编号 | 类型 | 内容 | 来源 |
|---|---|---|---|
| C1 | 硬约束 | … | `.agent_doc/tech.md` |
| K1 | 约定 | … | `.agent_doc/conventions.md` |
| 2026-11-22 | 旧决策 | … | `.agent_doc/decisions.md` |

## 拆解

### 块 a：<名>

#### F001：<名>

- **行为**：
- **怎么实现**：<或：取决于 D1>
- **独立怎么验**：
- **验收场景**：给定 … 当 … 则 …
- **规模**：S / M / L

## 决策点

| 编号 | 问题 | 类别 | 为什么是这个类别 | 谁定 | 回退成本 |
|---|---|---|---|---|---|
| D1 | … | 实证 | 实验能定 | 实测 | 低 |

## 评分标准（探索者看不到）

### D1

| 编号 | 标准 | 权重 |
|---|---|---|
| R1 | … | 1 |

## 基线

| 量什么 | 命令 | 结果 | 日期 |
|---|---|---|---|
| … | … | … | … |

或写：[待澄清：基线没量，因为 …]

## 术语

| 决策 | 本领域的说法 | 相邻领域 | 出处（已打开确认） |
|---|---|---|---|
| D1 | … | … | … |
````

## `02-review.md`

The decision document. The header block, every section heading and every field name are fixed.

````markdown
# <需求名> 方案评审

> **状态**：🚧 待你敲定
> **路径**：完整流程
> **速览**：要决定 D1 和 D2，分别推荐 ___。回复“全部按推荐”，或逐条改。
> **本次用了什么**：<模型> × <路数>，耗时 <…>

## 需求与范围

### 原话与复述

| 你的原话 | 我的复述 |
|---|---|
| “…” | … |

### 目标 / 非目标 / 反目标

- **目标**：
- **非目标**：
- **反目标**：

### 约束

| 编号 | 约束 | 来源 |
|---|---|---|
| C1 | … | `.agent_doc/tech.md` |

### 假设与默认值

| 编号 | 假设或默认值 | 理由 | 谁定的 |
|---|---|---|---|
| A1 | … | … | 我代定 |

### 待澄清

- [待澄清：…]

## 待你决定的决策

### D1：<问题>

- **类别**：偏好
- **评分标准**：

| 编号 | 标准 | 权重 |
|---|---|---|
| R1 | … | 1 |

- **入围方案**：

#### 方案 A：<名>

- **根本不同之处**：
- **用起来什么样**：
- **实际怎么实现**：
- **取舍**：
- **证据**：
- **影响面与可逆性**：
- **风险**：
- **硬约束**：符合 C1、C2

#### 方案 B：<名>

- **根本不同之处**：
- **用起来什么样**：
- **实际怎么实现**：
- **取舍**：
- **证据**：
- **影响面与可逆性**：
- **风险**：
- **硬约束**：违反 C1 —— <怎么违反、多严重>
- **⚠ 注意**：违反 C1 —— <一句话；同一条也要写进速览>

- **评分表**：

| 方案 | R1 | R2 | R3 | 合计 |
|---|---|---|---|---|
| 主 agent · 方案 A | | | | |
| 主 agent · 方案 B | | | | |
| 独立评审 · 方案 A | | | | |
| 独立评审 · 方案 B | | | | |

- **分歧**：<无，或逐条>
- **推荐**：<方案> —— <依据的原则>
- **落选方案**：

| 方案 | 来源 | 落选原因 |
|---|---|---|
| … | 汇报 03 | … |

- **决策**：[ ] 按推荐　[ ] 选 ___　[ ] 其他：___

### 决策结果

| 决策 | 选了什么 | 谁定的 | 日期 | 条件 |
|---|---|---|---|---|

## 已由实测定下的事

### E1：<要回答的问题>

- **原型做了什么**：
- **命令**：
- **原始输出**：`.agent_doc/plans/<slug>/spikes/D1/<name>.out.txt`
- **结论**：
- **没验证的**：

## 按惯例直接做的小功能

| 功能 | 怎么实现 | 独立怎么验 |
|---|---|---|
| F001 | … | … |

## 没验证的 / 已知风险

- …

## 附：任务书与原始汇报

- `.agent_doc/plans/<slug>/briefs/`
- `.agent_doc/plans/<slug>/reports/`
````

Notes on the fixed parts:

- **路径** is `完整流程` or `快路径`. The fast path drops `## 待你决定的决策` and `## 已由实测定下的事` and fills the feature table instead.
- **类别** is one of 惯例 / 实证 / 偏好 / 不可逆.
- **评分标准** has three to six rows, numbered R1, R2, …
- Each decision has two or more `#### 方案` blocks. Each block carries the eight fields in this order. `根本不同之处` states the mechanism that differs; `硬约束` is `符合 …` or `违反 C? —— …`. A violating option must also carry a `⚠ 注意` line, so it cannot slip past the owner.
- **证据** uses bracket labels only: `[实测 E1]`, `[推断 <出处>]`, `[猜测]`. A 实测 label must point to an E-block that exists.
- A section that genuinely has nothing says `（无）` on its own line. An empty section does not pass.

## Fast-path `02-review.md`

````markdown
# <需求名> 方案评审

> **状态**：🚧 待你确认
> **路径**：快路径
> **速览**：小改动，不派探索者。要确认的是 ___。回复“就这么做”，或直接改。
> **本次用了什么**：无探索者

## 需求与范围

### 原话与复述

| 你的原话 | 我的复述 |
|---|---|
| “…” | … |

### 目标 / 非目标 / 反目标

- **目标**：

### 约束

| 编号 | 约束 | 来源 |
|---|---|---|
| C1 | … | … |

### 假设与默认值

| 编号 | 假设或默认值 | 理由 | 谁定的 |
|---|---|---|---|
| A1 | … | … | 我代定 |

### 待澄清

（无）

## 按惯例直接做的小功能

| 功能 | 怎么实现 | 独立怎么验 |
|---|---|---|
| F001 | … | … |

## 没验证的 / 已知风险

- …

## 附：任务书与原始汇报

（无：快路径不派探索者）
````

## `03-plan.md`

````markdown
# <需求名>：实施计划

> 依据：[方案评审](02-review.md)（决策已敲定 YYYY-MM-DD）。执行者两份都读。

## 头部

- **目标**：
- **架构**：<一段>
- **技术栈**：
- **落实的决策**：D1 → 方案 B；D2 → …
- **全局约束**：<精确值，不写“快”，写“p95 < 200 ms”>
- **Review Focus（最可能咬人的 5 个）**：
  1. <失败模式>（看 <哪里>）
- **实施契约**：选定的决策就是契约。同一处偏离两次就停下来报告，不许悄悄打补丁。

## 阶段 1：地基（阻塞后续）

### [T001] [落实 D1] <动作>

- **文件**：
- **接口**：
  - 消费：
  - 产出：
- **步骤**：
  1. [ ] <动作> → 结果：<可检查的结果>
- **验证**：<命令>

## 阶段 2：并行批次

### [T003] [P] [落实 D2 · F003] <动作>

- **文件**：
- **接口**：
- **步骤**：
- **验证**：

## 阶段 3：收尾

### [T010] <集成、删除被替换的旧路径、文档>

## 覆盖对照

| 决策 / 功能 | 任务 |
|---|---|
| D1 | T001, T002 |
| F003 | T003 |
````

`[P]` marks a task that can run beside another: different files, no dependency on an unfinished task. A task without a 落实 target is either unnecessary or a missing decision.
