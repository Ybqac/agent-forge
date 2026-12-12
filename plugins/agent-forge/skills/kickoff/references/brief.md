# Brief templates

A brief is the explorer's entire world: it has no access to the conversation. Every brief states the objective, the boundaries, the sources to use and the output format. Save it under `briefs/` before sending.

## Scout brief

````markdown
你是 forge-scout。这份任务书是你全部的上下文。

## 决策
D2：时间线导出的“加水印 + 多段拼接”走哪条媒体处理链路。

## 约束卡
- C1 禁止带原生二进制的依赖（策略拦截）：.agent_doc/tech.md
- C2 无鉴权，仅可信网络：.agent_doc/product.md
- K1 契约先改 packages/shared：.agent_doc/conventions.md
- 旧决策 2026-11-22 产品转向：.agent_doc/decisions.md

## 术语
- 本领域的说法：<术语校准的结论，带出处>
- 相邻领域：<两三个，各自的叫法>

## 相关文件（只给路径）
- apps/server/src/media/exportBuild.ts
- apps/web/src/pages/timeline/

## 你的视角
平台原生：<一句话，它强迫你问的问题>
妄想目标：<可度量的目标>
其他视角负责什么：<列出，别重复>

## 边界
- 只读：不创建、不修改、不删除任何文件；不安装；不改 git 状态
- 只回答这一个决策；别的发现写进“越界发现”
- 时限：<分钟>

## 汇报格式
<forge-scout 的汇报骨架；需要时加本决策专有的字段>
必填：考虑过但放弃的；每条证据标 [实测 E?] / [推断 <出处>] / [猜测]
````

Field notes:

- **决策** — one sentence. If you cannot write it in one, it is two decisions.
- **约束卡** — pointers with paths. Content stays out of the brief.
- **术语** — only verified terms. An unverified term sends the scout in the wrong direction with confidence.
- **相关文件** — the three to eight files that matter. Paths only.
- **你的视角** — a lens from `lenses.md`. State what the others cover so the scout does not duplicate them.
- **汇报格式** — the agent's own skeleton plus any field specific to this decision, for example "每个方案给出 720p 下的预计耗时区间".
- Never include the rubric. Never include your preferred option.

## Spiker brief

````markdown
你是 forge-spiker。

## 要回答的问题
D2：在本机，对同一段 720p、30fps、10 秒的素材，“重编码拼接”和“流复制拼接”的导出耗时各是多少？

## 目录（唯一允许写入的地方）
.agent_doc/plans/timeline-export/spikes/D2/

## 候选做法（每个一个脚本）
1. <做法> —— <它怎么测>
2. <做法> —— <它怎么测>

## 输入
<同一个输入给所有候选：文件、大小、参数；从哪来，或怎么生成>

## 怎么量
<计时方法、重复次数、记录什么>

## 边界
- 只写上面的目录；不改项目文件；不安装任何东西
- 不搭框架、不写测试、不做抽象
- 大文件写到系统临时目录
- 时限 10 分钟

## 完成前的检查
<只读 git 命令，如 git status --porcelain；输出应为空>
````

Field notes:

- **要回答的问题** — comparative and numeric. "Which is faster, and by how much" beats "is X good".
- **目录** — always inside this kickoff's `spikes/`. Name the decision in the path.
- **输入** — the same for every contender.
- If measuring would need an install, say so in the brief, so the spiker stops instead of improvising.

## Judge brief

````markdown
你是 forge-judge。

## 文档
<02-review.md 的路径>

## 要做
<二选一，或都做>
1. 打分：只看 <D?>。它的每个入围方案，按文档里的评分标准逐项打分并给理由。先不看“主 agent”那一列。
2. 读者检查：台账里的决策已全部敲定。以决策人、以要照着写计划的工程师，各把整份文档读一遍。

## 规则
- 只从文档和你打开核实过的出处取依据
- 实测标签必须能对上 E 编号和原始输出；对不上就报出来
- 分歧照实写，不要折中
````

## After a report returns

Save the report verbatim under `reports/` before you read on. Your notes about a report go in `state.md`, never into the saved file.
